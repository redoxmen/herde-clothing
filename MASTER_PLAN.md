# Herde Clothing — Master Plan for Production

This plan turns the demo page (`apple-inspir`) into a live shop with real products, real payments, and an admin panel.
One Next.js app holds the shop, the admin panel, and the server code.

---

## 1. Tools and cost

| Job | Tool | Plan | Note |
|---|---|---|---|
| Web app + server | Next.js (App Router, TypeScript) | Free | One project for shop and admin |
| Hosting | Vercel | Hobby for previews, Pro for the live shop | Hobby is for personal, non-commercial use. A live shop should use Pro (about $20/month). Check the current price. |
| Database, login, photos | Supabase | Free | Free tier: 500 MB database, 1 GB files, email login. Free projects pause after 7 days with no activity. Check current limits. |
| Payments | Razorpay | No monthly fee | Pay a small fee per paid order. UPI is built in. Cashfree is the backup. |
| Emails | Resend | Free | About 3,000 emails/month. Needs a verified sender domain. |
| Errors | Sentry | Free | About 5,000 errors/month. |
| Code | GitHub | Free | One branch per feature. Merge only when the build is green. |

All prices and free limits must be checked on each vendor's pricing page before launch. Vendor pages did not load while this plan was written.

---

## 2. Payments with UPI

**First choice: Razorpay.** It gives a ready checkout page with UPI (UPI app, UPI QR, collect request), cards, and netbanking. It also sends webhooks. A webhook is a secure call from Razorpay to our server that says "this payment is done".

**Free tool for UPI: your own UPI QR (zero fee).** You can make a UPI QR from your own UPI ID with any UPI app (GPay, PhonePe, Paytm). It costs nothing. But it does not confirm payments by itself. You must check each payment by hand. Use it only as a backup, or when orders are very few.

When Razorpay is ready, UPI payments flow like this:

1. Customer signs in and taps "Pay securely" on `/checkout`.
2. Our server reads the real prices from the database and creates the order with status `pending_payment`.
3. Our server creates a Razorpay order for that exact amount (in paise) and saves the Razorpay order id.
4. The Razorpay checkout opens on the screen. UPI is shown first. On a phone, the UPI app opens. On a computer, the customer scans a QR.
5. Razorpay calls our webhook `/api/webhooks/razorpay`. The server checks the signature, checks the amount, and marks the order `paid`. Then it lowers stock and sends the emails.
6. The browser returns to `/orders/[id]`. This page only shows the status from our database. It never marks an order paid by itself.

Rules that keep money safe:

- The server always computes the price. The browser sends only: product id, size id, and quantity.
- The webhook checks the signature. It also ignores a repeat event with the same event id.
- One order can have many payment tries. Each try gets a new Razorpay order id. Keep the latest one.
- Refunds are done in the Razorpay dashboard at first. The admin marks the order refunded with a note.

What you must prepare for Razorpay:

- PAN, bank account, business details, and KYC. Start this early. It can take a few days.
- Test keys work before KYC. Build and test with test keys first.
- Webhook URL: `https://herde-clothing.vercel.app/api/webhooks/razorpay`. Give it a webhook secret.
- Enable these events: `payment.captured`, `payment.failed`, `refund.processed`.

---

## 3. Pages: shop (customer)

The design stays from `apple-inspir`: Bodoni Moda and Inter fonts, forest green `#00450E`, ivory, gold. Each page below is its own route.

