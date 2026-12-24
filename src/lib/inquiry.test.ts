import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizeInquiryLines, shippingLine, summarizeLines, vatBreakdown } from "./inquiry";

describe("sanitizeInquiryLines", () => {
  it("returns null for non-arrays", () => {
    assert.equal(sanitizeInquiryLines(undefined), null);
    assert.equal(sanitizeInquiryLines({}), null);
  });

  it("drops invalid lines and clamps values", () => {
    const lines = sanitizeInquiryLines([
      { productId: "p1", name: "رز", quantity: 2.7, unitPrice: 1.005, vatRate: 7 },
      { productId: "p2", name: "x", quantity: -1, unitPrice: 2, vatRate: 19 },
      { productId: "p3", name: "", quantity: 1, unitPrice: 2, vatRate: 19 },
      { productId: "p4", name: "y", quantity: 50000, unitPrice: 3, vatRate: 12 },
      "junk",
    ]);
    assert.deepEqual(lines, [
      { productId: "p1", name: "رز", quantity: 2, unitPrice: 1, vatRate: 7 },
      { productId: "p4", name: "y", quantity: 9999, unitPrice: 3, vatRate: 19 },
    ]);
  });

  it("feeds summarizeLines with clean numbers", () => {
    const lines = sanitizeInquiryLines([{ productId: "a", name: "a", quantity: "3", unitPrice: "2.5", vatRate: 19 }]);
    assert.equal(summarizeLines(lines ?? []).total, 7.5);
  });
});

describe("vatBreakdown", () => {
  it("splits VAT per rate and matches the total", () => {
    const lines = [
      { productId: "a", name: "a", quantity: 3, unitPrice: 3.33, vatRate: 7 },
      { productId: "b", name: "b", quantity: 1, unitPrice: 2, vatRate: 0 },
      ...shippingLine(4.9),
    ];
    const parts = vatBreakdown(lines);
    assert.deepEqual(parts.map((p) => p.rate), [0, 7, 19]);
    assert.equal(parts[0].vat, 0);
    assert.deepEqual(parts[1], { rate: 7, net: 9.34, vat: 0.65, gross: 9.99 });
    assert.deepEqual(parts[2], { rate: 19, net: 4.12, vat: 0.78, gross: 4.9 });
    assert.equal(summarizeLines(lines).total, 16.89);
    assert.equal(summarizeLines(lines).vat, 1.43);
  });
  it("adds no shipping line when delivery is free", () => {
    assert.deepEqual(shippingLine(0), []);
  });
});
