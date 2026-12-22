# Rules for working on this site

This is the website for Quarterfix, which coordinates repairs for commercial venues and multi-site groups in Manchester city centre and Salford. It's a static site on GitHub Pages: plain HTML, CSS and a little vanilla JavaScript, with no framework and no build step.

The site is one focused landing page (`index.html`), plus `privacy.html` and `404.html`. Its aim is that an operator with several sites can ask for a retainer quote, or anyone can request a one-off repair, in under two minutes.

## What the business does

- **Customers:** commercial venues and multi-site groups: bars, restaurants, cafés, salons, barbershops and retail shops.
- **Main offer:** the multi-site retainer, £300 to £500 a month (supplied by the owner).
  - Essentials: £300 a month, up to 2 sites.
  - Group: £500 a month, up to 5 sites.
  - Tiers are capped by site count and triage hours. The triage hours per tier aren't set yet, so the site doesn't state numbers.
  - Includes a monthly compliance and invoice log for each site. Monthly, with 30 days' notice to cancel.
- **Secondary offer:** one-off fix coordination, a flat £45 to £75 coordination fee per job. It's a trial: the fee can be credited towards month 1 of a retainer.
- **How a job runs:** Quarterfix finds an available local tradesperson, agrees the scope, price and visit with the customer, books around opening hours, arranges access, follows up and logs the job.
- **Open-book billing:** the tradesperson invoices the client directly, and the client pays them. Quarterfix only invoices its own retainer or coordination fee. Never say Quarterfix sends one invoice for trade work or pays the trade.
- **Our role:** always describe Quarterfix as the coordinator. The tradesperson carries out the repair.
- **Quotes:** the client approves the trade's price before work starts. Any call-out charge for an inspection visit is agreed before that visit is arranged.

## Hard rules

- **Commercial premises only.** The owner doesn't want to join a property redress scheme, so the site must never offer residential work.
  - Homes, residential blocks, build-to-rent (BTR), leasehold flats and residential block management, and equipment or access shared with flats are out of scope.
  - At a mixed-use address, only work confined to a separate business unit can be reviewed.
  - The form's scope question enforces this. "No" closes the booking path, and "Unsure" sends a scope enquiry for review.
- **Never invent anything.** That means no reviews, testimonials, client names or logos, credentials, scheme badges, prices, response times, contact hours, business details or availability promises.
  - Use a real figure only when the owner supplies it.
  - Don't show placeholders on the live site. Hide an element until its setting is filled in (see Settings), or leave an HTML `<!-- TODO: … -->` comment, and tell the owner.
- **Never hold client money.** Quarterfix doesn't hold rent, deposits or client money, and doesn't pay trade bills on a client's behalf.
- **Don't claim** "insured", "vetted", "Gas Safe", "NICEIC", "fully qualified" or anything similar until the owner confirms it.
- **No home address.** Say "Manchester city centre and Salford".
- **No 24/7 or emergency response claims.**
- **Phone:** use a dedicated business line only, never the owner's personal mobile.
- **Images:** only authentic, licensed photos or the owner's own, with credit where the licence asks for it.
- **No API keys or secrets in the code.**
- **Never push to `main`.** Work on a branch and open a pull request. The owner reviews and merges.

## Settings (contact and business details)

All contact and business details live in `js/config.js`, and `js/main.js` fills them into the page:

- `phoneDisplay`
- `phoneDial`
- `enquiryEmail`
- `customerEmail`
- `hours`
- `businessName`
- `companyNumber`
- `formspreeId`

Anything that depends on a setting carries `data-needs="<setting>"` and the `hidden` attribute. `main.js` shows it only once the setting is filled in, so no placeholders appear on the live site. While there's no phone number and no enquiry email, the contact panel says the details are being set up.

The link tokens `tel:PHONE_NUMBER`, `mailto:ENQUIRY_EMAIL` and `mailto:CUSTOMER_EMAIL` stay in the HTML until real values arrive. When they do, set them in `config.js`. It's also worth putting the real values in the HTML, for search engines.

## The quote form

- **Delivery:** it posts to Formspree using `formspreeId`. While that's empty, it opens the customer's email app with the request filled in, addressed to `enquiryEmail`.
- **Confirmation:** show the success message only after Formspree accepts the request. On failure, keep the form filled in and offer phone and email.
- **Required fields:**
  - scope question
  - enquiry type: retainer or one-off
  - company name
  - contact name
  - reply method, plus the matching phone number or email
  - retainer only: number of sites, rough repairs per month, site locations
  - one-off only: unit and street, postcode, trade, description
- **Optional:** preferred timing (one-off).
- Fields for the type not chosen are hidden and disabled, so they aren't sent.
- **Spam:** a `_gotcha` honeypot field.
- **Privacy:** the form links to `privacy.html`, which must match what the form collects.

## House style

- Plain UK English. Short sentences. "We" voice. The feel of a good local supplier: straightforward, no hype.
- Colour tokens are in `:root` in `css/styles.css`:

  | Token | Colour | Use |
  |---|---|---|
  | `--paper` | `#FFFFFF` | white background |
  | `--brand` | `#C2410C` | orange: buttons and accents, white text passes AA |
  | `--brand-tint` | `#FFF1E8` | soft orange panels |
  | `--ink` | `#141414` | black: the Q logo and the quote section |
  | `--charcoal` | `#2B2D2F` | text |
  | `--mute` | `#55595D` | secondary text |
  | `--focus` | `#B26A00` | focus ring |

- Logo: a clean black "Q". The favicon is the black Q on a white rounded square.
- Corners: square (90°) on every box, button and field. `--radius` is 0. Only the numbered step markers are round.
- Trades strip: the four trades sit in a thin bar under the header, so they show without scrolling.
- Fonts: Montserrat for headings and Open Sans for text. Both are self-hosted in `fonts/` under the OFL licence, so there are no Google requests.
- Mobile first. The contact actions stay easy to reach: the header Call button plus a sticky bar on phones.
- Accessibility: tap targets of at least 44px, visible labels, visible focus states and WCAG AA contrast.

## Checks before a pull request

1. View each changed page at 390 × 844 and 1440 × 900. Check there's no sideways scroll and nothing is cut off.
2. Check there are no broken links or anchors and no console errors.
3. Run an accessibility check (axe or Lighthouse) and fix serious issues.
4. Test the form:
   - the phone link
   - validation messages
   - scope "No", which closes the form
   - scope "Unsure", which sends a scope enquiry
   - success and failure states (mock Formspree)
   - the email fallback
5. Read the diff against the request. Remove anything that wasn't asked for.
6. List every placeholder still on the site for the owner.