| # | Page | Route | What it shows and does |
|---|---|---|---|
| 1 | Home | `/` | Hero with new arrivals, "Shop by style" circles, collection strips, trust strip. Links to pages below. |
| 2 | All dresses | `/shop` | All published dresses in a grid. Filter by collection, size, price. Sort: new first, price low to high, price high to low. |
| 3 | Collections | `/collections` | List of collections with a cover photo. |
| 4 | One collection | `/collections/[slug]` | Grid for one collection (new-arrivals, occasion-wear, for-her) with filters. |
| 5 | Search | `/search` | Search by name or colour. Shows results or "No dress found." |
| 6 | Dress page | `/dresses/[slug]` | Photo gallery, name, price, size picker (only sizes in stock), quantity, "Add to bag", wishlist heart, details, delivery note, related dresses. |
| 7 | Wishlist | `/wishlist` | Saved dresses. Remove or add to bag. Guests see a sign-in prompt. |
| 8 | Bag | `/bag` | Items with size and quantity, change or remove, subtotal, delivery charge, total, coupon field, "Checkout" button. |
| 9 | Sign in | `/login` | Email one-time code. No password to remember. Returns to the page the customer came from. |
| 10 | Checkout | `/checkout` | Name, phone, email, delivery address (pick saved or new), order summary, "Pay securely". Needs sign-in. |
| 11 | Order and payment status | `/orders/[id]` | One page for one order. After Razorpay returns: "Confirming your payment..." until the webhook lands. Then items, address, payment, status steps, and tracking number. If unpaid: "Pay now" opens Razorpay again. |
| 12 | My account | `/account` | Profile: name and phone (edit in place), email. Links to orders and addresses. Sign out. |
| 13 | My orders | `/account/orders` | All orders: date, total, payment status, order status. Each links to `/orders/[id]`. |
| 14 | Addresses | `/account/addresses` | Saved addresses. Add, edit, delete, set default. |
| 15 | About | `/about` | Story, with real contact details. |
| 16 | Contact | `/contact` | Real WhatsApp number, Instagram, email, hours. |
| 17 | Shipping | `/shipping` | Delivery time, charges, tracking. |
| 18 | Returns and refunds | `/returns` | Return and refund rules. Razorpay asks for this page. |
| 19 | Privacy | `/privacy` | What data we keep and why. |
| 20 | Terms | `/terms` | Sale terms. |

Contact, shipping, returns, and policy texts are placeholders today. They need real content before launch.

## 3A. Shared design flow for the shop

Every shop page sits inside one shared layout, `app/(site)/layout.tsx`. So the header, menu, footer, and loading look are the same on every page. The look comes from `apple-inspir`:

- **Colours:** forest green `#00450E`, ivory `#EEF5E8`, soft surface `#F7F6F2`, body text `#171916`, muted text `#66675F`, gold `#B08D3C`, paper white cards.
- **Fonts:** Bodoni Moda for headings, Inter for body and buttons.
- **Shapes:** photos in the 376:509 ratio, cards with 12 px rounded corners, pill buttons, thin 1 px borders.

What every shop page shares:

| Part | What it is |
|---|---|
| Announcement bar | Slim dark strip on top. Text comes from admin settings. |
| Header | Menu button, Herde logo, search box, wishlist heart with count, bag with count. Sticky on top. Hides on scroll down, shows on scroll up (same as now). |
| Full-screen menu | Home (`/`), Collections (`/collections`), New Arrivals (`/collections/new-arrivals`), Kids (`/shop`), About Us (`/about`). Same dark overlay with photos and gold hover. |
| Footer | Logo, then columns: Shop (collections), Help (shipping, returns, contact), Company (about, privacy, terms), Account (sign in, my orders, wishlist). |
| Mobile bottom bar | Home, Shop, Search, Wishlist, Bag. Shows on phones only. |
| Loading | Splash on first Home visit. Small ring and disc spinner on page change. |

Page flow for the customer:

`Home` -> `Collections` (or `Shop` / `Search`) -> `Dress page` -> `Bag` -> `Sign in` -> `Checkout` -> `Razorpay UPI` -> `Order status` -> `My orders` -> `Order detail`.

How each page type looks:

