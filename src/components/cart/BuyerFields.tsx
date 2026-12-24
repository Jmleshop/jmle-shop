"use client";

import { useEffect, useState } from "react";
import { useShopLocale } from "@/components/ShopLocale";
import type { ShopMsgKey } from "@/lib/shop-i18n";

export type Buyer = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  street: string;
  postalCode: string;
  city: string;
  note: string;
};

export const EMPTY_BUYER: Buyer = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  company: "",
  street: "",
  postalCode: "",
  city: "",
  note: "",
};

export function buyerContactOk(buyer: Buyer): boolean {
  const email = buyer.email.trim();
  return (
    buyer.firstName.trim().length > 0 &&
    buyer.lastName.trim().length > 0 &&
    buyer.phone.trim().length >= 6 &&
    (!email || /^\S+@\S+\.\S+$/.test(email))
  );
}

export function buyerAddressLines(buyer: Buyer): string[] {
  return [buyer.street.trim(), `${buyer.postalCode.trim()} ${buyer.city.trim()}`.trim()].filter(Boolean);
}

const inputCls =
  "mt-1 min-h-11 w-full rounded-xl border border-amber-200 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/50";

/**
 * Käuferdaten für alle Bestellwege gleich: Pflicht sind Name und Telefon,
 * Geschäft, E-Mail, Adresse und Hinweis sind freiwillig.
 * `withAddress={false}`: Der Lieferdialog fragt die geprüfte Adresse selbst ab.
 */
export default function BuyerFields({
  buyer,
  onChange,
  withAddress = true,
  disabled = false,
  autoFocus = false,
}: {
  buyer: Buyer;
  onChange: (patch: Partial<Buyer>) => void;
  withAddress?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const { t } = useShopLocale();
  const [places, setPlaces] = useState<Array<{ postalCode: string; name: string }>>([]);
  const code = buyer.postalCode.trim();

  useEffect(() => {
    if (!withAddress || code.length < 3) {
      setPlaces([]);
      return;
    }
    const timer = window.setTimeout(() => {
      void fetch(`/api/postcodes?code=${encodeURIComponent(code)}`)
        .then((r) => (r.ok ? r.json() : []))
        .then((rows: Array<{ postalCode?: string; name?: string }>) =>
          setPlaces((rows ?? []).map((row) => ({ postalCode: row.postalCode ?? code, name: row.name ?? "" })))
        )
        .catch(() => setPlaces([]));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [code, withAddress]);

  const field = (
    key: keyof Buyer,
    label: ShopMsgKey,
    props: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <label className="block text-sm">
      {t(label)}
      {props.required && <span className="text-red-600" aria-hidden> *</span>}
      <input
        disabled={disabled}
        value={buyer[key]}
        onChange={(e) => onChange({ [key]: e.target.value })}
        className={inputCls}
        {...props}
      />
    </label>
  );

  return (
    <div className={`space-y-3 ${disabled ? "opacity-40" : ""}`}>
      <div className="grid gap-3 sm:grid-cols-2">
        {field("firstName", "firstName", {
          required: true,
          autoComplete: "given-name",
          maxLength: 80,
          ...(autoFocus ? { "data-autofocus": "" } : {}),
        } as React.InputHTMLAttributes<HTMLInputElement>)}
        {field("lastName", "lastName", { required: true, autoComplete: "family-name", maxLength: 80 })}
      </div>
      {field("phone", "phone", {
        required: true,
        type: "tel",
        inputMode: "tel",
        autoComplete: "tel",
        minLength: 6,
        maxLength: 30,
      })}
      {field("company", "companyOptional", { autoComplete: "organization", maxLength: 120 })}
      {field("email", "emailOptional", { type: "email", autoComplete: "email", maxLength: 120 })}
      {withAddress && (
        <>
          {field("street", "streetOptional", { autoComplete: "street-address", maxLength: 160 })}
          <div className="grid gap-3 sm:grid-cols-2">
            {field("postalCode", "postalCodeLabel", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 5 })}
            {field("city", "cityLabel", { autoComplete: "address-level2", maxLength: 80 })}
          </div>
          {places.length > 0 && !places.some((p) => p.name === buyer.city) && (
            <ul className="max-h-40 overflow-auto rounded-xl border border-amber-200 bg-white">
              {places.map((place) => (
                <li key={`${place.postalCode}-${place.name}`}>
                  <button
                    type="button"
                    className="min-h-11 w-full px-3 text-start text-sm hover:bg-jmle-warm"
                    onClick={() => onChange({ postalCode: place.postalCode, city: place.name })}
                  >
                    {place.postalCode} {place.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <label className="block text-sm">
        {t("orderNoteOptional")}
        <textarea
          disabled={disabled}
          value={buyer.note}
          onChange={(e) => onChange({ note: e.target.value })}
          rows={2}
          maxLength={500}
          className={`${inputCls} py-2`}
        />
      </label>
    </div>
  );
}
