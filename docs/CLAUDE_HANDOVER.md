# Technical Handover — jmle shop

Audit date: 2026-10-25 (Claude). Based on the local folder `/Users/mafghani963/Jomlah` at commit `e5a26a0`.
Labels: **[verified]** = checked in code or by running it · **[unverified]** = not checked / needs production access.

## 0. Update 2026-10-25 (production facts, verified read-only) — read this first
- **Why the live shop showed demo products:** Vercel production env `NEXT_PUBLIC_SUPABASE_ANON_KEY` held the placeholder `eyJ...dein-anon-key...` (visible in the client bundle). Only 2 env vars existed (URL + that key); `SUPABASE_SERVICE_ROLE_KEY`, Stripe and `NEXT_PUBLIC_APP_URL` were missing.
- **Supabase `rbdarbzwbzpfjorgeavi`** holds all data (620 products, 1041 storage files, 106 categories, 25 brands, 2 slides, 3 profiles); no data changes after 2026-10-17. Free plan, dashboard shows "Grace period is over" (quota) → egress cuts matter. No migration history table entries (schema was built via SQL editor). Tables `orders`, `order_items`, `discount_codes`, `page_views` do not exist → Stripe orders/discounts/analytics cannot work until created.
- **Security fix applied 2026-10-25** (`20261025000001`): role-protection trigger, cart_items RLS, staff-only writes on brand_logos/hero_slides/site_settings. Still open: `products` base table is publicly readable incl. `purchase_price`.
- **Pending migrations for the release** (additive): `20261022000001/2` (inquiries) and `20261022000003` (POS stock columns) — check `to_regclass('public.inquiries')` before assuming they exist.
- **Preview URLs:** `isPreviewDeploymentHost()` no longer redirects when `VERCEL_ENV=preview`; previews need branch-scoped `NEXT_PUBLIC_SUPABASE_ANON_KEY` and are behind Vercel login.
- **Backup:** `/Users/mafghani963/Jomlah-Backups/2026-10-25` (tables, schema, all images; audit_log not included).
- **Open business data questions:** delivery radius text says 71032 Böblingen while imprint/PDF say Coswig (Anhalt); invoice PDF prints placeholder USt-IdNr `DE123456789` and "Musterstraße 1"; AGB page is an unreviewed template.

## 1. What it is
B2C/B2B online shop for jmle (food/grocery-style products with weights, VAT, max order quantities). Storefront in Arabic (RTL, default) and German; German legal pages (Impressum, Datenschutz, AGB). Admin back office for products, categories, brands, sliders, orders, inquiries/invoices, discounts, users, analytics, trash, image editing. [verified in code]

## 2. ⚠️ Repository state (most important)
- Remote: `https://github.com/Jmleshop/jmle-shop.git`. ~73 remote branches, most `cursor/*` from Cursor cloud agents. [verified]
- Local `main` tracks **`origin/whatsapp-checkout`** and is in sync with it. [verified]
- Merge base with `origin/main` is `0780ac2` (2026-09-30). Since then:
  - `origin/main` has **107 commits** (179 files, ~19k lines added): brands catalog, homepage builder/dynamic sections, atomic discount usage, image pipeline, favicon fix, "redeploy restored website to production" (latest 2026-10-19). [verified]
  - Local has **2 commits** (WhatsApp/custom checkout + admin invoice editor; PLZ/city delivery check — 53 files). [verified]
