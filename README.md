# FreshLease

Website for FreshLease, end of tenancy cleaning in Manchester for letting agents, landlords and tenants.

It's a static site: plain HTML, CSS and a little JavaScript, hosted on GitHub Pages. There's no build step. To preview it, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Fill in the settings

Open `js/config.js` and fill in the settings. Anything left empty stays hidden on the site:

| Setting | What to put |
|---|---|
| `phoneDisplay` | Your business number as people see it, e.g. `0161 123 4567` |
| `phoneDial` | The same number for tap-to-call, e.g. `+441611234567` |
| `enquiryEmail` | The inbox for quote requests |
| `hours` | Your contact hours |
| `businessName` | Who runs FreshLease, e.g. `Jane Smith, trading as FreshLease` or `FreshLease Ltd` |
| `companyNumber` | Companies House number, only if it's a limited company |
| `formspreeId` | Your Formspree form ID (see below) |
| `bookStudio`, `book1Bed`, `book2Bed`, `book3Bed` | Your Stripe Payment Links (see below) |

Then, for search engines, replace the link tokens `tel:PHONE_NUMBER` and `mailto:ENQUIRY_EMAIL` in `index.html`, `privacy.html` and `404.html` with the real values.

## Set up the quote form (Formspree)

1. Create a free account at https://formspree.io using your enquiry inbox.
2. Create a new form. Copy its ID: the part after `formspree.io/f/`.
3. Paste the ID into `formspreeId` in `js/config.js`.
4. Send a test request from the live site, then confirm it on Formspree so deliveries start.

Until then, the form opens the customer's email app with their request filled in, addressed to `enquiryEmail`.

## Prices

Prices are written in the Prices section of `index.html`. Change them there.

## Online booking (Stripe)

Each price has a **Book now** button. Until you add a Stripe link, it opens the quote form with that size picked.

1. In the Stripe Dashboard, go to **Payment Links** and create one link per size: Studio £150, 1 bedroom £175, 2 bedrooms £215, 3 bedrooms £265.
2. On each link, add the extras as optional items (oven £45, carpet per room £30, fridge or freezer £25). Collect the customer's phone number, and add custom fields for the property postcode and the date it's empty.
3. Paste the links into `bookStudio`, `book1Bed`, `book2Bed` and `book3Bed` in `js/config.js`.
4. Before going live, update "How it works", Gizmo's answers (`js/chat.js` and `chat/worker.js`) and the privacy notice's "Paying online" section, and add your cancellation and refund terms.

## Domain

The site is served at https://fresh-lease.co.uk/ (the `CNAME` file). The domain is registered at one.com. Its DNS records point at GitHub Pages:

- four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
- a `CNAME` record for `www`: `shaun-finch.github.io`

If the domain ever changes, put the new one in `CNAME`, replace the old address in the three pages, `sitemap.xml` and `robots.txt`, update `ALLOWED_ORIGINS` on the chat Worker, and check **Settings > Pages** (tick **Enforce HTTPS**).
