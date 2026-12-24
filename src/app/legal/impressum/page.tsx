import type { Metadata } from "next";
import LegalLayout from "@/components/LegalLayout";
import { BusinessAddress, Missing, getBusinessInfo } from "@/components/LegalBusiness";

export const metadata: Metadata = { title: "Impressum (بيانات الناشر) | jmle" };

export default async function ImpressumPage() {
  const business = await getBusinessInfo();
  return (
    <LegalLayout title="Impressum">
      <section className="space-y-4 text-sm leading-relaxed text-gray-700">
        <h2 className="text-lg font-medium text-luxury-black">
          Angaben gemäß § 5 DDG
        </h2>
        <p>
          {business.legalName}
          <br />
          {business.ownerName ?? <Missing what="Name des Inhabers" />}
          <br />
          <BusinessAddress />
          <br />
          Deutschland
        </p>

        <h2 className="text-lg font-medium text-luxury-black pt-4">Kontakt</h2>
        <p>
          Telefon: {business.telephoneDisplay}
          <br />
          E-Mail: {business.email}
        </p>

        <h2 className="text-lg font-medium text-luxury-black pt-4">
          Umsatzsteuer-ID
        </h2>
        <p>
          Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz:
          <br />
          {business.vatId ?? <Missing what="USt-IdNr." />}
          {business.taxNumber && (
            <>
              <br />
              Steuernummer: {business.taxNumber}
            </>
          )}
        </p>

        <h2 className="text-lg font-medium text-luxury-black pt-4">
          Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV
        </h2>
        <p>
          {business.ownerName ?? <Missing what="Name des Verantwortlichen" />}
          <br />
          <BusinessAddress />
        </p>

        <p className="text-xs text-gray-600 pt-6">
          Entwurf: Die gelb markierten Angaben werden noch ergänzt. Der Text wird vor dem
          endgültigen Einsatz rechtlich geprüft.
        </p>
      </section>
    </LegalLayout>
  );
}
