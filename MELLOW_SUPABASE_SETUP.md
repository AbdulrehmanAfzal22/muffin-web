# Mellow — Supabase setup and photo import

This website is **Mellow Muffin**, and its intended **new Supabase project name is `mellow`** under the **Hidayah** organization. Do not connect the website or run the import against the two existing projects (`Gifts`, `hidayahcircle1@gmail.com's Project`).

**A previous creation attempt was blocked by Supabase's 2-active-free-project limit**, as reported in the project brief. This session could not inspect connected project status because the connector did not expose a connection identifier. No new project is configured in this source delivery. Neither existing project has been modified.

## Included in the download

- All **40 original bundled WebP product photos**, copied **byte for byte from the uploaded ZIP**, including existing text / watermarks.
- 40 crochet-product entries covering 7 categories in `src/config/giftsCatalog.json` and `data/mellow-products-manifest.json`.
- Product pages, cart, categories, wishlists, gift-building and administration logic from the original React/Vite website. Products display in offline catalog preview; **no prices or available stock were provided**. Preview therefore says **Price on request** and prevents checkout for these products.
- `scripts/sync-mellow-catalog.mjs`: authenticated admin import of all 40 original photos to Supabase Storage bucket `product-images`, followed by draft product records. Does **not** overwrite already-imported products.

## Create and connect the new Supabase project

1. Free an active-project slot by pausing an existing project **only if you choose to do so**, or upgrade Supabase. Then create a fresh `mellow` project in Hidayah. Never point this project at `Gifts`.
2. Apply this ZIP's `supabase/migrations/` SQL in chronological order and review additional feature setup. You will need to designate a real, verified owner/admin according to the included admin bootstrap and security policies. Do not insert arbitrary admin user IDs or relax RLS.
3. Put **only the new project's public URL and publishable key** into `.env` (copy `.env.example`):

   ```ini
   VITE_SUPABASE_URL=https://YOUR_NEW_PROJECT_REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

4. To upload images and draft records, log in locally as the verified administrator. Set these variables in your **local environment** (do not commit credentials):

   ```text
   MELLOW_SUPABASE_URL=https://YOUR_NEW_PROJECT_REF.supabase.co
   MELLOW_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   MELLOW_ADMIN_EMAIL=<your verified admin login email>
   MELLOW_ADMIN_PASSWORD=<your password>
   ```

   Copy `data/mellow-pricing.example.json` to a local pricing file and fill every value with the actual seller-confirmed positive integer price in paisa (`price_cents`). Set `MELLOW_PRICING_FILE` to that file path. Run `npm ci` followed by `node scripts/sync-mellow-catalog.mjs`. Validation rejects missing or invalid prices before authentication or remote writes. The importer refuses both existing Hidayah project URLs and requires signed-in admin RLS authorization. It never imports customers or existing orders.
5. Imported products are **private drafts**, with inventory 0 and only the seller-confirmed prices supplied in the pricing file. No placeholder prices are generated. Review prices, stock, care information and safety descriptions in the admin before publishing.
6. Test image URLs, RLS and roles, admin edits, authentication, cart, custom gifts, checkout and payment configuration before opening for public orders.

## Local website preview

Run `npm ci`, `npm run dev`, then open the displayed local URL. With no Supabase environment, all 40 photos and product pages are previewed using bundled images. Full account, checkout and admin functionality requires a configured fresh Supabase project.

## Originality and photography

Every provided photo is retained exactly as uploaded, including the existing visible attribution. A clean alternative requires unmarked originals. No photograph has been generatively edited.

**2026 design update:** The images in this website package have high-quality WebP encodings (visual content unchanged); the included import script handles `image/webp`.
