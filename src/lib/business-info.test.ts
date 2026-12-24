import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { missingInvoiceFields, normalizeSocialUrl, resolveBusinessInfo } from "./business-info";

describe("normalizeSocialUrl", () => {
  it("accepts handles and links", () => {
    assert.equal(normalizeSocialUrl("instagram", "@jmle.shop"), "https://www.instagram.com/jmle.shop");
    assert.equal(normalizeSocialUrl("tiktok", "jmle"), "https://www.tiktok.com/@jmle");
    assert.equal(normalizeSocialUrl("facebook", "facebook.com/jmle"), "https://facebook.com/jmle");
    assert.equal(normalizeSocialUrl("tiktok", "http://vm.tiktok.com/x"), "https://vm.tiktok.com/x");
  });
  it("rejects foreign hosts and scripts", () => {
    assert.equal(normalizeSocialUrl("instagram", "https://evil.example/instagram.com"), null);
    assert.equal(normalizeSocialUrl("instagram", "https://instagram.com.evil.example/x"), null);
    assert.equal(normalizeSocialUrl("facebook", "javascript:alert(1)//facebook.com"), null);
    assert.equal(normalizeSocialUrl("facebook", ""), null);
  });
});

describe("resolveBusinessInfo", () => {
  it("merges settings and lists what an invoice still needs", () => {
    assert.equal(missingInvoiceFields(resolveBusinessInfo()).length, 3);
    const info = resolveBusinessInfo({
      ownerName: "Test",
      streetAddress: "Testweg 1",
      postalCode: "71032",
      addressLocality: "Böblingen",
      taxNumber: "1",
      tiktok: "@jmle",
      legalName: "darf nicht überschrieben werden",
    });
    assert.deepEqual(missingInvoiceFields(info), []);
    assert.equal(info.legalName, "jmle");
    assert.deepEqual(info.sameAs, ["https://www.tiktok.com/@jmle"]);
  });
});
