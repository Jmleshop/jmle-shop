import type { Product, ProductSizeOption } from "@/types";

/** Höchstzahl weiterer Größen je Produkt. */
export const MAX_EXTRA_SIZES = 11;

const UNIT_AR: Record<string, string> = {
  g: "غ",
  kg: "كغ",
  ml: "مل",
  l: "ل",
  "stück": "قطعة",
  stk: "قطعة",
  pcs: "قطعة",
};
const UNIT_DE: Record<string, string> = { "stück": "Stück", stk: "Stück", pcs: "Stück" };

type Weighted = { weightValue?: number | null; weightUnit?: string | null };

/** „50 g“ bzw. „50 غ“ — leer, wenn kein Gewicht hinterlegt ist. */
export function sizeLabel(lang: "ar" | "de", item: Weighted): string {
  if (item.weightValue == null) return "";
  const unit = (item.weightUnit || "g").toLowerCase();
  const value = Number(item.weightValue).toLocaleString("de-DE", { maximumFractionDigits: 3 });
  return `${value} ${(lang === "de" ? UNIT_DE : UNIT_AR)[unit] ?? unit}`;
}

/** Vergleichswert: 1 kg und 1000 g sind dieselbe Größe. */
function sizeKey(value: number, unit: string): string {
  const u = unit.toLowerCase();
  if (u === "kg") return `g:${value * 1000}`;
  if (u === "l") return `ml:${value * 1000}`;
  return `${u}:${value}`;
}

function sizeOrder(item: Weighted): number {
  const u = (item.weightUnit || "g").toLowerCase();
  return Number(item.weightValue ?? 0) * (u === "kg" || u === "l" ? 1000 : 1);
}

/** Hängt jedem Produkt einer Gruppe alle wählbaren Größen an (klein → groß). */
export function attachSizes(products: Product[], groups: Record<string, string>): Product[] {
  const byGroup = new Map<string, Product[]>();
  for (const p of products) {
    const group = groups[p.id];
    if (!group) continue;
    byGroup.set(group, [...(byGroup.get(group) ?? []), p]);
  }
  return products.map((p) => {
    const members = byGroup.get(groups[p.id] ?? "");
    if (!members || members.length < 2) return p;
    const sizeOptions: ProductSizeOption[] = [...members]
      .sort((a, b) => sizeOrder(a) - sizeOrder(b))
      .map((m) => ({
        id: m.id,
        price: m.price,
        originalPrice: m.originalPrice,
        discountPercent: m.discountPercent,
        stock: m.stock,
        inStock: m.inStock,
        weightValue: m.weightValue,
        weightUnit: m.weightUnit,
        grossWeightValue: m.grossWeightValue,
        grossWeightUnit: m.grossWeightUnit,
        barcode: m.barcode,
        maxOrderQuantity: m.maxOrderQuantity,
      }));
    return { ...p, sizeGroup: groups[p.id], sizeOptions };
  });
}

/** Listen zeigen je Gruppe nur eine Karte: die günstigste lieferbare Größe. */
export function collapseSizes(products: Product[]): Product[] {
  const best = new Map<string, Product>();
  for (const p of products) {
    if (!p.sizeGroup) continue;
    const current = best.get(p.sizeGroup);
    const better =
      !current ||
      (p.inStock && !current.inStock) ||
      (p.inStock === current.inStock && p.price < current.price);
    if (better) best.set(p.sizeGroup, p);
  }
  if (!best.size) return products;
  const shown = new Set<string>();
  const out: Product[] = [];
  for (const p of products) {
    if (!p.sizeGroup) out.push(p);
    else if (!shown.has(p.sizeGroup)) {
      shown.add(p.sizeGroup);
      out.push(best.get(p.sizeGroup)!);
    }
  }
  return out;
}

export type SizeInput = {
  id: string | null;
  weight_value: number;
  weight_unit: string;
  price: number;
  stock_quantity: number;
  barcode: string | null;
};

const UNITS = new Set(["g", "kg", "ml", "l", "stück"]);

function toNumber(raw: unknown): number {
  if (raw === "" || raw == null) return NaN;
  return typeof raw === "number" ? raw : Number(String(raw).replace(",", "."));
}

/** Prüft die weiteren Größen aus dem Admin-Formular. */
export function parseSizes(
  raw: unknown,
  main: { weight_value: number | null; weight_unit: string }
): { sizes: SizeInput[]; error?: undefined } | { error: string; sizes?: undefined } {
  if (raw == null) return { sizes: [] };
  if (!Array.isArray(raw)) return { error: "Größen sind ungültig" };
  if (!raw.length) return { sizes: [] };
  if (raw.length > MAX_EXTRA_SIZES) return { error: `Höchstens ${MAX_EXTRA_SIZES} weitere Größen` };
  if (!main.weight_value || main.weight_value <= 0) {
    return { error: "Bitte zuerst die Füllmenge der ersten Größe eintragen" };
  }
  const seen = new Set([sizeKey(main.weight_value, main.weight_unit)]);
  const sizes: SizeInput[] = [];
  for (const entry of raw) {
    const row = (entry ?? {}) as Record<string, unknown>;
    const weight_value = toNumber(row.weight_value);
    const price = toNumber(row.price);
    const stock = row.stock_quantity === "" || row.stock_quantity == null ? 0 : toNumber(row.stock_quantity);
    const unit = String(row.weight_unit ?? "g").trim().toLowerCase();
    const weight_unit = UNITS.has(unit) ? unit : "g";
    if (!(weight_value > 0) || !Number.isFinite(weight_value)) return { error: "Jede Größe braucht eine Füllmenge" };
    if (!(price > 0) || !Number.isFinite(price)) return { error: "Jede Größe braucht einen Preis über 0" };
    if (!Number.isFinite(stock) || stock < 0) return { error: "Der Bestand einer Größe ist ungültig" };
    const key = sizeKey(weight_value, weight_unit);
    if (seen.has(key)) return { error: `Die Größe ${weight_value} ${weight_unit} ist doppelt` };
    seen.add(key);
    sizes.push({
      id: String(row.id ?? "").trim() || null,
      weight_value,
      weight_unit,
      price,
      stock_quantity: Math.min(1_000_000, Math.floor(stock)),
      barcode: String(row.barcode ?? "").trim() || null,
    });
  }
  return { sizes };
}
