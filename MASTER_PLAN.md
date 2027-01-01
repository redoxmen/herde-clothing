# Herde Clothing production master plan

Dec 31, 2026 · @Redoxmen

This plan turns the current static Herde page into a real store: Next.js on Vercel, Supabase for data and logins, a UPI-capable payment gateway, and an admin panel where you add dresses and set prices without touching code.

## Stack

| Layer | Tool | What it does for Herde |
| --- | --- | --- |
| Web app and server | Next.js (App Router, TypeScript) | One project for the shop pages, the admin panel and all server code. Free. |
| Hosting | Vercel | Preview links on Hobby. A live shop should use Pro (about $20/month; check the current price). |
| Data, logins, photos | Supabase | Postgres database, email-code sign-in and the product photo bucket. Free tier: 500 MB database, 1 GB files; free projects pause after 7 days with no activity. Check current limits. |
| Payments | Razorpay | UPI checkout and payment webhooks. No monthly fee; a small fee per paid order. Cashfree is the backup. |
| Emails | Resend | Order emails and the custom SMTP sender for login codes. Free: about 3,000 emails/month. Needs a verified domain. |
| Errors | Sentry | Error tracking. Free: about 5,000 errors/month. |
| Code | GitHub | One branch and one pull request per phase. Merge only when the build is green. |

## Architecture

![Diagram: Only the server code touches prices, stock and payments (architecture · 2 visitors, 1 Vercel app, 3 services)](images/chart-d6a825bd6b203d6a.png)

+ Vercel: one Next.js app
  + Shop pages · browse, bag, checkout
  + Admin panel · dresses, prices, orders
  + Server code (highlighted) · prices, orders, stock · payment webhook
+ Customer · phone or computer
+ Admin (you) · dresses and orders
+ Supabase · database, logins, product photos
+ Razorpay · UPI checkout and payment webhook
+ Resend · order emails
+ The browser sends only dress ids, sizes and quantities. Razorpay confirms payment to the server, never to the browser.
+ Customer → Shop pages
+ Admin (you) → Admin panel
+ Server code → Supabase
+ Server code ↔ Razorpay
+ Server code → Resend

The shop and admin panel are one app on Vercel. Supabase stores data, Razorpay takes payment, and Resend sends emails.

## Database

Supabase Postgres holds 18 tables. Money is stored as whole rupees and converted to paise only when calling Razorpay. Tables marked **New** are added to make stock, guests, returns and audits work.

| Table | Key columns | Purpose |
| --- | --- | --- |
| `profiles` | id (auth user), full\_name, phone, role | Customer or admin |
| `addresses` | user\_id, line1, city, state, pincode, is\_default | Saved addresses |
| `collections` | slug, title, image\_path, position, is\_active | Groups of dresses |
| `products` | slug, name, description, price, compare\_price, is\_active, is\_new | One dress |
| `product_collections` | product\_id, collection\_id | Many-to-many link |
| `product_images` | product\_id, storage\_path, alt, position | Photos in Storage |
| `product_variants` | product\_id, size\_label, stock, position | Size and stock |
| `orders` | order\_no, user\_id (nullable for guests), guest\_email, guest\_phone, status, subtotal, delivery\_fee, discount, total, address copy, tracking\_no | One order; address is copied so it never changes later |
| `order_items` | order\_id, variant\_id, name, size\_label, unit\_price, qty | Items copied at order time |
| `payments` | order\_id, razorpay\_order\_id, razorpay\_payment\_id, amount, status | Each payment try |
| `payment_events` | event\_id (primary key), type, payload | Webhook log; blocks double handling |
| `stock_holds` (**New**) | variant\_id, order\_id, qty, expires\_at | Holds stock for about 15 minutes while the customer pays |
| `returns` (**New**) | order\_id, status, reason, photo\_path, refund\_amount | Return requests |
| `return_items` (**New**) | return\_id, order\_item\_id, qty | Which items come back |
| `wishlists` | user\_id, product\_id | Saved dresses |
| `coupons` | code, kind, value, min\_subtotal, expires\_at, used | Discounts, phase 2 |
| `settings` | key, value | Delivery fee, contact texts, legal details |
| `activity_log` (**New**) | actor\_id, action, target, before, after, created\_at | Who changed what |

**Rules that keep the data right**

- `order_no` comes from a database sequence, so two orders never share a number.
- Stock changes only through one database function that checks `stock >= qty` in the same step, so stock can never go below zero.
- Customers read only their own rows (Row Level Security). The browser never writes prices, stock or payment status.
- Use two Supabase projects: one for testing, one for the live shop.

