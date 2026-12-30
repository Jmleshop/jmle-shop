import { NextResponse } from "next/server";
import { isAuthError, requireStaff, staffDataClient, requireAdmin } from "@/lib/admin-server";
import {
  PRODUCT_SELECT,
  PRODUCT_SELECT_BASE,
  PRODUCT_SELECT_NO_BRAND,
  parseProductBody,
} from "@/lib/admin-payloads";
import { bustCatalogCache } from "@/lib/catalog-cache";
import { SIZES_NOT_READY, loadSizeGroups, syncSizes } from "@/lib/admin-product-sizes";
import { parseSizes } from "@/lib/product-sizes";
import { productArchiveSchema } from "@/lib/validations/product";
import { parseJsonBody } from "@/lib/validations";
import {
  resolveProductBrand,
  stripBrandName,
} from "@/lib/resolve-product-brand";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const auth = await requireStaff();
  if (isAuthError(auth)) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = staffDataClient(auth.supabase);
  const { id } = await params;
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Ungültiges JSON" }, { status: 400 });
  }

  const parsed = parseProductBody(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  // Ohne "sizes" im Aufruf bleiben vorhandene Größen unberührt
  const input = raw as { sizes?: unknown; removedSizeIds?: unknown };
  const parsedSizes = parseSizes(input.sizes, parsed.data);
  if (parsedSizes.error !== undefined) {
    return NextResponse.json({ error: parsedSizes.error }, { status: 400 });
  }
  const removedSizeIds = Array.isArray(input.removedSizeIds)
    ? input.removedSizeIds.map(String).filter(Boolean)
    : [];
  const touchesSizes = parsedSizes.sizes.length > 0 || removedSizeIds.length > 0;
  if (touchesSizes && !(await loadSizeGroups(db))) {
    return NextResponse.json({ error: SIZES_NOT_READY }, { status: 409 });
  }

  const resolved = await resolveProductBrand(db, parsed.data);
  const payload = {
    ...stripBrandName(parsed.data),
    brand_id: resolved.brand_id,
  };

  let { data, error } = await db
    .from("products")
    .update(payload)
    .eq("id", id)
    .select(PRODUCT_SELECT)
    .single();

  if (error && /brand_id/i.test(error.message)) {
    const { brand_id: _brand, ...withoutBrand } = payload;
    void _brand;
    const retry = await db
      .from("products")
      .update(withoutBrand)
      .eq("id", id)
      .select(PRODUCT_SELECT_NO_BRAND)
      .single();
    data = retry.data as typeof data;
    error = retry.error;
  }

  if (error && /(status|badges|custom_note)/i.test(error.message)) {
    const {
      status: _s,
      badges: _b,
      custom_note: _c,
      brand_id: _brand,
      ...withoutOptional
    } = payload;
    void _s;
    void _b;
    void _c;
    void _brand;
    const retry = await db
      .from("products")
      .update(withoutOptional)
      .eq("id", id)
      .select(PRODUCT_SELECT_BASE)
      .single();
    data = retry.data as typeof data;
    error = retry.error;
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const sizesError = touchesSizes
    ? await syncSizes(db, id, payload, parsedSizes.sizes, removedSizeIds)
    : null;
  bustCatalogCache();
  return NextResponse.json({ product: data, sizesError });
}

/** Soft Delete (Papierkorb) / Wiederherstellen */
export async function PATCH(request: Request, { params }: RouteParams) {
  const auth = await requireStaff();
  if (isAuthError(auth)) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = staffDataClient(auth.supabase);
  const { id } = await params;
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Ungültiges JSON" }, { status: 400 });
  }

  const parsed = parseJsonBody(productArchiveSchema, raw);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  // Minimaler Select (id, deleted_at) — unabhängig von optionalen Spalten wie
  // badges/custom_note/status, damit Soft-Delete auf jeder DB funktioniert.
  const { data, error } = await db
    .from("products")
    .update({
      deleted_at: parsed.data.archived ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .select("id, deleted_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  bustCatalogCache();
  return NextResponse.json({ product: data });
}

/**
 * Endgültiges Löschen — nur wenn bereits im Papierkorb (deleted_at gesetzt).
 */
// Endgültig löschen nur für Admins (Inhaber-Entscheidung 2026-10-26); Mitarbeiter archivieren/deaktivieren.
export async function DELETE(_request: Request, { params }: RouteParams) {
  const auth = await requireAdmin();
  if (isAuthError(auth)) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = staffDataClient(auth.supabase);
  const { id } = await params;

  const { data: existing, error: findErr } = await db
    .from("products")
    .select("id, deleted_at, name_de, name_ar")
    .eq("id", id)
    .maybeSingle();

  if (findErr) {
    return NextResponse.json({ error: findErr.message }, { status: 500 });
  }
  if (!existing) {
    return NextResponse.json({ error: "Produkt nicht gefunden" }, { status: 404 });
  }
  if (!existing.deleted_at) {
    return NextResponse.json(
      {
        error:
          "Zuerst in den Papierkorb verschieben. Endgültiges Löschen nur aus dem Papierkorb.",
      },
      { status: 400 }
    );
  }

  const { error } = await db.from("products").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  bustCatalogCache();
  return NextResponse.json({ success: true, id });
}
