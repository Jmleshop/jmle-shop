import type { downloadQuotePdf as Download } from "@/components/cart/QuotePdf";

/** @react-pdf wiegt rund 450 kB — erst laden, wenn wirklich ein PDF erstellt wird. */
export async function downloadQuotePdf(...args: Parameters<typeof Download>): Promise<void> {
  const mod = await import("@/components/cart/QuotePdf");
  return mod.downloadQuotePdf(...args);
}
