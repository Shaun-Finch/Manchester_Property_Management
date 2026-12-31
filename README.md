# FreshLease

Website for FreshLease, end of tenancy cleaning in Manchester for letting agents, landlords and tenants.

It's a static site: plain HTML, CSS and a little JavaScript, hosted on GitHub Pages. There's no build step. To preview it, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Fill in the settings

Open `js/config.js` and fill in the settings. Anything left empty stays hidden on the site:

| Setting | What to put |
|---|---|
| `phoneDisplay` | Your business number as people see it, e.g. `0161 123 4567` |
| `phoneDial` | The same number for tap-to-call, e.g. `+441611234567` |
| `enquiryEmail` | Your business inbox, shown in the footer |
| `hours` | Your contact hours |
| `businessName` | Who runs FreshLease, e.g. `Jane Smith, trading as FreshLease` or `FreshLease Ltd` |
| `companyNumber` | Companies House number, only if it's a limited company |
| `chatUrl` | The "Ask Gizmo" chat server (see `chat/README.md`) |
| `payUrl` | The payment server (see below) |

Then, for search engines, replace the link tokens `tel:PHONE_NUMBER` and `mailto:ENQUIRY_EMAIL` in `index.html`, `privacy.html` and `404.html` with the real values.

## Online booking and payment (Stripe)

The booking form has a dropdown of property sizes with prices, add-ons and a running total. When it's sent, the customer goes straight to a Stripe payment page for that exact total. The payment server in `pay/` works out the price itself, so nobody can change it in their browser. Setup steps are in `pay/README.md`.

Until `payUrl` is set, the form opens the customer's email app with their booking filled in, addressed to `enquiryEmail`.

## Prices

Prices are in three places: the Prices section and the booking form's dropdown in `index.html`, and `SIZES`, `EXTRAS` and `CARPET` in `pay/worker.js` (what Stripe actually charges). Change all three together, and Gizmo's answers too.

## Domain

The site is served at https://fresh-lease.co.uk/ (the `CNAME` file). The domain is registered at one.com. Its DNS records point at GitHub Pages:

- four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
- a `CNAME` record for `www`: `shaun-finch.github.io`

If the domain ever changes, put the new one in `CNAME`, replace the old address in the three pages, `sitemap.xml` and `robots.txt`, update `ALLOWED_ORIGINS` on the chat Worker, and check **Settings > Pages** (tick **Enforce HTTPS**).

## Credits

The browser tab icon is the sponge emoji from Noto Color Emoji by Google, used under the SIL Open Font Licence 1.1.