| Page type | Design notes |
|---|---|
| Home | Same layout as now: hero with new arrivals and caption dots, style circles, collection strips, trust strip. Dresses now come from the database. |
| Shop, collection, search | Same dress card as Home. Grid: 2 columns on a phone, 3 to 4 on desktop. Filters as chips in the same pill style. Empty result uses the same "No dress found." line. |
| Dress page | Desktop: large photo gallery on the left, name, price, size, Add to bag on the right. Phone: photo on top. Same green price, same size select, same heart on the photo corner, full-width Add button. Related dresses below in the same card. |
| Bag | One page, not a pop-up. Same list style as the current "My order" panel. Green total, delivery line, same pill CTA for Checkout. |
| Sign in | Centered splash disc with logo, one email box, then a 6 digit code box. Same green pill button. |
| Checkout | Same header, plus a small step line: Bag -> Details -> Pay. Desktop: form on the left, order summary card on the right. Phone: summary on top. Green "Pay securely" button with UPI note. |
| Order status | Centered card with a step row: Placed, Paid, Packed, Shipped, Delivered. Spinner disc while payment is confirming. |
| Account pages | Left tab list on desktop, chips on a phone: Profile, Orders, Addresses. Content in white cards on the ivory surface. |
| Text pages (about, contact, shipping, returns, privacy, terms) | Same display heading, text in one 720 px column. Contact uses the green rounded panel style from today. |
| 404 and error | Centered disc logo, serif title, one forest green button back to Home. |

## 4. Pages: admin panel

All admin routes start with `/admin`. Only signed-in users with the `admin` role can open them. Other users are sent back to `/admin/login`.

| # | Page | Route | What it shows and does |
|---|---|---|---|
| 1 | Admin sign in | `/admin/login` | Email one-time code. Not an admin: "You do not have access." |
| 2 | Dashboard | `/admin` | Cards: orders today, waiting for payment, paid, to pack, low stock. Latest 10 orders. |
| 3 | Products | `/admin/products` | Table: photo, name, price, total stock, status, collections. Search and filter. Button "Add dress". |
| 4 | Add dress | `/admin/products/new` | Form: name, description, price (₹), compare price, collections, sizes with stock, photos (upload to Supabase Storage), "published", "new". |
| 5 | Edit dress | `/admin/products/[id]` | Same form filled in. Fast price and stock edit. Reorder or remove photos. Publish or hide. Archive if it has no orders. |
| 6 | Collections | `/admin/collections`, `/admin/collections/new`, `/admin/collections/[id]` | Add or edit a collection: title, slug, cover photo, order, active. |
| 7 | Orders | `/admin/orders` | All orders. Filter by order status, payment status, date. Search by order number, phone, email. |
| 8 | Order detail | `/admin/orders/[id]` | Items, customer, address, payment ids, history. Buttons: Mark packed, Mark shipped (tracking number), Mark delivered, Cancel unpaid order, Add note, Print slip. Mark refunded after refund in Razorpay. |
| 9 | Print slip | `/admin/orders/[id]/print` | Clean black-on-white page to print or save as PDF: order number, items with size and qty, address, phone. No admin menu. |
| 10 | Customers | `/admin/customers` | Name, email, phone, number of orders, total spent. |
| 11 | Customer detail | `/admin/customers/[id]` | Profile, addresses, order list. |
| 12 | Discounts | `/admin/discounts`, `/admin/discounts/new`, `/admin/discounts/[id]` | List, add, and edit coupon codes: code, percent or fixed amount, minimum order, expiry, active. (Can come in phase 2.) |
| 13 | Delivery | `/admin/delivery` | Flat delivery charge, free delivery above an amount, delivery estimate text. |
| 14 | Store settings | `/admin/settings` | Announcement text, WhatsApp, Instagram, email, footer text. List of admin emails. |

Design flow for the admin panel:

- Same brand colours and fonts, but plain and dense for fast work. No splash and no shop header.
- Left sidebar in forest green with ivory text: Dashboard, Products, Collections, Orders, Customers, Discounts, Delivery, Settings. On a phone it folds into a top menu button.
- Content area on the ivory surface, white cards and tables, thin 1 px borders.
- One main action per screen in solid green. Other actions in outline. Delete and cancel in red text.
- Admin flow: `/admin/login` -> `/admin` dashboard -> Products -> Add or Edit dress (upload photos, set price and stock per size). Orders -> Order detail -> Print slip -> mark packed, shipped, delivered. Settings changes show on the shop right away.
- Admin uses plain English labels, one question per field, and a short helper line under price, stock, and photo fields.

