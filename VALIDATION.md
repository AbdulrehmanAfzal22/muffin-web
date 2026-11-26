# Validation — 26 October 2026

## Completed

- Production Vite build.
- 109 automated tests: existing route/auth guards, commerce utilities, variant selection, gift logic, import-price validation, price filters, photo mappings, and production HTTP/video serving.
- Local PostgreSQL-compatible custom gift regression suite: creation, retries, user isolation, denied anonymous access, combined stock limits, mixed and gift-only checkout, price snapshots, atomic failure and exact stock decrement. These are isolated test fixtures, not live store transactions.
- SHA-256 checks for 45 supplied product/brand/video assets. All public assets were additionally compared directly with the uploaded archive; none changed. The catalog JSON is also identical to the upload.
- Browser inspection at desktop size and in 390 px mobile / 820 px tablet frames. No horizontal document overflow in the inspected layouts.
- Browser verification of search results, quick view, product details, mobile menu, mobile filter drawer, moving-row pause/play, three product rows, one-row favourite rail, circular category dimensions and original logo rendering.
- No broken loaded images on inspected homepage, shop or product views. Every catalog photo mapping was checked separately on disk.

## Preserved and requiring live verification

The existing authentication, protected customer routes, cart/wishlist services, checkout, order history, admin pages, Supabase migrations and functions remain. Their full remote operation could not be verified without a configured live backend. No existing Supabase projects were changed.

The preview products have no supplied selling prices or available stock. Purchase and gift submission cannot be demonstrated against these unpriced records. Price on request is intentional. Add genuine prices and inventory, configure the new project, then verify real sign-in, RLS, admin permissions, cart persistence, gift submission, payments and orders before accepting customer orders.

Browser responsive frames test CSS layout; physical-device Safari playback, touch behaviour, real payment processing and live mail delivery remain launch checks.

## Latest screenshot corrections

Removed the duplicate Gifts worth giving section shown in the first screenshot. The hero video and original assets remain intact. Replaced the static top notice with six emoji messages on a continuous rainbow ribbon, with pause/play and reduced-motion support. Restored inherited anchor colour and explicit plum product-title styling. Added an explicit front-wave SVG gradient to remove the black default fill. Verified ribbon motion, title colour rgb(53, 41, 68), section removal and rainbow footer rendering in the browser.
