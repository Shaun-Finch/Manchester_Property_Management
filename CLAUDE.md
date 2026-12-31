# Rules for working on this site

This is the website for FreshLease, an end of tenancy cleaning company in Manchester. It's a static site on GitHub Pages: plain HTML, CSS and a little vanilla JavaScript, with no framework and no build step.

The site is one landing page (`index.html`), plus `privacy.html` and `404.html`. Its aim is that a letting agent, landlord or tenant can book and pay for a clean in a few minutes.

## What the business does

- **Service:** end of tenancy deep cleans of flats and houses in Manchester. Extras: oven, carpets, fridge or freezer.
- **Customers:** letting agents (the main source of repeat work), landlords and tenants.
- **How it works:** the customer books and pays FreshLease. FreshLease sends one of its subcontracted cleaners. FreshLease is the cleaning company and the supplier: never describe it as arranging cleaners "on behalf of" a landlord or agent, or as a property manager or coordinator. (This keeps it outside the residential redress scheme rules.)
- **Not included:** taking away rubbish, furniture or items left behind. (Carrying waste needs a waste carrier registration.)

## Hard rules

- **Never invent anything.** No reviews, testimonials, client names or logos, stats, insurance, accreditations, guarantees, response times, contact hours, business details or availability promises.
  - Use a real figure only when the owner supplies it.
  - Don't show placeholders on the live site. Hide an element until its setting is filled in (see Settings), or leave an HTML `<!-- TODO: … -->` comment, and tell the owner.
- **Prices:** the prices on the page are the owner's to confirm. Don't change them without being asked.
- **Don't claim** "vetted", "DBS checked", "guaranteed deposit back" or anything similar until the owner confirms it.
- **Our promises** (the "Why book with FreshLease" section): cover if a cleaner drops out, free re-clean if the inventory clerk flags something, before and after photos, public liability insurance, all bathrooms always included, and monthly invoicing for agents. The owner asked for these on 30 December 2026. Keep them, Gizmo's answers (`js/chat.js`) and `SYSTEM` in `chat/worker.js` in step, and remove any promise the owner stops offering. Don't add details such as cover amounts or time limits until the owner gives them.
- **No home address.** Say "Manchester".
- **Phone:** use a business number only, never the owner's personal mobile.
- **Images:** only authentic, licensed photos or the owner's own, with credit where the licence asks for it. The hero has the owner's promo video (`video/freshlease-promo.mp4`, poster `img/promo-poster.webp`). It's AI-generated. The owner asked on 31 December 2026 for its caption to be removed, so it has none; never describe it as footage of our own cleans. It plays muted on a loop, with Pause and Sound buttons, and stays paused for reduced motion. The mascot is Gizmo, the owner's own 3D robot character from his portfolio, dressed as a cleaner, in the "Ask Gizmo for help" section at the bottom of the page. He runs live from `mascot/` via `js/mascot.js`, loading only when someone scrolls near him. The still `img/gizmo-cleaner.webp` is his fallback for reduced motion and for browsers without 3D. See `mascot/README.md`. Never swap in a photo of another brand's products. The carousel photos in `img/gallery/` are Unsplash stock photos (Unsplash Licence, no credit required, so none is shown). They are not our work: never caption them as our cleans or before and after shots.
- **No API keys or secrets in the code.**
- **Never push to `main`.** Work on a branch and open a pull request. The owner reviews and merges.

## Settings (contact and business details)

All contact and business details live in `js/config.js`, and `js/main.js` fills them into the page:

- `phoneDisplay`
- `phoneDial`
- `enquiryEmail`
- `hours`
- `businessName`
- `companyNumber`
- `chatUrl` (the "Ask Gizmo" chat server)
- `payUrl` (the payment server in `pay/`, which opens Stripe Checkout)

Anything that depends on a setting carries `data-needs="<setting>"` and the `hidden` attribute. `main.js` shows it only once the setting is filled in. While there's no phone number and no email, the contact panel says they're being set up.

The link tokens `tel:PHONE_NUMBER` and `mailto:ENQUIRY_EMAIL` stay in the HTML until real values arrive.

## The booking form

