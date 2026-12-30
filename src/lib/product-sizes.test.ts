import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { attachSizes, collapseSizes, parseSizes, sizeLabel } from "./product-sizes";
import { productTitle } from "./shop-i18n";
import type { Product } from "@/types";

const product = (id: string, weight: number, price: number, stock = 5) =>
  ({ id, name: "زعتر", nameDe: "Zaatar", price, stock, inStock: stock > 0, weightValue: weight, weightUnit: "g", discountPercent: 0, maxOrderQuantity: null }) as Product;

describe("product sizes", () => {
  const catalog = attachSizes(
    [product("c", 200, 7), product("x", 500, 1), product("a", 50, 2, 0), product("b", 100, 4)],
    { a: "G", b: "G", c: "G", x: "solo" }
  );

  it("attaches all sizes sorted from small to large, but not to single products", () => {
    assert.deepEqual(catalog[0].sizeOptions?.map((s) => s.id), ["a", "b", "c"]);
    assert.equal(catalog[1].sizeOptions, undefined);
  });

  it("shows one card per group: the cheapest size in stock", () => {
    assert.deepEqual(collapseSizes(catalog).map((p) => p.id), ["b", "x"]);
  });

  it("names the chosen size in cart, message and invoice lines", () => {
    assert.equal(productTitle("de", catalog[3]), "Zaatar – 100 g");
    assert.equal(productTitle("ar", catalog[3]), "زعتر – 100 غ");
    assert.equal(productTitle("de", catalog[1]), "Zaatar");
    assert.equal(sizeLabel("de", { weightValue: 1.5, weightUnit: "kg" }), "1,5 kg");
  });

  it("validates sizes and rejects duplicates across units", () => {
    const main = { weight_value: 50, weight_unit: "g" };
    assert.equal(parseSizes(undefined, main).sizes?.length, 0);
    const ok = parseSizes([{ weight_value: "100", weight_unit: "g", price: "4,50", stock_quantity: "" }], main);
    assert.equal(ok.sizes?.[0].price, 4.5);
    assert.equal(ok.sizes?.[0].stock_quantity, 0);
    assert.match(parseSizes([{ weight_value: "0.05", weight_unit: "kg", price: "4" }], main).error ?? "", /doppelt/);
    assert.match(parseSizes([{ weight_value: "100", price: "0" }], main).error ?? "", /Preis/);
    assert.match(parseSizes([{ weight_value: "", price: "3" }], main).error ?? "", /Füllmenge/);
    assert.match(parseSizes([{ weight_value: "100", price: "3" }], { weight_value: null, weight_unit: "g" }).error ?? "", /ersten Größe/);
  });
});