## 5. Loading screens and states

| Where | What shows |
|---|---|
| First visit to Home | The current disc and ring logo splash. Shows once per session. Short: at most 1.6 s. Skipped when the user turns on "reduce motion". |
| Moving between pages | `loading.tsx` in each area, with the small ring and disc spinner (the current `.mini` look). |
| Photos | Fixed width and height (no page jump), a soft placeholder color, then the photo fades in. |
| Bag and wishlist actions | Button shows a busy state until done. |
| Checkout | "Creating order..." while the server makes the order. Pay button locks to stop double taps. |
| After payment returns | `/orders/[id]` shows "Confirming your payment...". It checks the database every 2 s for up to 60 s. Then it shows the paid state or a "Check again" button. |
| Admin tables | Skeleton rows while data loads. |
| Errors | `error.tsx` with "Something went wrong. Try again." and one error id. The error goes to Sentry. |
| Wrong link | `not-found.tsx` (404) with a link to Home. |

## 6. Database tables (Supabase Postgres)

Money is stored as whole rupees in `integer` columns, or as paise. Pick one and keep it. This plan uses **rupees**.

| Table | Main columns | Purpose |
|---|---|---|
| `profiles` | `id` (= auth user id), `full_name`, `phone`, `role` (`customer` or `admin`), `created_at` | One row per signed-in user. |
| `addresses` | `id`, `user_id`, `full_name`, `phone`, `line1`, `line2`, `city`, `state`, `pincode`, `is_default` | Saved delivery addresses. |
| `collections` | `id`, `slug`, `title`, `description`, `image_path`, `position`, `is_active` | New arrivals, Occasion wear, For her, and later ones. |
| `products` | `id`, `slug`, `name`, `description`, `price`, `compare_price`, `is_active`, `is_new`, `created_at`, `updated_at` | One dress. |
| `product_collections` | `product_id`, `collection_id` | A dress can be in many collections. |
| `product_images` | `id`, `product_id`, `storage_path`, `alt`, `position` | Photos in Supabase Storage bucket `products`. |
| `product_variants` | `id`, `product_id`, `size_label` (e.g. "1–2 years"), `stock`, `position` | Size and stock for each size. |
| `orders` | `id`, `order_no` (e.g. `HRD-0001`), `user_id`, `status` (`pending_payment`, `paid`, `packed`, `shipped`, `delivered`, `cancelled`), `subtotal`, `delivery_fee`, `discount`, `total`, `coupon_code`, `ship_name`, `ship_phone`, `ship_line1`, `ship_line2`, `ship_city`, `ship_state`, `ship_pincode`, `tracking_no`, `admin_note`, `created_at` | One order. Address is copied here so old orders keep the right address. |
| `order_items` | `id`, `order_id`, `product_id`, `variant_id`, `name`, `size_label`, `unit_price`, `qty`, `image_path` | Items, copied at order time. |
| `payments` | `id`, `order_id`, `razorpay_order_id`, `razorpay_payment_id`, `amount`, `status` (`created`, `captured`, `failed`, `refunded`), `method`, `created_at` | Each payment try. |
| `payment_events` | `event_id` (primary key), `type`, `order_id`, `received_at`, `payload` | Webhook log. Stops double handling of the same event. |
| `wishlists` | `user_id`, `product_id` (primary key pair) | Saved dresses for signed-in users. |
| `coupons` | `code`, `kind` (`percent` or `fixed`), `value`, `min_subtotal`, `expires_at`, `max_uses`, `used`, `is_active` | Discount codes. Phase 2. |
| `settings` | `key`, `value` (jsonb) | Delivery fee, free delivery above, contact texts, announcement. |

