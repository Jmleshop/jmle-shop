import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductCreateInput } from "@/lib/validations/product";
import { nextProductNumber } from "@/lib/product-numbers";
import type { SizeInput } from "@/lib/product-sizes";

export const SIZES_NOT_READY =
  "Größen sind in der Datenbank noch nicht eingerichtet (Migration 20261230180000_product_sizes).";

/** Zuordnung Produkt → Gruppe; null, solange die Spalte size_group fehlt. */
export async function loadSizeGroups(db: SupabaseClient): Promise<Record<string, string> | null> {
  const { data, error } = await db
    .from("products")
    .select("id, size_group")
    .not("size_group", "is", null);
  if (error) return null;
  return Object.fromEntries((data ?? []).map((row) => [String(row.id), String(row.size_group)]));
}

/**
 * Speichert die weiteren Größen eines Produkts. Name, Bilder, Kategorie usw.
 * kommen vom Hauptprodukt; Preis, Gewicht, Bestand und Barcode sind je Größe eigen.
 * Entfernte Größen landen im Papierkorb. Rückgabe: Fehlermeldung oder null.
 */
export async function syncSizes(
  db: SupabaseClient,
  mainId: string,
  main: Omit<ProductCreateInput, "brand_name">,
  sizes: SizeInput[],
  removedIds: string[]
): Promise<string | null> {
  const own = await db.from("products").select("size_group").eq("id", mainId).single();
  if (own.error) return own.error.message;
  let group = own.data.size_group as string | null;
  if (!group && !sizes.length) return null;
  if (!group) {
    group = crypto.randomUUID();
    const { error } = await db.from("products").update({ size_group: group }).eq("id", mainId);
    if (error) return error.message;
  }

  const shared = {
    name_ar: main.name_ar,
    name_de: main.name_de,
    description: main.description,
    currency: main.currency,
    category_id: main.category_id,
    brand_id: main.brand_id,
    image: main.image,
    images: main.images,
    ingredients: main.ingredients,
    allergens: main.allergens,
    origin_country: main.origin_country,
    best_before_note: main.best_before_note,
    vat_rate: main.vat_rate,
    discount_percent: main.discount_percent,
    max_order_quantity: main.max_order_quantity,
    status: main.status,
    badges: main.badges,
    custom_note: main.custom_note,
  };

  // Gruppenfilter: fremde Produkt-IDs aus dem Browser werden nie verändert.
  for (const { id, ...values } of sizes.filter((s) => s.id)) {
    const { data, error } = await db
      .from("products")
      .update({ ...shared, ...values })
      .eq("id", id!)
      .eq("size_group", group)
      .select("id");
    if (error) return error.message;
    if (!data?.length) return "Eine Größe wurde inzwischen gelöscht. Bitte neu laden.";
  }

  const added = sizes.filter((s) => !s.id);
  if (added.length) {
    const numbers = await db.from("products").select("product_number");
    if (numbers.error) return numbers.error.message;
    const used = (numbers.data ?? []).map((row) => row.product_number as string | null);
    const rows = added.map(({ id: _id, ...values }) => {
      void _id;
      const product_number = nextProductNumber(used);
      used.push(product_number);
      return { ...shared, ...values, product_number, size_group: group };
    });
    const { error } = await db.from("products").insert(rows);
    if (error) return error.message;
  }

  const removed = removedIds.filter((id) => id !== mainId && !sizes.some((s) => s.id === id));
  if (removed.length) {
    const { error } = await db
      .from("products")
      .update({ deleted_at: new Date().toISOString() })
      .in("id", removed)
      .eq("size_group", group);
    if (error) return error.message;
  }
  return null;
}
