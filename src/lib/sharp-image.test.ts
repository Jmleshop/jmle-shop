import nextConfig from "../../next.config";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  absoluteCdnImageUrl,
  originalImageSrc,
  vercelOptimizedImageSrc,
} from "./sharp-image";

describe("sharp-image egress helpers", () => {
  it("strips supabase render transforms", () => {
    const src =
      "https://rbdarbzwbzpfjorgeavi.supabase.co/storage/v1/render/image/public/product-images/a.webp?width=800&quality=50";
    const out = originalImageSrc(src);
    assert.match(out, /\/object\/public\//);
    assert.doesNotMatch(out, /width=/);
  });

  it("builds a next/image URL for raw img tags", () => {
    const src =
      "https://rbdarbzwbzpfjorgeavi.supabase.co/storage/v1/object/public/product-images/a.webp";
    const out = vercelOptimizedImageSrc(src, 96);
    assert.ok(out.startsWith("/_next/image?"));
    assert.match(out, /w=96/);
    assert.match(out, /q=75/);
    assert.ok(out.includes(encodeURIComponent(src)));
  });

  it("leaves local placeholders alone", () => {
    assert.equal(vercelOptimizedImageSrc("/placeholder.svg", 64), "/placeholder.svg");
  });

  it("builds absolute CDN URLs for OG/share (not raw Supabase)", () => {
    const src =
      "https://rbdarbzwbzpfjorgeavi.supabase.co/storage/v1/object/public/product-images/a.webp";
    const out = absoluteCdnImageUrl(src, 800);
    assert.match(out, /^https?:\/\//);
    assert.match(out, /\/_next\/image\?/);
    assert.doesNotMatch(out, /^https:\/\/[^/]+\.supabase\.co\//);
  });
});

it("optimizer URLs only use widths allowed by next.config", () => {
  const images = (nextConfig as { images?: { imageSizes?: number[]; deviceSizes?: number[] } }).images;
  const allowed = [...(images?.imageSizes ?? []), ...(images?.deviceSizes ?? [])];
  assert.ok(allowed.length > 0);
  for (const width of [16, 64, 96, 128, 256, 400, 512, 800, 1080, 1200]) {
    const url = vercelOptimizedImageSrc("https://example.com/a.webp", width);
    const w = Number(new URL(url, "https://example.com").searchParams.get("w"));
    assert.ok(allowed.includes(w), `${width} -> ${w}`);
  }
});
