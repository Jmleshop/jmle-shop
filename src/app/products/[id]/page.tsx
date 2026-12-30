import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getBrandForProductAsync,
  getCategoryByIdAsync,
  getProductByIdAsync,
  getSiteConfigAsync,
} from "@/lib/catalog-server";
import { getAppUrl } from "@/lib/site-defaults";
import { absoluteCdnImageUrl } from "@/lib/sharp-image";
import { StockBadge } from "@/components/ProductPrice";
import ProductGallery from "@/components/ProductGallery";
import ProductInfo from "@/components/ProductInfo";
import WishlistButton from "@/components/WishlistButton";
import { DiscountBadge } from "@/components/ui";
import JsonLd from "@/components/JsonLd";
import {
  breadcrumbJsonLd,
  productJsonLd,
} from "@/lib/seo-jsonld";

export const revalidate = 300;

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const [product, site] = await Promise.all([
    getProductByIdAsync(id),
    getSiteConfigAsync(),
  ]);

  if (!product) {
    return { title: `منتج غير موجود — ${site.name}` };
  }

  const appUrl = getAppUrl();
  const url = `${appUrl}/products/${product.id}`;
  const bilingual = product.nameDe
    ? `${product.name} / ${product.nameDe}`
    : product.name;
  const title = `${bilingual} — ${site.name}`;
  // product.price ist bereits der Verkaufspreis
  const price = product.price;
  const description =
    product.description?.slice(0, 155) ||
    `اشترِ ${bilingual} من ${site.name} — مواد غذائية عربية في ألمانيا. السعر ${price.toFixed(2)} €.`;
  const image = absoluteCdnImageUrl(
    product.images[0] || product.image,
    800
  );
  const keywords = [
    product.name,
    product.nameDe,
    "arabische Lebensmittel",
    "Falafel",
    "Gewürze",
    site.name,
  ].filter(Boolean) as string[];

  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "ar_DE",
      url,
      siteName: site.name,
      title,
      description,
      ...(image
        ? {
            images: [
              {
                url: image,
                width: 800,
                height: 800,
                alt: product.name,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
    other: {
      "product:price:amount": price.toFixed(2),
      "product:price:currency": "EUR",
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const [product, site] = await Promise.all([
    getProductByIdAsync(id),
    getSiteConfigAsync(),
  ]);

  if (!product) {
    notFound();
  }

  const [category, brand] = await Promise.all([
    product.categoryId
      ? getCategoryByIdAsync(product.categoryId)
      : Promise.resolve(undefined),
    getBrandForProductAsync(product),
  ]);
  const out = product.stock <= 0;

  const crumbs = [
    { name: site.name, path: "/" },
    { name: "Produkte", path: "/shop" },
  ];
  if (category) {
    crumbs.push({
      name: category.name,
      path: `/categories/${category.id}`,
    });
  }
  crumbs.push({ name: product.name, path: `/products/${product.id}` });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12 animate-fade-up">
      <JsonLd
        data={[
          productJsonLd(product, {
            siteName: site.name,
            categoryName: category?.name,
          }),
          breadcrumbJsonLd(crumbs),
        ]}
      />
      <div className="grid md:grid-cols-2 gap-8 md:gap-12">
        <div className="relative">
          <div className="absolute top-3 start-3 z-10 flex flex-col gap-1.5">
            {/* Bei mehreren Größen hängt der Bestand von der Auswahl ab */}
            {!product.sizeOptions && <StockBadge stock={product.stock} />}
            <DiscountBadge percent={product.discountPercent} />
          </div>
          <div className="absolute top-3 end-3 z-10">
            <WishlistButton productId={product.id} size="lg" />
          </div>
          <ProductGallery
            images={product.images}
            alt={product.name}
            dimmed={out}
          />
        </div>

        <ProductInfo product={product} category={category} brand={brand} />
      </div>
    </div>
  );
}
