import { hasBusinessAddress, resolveBusinessInfo } from "@/lib/business-info";
import { getAppUrl } from "@/lib/site-defaults";
import { absoluteCdnImageUrl } from "@/lib/sharp-image";
import type { Category, Product, SiteConfig } from "@/types";

type JsonLd = Record<string, unknown>;

export function localBusinessJsonLd(site: SiteConfig): JsonLd {
  const appUrl = getAppUrl();
  const business = resolveBusinessInfo(site.business);
  const logo = absoluteCdnImageUrl(site.logo || site.ogImage, 512);
  const data: JsonLd = {
    "@context": "https://schema.org",
    "@type": "GroceryStore",
    "@id": `${appUrl}/#organization`,
    name: site.name || business.legalName,
    description:
      site.description ||
      "مواد غذائية عربية وبهارات — متجر jmle أونلاين",
    url: appUrl,
    email: business.email,
    telephone: business.telephone,
    priceRange: business.priceRange,
    currenciesAccepted: site.currency || "EUR",
    paymentAccepted: "Cash, Bank Transfer",
    openingHours: [...business.openingHours],
    areaServed: {
      "@type": "Country",
      name: "Germany",
    },
    knowsLanguage: ["ar", "de"],
  };
  if (hasBusinessAddress(business)) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: business.streetAddress,
      postalCode: business.postalCode,
      addressLocality: business.addressLocality,
      addressCountry: business.addressCountry,
    };
  }
  if (logo) {
    data.logo = logo;
    data.image = logo;
  }
  if (business.sameAs.length) {
    data.sameAs = [...business.sameAs];
  }
  if (business.geo) {
    data.geo = {
      "@type": "GeoCoordinates",
      latitude: business.geo.latitude,
      longitude: business.geo.longitude,
    };
  }
  return data;
}

export function productJsonLd(
  product: Product,
  opts?: {
    siteName?: string;
    categoryName?: string;
    /** Nur echte Bewertungen — keine Fake-Ratings */
    rating?: { value: number; count: number } | null;
  }
): JsonLd {
  const appUrl = getAppUrl();
  const url = `${appUrl}/products/${product.id}`;
  const images = (product.images?.length ? product.images : [product.image])
    .filter(Boolean)
    .map((src) => absoluteCdnImageUrl(src, 800))
    .filter(Boolean);
  // product.price ist bereits der Verkaufspreis (rabattiert, falls aktiv)
  const price = Number(product.price);
  const availability =
    product.stock > 0
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock";

  const offer: JsonLd = {
    "@type": "Offer",
    url,
    priceCurrency: "EUR",
    price: price.toFixed(2),
    availability,
    itemCondition: "https://schema.org/NewCondition",
    seller: {
      "@type": "Organization",
      name: opts?.siteName || "jmle",
    },
  };
  if (product.originalPrice != null && product.originalPrice > price) {
    offer.priceValidUntil = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30)
      .toISOString()
      .slice(0, 10);
  }

  const data: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.nameDe
      ? `${product.name} / ${product.nameDe}`
      : product.name,
    description:
      product.description?.slice(0, 5000) ||
      `${product.name} — arabische Lebensmittel bei ${opts?.siteName || "jmle"}`,
    image: images,
    sku: product.id,
    mpn: product.barcode || product.id,
    brand: {
      "@type": "Brand",
      name: opts?.siteName || "jmle",
    },
    category: opts?.categoryName,
    offers: offer,
  };

  if (product.barcode) {
    data.gtin = product.barcode;
  }

  const rating = opts?.rating;
  if (rating && rating.count > 0 && rating.value > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(rating.value.toFixed(1)),
      reviewCount: rating.count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return data;
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
): JsonLd {
  const appUrl = getAppUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${appUrl}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}

export function collectionPageJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  products?: Product[];
}): JsonLd {
  const appUrl = getAppUrl();
  const url = `${appUrl}${opts.path}`;
  const data: JsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: opts.name,
    description: opts.description,
    url,
  };
  if (opts.products?.length) {
    data.mainEntity = {
      "@type": "ItemList",
      numberOfItems: opts.products.length,
      itemListElement: opts.products.slice(0, 24).map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${appUrl}/products/${p.id}`,
        name: p.name,
      })),
    };
  }
  return data;
}

export function categoryJsonLd(
  category: Category,
  products: Product[],
  site: SiteConfig
): JsonLd[] {
  const path = `/categories/${category.id}`;
  const description = `Arabische Lebensmittel: ${category.name}${
    category.nameEn ? ` / ${category.nameEn}` : ""
  } bei ${site.name}`;
  return [
    collectionPageJsonLd({
      name: `${category.name} — ${site.name}`,
      description,
      path,
      products,
    }),
    breadcrumbJsonLd([
      { name: site.name, path: "/" },
      { name: "Kategorien", path: "/categories" },
      { name: category.name, path },
    ]),
  ];
}
