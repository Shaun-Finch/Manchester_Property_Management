# Quarterfix

Website for Quarterfix, which coordinates commercial repairs for multi-site businesses in Manchester city centre and Salford, on a monthly retainer or pay-as-you-go.

It's a static site: plain HTML, CSS and a little JavaScript, hosted on GitHub Pages. There's no build step. To preview it, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Before launch: fill in the settings

Open `js/config.js` and replace the placeholders:

| Setting | What to put |
|---|---|
| `phoneDisplay` | Your dedicated business number as people see it, e.g. `0161 123 4567` |
| `phoneDial` | The same number for tap-to-call, e.g. `+441611234567` |
| `enquiryEmail` | The inbox for new quote requests |
| `customerEmail` | The inbox for existing customers: visits, invoices, complaints |
| `hours` | Your confirmed contact hours |
| `coordinationFee` | Pay-as-you-go fee per job, with the £ sign, e.g. `£25` |
| `formspreeId` | Your Formspree form ID (see below) |

Then find and replace the same placeholders in `index.html` and `privacy.html`, so search engines and people without JavaScript see the real details too:

- `[BUSINESS NUMBER]`
- `£[FEE]`
- `tel:PHONE_NUMBER`
- `[ENQUIRY EMAIL]`
- `ENQUIRY_EMAIL`
- `[CUSTOMER EMAIL]`
- `CUSTOMER_EMAIL`
- `[CONFIRMED CONTACT HOURS]`

## Set up the quote form (Formspree)

1. Create a free account at https://formspree.io using your enquiry inbox.
2. Create a new form. Copy its ID: the part after `formspree.io/f/`.
3. Paste the ID into `formspreeId` in `js/config.js`.
4. Send a test request from the live site, then confirm it on Formspree so deliveries start.

Until then, the form opens the customer's email app with their request filled in, addressed to `enquiryEmail`.

## Hero photo

The hero image is `img/hero.jpg`. To change it, replace that file, keeping a 4:3 shape and ideally at least 1200 × 900, then update the `width`, `height` and `alt` on the `<img>` in `index.html`. Use only your own photos or ones you're licensed to use, and add a credit if the licence asks for one.

## Turn on GitHub Pages

1. On GitHub, open the repo and go to **Settings > Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set **Branch** to `main`, set the folder to `/ (root)`, then click **Save**.
4. After a minute or two, the site is live at https://shaun-finch.github.io/Manchester_Property_Management/

## Domain: quarterfix.uk

The site's address is https://quarterfix.uk/. The `CNAME` file in the repo tells GitHub Pages to serve the site there.

To make it work, at your domain provider:

1. Add four `A` records for `quarterfix.uk` (host `@`) pointing to:
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
2. Optionally, add four `AAAA` records for `@` pointing to:
   - `2606:50c0:8000::153`
   - `2606:50c0:8001::153`
   - `2606:50c0:8002::153`
   - `2606:50c0:8003::153`
3. Add a `CNAME` record for `www` pointing to `shaun-finch.github.io`.
4. On GitHub, go to **Settings > Pages**. Check **Custom domain** shows `quarterfix.uk` and the DNS check passes.
5. Tick **Enforce HTTPS**. The certificate can take up to 24 hours.

The old address, https://shaun-finch.github.io/Manchester_Property_Management/, redirects to the new one.