The 8 current dresses and their 3 collections are loaded by a seed script. The current sizes are the same for all: 1–2, 2–3, 3–4, 4–5 years. Stock starts at 0 until you set it in admin.

## 7. Who can do what (access rules)

These rules live in the database (Row Level Security, RLS). The server uses the service role key, which stays secret on the server only.

| Data | Visitor | Customer | Admin |
|---|---|---|---|
| Active products, photos, collections | Read | Read | Read, write |
| Own profile, addresses, wishlist | — | Read, write own | Read all |
| Orders and payments | — | Read own only | Read all |
| Create order, mark paid | — | No direct write. Server only. | Server only |
| Upload product photos | — | — | Server checks role first |
| Settings, coupons | Read public keys | Read public keys | Read, write |

Important: the browser never writes prices, stock, or payment status. All of that goes through server code.

## 8. Project structure

```
web/                                <- new Next.js app (old static site stays live while we build)
  app/
    (site)/                         <- shop pages share one layout: header, menu, search, bag, footer
      page.tsx                      /                         Home
      shop/page.tsx                 /shop                     All dresses
      collections/page.tsx          /collections
      collections/[slug]/page.tsx   /collections/[slug]
      search/page.tsx               /search
      dresses/[slug]/page.tsx       /dresses/[slug]
      wishlist/page.tsx             /wishlist
      bag/page.tsx                  /bag
      login/page.tsx                /login
      checkout/page.tsx             /checkout
      orders/[id]/page.tsx          /orders/[id]
      account/page.tsx              /account
      account/orders/page.tsx       /account/orders
      account/addresses/page.tsx    /account/addresses
      about/page.tsx                /about
      contact/page.tsx              /contact
      shipping/page.tsx             /shipping
      returns/page.tsx              /returns
      privacy/page.tsx              /privacy
      terms/page.tsx                /terms
      loading.tsx
    (admin)/
      admin/login/page.tsx           /admin/login
      admin/page.tsx                 /admin
      admin/products/page.tsx        /admin/products
      admin/products/new/page.tsx    /admin/products/new
      admin/products/[id]/page.tsx   /admin/products/[id]
      admin/collections/page.tsx     /admin/collections
      admin/collections/new/page.tsx
      admin/collections/[id]/page.tsx
      admin/orders/page.tsx          /admin/orders
      admin/orders/[id]/page.tsx     /admin/orders/[id]
      admin/orders/[id]/print/page.tsx  print slip
      admin/customers/page.tsx       /admin/customers
      admin/customers/[id]/page.tsx  /admin/customers/[id]
      admin/discounts/page.tsx       /admin/discounts
      admin/discounts/new/page.tsx   /admin/discounts/new
      admin/discounts/[id]/page.tsx  /admin/discounts/[id]
      admin/delivery/page.tsx        /admin/delivery
      admin/settings/page.tsx        /admin/settings
      layout.tsx                     <- admin look, admin guard
      loading.tsx
    api/webhooks/razorpay/route.ts   <- payment webhook
    layout.tsx  not-found.tsx  error.tsx  global-error.tsx
    sitemap.ts  robots.ts
  components/
    site/      header, menu, search, bag drawer, product card, gallery, filters, footer
    admin/     sidebar, tables, forms, photo uploader, order actions
    loading/   Splash, Spinner, Skeleton, BusyButton
  lib/
    supabase/browser.ts  supabase/server.ts  supabase/admin.ts
    auth.ts        who is signed in, is this user an admin
    money.ts       rupee format (₹5,500)
    cart.ts        bag stored in a cookie, re-priced on the server
    razorpay.ts    create order, verify webhook signature
    email.ts       Resend templates
    validation.ts  form checks (zod)
    orders.ts      create order, mark paid, stock change
  supabase/
    migrations/    SQL for tables, RLS, triggers
    seed.sql       the 8 dresses
  public/          logos, old photos, fonts
  tests/           money and stock logic checks
```

