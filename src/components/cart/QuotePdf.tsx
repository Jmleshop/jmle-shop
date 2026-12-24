"use client";

import { Font, pdf } from "@react-pdf/renderer";

import { OrderPdfDocument, type OrderPdfInput } from "@/components/cart/OrderPdf";
import { BUSINESS_INFO, type BusinessInfo } from "@/lib/business-info";

let cairoReady = false;

/** Cairo aus /public/fonts enthält arabische und lateinische Zeichen. */
function ensureCairo() {
  if (cairoReady || typeof window === "undefined") return;
  const origin = window.location.origin;
  Font.register({
    family: "Cairo",
    fonts: [
      { src: `${origin}/fonts/Cairo-Regular.ttf`, fontWeight: 400 },
      { src: `${origin}/fonts/Cairo-Bold.ttf`, fontWeight: 700 },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
  cairoReady = true;
}

function fileName(input: OrderPdfInput): string {
  switch (input.kind) {
    case "invoice":
      return `${input.invoiceNumber || "rechnung-entwurf"}.pdf`;
    case "packing":
      return `packliste-${input.protocol}.pdf`;
    case "delivery":
      return "lieferanfrage-jmle.pdf";
    default:
      return "preisvorschlag-jmle.pdf";
  }
}

export async function downloadQuotePdf(input: OrderPdfInput, business: BusinessInfo = BUSINESS_INFO) {
  ensureCairo();
  const blob = await pdf(<OrderPdfDocument input={input} business={business} />).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName(input);
  a.click();
  URL.revokeObjectURL(url);
}