## Pages

Herde needs 25 customer pages, 16 admin pages, and three system screens (loading, 404, error). Pages marked **New** are missing from the 20-page shop list in the earlier plan. The list follows research on shopper behaviour and India’s e-commerce rules: [Baymard’s checkout research](https://baymard.com/checkout-usability) reports that most leading sites have mediocre checkout UX, and [Baymard’s product page study](https://baymard.com/research-articles/current-state-ecommerce-product-page-ux) found up to 62% of sites have mediocre product pages. India’s [2026 e-commerce amendment rules](https://chambers.com/articles/india-s-new-e-commerce-rules-what-the-consumer-protection-e-commerce-amendment-rules-2026) require a prominently shown legal name, address and grievance officer contact.

### Customer pages

| Page | Route | Must have | States to build |
| --- | --- | --- | --- |
| Home | `/` | Hero, new arrivals, collections, trust strip | Loading, no products yet |
| All dresses | `/shop` | 2-column grid on phone; filters for collection, size in stock, price, colour; sort; result count | Skeleton, no match |
| Collections | `/collections` | Cover photo and count per collection | Empty |
| One collection | `/collections/[slug]` | Same grid and filters, collection intro | Empty, unknown slug |
| Search | `/search` | Search by name or colour, clear box, link to all dresses | No dress found |
| Dress | `/dresses/[slug]` | Photo gallery with zoom, price, size picker that shows sold-out sizes, size guide link, delivery estimate by pincode, return summary, wishlist heart, related dresses, sticky Add button on phone | Sold out, one size left |
| Bag | `/bag` | Change size and quantity, remove, move to wishlist, price re-check, delivery fee, total, coupon | Empty bag, price changed, item sold out |
| Checkout | `/checkout` | One page: contact, address with pincode check, summary, UPI first, policy links; guest or signed-in | Address error, payment failed |
| Order | `/orders/[id]` | Status steps, payment state, items, address, tracking, cancel before packing | Confirming payment, failed with Pay again, cancelled |
| Track order (**New**) | `/track` | Order number plus phone, for guests | Not found |
| Return request (**New**) | `/orders/[id]/return` | Pick items, reason, photo | Return window closed |
| Invoice (**New**) | `/orders/[id]/invoice` | Printable invoice with seller name and address | Not paid yet |
| Sign in | `/login` | Email code, return to the previous page | Wrong code, expired, too many tries |
| Account | `/account` | Name, phone, email, sign out | Loading |
| My orders | `/account/orders` | Date, total, status, link to each order | No orders yet |
| Addresses | `/account/addresses` | Add, edit, delete, default | None saved |
| Wishlist | `/wishlist` | Works for guests, syncs after sign in, move to bag | Empty |
| Size guide (**New**) | `/size-guide` | Age to height and chest table measured on real dresses | None |
| FAQ (**New**) | `/faq` | Delivery, payment, sizing, returns | None |
| About, Contact, Shipping, Returns and refunds, Privacy, Terms | six routes | Contact shows legal name, address, email, phone and grievance officer | None |
| Loading, 404, error | system | Ring spinner, link home, error id sent to Sentry | None |

### Admin pages

| Page | Route | Must have |
| --- | --- | --- |
| Sign in | `/admin/login` | Email code, admin allow-list, second step later |
| Dashboard | `/admin` | Orders today, waiting for payment, to pack, low stock, latest orders |
| Products | `/admin/products`, `/new`, `/[id]` | Photos, price, compare price, sizes with stock, publish or hide |
| Collections | `/admin/collections` | Title, cover, order, active |
| Inventory (**New**) | `/admin/inventory` | Stock per size in one table, low-stock filter, quick edit |
| Orders | `/admin/orders` | Filters for status, payment, date; search by number, phone, email |
| Order detail | `/admin/orders/[id]` | Mark packed, shipped with tracking, delivered; cancel unpaid; notes |
| Print slip | `/admin/orders/[id]/print` | Packing slip and address label |
| Returns and refunds (**New**) | `/admin/returns` | Requests, approve or reject, refund status, restock |
| Payments (**New**) | `/admin/payments` | Razorpay payments next to orders; flags mismatches |
| Customers | `/admin/customers`, `/[id]` | Profile, addresses, order history |
| Discounts | `/admin/discounts` | Code, percent or fixed, minimum, expiry |
| Delivery | `/admin/delivery` | Flat fee, free above amount, delivery text |
| Settings | `/admin/settings` | Announcement, contact details, legal name, grievance officer, admin emails |
| Activity log (**New**) | `/admin/activity` | Who changed a price or stock, and when |

## UPI payments

Start with Razorpay: it has the clearest webhook and payment-recovery documentation, and Cashfree is the fallback if fees matter more. Headline domestic rates are about 1.95% to 2% plus 18% GST ([Razorpay](https://razorpay.com/blog/?p=27855), [EDUCBA comparison](https://www.educba.com/?p=740819)). Confirm every figure on each gateway’s pricing page before signing, because UPI fee rules were reported to change in October 2026.

| Option | Headline fee | Good for | Watch out for |
| --- | --- | --- | --- |
| Razorpay | About 2% + GST | Best documentation, test mode, webhooks, fetch fallback | Slightly higher fee |
| Cashfree | About 1.95% + GST | Lower fee, UPI-heavy sales | Smaller community |
| PhonePe Payment Gateway | About 1.99% shown, with a limited offer | Customers already on PhonePe | Newer as a gateway |
| Your own UPI QR | No fee | Backup when orders are very few | No automatic confirmation; you check each payment by hand |

**Rules for the integration**

- Razorpay says the browser callback can be lost, blocked or forged, so fulfil only from the webhook or a fetch ([payment status recovery](https://razorpay.com/docs/payments/payment-gateway/payment-status-recovery)).
- Verify the `X-Razorpay-Signature` header on the raw body, store event ids, and skip repeats ([webhook best practices](https://razorpay.com/docs/payments/payment-gateway/s2s-integration/test-s2s/best-practices/webhooks-and-fetch-apis.md)).
- If no webhook arrives, fetch the order’s payments from Razorpay and check that status and amount match.
- Start KYC now (PAN, bank account, business details). Test keys work before KYC, so building can start today.

## Order and payment flow

An order is marked paid only when the server confirms it with Razorpay, never because the browser says so.

1. The customer taps Pay on `/checkout`. The browser sends only product ids, size ids and quantities.
2. The server reads real prices, checks stock, and creates the order as `pending_payment`.
3. The server holds the stock for about 15 minutes and creates a Razorpay order for the exact amount in paise.
4. Razorpay checkout opens with UPI first. On a phone the UPI app opens; on a computer the customer scans a QR.
5. Razorpay calls `/api/webhooks/razorpay`. The server checks the signature and amount, marks the order `paid`, turns the hold into a real stock drop, and sends emails.
6. The customer returns to `/orders/[id]`, which shows “Confirming your payment” and reads the database every 2 seconds for up to 60 seconds.
7. If nothing has arrived, the page offers “Check again”. That button makes the server fetch the payment from Razorpay and settle the order from the answer.
8. A timed job runs every 10 minutes: it re-checks old pending orders with Razorpay, and cancels unpaid orders after the hold expires and returns their stock.

**Other paths**

- **Payment fails:** the order stays open, the customer sees Pay again, and each try gets a new Razorpay order id.
- **Two buyers, one dress:** the hold means the second buyer is told the size is taken before paying.
- **Cancel or return:** the admin approves, refunds in Razorpay, marks the order refunded, and restocks the size.

## Security and reliability

| Risk | Rule |
| --- | --- |
| Login emails stop | Supabase’s built-in sender is for testing only: it allows 2 emails per hour. Connect a custom SMTP sender such as Resend before launch ([Supabase rate limits](https://supabase.com/docs/guides/auth/rate-limits), [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)). |
| Price tampering | The server computes every price; the browser sends ids and quantities only. |
| Fake payment return | Orders turn paid only from the signed webhook or a server fetch. |
| Duplicate webhooks | `payment_events.event_id` is a primary key, so a repeat does nothing. |
| Lost webhook | “Check again” button plus a 10-minute reconcile job. |
| Overselling | Stock holds and one atomic stock function. |
| Data leaks | Row Level Security on every table; the service key lives only on the server. |
| Admin takeover | Admin allow-list by email, role checked on the server for every admin action, second step later, activity log. |
| Bots and abuse | Rate limits on sign-in codes, coupons and checkout; bot check on the sign-in form. |
| Site down | Supabase Pro plan at launch (free projects pause after inactivity), daily backups, Vercel instant rollback, Sentry alerts to your phone. |
| Secrets | Only in Vercel settings and `.env.local`, never in GitHub. |

## Build phases

Each phase is one branch and one pull request with a preview link. Nothing reaches `main` without your OK. Phases 0 to 7 are done. Phase 8 is in review and needs Razorpay test keys. Phase 9 is in review on branch `feat/payment-recovery`.

| # | Phase | Done when | Status |
| --- | --- | --- | --- |
| 0 | Next.js app, design, shared layout, home design | Home matches the current design on a preview link | Done |
| 1 | Supabase tables, access rules, photo bucket, seed | The 8 dresses read from the database | Done |
| 2 | Home page from the database | Home looks the same and reads live data | Done |
| 3 | Shop, collections, search | Grid, filters and search work on phone and desktop | Done |
| 4 | Dress page | Gallery, sizes with stock, related dresses, heart | Done |
| 5 | Sign in and wishlist sync | Each user keeps their own wishlist | Done |
| 6 | Account, addresses, order page | A user sees only their own data | Done |
| 7 | Bag and checkout | The bag survives a refresh; the total comes from the server | Done |
| 8 | Razorpay payments and webhook | A test UPI payment marks the order paid; a fake return cannot | In review: needs Razorpay test keys |
| 9 | Stock holds, Check again button, reconcile job | A lost webhook is fixed within 10 minutes; the last dress cannot be sold twice | In review |
| 10 | Custom SMTP for login codes, order emails | Codes and both order emails arrive from your domain | Todo |
| 11 | Guest checkout, track order, return request, invoice | A guest can buy, track and request a return | In review on branch `feat/guest-checkout` |
| 12 | About, contact, shipping, returns, privacy, terms, size guide, FAQ | Every footer link opens a real page with your real details | Todo |
| 13 | Admin sign in, products, collections, inventory | You add a dress with photos and prices, and it shows on the shop | Todo |
| 14 | Admin orders, returns, payments, customers | You move an order to delivered, refund a return, and spot a mismatch | Todo |
| 15 | Admin delivery, settings, discounts, activity log | A settings change shows on the shop at once | Todo |
| 16 | Hardening: tests, rate limits, security headers, speed | All tests in the launch checklist pass | Todo |
| 17 | Launch: live keys, live webhook, domain | One real Rs 1 payment succeeds and is refunded | Todo |

Phase 9 adds one new Vercel setting: `CRON_SECRET`. The reconcile job sends it as a bearer token. Vercel Hobby allows only one cron run per day, so `web/vercel.json` runs the job at 03:00 UTC for now. On Vercel Pro, change the schedule to `*/10 * * * *` to run every 10 minutes.

## Launch checklist and open questions

**Tests that must pass**

- [ ] A customer picks a dress, chooses size and quantity, and pays by UPI in test mode.
- [ ] The order turns paid only after the webhook; a faked return URL changes nothing.
- [ ] The same webhook sent twice changes nothing; a wrong signature gets a 400.
- [ ] Stock drops for the right size only; a sold-out size cannot be added.
- [ ] A lost webhook is repaired by “Check again” and by the 10-minute job.
- [ ] Two buyers cannot both pay for the last dress.
- [ ] Changing a price in the browser does not change the total.
- [ ] Customer A cannot read customer B’s orders, addresses or wishlist; a customer cannot open `/admin`.
- [ ] An admin adds a dress with two photos, sets price and stock per size, publishes, then hides it.
- [ ] Bag, checkout and payment work on a 360 px phone; labels exist for screen readers.
- [ ] Login codes arrive from your own domain under load.

**India rules to confirm with an accountant or lawyer** (the [2026 amendment rules](https://chambers.com/articles/india-s-new-e-commerce-rules-what-the-consumer-protection-e-commerce-amendment-rules-2026) take effect 1 January 2027 according to [TaxGuru](https://taxguru.in/corporate-law/commerce-compliance-indias-direct-consumer-brands.html))

- [ ] Legal name, address, customer-care contact and grievance officer shown on the site.
- [ ] Return, refund, exchange, delivery cost and payment methods shown on product pages and at checkout.
- [ ] A shown price cut also shows the price it was cut from.
- [ ] Invoices carry the seller’s name and the correct GST details.
- [ ] Privacy policy covers what data is kept and why.

**Open questions for you**

- Real WhatsApp number, Instagram, email and shop address.
- Delivery charge, free-delivery amount, delivery time, courier choice.
- Will you offer cash on delivery? It is not in the plan.
- Return window and who pays return shipping.
- Do you want guest checkout? The plan recommends yes.
- Vercel Pro and Supabase Pro at launch: yes or no.
- Higher-resolution dress photos: the current ones are 376 px wide and look soft in a large gallery.
- Admin email addresses.
