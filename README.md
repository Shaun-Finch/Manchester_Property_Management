# Tendwell

Website for Tendwell, which coordinates commercial repairs in Manchester city centre, starting in the Northern Quarter. "Tendwell" is a working name.

It's a static site: plain HTML, CSS and a little JavaScript, hosted on GitHub Pages. There's no build step. To preview it, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Before launch: fill in the settings

Open `js/config.js` and replace the placeholders:

| Setting | What to put |
|---|---|
| `phoneDisplay` | Phone number as people see it, e.g. `0161 123 4567` |
| `phoneDial` | The same number for tap-to-call, e.g. `+441611234567` |
| `enquiryEmail` | The inbox for new quote requests |
| `customerEmail` | The inbox for existing customers: visits, invoices, complaints |
| `hours` | Your confirmed contact hours |
| `coordinationFee` | Your fee as shown on the example quote, or leave empty |
| `formspreeId` | Your Formspree form ID (see below) |

Then find and replace the same placeholders in `index.html` and `privacy.html`, so search engines and people without JavaScript see the real details too:

- `[PHONE NUMBER]`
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

## Add the photo

`index.html` has a marked photo slot in the hero. Use your own photo of a working commercial interior, or one you're licensed to use. Save it as `img/hero.jpg`, about 1200 × 900, and swap the placeholder for the `<figure>` shown in the comment there. Add a credit if the licence asks for one.

## Turn on GitHub Pages

1. On GitHub, open the repo and go to **Settings > Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set **Branch** to `main`, set the folder to `/ (root)`, then click **Save**.
4. After a minute or two, the site is live at https://shaun-finch.github.io/Manchester_Property_Management/

## Connect a custom domain later

1. Buy the domain, e.g. from Namecheap, Cloudflare or 123-reg.
2. At your domain provider, add four `A` records for the main domain pointing to:
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
3. Add a `CNAME` record for `www` pointing to `shaun-finch.github.io`.
4. In **Settings > Pages > Custom domain**, enter the domain and click **Save**.
5. Once the DNS check passes, tick **Enforce HTTPS**. This can take up to 24 hours.
6. Replace `https://shaun-finch.github.io/Manchester_Property_Management/` with your domain in:
   - the `<head>` tags of `index.html` and `privacy.html`
   - `sitemap.xml`
   - `robots.txt`
