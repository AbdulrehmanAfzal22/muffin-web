# Mellow Muffin — updated existing project

This delivery continues the uploaded React/Vite shopping project. It includes the complete editable source, all original bundled assets, database setup files, tests; the production build can be regenerated with `npm run build`.

## Open the website

This compact download includes the complete editable source and all original assets. Generated dist/ and node_modules/ are omitted to avoid duplicate files and reduce download size.

Install Node.js 22.12 or later. Extract the ZIP completely, open the mellow-muffin folder in a terminal, then run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production preview, run `npm run build` followed by `node serve.mjs`.

## Develop and verify

```sh
npm ci
npm run dev
npm run build
npm test
npm run test:gifts
npm run verify:assets
```

## Reference-based homepage

- Full-width hero and supplied autoplay video, with a pastel gradient over readable dark purple copy. Mobile has a full-width video below the copy.
- Moving circular category portraits with white rings, pastel cards, actual category counts and working category links.
- “Find your next obsession”: three continuous rows with alternating directions, category labels, product links, stack-and-unfold entrance, category filters, and pause/play controls.
- “Made to be loved”: one horizontal row of cards with filters, previous/next controls, touch scrolling, and See all products.
- “For every moment”: three image-led occasion cards with text beneath, matching the supplied reference layout in Mellow Muffin colours.
- The duplicate “Gifts worth giving” section shown in the latest screenshot has been removed.
- A full-width, continuously moving pastel rainbow announcement bar now includes six handmade-gift messages and emojis.
- Product title links use dark purple, including visited links; the footer wave has an explicit pastel rainbow SVG gradient.
- Original rainbow logo in the header, mobile menu and footer. All uploaded public assets and the 40-product catalog are unchanged byte for byte. Original red items within supplied photos remain untouched; interface accents use the pastel palette and purple.

## Styles and code

`src/styles/mellow-home.css` owns the reference-based homepage. `src/styles/storefront.css` consolidates the 45 former global stylesheet imports and removes superseded declarations and obsolete paint. Route-specific styles remain with their existing pages. Historical unloaded stylesheet files are retained for compatibility; do not add them back to `src/main.jsx`.

Other repairs include correct branding, honest support links, image URL handling, price-filter behaviour for unpriced products, and prevention of preview products resurfacing in an empty live catalog. The importer now requires actual seller-confirmed prices and never generates placeholder prices.

## Supabase and launch status

No live backend credentials were included. The intended project is `mellow`, under Hidayah. The earlier free-project-limit block is recorded in the project brief; no existing remote project was modified, paused or deleted during this work.

The real bundled catalog, product details, search, categories and moving sections work locally. Customer accounts, saved wishlists/carts, gift submission, orders, newsletter subscription and admin database operations need the new backend configured. Account and newsletter actions explain that availability is coming soon while configuration is absent. No simulated payment or order success is shown.

See `MELLOW_SUPABASE_SETUP.md` for configuration and the import workflow. The catalog has no supplied prices or stock: it continues to show Price on request. Fill actual prices using `data/mellow-pricing.example.json`, set `MELLOW_PRICING_FILE`, and review stock before publishing products.

See `VALIDATION.md` for checks and verification limits.
