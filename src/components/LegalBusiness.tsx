import { resolveBusinessInfo } from "@/lib/business-info";
import { getSiteConfigAsync } from "@/lib/catalog-server";

/** Firmendaten inkl. der im Admin gepflegten Angaben. */
export async function getBusinessInfo() {
  return resolveBusinessInfo((await getSiteConfigAsync()).business);
}

/** Sichtbare Markierung für Angaben, die der Inhaber noch nachliefert. */
export function Missing({ what }: { what: string }) {
  return (
    <mark className="rounded bg-yellow-200 px-1 text-gray-900">[{what} — wird noch ergänzt]</mark>
  );
}

/** Anschrift aus den Firmendaten, mehrzeilig; fehlt sie, erscheint ein Platzhalter. */
export async function BusinessAddress() {
  const { streetAddress, postalCode, addressLocality } = await getBusinessInfo();
  if (!streetAddress || !postalCode || !addressLocality) return <Missing what="Anschrift" />;
  return (
    <>
      {streetAddress}
      <br />
      {postalCode} {addressLocality}
    </>
  );
}

/** Anschrift einzeilig für Fließtext. */
export async function BusinessAddressInline() {
  const { streetAddress, postalCode, addressLocality } = await getBusinessInfo();
  if (!streetAddress || !postalCode || !addressLocality) return <Missing what="Anschrift" />;
  return <>{`${streetAddress}, ${postalCode} ${addressLocality}`}</>;
}