Server Components load data. Server Actions do writes (add to bag, checkout, admin save). Client Components are used only for the parts that need clicks and state.

## 9. Settings (environment variables on Vercel)

| Name | Where from | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project settings | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project settings | No |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project settings | Yes |
| `RAZORPAY_KEY_ID` | Razorpay dashboard | No |
| `RAZORPAY_KEY_SECRET` | Razorpay dashboard | Yes |
| `RAZORPAY_WEBHOOK_SECRET` | Set by you in Razorpay dashboard | Yes |
| `RESEND_API_KEY` | Resend dashboard | Yes |
| `ORDER_EMAIL_TO` | Your order inbox | No |
| `NEXT_PUBLIC_SITE_URL` | `https://herde-clothing.vercel.app` | No |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry project settings | No |

Secrets stay in Vercel and `.env.local`. Never in GitHub.

## 10. Build order: page design steps (one branch per step)

Work happens in `web/`. The live static site and `main` stay untouched until the cutover step. Push to `main` only with your OK. Preview links come from a separate Vercel project, `herde-clothing-web`. The live static project, `herde-clothing`, keeps serving the domain until cutover.

Each step builds the pages for one thing. Every page uses the shared layout and design from 3A. One page type is not mixed with another in the same step, so you can check one group of pages at a time.

| Step | Branch | Pages and work in this step | Done when | Status |
|---|---|---|---|---|
| 0 | `feat/nextjs-setup` | Base: Next.js app, fonts, colours, shop layout (announcement bar, header with search, full-screen menu, footer, mobile bottom bar), splash, page spinner, 404, error page, Sentry. Home page design from apple-inspir with the 8 seed dresses as local data: hanging dress hero carousel, name strip, shop by style circles, promo tiles, trust strip, 3 dress rails with photos, contact band. Heart and Add use browser storage for now (Steps 5 and 7 replace it). Previews use a separate Vercel project `herde-clothing-web`; the live static project `herde-clothing` stays as it is. | Home matches apple-inspir with photos on a preview link. | Done |
| 1 | `feat/supabase-schema` | Data base: tables, access rules, photo bucket, seed of the 8 dresses, generated types. Schema, seed, clients, and the `db:check` script are written and waiting for the Supabase project (the token on this machine cannot create a project). | The 8 seed dresses read from the database. | In progress |
| 2 | `feat/pages-home` | Wire the Home page (design already in Step 0) to the database: hero, style circles, promo tiles, trust strip, dress rails and dress cards. | Home shows the same look and reads dresses from the database. | Todo |
| 3 | `feat/pages-browse` | Browse pages: `/shop`, `/collections`, `/collections/[slug]`, `/search`. Card grid, filter chips, empty state. | Dresses show in the grid; filters and search work on phone and desktop. | Todo |
| 4 | `feat/pages-dress` | Dress page: `/dresses/[slug]` with photo gallery, price, size select with stock, Add to bag, related dresses, heart to wishlist. | A dress opens with all its photos, sizes, and related items. | Todo |
| 5 | `feat/pages-auth` | Sign in page: `/login` with email and 6 digit code, redirect back, wishlist sync. | Sign in works and each user keeps their own wishlist. | Todo |
| 6 | `feat/pages-account` | Account pages: `/account`, `/account/orders`, `/account/addresses`, `/orders/[id]` with unpaid and status steps. Add and edit address form. | A signed-in user sees only their own account, orders, and addresses. | Todo |
| 7 | `feat/pages-bag-checkout` | Bag page `/bag` and checkout page `/checkout`: cookie bag, address picker, order summary, server-made total. | A bag survives a refresh; the total always comes from the server. | Todo |
| 8 | `feat/pages-payment` | Payment wiring: Razorpay order create, pay button, UPI flow, webhook, "Confirming your payment..." state on `/orders/[id]`, Pay now retry. | Test mode: a UPI test payment marks the order paid; a fake return cannot. | Todo |
| 9 | `feat/emails` | No new pages. Resend emails: order paid (customer and you), order shipped. | Both emails arrive in test. | Todo |
| 10 | `feat/pages-text` | Text pages: `/about`, `/contact`, `/shipping`, `/returns`, `/privacy`, `/terms`, styled and linked in the footer. Real words added when you send them. | All 6 pages open from the footer with no broken link. | Todo |
| 11 | `feat/admin-login` | Admin base: `/admin/login`, admin guard, green sidebar shell, `/admin` dashboard. | A non-admin user is blocked from `/admin`. | Todo |
| 12 | `feat/admin-products` | Admin products: `/admin/products`, `/admin/products/new`, `/admin/products/[id]`, photo upload, `/admin/collections`, `/admin/collections/new`, `/admin/collections/[id]`. | You add a dress with photo and price, and it shows on the shop. | Todo |
| 13 | `feat/admin-orders` | Admin orders: `/admin/orders`, `/admin/orders/[id]`, `/admin/orders/[id]/print`, `/admin/customers`, `/admin/customers/[id]`. | You move an order: paid, packed, shipped with tracking, delivered, and print a slip. | Todo |
| 14 | `feat/admin-settings` | Admin settings: `/admin/delivery`, `/admin/settings`, `/admin/discounts`, `/admin/discounts/new`, `/admin/discounts/[id]` (discounts are phase 2 optional). | A change in settings shows on the shop right away. | Todo |
| 15 | `feat/launch` | Full test pass, real content, Razorpay live keys, live webhook, cutover. | One real small payment succeeds and the order shows paid. | Todo |

