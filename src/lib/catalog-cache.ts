import { revalidateTag } from "next/cache";

/** Shop zeigt Produktänderungen sofort statt erst nach Ablauf des Caches. */
export function bustCatalogCache() {
  try {
    revalidateTag("catalog");
    revalidateTag("products");
  } catch {
    /* ignore */
  }
}
