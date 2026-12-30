import { NextResponse } from "next/server";
import { checkDeliveryArea } from "@/lib/delivery-area";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/admin";
import { getProductsByIdsAsync } from "@/lib/catalog-server";
import { shippingLine, summarizeLines, type InquiryLine } from "@/lib/inquiry";
import { productTitle } from "@/lib/shop-i18n";
import { estimateShippingByWeight, productShippingGrams } from "@/lib/shipping";

// Name, Preis und MwSt. aus dem Browser werden ignoriert — maßgeblich ist der Katalog.
const lineSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive().max(9999),
});

const bodySchema = z.object({
  channel: z.enum(["whatsapp", "callback", "delivery"]),
  // Längen begrenzen: öffentliches Formular, Daten landen in Admin-Rechnungen.
  firstName: z.string().trim().min(1).max(80).optional(),
  lastName: z.string().trim().min(1).max(80).optional(),
  phone: z.string().trim().min(6).max(30).regex(/^[+\d\s()\/-]+$/),
  email: z.string().trim().max(120).email().optional().or(z.literal("")),
  street: z.string().trim().max(160).optional(),
  postalCode: z.string().trim().max(10).optional(),
  city: z.string().trim().max(80).optional(),
  company: z.string().trim().max(120).optional(),
  note: z.string().trim().max(500).optional(),
  items: z.array(lineSchema).min(1).max(100),
});

// Fehlermeldungen auf Arabisch: Sie erscheinen direkt im Warenkorb der Kunden.
export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "يرجى التحقق من الحقول المطلوبة." }, { status: 400 });
  }

  const data = parsed.data;
  if ((data.channel === "callback" || data.channel === "delivery") && (!data.firstName || !data.lastName)) {
    return NextResponse.json({ error: "الاسم الأول واسم العائلة مطلوبان." }, { status: 400 });
  }
  if (data.channel === "delivery" && (!data.street || !data.postalCode || !data.city)) {
    return NextResponse.json({ error: "يرجى إدخال عنوان توصيل صحيح." }, { status: 400 });
  }
  if (data.channel === "delivery") {
    // Liefergebiet serverseitig erneut prüfen — nicht nur dem Browser vertrauen
    const area = await checkDeliveryArea(`${data.postalCode} ${data.city}`);
    if (area.status !== "ok") {
      return NextResponse.json(
        { error: "هذا العنوان خارج منطقة التوصيل لدينا." },
        { status: 400 }
      );
    }
  }

  const products = await getProductsByIdsAsync(data.items.map((item) => item.productId));
  const productMap = new Map(products.map((p) => [p.id, p]));
  const items: InquiryLine[] = [];
  let grams = 0;
  for (const item of data.items) {
    const product = productMap.get(item.productId);
    if (!product) {
      return NextResponse.json(
        { error: "أحد المنتجات في السلة لم يعد متوفراً. يرجى مراجعة السلة." },
        { status: 400 }
      );
    }
    grams += productShippingGrams(product) * item.quantity;
    items.push({
      productId: product.id,
      name: productTitle("de", product),
      quantity: item.quantity,
      unitPrice: product.price,
      vatRate: product.vatRate,
    });
  }
  // Versand wie im Warenkorb berechnen, damit Kunde und Shop denselben Gesamtbetrag sehen.
  items.push(...shippingLine(estimateShippingByWeight(summarizeLines(items).total, grams)));
  const totals = summarizeLines(items);

  try {
    const supabase = createServiceClient();
    const record = {
      channel: data.channel,
      status: "open",
      first_name: data.firstName || null,
      last_name: data.lastName || null,
      phone: data.phone,
      email: data.email || null,
      street: data.street || null,
      postal_code: data.postalCode || null,
      city: data.city || null,
      items,
      subtotal: totals.subtotal,
      vat_amount: totals.vat,
      total: totals.total,
    };
    const insert = (extra: Record<string, unknown>) =>
      supabase.from("inquiries").insert({ ...record, ...extra }).select("id").single();
    let { data: row, error } = await insert({
      company: data.company || null,
      customer_note: data.note || null,
    });
    if (error?.code === "PGRST204") {
      // Spalten company/customer_note fehlen noch → Angaben nicht verlieren
      const notes = [
        data.company ? `Geschäft: ${data.company}` : "",
        data.note ? `Hinweis des Kunden: ${data.note}` : "",
      ].filter(Boolean).join("\n");
      ({ data: row, error } = await insert({ notes: notes || null }));
    }

    if (error || !row) {
      // Interne DB-Meldungen nur ins Server-Log, nicht an Kunden.
      console.error("[inquiries] insert failed:", error?.message);
      return NextResponse.json({ error: "تعذّر حفظ الطلب. يرجى المحاولة مرة أخرى." }, { status: 500 });
    }
    return NextResponse.json({ id: row.id });
  } catch (error) {
    console.error("[inquiries] failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "تعذّر حفظ الطلب. يرجى المحاولة مرة أخرى." }, { status: 500 });
  }
}
