# Rules for working on this site

This is the website for Quarterfix, which coordinates commercial repairs in Manchester city centre and Salford. It's a static site on GitHub Pages: plain HTML, CSS and a little vanilla JavaScript, with no framework and no build step.

The site is one focused landing page (`index.html`), plus `privacy.html` and `404.html`. Its aim is that an operator with several sites can ask for a retainer quote, or anyone can request a one-off repair, in under two minutes.

## What the business does

- **Main customers:** multi-site bar, restaurant and café groups (3+ sites), managing agents and small commercial landlords with several units, and multi-site retail and office operators.
- **Also:** single-site businesses, for one-off jobs on pay-as-you-go.
- **Pricing (supplied by the owner):**
  - Pay-as-you-go: trade cost + a flat coordination fee per job (`coordinationFee`, still a placeholder) + VAT where applicable.
  - Retainer Essentials: £300 a month, up to 2 sites.
  - Retainer Group: £500 a month, up to 5 sites.
  - Trade costs are passed through at cost. Retainers are monthly, with 30 days' notice to cancel.
- **How a job runs:** Quarterfix finds an available local tradesperson, agrees the scope, price and visit with the customer, arranges access and follows up. It then sends the customer one itemised invoice and pays the trade. Retainer clients get one monthly invoice, itemised by site.
- **Our role:** always describe Quarterfix as the coordinator. The tradesperson carries out the repair.
- **Quotes:** each quote shows the trade cost, Quarterfix's coordination fee and any VAT. Any call-out charge for an inspection visit is agreed before that visit is arranged.

## Hard rules

- **Commercial premises only.** The owner doesn't want to join a property redress scheme, so the site must never offer residential work.
  - Homes, residential blocks, and equipment or access shared with flats are out of scope.
  - At a mixed-use address, only work confined to a separate business unit can be reviewed.
  - The form's scope question enforces this. "No" closes the booking path, and "Unsure" sends a scope enquiry for review.
- **Never invent anything.** That means no reviews, testimonials, client names or logos, credentials, scheme badges, prices, response times or availability promises.
  - Use a real figure only when the owner supplies it.
  - Mark gaps with a visible `<span class="todo">[…]</span>` and tell the owner.
- **Don't claim** "insured", "vetted", "Gas Safe", "NICEIC", "fully qualified" or anything similar until the owner confirms it.
- **No home address.** Say "Manchester city centre and Salford".
- **No 24/7 or emergency response claims.**
- **Phone:** use a dedicated business line only, never the owner's personal mobile.
- **Images:** only authentic, licensed photos or the owner's own, with credit where the licence asks for it.
- **No API keys or secrets in the code.**
- **Never push to `main`.** Work on a branch and open a pull request. The owner reviews and merges.

## Settings (contact placeholders)

All contact details live in `js/config.js`, and `js/main.js` fills them into the page:

- `phoneDisplay`
- `phoneDial`
- `enquiryEmail`
- `customerEmail`
- `hours`
- `coordinationFee`
- `formspreeId`

The HTML keeps matching placeholders, so the page still makes sense without JavaScript:

- visible text: `[BUSINESS NUMBER]`, `£[FEE]`, `[ENQUIRY EMAIL]`, `[CUSTOMER EMAIL]`, `[CONFIRMED CONTACT HOURS]`
- link tokens: `tel:PHONE_NUMBER`, `mailto:ENQUIRY_EMAIL`, `mailto:CUSTOMER_EMAIL`

When real values arrive, set them in `config.js`. It's also worth replacing the placeholders in the HTML, for search engines.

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
