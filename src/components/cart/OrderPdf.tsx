import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import { businessAddressLine, type BusinessInfo } from "@/lib/business-info";
import { formatEuroDe } from "@/lib/pricing";
import { lineGross, summarizeLines, vatBreakdown, type InquiryLine } from "@/lib/inquiry";

/**
 * quote/delivery = unverbindliche Übersicht für den Kunden (Arabisch, RTL)
 * invoice        = Rechnung für den Kunden (Deutsch mit arabischen Zusätzen)
 * packing        = Packliste für den Shop, ohne Preise
 */
export type OrderPdfKind = "quote" | "delivery" | "invoice" | "packing";

export type OrderPdfInput = {
  kind: OrderPdfKind;
  protocol: string;
  phone: string;
  lines: InquiryLine[];
  invoiceNumber?: string | null;
  /** Rechnungsdatum bzw. Datum der Übersicht */
  date?: string | null;
  orderDate?: string | null;
  notes?: string | null;
  customerNote?: string | null;
  customer?: string;
  company?: string | null;
  email?: string | null;
  /** Adresszeilen, leere Einträge werden ausgelassen */
  address?: Array<string | null | undefined>;
  lang?: "ar" | "de";
};

const INK = "#3B1408";
const MUTED = "#9A3412";
const LINE = "#FED7AA";

const styles = StyleSheet.create({
  page: { paddingTop: 40, paddingHorizontal: 40, paddingBottom: 80, fontSize: 10, fontFamily: "Cairo", color: INK },
  brand: { fontSize: 24, fontWeight: 700, color: "#EA580C" },
  title: { fontSize: 15, fontWeight: 700 },
  bold: { fontWeight: 700 },
  muted: { color: MUTED, fontSize: 9 },
  header: { justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: LINE, paddingBottom: 10, marginBottom: 14 },
  tableHead: { backgroundColor: "#FFF7ED", paddingVertical: 5, paddingHorizontal: 4, marginTop: 16 },
  tableRow: { paddingVertical: 5, paddingHorizontal: 4, borderBottomWidth: 0.5, borderBottomColor: LINE },
  totals: { width: 250, marginTop: 12 },
  totalRow: { justifyContent: "space-between", paddingVertical: 2 },
  footer: { position: "absolute", bottom: 28, left: 40, right: 40, borderTopWidth: 0.5, borderTopColor: LINE, paddingTop: 6, fontSize: 8, color: MUTED, textAlign: "center" },
});

const date = (value?: string | null) => (value ? new Date(value) : new Date()).toLocaleDateString("de-DE");