How each step runs:

1. I create the branch and build the pages for that step.
2. I open a pull request. Vercel gives a preview link.
3. I check the build is green and the pages load on phone and desktop.
4. You open the preview link, look at those pages, and say OK or list changes.
5. After your OK, the pull request merges. Then the next step starts.

## 11. Tests that must pass before launch

- A customer opens Home, picks a dress, adds size and quantity, and pays by UPI in test mode.
- The order shows `paid` only after the webhook. A faked return URL does not change it.
- The same webhook sent twice changes nothing the second time.
- A wrong webhook signature gets a 400 and changes nothing.
- After payment, stock drops for the right size only. An out-of-stock size cannot be added to the bag.
- Changing the price in the browser does not change the order total.
- A customer cannot read another customer's orders, addresses, or wishlist (check with two test users).
- A customer cannot open `/admin` or change a product.
- An admin can add a dress with two photos, set price and stock per size, publish it, then hide it.
- An admin can move an order: paid, packed, shipped with tracking, delivered.
- Bag, checkout, and payment pages work on a 360 px phone screen.
- Screen reader labels are present on bag, menu, and pay buttons.
- Splash never blocks a user with "reduce motion" turned on.
- Sentry test error appears in the Sentry project.

## 12. Launch and after

1. Razorpay KYC approved. Live keys added to Vercel. Webhook set to the live URL with a new secret. Do one real order for ₹1 and refund it.
2. Resend domain verified. Send a test order email from the real address.
3. Vercel project: point the domain at `herde-clothing-web` (Root Directory `web`) and set the production branch rule, or change Root Directory on `herde-clothing`. Decide with you. Keep `herde-clothing` as a rollback until two weeks of clean live orders.
4. Keep the old `index.html` on disk as a backup. Remove it from the deploy after 2 weeks of clean live orders.
5. Turn on Supabase daily backups (paid add-on) or a weekly export.
6. Watch Sentry and the Razorpay dashboard for the first week.

## 13. Open items for you

- Real WhatsApp number, Instagram, email, and shop address for `/contact` and `/about`.
- Delivery charge, free delivery above which amount, and delivery time text.
- Returns and refund rules text.
- Razorpay account and KYC start. Without it, live payments cannot start.
- Vercel Pro yes or no (Hobby is not for commercial shops).
- Admin email addresses (the people who may open `/admin`).