- Which branch Vercel deploys to production is [unverified] — likely `main`.
- **2026-10-25 switch:** old local `main` renamed to `whatsapp-checkout`; new local `main` created from `origin/main`. The `.env.example` edit (adds `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) is in `git stash` "env.example: publishable key line". An older Cursor stash (admin dashboard/sidebar, 3 files, 2026-10-22) also exists — untouched.
- **Porting the WhatsApp work:** a trial merge gives 23 conflicts, all from ~40 unrelated storefront files in commit `a401f64` (and it deletes `src/lib/fallback-catalog.ts`). The feature itself ports cleanly:
  - new on main: `api/inquiries`, `api/admin/inquiries`, `api/delivery-check`, `components/cart/CartRequestPanel.tsx`, `components/cart/QuotePdf.tsx`, `lib/inquiry.ts`, 3 migrations (`20261021000001`, `20261022000001`, `20261022000002`)
  - unchanged on main since base (take whatsapp version): `admin/(dashboard)/orders/page.tsx`, `lib/whatsapp-order.ts`, `lib/supabase/middleware.ts` (adds `/api/admin/inquiries` to admin-only)
  - hand-merge: `app/cart/page.tsx`, `lib/shop-i18n.ts`
  - left out pending owner review: legal pages + `CookieBanner.tsx` (+249 lines), other storefront changes.
  - Ported 2026-10-25 on branch `feat/whatsapp-checkout` (uncommitted). Decisions: cart keeps the Stripe "Checkout" button (whatsapp version had removed it) with `CartRequestPanel` below it; `shop-i18n.ts` unchanged (whatsapp side only added sort/filter labels for the left-out catalog controls); panel's Datenschutz link → `/legal/datenschutz`.
  - Open: panel links to `/agb`, which does not exist on main (no AGB page). Panel texts are German-only (storefront default is Arabic). Panel sends the PLZ from the browser to `openplzapi.org` (third party — mention in Datenschutz).
- `SQL Editor | jmle-shop | ... Supabase.html` (saved dashboard page) is committed to git. No keys found in it by pattern search, but it is junk and should be removed from the repo. [verified]

## 3. Architecture
```
Browser ──► Vercel (Next.js 15)
             ├─ middleware.ts: preview-host → prod redirect, Supabase session refresh, /admin + /api/admin role gate
             ├─ Server Components / Route Handlers (src/app/**)
             │    ├─ anon client (public.ts)    → products_public view, categories, hero_slides, site_settings
             │    ├─ cookie client (server.ts)  → user-scoped data under RLS
             │    └─ service client (admin.ts)  → webhook, inquiries, admin users/orders/stats, catalog fallback
             ├─ /api/checkout → Stripe Checkout Session (prices recomputed server-side)
             └─ /api/webhooks/stripe → creates orders/order_items (signature verified, idempotent)
Supabase: Postgres + RLS, Auth (email), Storage bucket `product-images`
External: Stripe, DeepL (optional) / MyMemory (fallback) translation, WhatsApp deep links
```

## 4. Directory structure
- `src/app/` pages: `/`, `/products`, `/products/[id]`, `/categories`, `/categories/[id]`, `/search`, `/cart`, `/checkout`, `/checkout/success`, `/wishlist`, `/profile`, `/auth/{login,register,verify,callback}`, legal pages, `/admin/login`, `/admin/(dashboard)/*`.
- `src/app/api/` public: `checkout`, `webhooks/stripe`, `inquiries`, `delivery-check`, `discounts/validate`, `products`, `search`, `translate`, `analytics/pageview`. Admin: `api/admin/*` (23 routes).
- `src/components/` (storefront, `admin/`, `cart/`, `profile/`, `ui/`), `src/context/` (Cart, CartFly, Wishlist), `src/lib/` (business logic), `src/types/`.
- `supabase/migrations/` (9 files) + ~16 loose SQL scripts in `supabase/` that were meant to be pasted into the SQL Editor.
- `scripts/`: image reprocessing, duplicate-product finder, TS loader for tests, Cursor cloud-agent setup scripts (Linux, not for this Mac).
- `data/`: legacy; catalog now lives in Supabase.

## 5. Auth & authorization [verified in code]
- Supabase email auth; `/auth/callback` exchanges the code. Profiles in `public.profiles` with `role ∈ {customer, admin, employee}`, created by trigger `handle_new_user`.
- Middleware gates `/admin/**` and `/api/admin/**` (staff); some prefixes admin-only (`ADMIN_ONLY_PREFIXES`).
- Every `/api/admin/*` route also calls `requireStaff()`/`requireAdmin()` (checked all 23).
- SQL helpers `is_admin()`, `is_staff()` (SECURITY DEFINER).
- A migration hard-codes one user UUID as admin (`20240101000001_consolidate.sql`).

## 6. Database [verified from SQL files; live schema unverified]
Tables used by code: `products`, `products_public` (view), `categories`, `brand_logos`, `profiles`, `orders`, `order_items`, `cart_items`, `wishlist_items`, `discount_codes`, `hero_slides`, `site_settings`, `inquiries`, `page_views`, `audit_log`, `shop_products`.
- RLS enabled on the tables defined in migrations; `inquiries` admin-only; `cart_items` own-user policies (commerce migration).
- **Migrations are incomplete**: features like wishlist, page_views, trash/soft-delete, audit log, phase-1 security hardening, catalog search exist only as loose `supabase/*.sql` files. Whether they were applied to production is unknown.
- **Security**: `migrations/…consolidate.sql` lets users `UPDATE` their own profile row with no column restriction. The trigger `protect_profile_role` that blocks self-promotion to `admin` exists only in `supabase/phase1-security-rls.sql` (not a migration, also not in `origin/main` migrations). If it was never run in production, any registered customer can make themselves admin from the browser. **Must verify on production first.**

## 7. Storage / Edge Functions
- Bucket `product-images` (admin upload, public URLs; `next.config.ts` allows `<project>.supabase.co/storage/v1/object/public/**`). Bucket policies [unverified].
- No Supabase Edge Functions in the repo. [verified]

## 8. Environment variables (names only)
| Name | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | client+server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client+server | public key (publishable preferred) |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | bypasses RLS: webhook, inquiries, admin users/orders/stats |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe | payments |
| `NEXT_PUBLIC_APP_URL` | both | absolute URLs / Stripe redirects |
| `DEEPL_API_KEY`, `MYMEMORY_EMAIL` | server, optional | auto-translation DE↔AR |

Local `.env.local` state [verified by shape, values not read]: Supabase URL + public key set; **service-role key commented out** (admin users/orders/inquiries/webhook won't work locally); **Stripe values are still the `.env.example` placeholders**; app URL = localhost.

## 9. Baseline results (2026-10-25, local code)
- `npx tsc --noEmit`: **fails** — `src/components/FooterNav.tsx:71` `'badge' is possibly 'undefined'`.
- `npm run build`: **fails** on the same error (so this branch cannot deploy as-is).
- Lint: passes with 4 warnings (a11y in `HeaderSearch.tsx`, hook deps in `ImageEditorModal.tsx`).
- Tests (node:test): 23 pass, 1 file fails to load — `src/lib/shipping.ts` imports via `@/lib` alias which the test loader can't resolve.
- `npm audit --omit=dev`: 8 advisories (1 critical `next`, high: `sharp`, `zod`, `@imgly/background-removal`, `postcss`, `nanoid`, `source-map-js`).
- Dev server / UI: not yet run.

## 10. Known issues & tech debt
1. Diverged branches (section 2) — must be reconciled before any deploy.
2. Possible privilege escalation via `profiles.role` (section 6).
3. `/api/inquiries` stores client-supplied `unitPrice`/`vatRate`/totals without checking DB prices; no rate limit (spam). Admin invoices are built from this data.
4. `/api/translate` is public and unlimited → can burn DeepL quota.
5. `/api/analytics/pageview` is public, no rate limit (analytics spam).
6. Build-breaking TS error; one test can't load.
7. Schema history split between migrations and loose SQL files; no reliable way to rebuild prod DB from repo.
8. `next lint` deprecated (Next 16); README has empty code blocks and outdated structure.
9. Many stale `cursor/*` branches.

## 11. Still to verify
- Which Git branch/commit is live on Vercel; Vercel project settings and env vars.
- Live Supabase schema, RLS policies, presence of `trg_protect_profile_role`, storage policies, auth redirect URLs.
- Stripe mode (test/live) and webhook endpoint in production.
- Whether the WhatsApp-checkout work should be merged onto `origin/main`.

## 12. Storefront UX release (2026-10-26, branch `feat/storefront-ux`)
- Banner (`CompactBannerSlider`): frame takes the first image's natural aspect ratio when the builder uses auto height + `contain` (removes the empty bands on mobile); one timer per slide, pauses on hover/focus/hidden tab, off with `prefers-reduced-motion`; arrows (md+), keyboard, swipe (RTL-aware). Default builder aspect is now 2.4/1 on all viewports. A fixed builder height (desktop currently 320px) still wins.
- `ScrollCarousel` (native scroll-snap) replaces the CSS marquees for brands and product rows: swipe, arrows, keyboard and autoplay share one scroll position. The marquee CSS was removed.
- `/categories`: 2 columns on phones (3/4/5 on larger). Homepage category tiles are a real grid.
- `CategoryNavTree`: the name is a link; only the chevron toggles subcategories.
- Category order: `nestCategories` uses `sort_order`, then `name_ar`, then id (same as admin `category-dnd`). Reorder/create routes now call `revalidateTag("catalog"/"categories")`.
- Mobile bottom nav has a Merkliste tab with counter (WishlistContext). `wishlist_items` had no GRANT for `authenticated` in production → migration `20261026120000_wishlist_grants.sql`; until applied, the client silently keeps logged-in favourites in localStorage.
- Cart: the main button opens a purchase dialog with the three existing inquiry channels (WhatsApp, callback/offer, delivery). Stripe `/checkout` stays reachable as a small link. `/api/inquiries` now re-checks the delivery radius server-side (`src/lib/delivery-area.ts`).
- Test loader (`scripts/ts-ext.mjs`) resolves `@/` and `next/*` imports: 103/104 tests run; `image-editor.test.ts` "drops a near-white studio margin" fails (pre-existing, unrelated).

## 13. Admin overhaul (2026-10-26, branch `feat/admin-overhaul`, not yet deployed)
- **Orders reality:** production has no `orders`/`order_items`/`discount_codes`/`shop_products` tables (Stripe is off by owner decision). Real orders are `inquiries` (WhatsApp / callback / delivery) shown at `/admin/orders`. Analytics + `/api/admin/orders` now treat a missing table (`PGRST205`/`42P01`, `src/lib/supabase-errors.ts`) as "no data" and return `ordersUnavailable: true`; the pages show a notice instead of the raw "Could not find the table 'public.orders'" error. `/api/admin/stats` reads `products` instead of the non-existent `shop_products`. Creating `orders` is only needed when Stripe is switched on (`20240101000004_commerce.sql` was never applied).
- **Category duplicates:** cause = no submit guard in the category dialog + Arabic names slugify to `""` → id `cat-<timestamp>` differs per request, and the POST retried *any* insert error without id (second row). Fixed: client `savingRef` + disabled button; server 409 on an active same-name category under the same parent (`src/lib/category-duplicate.ts`); retry only on `23505` with a unique id. Optional DB guard: `20261026180000_categories_unique_active_name.sql` (partial unique index, **not applied**). Existing duplicates in prod are all in the trash except one of each pair.
- **Inventory "–" names:** 615/620 products have empty `name_de`; inventory showed only `name_de`. Now `adminProductName()` (Arabic first, German secondary) + search, loading/error/empty states, low-stock badge.
- **Sidebar:** grouped (Übersicht · Verkauf · Katalog & Lager · Inhalte · Auswertungen · System). `/admin/orders` and `/admin/users` were not linked before; `adminOnly` items mirror `ADMIN_ONLY_PREFIXES`. `/admin/discounts` stays unlinked (table missing).
- Shared admin states: `src/components/admin/AdminState.tsx` (`AdminPageHeader`, `AdminLoading`, `AdminError` with retry, `AdminEmpty`, `AdminNotice`).
- `/api/admin/inquiries` PATCH sanitizes invoice lines (`sanitizeInquiryLines`: qty 1–9999, price ≥ 0, VAT 0/7/19).
- Not done: WhatsApp Business Cloud API notifications (needs Meta business account, phone number id, access token, approved template), automatic PDF on order (manual invoice PDF exists in the editor), media/performance work.

## 14. Shop feedback round (2026-10-26, branch `feat/shop-feedback-2026-10-26`, not yet deployed)
- **Banner sharpness:** uploads to `banners/` were capped at 1280 px (`MAX_EDGE_BANNER`) and next/image delivered at most 1080 px (`deviceSizes`). Now 2560 px / up to 1.5 MB on upload; `deviceSizes` up to 2560, banner quality 85 (`BANNER_IMAGE_QUALITY`, `qualities: [75, 85]`). The two live banners are 910×350 and 1280×397 originals — they must be **re-uploaded** in higher resolution to look sharp.
- **Carousels:** `ScrollCarousel` has a continuous mode (`speed` px/s, `reverse`): the list is repeated as `aria-hidden`/`inert` copies and wraps invisibly by one period; swipe/arrows still work (pause 3 s after touch, pause on hover, off with reduced motion). Brands 28 px/s, product rows 26/22 px/s (second row reversed).
- **Shop texts editable:** `/admin/texts` edits Arabic overrides for every `shop-i18n` key, stored in `site_settings` key `site` → `shopTexts` (sanitized by `sanitizeShopTexts`, known keys only, ≤ 500 chars). `ShopLocaleProvider` receives them from the root layout; `t()` uses override → default. Server-side `shopText()` calls without overrides still show defaults.
- Homepage section titles without Arabic letters (old "Marken") fall back to the Arabic default for brands/categories sections.
- **Device preview button:** only for role `admin` (also in dev); customers never saw it (it was shown because the owner was logged in).
- `/shop`: removed the orange header that showed the shop name ("Jmle"); the page heading is "جميع المنتجات" / search results.
- **Product cards:** quantity stepper + button replaced by a round cart button on the image (`QuickAdd` in `ProductCard.tsx`); click opens − qty + ✓; max quantity 1 adds directly.
- Product page price: `ProductPrice size="lg"` (4xl/5xl, brand orange).
- **Search:** 16 px font (iOS zoomed into the 14 px field on tap), thicker border, visible "بحث" submit button; desktop field wider.
- **Brands admin:** `/admin/brands` (sidebar "Katalog & Lager") — logo grid with names, edit/hide/delete. 8 brands in production have `image = /placeholder.svg` (no logo): hidden in the shop ticker (`hasBrandLogo`), flagged in admin.

## 15. Orders, invoices, social media, speed (2026-12-24, branch `feat/orders-invoices-social`, not yet deployed)
- **Business data** (owner, address, tax number, VAT ID, Instagram/TikTok/Facebook) is edited in `/admin/site`, stored in `site_settings` key `site` → `business` (`sanitizeBusinessSettings`, publicly readable). `resolveBusinessInfo()` merges it over the defaults in `business-info.ts`; used by footer, legal pages, JSON-LD and invoices.
- **PDFs:** `OrderPdf.tsx` renders quote/delivery (customer, Arabic), invoice (German, VAT per rate) and packing list (shop, no prices). Always import `downloadQuotePdf` from `cart/lazy-pdf` — a static import adds ~450 kB to `/cart`.
- **Shipping** is stored as its own order line (`productId: "shipping"`, 19 % VAT), computed server-side in `/api/inquiries`.
- **Buyer form** (`BuyerFields.tsx`) is shared by all three order channels: name + phone required; shop name, email, address, note optional. Migration `20261224120000_inquiry_company_note.sql` (**not applied**) adds `company`/`customer_note`; until then both go into `notes`.
- **Speed:** `vercel.json` pins functions to `fra1` (Supabase is in eu-central-1, functions ran in iad1); `/shop` and brand pages use a 5-minute data cache.
- **Open:** 548 of 606 products have no weight, so weight-based shipping is too low for heavy orders.

## 16. Product sizes + faster product form (2026-12-30, branch `feat/product-sizes`)
- **Sizes** (50 g / 100 g / 200 g, own price each): every size is its **own row in `products`**, linked by `size_group` (uuid). Cart, inquiries, invoices, POS, stock and shipping therefore keep working per product id. Shared fields (name, images, category, brand, VAT, discount, status …) are copied to all sizes on save (`syncSizes` in `admin-product-sizes.ts`); price, weight, stock and barcode are per size. Removed sizes go to the trash.
- **Shop:** `attachSizes()` adds `sizeOptions` to cached products, `collapseSizes()` shows one card per group in lists ("ab" price), the product page has a size dropdown. `productTitle()` appends the size for grouped products so cart/WhatsApp/invoice name it.
- **Migration** `20261230180000_product_sizes.sql` (column + view `product_size_groups`). Without it the shop works as before and the admin form shows a "being set up" note.
- **Speed:** the product form re-rendered all ~600 list rows per keystroke (~165 ms at 4× CPU throttle, now ~17 ms): rows are memoised in `productRows` — keep its dependency list complete. Large photos are downscaled to 2000 px before pan/zoom. New products now clear the catalog cache (`catalog-cache.ts`).
