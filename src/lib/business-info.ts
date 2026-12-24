import { SHOP_PHONE_DISPLAY } from "@/lib/whatsapp-order";

/**
 * Öffentliche Unternehmensdaten für Impressum, Datenschutz, Footer, PDFs und JSON-LD.
 * Das sind nur die Standardwerte: Inhaber, Anschrift, Steuernummern und Social-Media-Konten
 * pflegt der Admin unter „Site-Einstellungen“ (site_settings → site.business).
 * Felder mit `null` werden auf der Seite sichtbar als Platzhalter markiert.
 */
export const BUSINESS_INFO = {
  legalName: "jmle",
  /** Verantwortliche Person (Impressum / § 18 MStV) */
  ownerName: null as string | null,
  streetAddress: null as string | null,
  postalCode: null as string | null,
  addressLocality: null as string | null,
  addressCountry: "DE",
  telephone: "+49-174-9500391",
  telephoneDisplay: SHOP_PHONE_DISPLAY,
  email: "info@jmle.de",
  /** USt-IdNr. — später als zentrale Admin-Einstellung */
  vatId: null as string | null,
  /** Steuernummer vom Finanzamt — Pflicht auf Rechnungen, wenn keine USt-IdNr. vorliegt */
  taxNumber: null as string | null,
  instagram: null as string | null,
  tiktok: null as string | null,
  facebook: null as string | null,
  priceRange: "€€",
  /** Lat/Lng optional — weglassen wenn unbekannt */
  geo: null as null | { latitude: number; longitude: number },
  openingHours: ["Mo-Sa 09:00-18:00"],
  sameAs: [] as string[],
};

export type BusinessInfo = typeof BUSINESS_INFO;

export const SOCIAL_NETWORKS = ["instagram", "tiktok", "facebook"] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

const TEXT_FIELDS = [
  "ownerName",
  "streetAddress",
  "postalCode",
  "addressLocality",
  "vatId",
  "taxNumber",
] as const;

/** Im Admin pflegbare Felder (alle öffentlich sichtbar: Impressum, Rechnung, Footer). */
export type BusinessSettings = Partial<
  Record<(typeof TEXT_FIELDS)[number] | SocialNetwork, string>
>;

const SOCIAL_BASE: Record<SocialNetwork, { hosts: string[]; url: (name: string) => string }> = {
  instagram: { hosts: ["instagram.com"], url: (n) => `https://www.instagram.com/${n}` },
  tiktok: { hosts: ["tiktok.com"], url: (n) => `https://www.tiktok.com/@${n}` },
  facebook: { hosts: ["facebook.com", "fb.com", "fb.me"], url: (n) => `https://www.facebook.com/${n}` },
};

/** Link oder Kontoname („@jmle“) → sichere https-Adresse des Netzwerks; sonst null. */
export function normalizeSocialUrl(network: SocialNetwork, raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.trim();
  if (!text || text.length > 200) return null;
  const { hosts, url } = SOCIAL_BASE[network];
  const isDomain = hosts.some((h) => text.toLowerCase().includes(h));
  if (!isDomain) {
    const name = text.replace(/^@/, "");
    return /^[A-Za-z0-9._-]{1,80}$/.test(name) ? url(name) : null;
  }
  try {
    const parsed = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    const host = parsed.hostname.toLowerCase();
    if (!hosts.some((h) => host === h || host.endsWith(`.${h}`))) return null;
    parsed.protocol = "https:";
    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeBusinessSettings(raw: unknown): BusinessSettings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const input = raw as Record<string, unknown>;
  const out: BusinessSettings = {};
  for (const field of TEXT_FIELDS) {
    const value = input[field];
    if (typeof value === "string" && value.trim()) out[field] = value.trim().slice(0, 120);
  }
  for (const network of SOCIAL_NETWORKS) {
    const url = normalizeSocialUrl(network, input[network]);
    if (url) out[network] = url;
  }
  return out;
}

/** Standardwerte + Angaben aus den Site-Einstellungen. */
export function resolveBusinessInfo(settings?: unknown): BusinessInfo {
  const info: BusinessInfo = { ...BUSINESS_INFO, ...sanitizeBusinessSettings(settings) };
  info.sameAs = SOCIAL_NETWORKS.map((n) => info[n]).filter((u): u is string => Boolean(u));
  return info;
}

export function hasBusinessAddress(info: BusinessInfo = BUSINESS_INFO): boolean {
  return Boolean(info.streetAddress && info.postalCode && info.addressLocality);
}

/** Einzeilige Anschrift, z. B. für PDFs; leer, solange sie fehlt. */
export function businessAddressLine(info: BusinessInfo = BUSINESS_INFO): string {
  if (!hasBusinessAddress(info)) return "";
  return `${info.streetAddress}, ${info.postalCode} ${info.addressLocality}`;
}

/** Pflichtangaben des Verkäufers auf Rechnungen (§ 14 UStG), die noch fehlen. */
export function missingInvoiceFields(info: BusinessInfo): string[] {
  const missing: string[] = [];
  if (!info.ownerName) missing.push("Name des Inhabers");
  if (!hasBusinessAddress(info)) missing.push("Anschrift");
  if (!info.vatId && !info.taxNumber) missing.push("Steuernummer oder USt-IdNr.");
  return missing;
}