export function OrderPdfDocument({ input, business }: { input: OrderPdfInput; business: BusinessInfo }) {
  const official = input.kind === "invoice" || input.kind === "packing";
  const rtl = !official && input.lang !== "de";
  /**
   * Rechnung/Packliste auf Deutsch, Kundenübersicht in der Shop-Sprache. Beide Sprachen
   * nur in Zeilen ohne Zahlen mischen: sonst vertauscht react-pdf die Reihenfolge.
   */
  const L = (de: string, ar: string) => (rtl ? ar : de);
  const both = (de: string, ar: string) => (official ? `${de} / ${ar}` : L(de, ar));
  const row = { flexDirection: rtl ? ("row-reverse" as const) : ("row" as const) };
  const start = { textAlign: rtl ? ("right" as const) : ("left" as const) };
  const end = { textAlign: rtl ? ("left" as const) : ("right" as const) };
  const showPrices = input.kind !== "packing";
  const totals = summarizeLines(input.lines);
  const title = {
    quote: L("Preisvorschlag / Bestellübersicht", "ملخص الطلب وعرض السعر"),
    delivery: L("Preisvorschlag & Lieferanfrage", "ملخص الطلب وطلب التوصيل"),
    invoice: "Rechnung / فاتورة",
    packing: "Packliste / قائمة التجهيز",
  }[input.kind];
  const address = (input.address ?? []).filter((v): v is string => Boolean(v?.trim()));
  const seller = [business.ownerName, businessAddressLine(business)].filter(Boolean).join(" · ");
  const taxIds = [
    business.taxNumber ? `Steuernummer: ${business.taxNumber}` : "",
    business.vatId ? `USt-IdNr.: ${business.vatId}` : "",
  ].filter(Boolean);
  const cols = showPrices
    ? { pos: "6%", name: "40%", qty: "11%", unit: "16%", vat: "10%", sum: "17%" }
    : { pos: "8%", name: "66%", qty: "14%", unit: "0%", vat: "0%", sum: "12%" };

  return (
    <Document title={`${title} ${input.invoiceNumber ?? input.protocol}`} author={business.legalName}>
      <Page size="A4" style={styles.page}>
        <View style={[styles.header, row]}>
          <View style={{ width: "55%" }}>
            <Text style={[styles.brand, start]}>{business.legalName}</Text>
            {seller ? <Text style={[styles.muted, start]}>{seller}</Text> : null}
            <Text style={[styles.muted, start]}>
              {business.telephoneDisplay} · {business.email}
            </Text>
          </View>
          <View style={{ width: "45%" }}>
            <Text style={[styles.title, end]}>{title}</Text>
            {input.kind === "invoice" ? (
              <Text style={end}>{L("Rechnungsnr.", "رقم الفاتورة")}: {input.invoiceNumber || "Entwurf"}</Text>
            ) : null}
            <Text style={end}>{L("Datum", "التاريخ")}: {date(input.date)}</Text>
            <Text style={[styles.muted, end]}>{L("Bestellnr.", "رقم الطلب")}: {input.protocol}</Text>
            {official && input.orderDate ? (
              <Text style={[styles.muted, end]}>{L("Bestellt am", "تاريخ الطلب")}: {date(input.orderDate)}</Text>
            ) : null}
          </View>
        </View>

        <Text style={[styles.muted, start]}>{both("Kunde", "الزبون")}</Text>
        {input.company ? <Text style={[styles.bold, start]}>{input.company}</Text> : null}
        {input.customer ? <Text style={[input.company ? {} : styles.bold, start]}>{input.customer}</Text> : null}
        {address.map((part) => (
          <Text key={part} style={start}>{part}</Text>
        ))}
        <Text style={start}>{[input.phone, input.email].filter(Boolean).join(" · ")}</Text>

        <View style={[styles.tableHead, row, styles.bold]} fixed>
          <Text style={[{ width: cols.pos }, start]}>#</Text>
          <Text style={[{ width: cols.name }, start]}>{both("Artikel", "الصنف")}</Text>
          <Text style={[{ width: cols.qty }, end]}>{L("Menge", "الكمية")}</Text>
          {showPrices ? (
            <>
              <Text style={[{ width: cols.unit }, end]}>{L("Einzelpreis", "سعر الوحدة")}</Text>
              <Text style={[{ width: cols.vat }, end]}>{L("MwSt.", "الضريبة")}</Text>
              <Text style={[{ width: cols.sum }, end]}>{L("Betrag", "المبلغ")}</Text>
            </>
          ) : (
            <Text style={[{ width: cols.sum }, end]}>OK</Text>
          )}
        </View>
        {input.lines
          .filter((line) => showPrices || line.productId !== "shipping")
          .map((line, index) => (
            <View key={`${line.productId}-${index}`} style={[styles.tableRow, row]} wrap={false}>
              <Text style={[{ width: cols.pos }, start]}>{index + 1}</Text>
              <Text style={[{ width: cols.name }, start]}>{line.name}</Text>
              <Text style={[{ width: cols.qty }, end]}>{line.quantity}</Text>
              {showPrices ? (
                <>
                  <Text style={[{ width: cols.unit }, end]}>{formatEuroDe(line.unitPrice)}</Text>
                  <Text style={[{ width: cols.vat }, end]}>{line.vatRate} %</Text>
                  <Text style={[{ width: cols.sum }, end]}>{formatEuroDe(lineGross(line))}</Text>
                </>
              ) : (
                <View style={{ width: cols.sum, alignItems: "flex-end" }}>
                  <View style={{ width: 11, height: 11, borderWidth: 1, borderColor: INK }} />
                </View>
              )}
            </View>
          ))}

        {showPrices ? (
          <View style={[styles.totals, { alignSelf: rtl ? "flex-start" : "flex-end" }]} wrap={false}>
            {vatBreakdown(input.lines).map((part) => (
              <View key={part.rate}>
                <View style={[styles.totalRow, row]}>
                  <Text>{L(`Netto (${part.rate} %)`, `الصافي (${part.rate}%)`)}</Text>
                  <Text>{formatEuroDe(part.net)}</Text>
                </View>
                <View style={[styles.totalRow, row]}>
                  <Text>{L(`MwSt. ${part.rate} %`, `الضريبة (${part.rate}%)`)}</Text>
                  <Text>{formatEuroDe(part.vat)}</Text>
                </View>
              </View>
            ))}
            <View style={[styles.totalRow, row, { borderTopWidth: 1, borderTopColor: LINE, marginTop: 4, paddingTop: 6 }]}>
              <Text style={[styles.bold, { fontSize: 12 }]}>{both("Gesamt", "الإجمالي")}</Text>
              <Text style={[styles.bold, { fontSize: 12, color: "#EA580C" }]}>{formatEuroDe(totals.total)}</Text>
            </View>
          </View>
        ) : null}

        {input.customerNote && input.kind !== "invoice" ? (
          <View style={{ marginTop: 14 }}>
            <Text style={[styles.muted, start]}>{L("Hinweis des Kunden", "ملاحظة الزبون")}</Text>
            <Text style={start}>{input.customerNote}</Text>
          </View>
        ) : null}
        {input.notes ? (
          <View style={{ marginTop: 14 }}>
            <Text style={[styles.muted, start]}>{L("Anmerkung", "ملاحظة")}</Text>
            <Text style={start}>{input.notes}</Text>
          </View>
        ) : null}
        {input.kind === "invoice" ? (
          <Text style={[styles.muted, { marginTop: 16 }]}>
            Leistungsdatum entspricht, soweit nicht anders angegeben, dem Rechnungsdatum. Alle Preise in EUR.
          </Text>
        ) : null}
        {!official ? (
          <Text style={[styles.muted, start, { marginTop: 16 }]}>
            {L(
              "Dies ist keine Rechnung, sondern eine unverbindliche Bestellübersicht.",
              "ملخص طلب غير ملزم، وليس فاتورة"
            )}
          </Text>
        ) : null}

        <Text style={styles.footer} fixed>
          {[business.legalName, seller, ...(input.kind === "invoice" ? taxIds : [])].filter(Boolean).join(" · ")}
        </Text>
      </Page>
    </Document>
  );
}
