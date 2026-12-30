"use client";

import { Plus, Trash2 } from "lucide-react";
import { useAdminI18n } from "@/components/admin/AdminI18n";
import { MAX_EXTRA_SIZES } from "@/lib/product-sizes";

export type SizeRow = {
  /** Nur für die Anzeige-Reihenfolge */
  key: string;
  id: string | null;
  weight_value: string;
  weight_unit: string;
  price: string;
  stock_quantity: string;
  barcode: string;
};

export function newSizeRow(unit = "g"): SizeRow {
  return {
    key: crypto.randomUUID(),
    id: null,
    weight_value: "",
    weight_unit: unit,
    price: "",
    stock_quantity: "",
    barcode: "",
  };
}

const UNITS: Array<[string, string]> = [["g", "g"], ["kg", "kg"], ["ml", "ml"], ["l", "l"], ["stück", "Stück"]];

/** Weitere Größen eines Produkts, jede mit eigenem Preis und Bestand. */
export default function ProductSizesField({
  rows,
  ready,
  firstSize,
  onChange,
  onRemoveSaved,
}: {
  rows: SizeRow[];
  ready: boolean;
  /** Beschriftung der ersten Größe, z. B. „50 g · 2,50 €“; leer = Füllmenge fehlt */
  firstSize: string;
  onChange: (update: (rows: SizeRow[]) => SizeRow[]) => void;
  onRemoveSaved: (id: string) => void;
}) {
  const { t } = useAdminI18n();
  const patch = (key: string, values: Partial<SizeRow>) =>
    onChange((list) => list.map((row) => (row.key === key ? { ...row, ...values } : row)));

  return (
    <fieldset className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/40 p-3">
      <legend className="px-1 text-sm font-medium">{t("sizesTitle")}</legend>
      <p className="text-xs leading-relaxed text-gray-600">{ready ? t("sizesHint") : t("sizesNotReady")}</p>
      {ready && (
        <>
          <p className="text-sm">
            <span className="text-gray-500">{t("sizesFirst")}: </span>
            <strong>{firstSize || t("sizesFirstMissing")}</strong>
          </p>
          {rows.map((row) => (
            <div key={row.key} className="grid grid-cols-2 items-end gap-2 rounded-xl border border-orange-100 bg-white p-3 sm:grid-cols-[1fr_5.5rem_1fr_1fr_auto]">
              <label className="text-xs text-gray-600">
                {t("weightNetQty")} *
                <input required type="number" min="0" step="any" className="input-field mt-1" placeholder="100" value={row.weight_value} onChange={(e) => patch(row.key, { weight_value: e.target.value })} />
              </label>
              <label className="text-xs text-gray-600">
                {t("weightUnitLabel")}
                <select className="input-field mt-1" value={row.weight_unit} onChange={(e) => patch(row.key, { weight_unit: e.target.value })}>
                  {UNITS.map(([value, text]) => (
                    <option key={value} value={value}>{text}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-gray-600">
                {t("price")} *
                <input required type="number" min="0.01" step="0.01" className="input-field mt-1" value={row.price} onChange={(e) => patch(row.key, { price: e.target.value })} />
              </label>
              <label className="text-xs text-gray-600">
                {t("stock")}
                <input type="number" min="0" step="1" className="input-field mt-1" placeholder="0" value={row.stock_quantity} onChange={(e) => patch(row.key, { stock_quantity: e.target.value })} />
              </label>
              <button
                type="button"
                className="col-span-2 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl text-red-600 hover:bg-red-50 sm:col-span-1"
                aria-label={t("sizesRemove")}
                onClick={() => {
                  if (row.id) {
                    if (!confirm(t("sizesRemoveConfirm"))) return;
                    onRemoveSaved(row.id);
                  }
                  onChange((list) => list.filter((entry) => entry.key !== row.key));
                }}
              >
                <Trash2 size={18} aria-hidden />
                <span className="text-sm sm:hidden">{t("sizesRemove")}</span>
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={rows.length >= MAX_EXTRA_SIZES}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-brand-orange px-4 text-sm font-medium text-brand-orange hover:bg-orange-50 disabled:opacity-50"
            onClick={() => onChange((list) => [...list, newSizeRow(list.at(-1)?.weight_unit)])}
          >
            <Plus size={16} aria-hidden />
            {t("sizesAdd")}
          </button>
        </>
      )}
    </fieldset>
  );
}