- **Fields:** property size (dropdown with prices), add-ons (oven, fridge or freezer, carpets by number of rooms), a live total, who's booking (letting agent, landlord or tenant), agency name (agents only), name, email, phone, property address, postcode, preferred clean date, and keys and access (optional). The Book now buttons under the prices pick the size.
- **Payment:** on submit it posts the booking to `payUrl` + `/checkout`. `pay/worker.js` checks it, works out the price from its own price list (never the browser's), and returns a Stripe Checkout link. Stripe sends people back to `/?booked=1#book` (thank-you message) or `/?cancelled=1#book` (form refilled). A Stripe webhook to `/webhook` emails the owner each paid booking. Setup is in `pay/README.md`.
- **Without `payUrl`:** it opens the customer's email app with the booking filled in, addressed to `enquiryEmail`, and says online payment isn't switched on yet.
- **Prices** live in three places: the Prices section, the form's dropdown and `pay/worker.js`. Keep them in step.
- Hidden fields are disabled, so they aren't sent. **Spam:** a `_gotcha` honeypot field.
- **Privacy:** the form links to `privacy.html`, which must match what the form collects and who it's shared with.
- Bespoke requests (4 bedrooms or more, extra work) go to the email in the footer.

## The "Ask Gizmo" chat

- An AI chat (Claude) that answers questions about our cleans. The browser part is `js/chat.js`. The server is a Cloudflare Worker, `chat/worker.js`, which holds the API key as a Worker secret and emails the owner a copy of every message. Setup is in `chat/README.md`.
- The "Start chat with Gizmo" button in the "Ask Gizmo for help" section at the bottom of the page opens it, and so does clicking Gizmo. There's no floating chat icon. Until `chatUrl` is set, Gizmo gives set answers from the page (in `answer()` in `js/chat.js`) and nothing is sent anywhere. Once it's set, he answers with AI and the owner gets emails.
- Gizmo knows only the facts in `SYSTEM` in `chat/worker.js` and the set answers in `js/chat.js`. Keep both in step with the page. The same hard rules apply: nothing invented, no insurance or vetting claims, no availability promises.
- Always label it as an AI, and keep the privacy notice's "Chat with Gizmo" section in step with what it collects.

## House style

- Plain UK English. Short sentences. "We" voice. Friendly and straightforward, no hype.
- Pink and white, like a bar of soap. Colour tokens are in `:root` in `css/styles.css`:

  | Token | Colour | Use |
  |---|---|---|
  | `--paper` | `#FFFFFF` | white background |
  | `--soft` | `#FFF5F8` | palest pink sections |
  | `--tint` | `#FDE7EF` | soft pink panels |
  | `--soap` | `#F7B6CC` | soap bar, light |
  | `--soap-deep` | `#E8789F` | soap bar, deep |
  | `--brand` | `#C2185B` | buttons and links, white text passes AA |
  | `--ink` | `#2E2230` | text |
  | `--mute` | `#6A5A63` | secondary text |

- Header and footer share one scheme: `--ink` background, light text, and the wordmark "Fresh**Lease**" in white with "Lease" in `--soap`. No icon next to it in the header. The browser tab icon is the sponge emoji from Google's Noto Color Emoji (SIL Open Font Licence 1.1). It's also `img/icon-512.png`, the logo in the page's business data.
- Square corners: every box, card, button and form field has straight 90 degree edges (`--radius: 0`). Don't add rounded corners.
- Font: Montserrat everywhere, including the main title and Gizmo's name badge. Self-hosted in `fonts/` under the OFL licence, so there are no Google requests.
- Mobile first. On phones a sticky bar keeps "Book now" (and Call, once a number is set) in reach.
- Accessibility: tap targets of at least 44px, visible labels, visible focus states and WCAG AA contrast.

## Domain

The site is served at fresh-lease.co.uk (see `CNAME`). The domain is registered at one.com, with its DNS pointing at GitHub Pages: four A records for `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a `www` CNAME to `shaun-finch.github.io`. If the domain changes, update `CNAME`, the canonical and `og:` URLs in the three pages, `sitemap.xml`, `robots.txt` and `ALLOWED_ORIGINS` on the chat Worker, then set the domain in **Settings > Pages**.

## Checks before a pull request

1. View each changed page at 390 × 844 and 1440 × 900. Check there's no sideways scroll and nothing is cut off.
2. Check there are no broken links or anchors and no console errors.
3. Run an accessibility check (axe or Lighthouse) and fix serious issues.
4. Test the booking form: validation, the agent-only field, the total, the email fallback, and the Stripe redirect, cancel and failure (mocked). Test `pay/worker.js` with Stripe mocked.
5. Read the diff against the request. Remove anything that wasn't asked for.
6. List every setting still empty for the owner.
