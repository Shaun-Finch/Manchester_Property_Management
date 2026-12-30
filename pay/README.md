# Payment server (Stripe)

The booking form sends each booking here. This small server works out the price, opens a Stripe payment page for that exact total, and emails you each paid booking. It runs free on Cloudflare Workers. Your Stripe key stays on Cloudflare as a secret, never in the website code.

## Set it up

1. **Stripe:** sign up at https://stripe.com and finish activating your account, so you can take live payments. In **Developers > API keys**, copy your **secret key**. Use the test key (`sk_test_...`) first to try it out.
2. **Cloudflare:** at https://dash.cloudflare.com, go to **Workers & Pages > Create > Worker**. Name it, e.g. `freshlease-pay`, and deploy. Click **Edit code**, replace everything with the contents of `pay/worker.js`, then **Deploy**.
3. In the Worker's **Settings > Variables and Secrets**, add:
   - `STRIPE_SECRET_KEY` (secret): your Stripe secret key
   - `ALLOWED_ORIGINS` (text): `https://fresh-lease.co.uk,https://www.fresh-lease.co.uk`
   - `SITE_URL` (text): `https://fresh-lease.co.uk`
4. **Booking emails (recommended):**
   1. In Stripe, go to **Developers > Webhooks > Add endpoint**. The URL is your Worker address plus `/webhook`, e.g. `https://freshlease-pay.yourname.workers.dev/webhook`. Choose the event `checkout.session.completed`.
   2. Copy the signing secret (`whsec_...`) into a Worker secret called `STRIPE_WEBHOOK_SECRET`.
   3. Add `RESEND_API_KEY` (from https://resend.com) and `NOTIFY_EMAIL` (your inbox) as secrets.

   Stripe also emails you about each payment, and every booking's details are on the payment in your Stripe Dashboard.
5. Put the Worker address in `payUrl` in `js/config.js`, e.g. `https://freshlease-pay.yourname.workers.dev`.
6. **Test:** book on the live site with test card `4242 4242 4242 4242`, any future date and any CVC. Then swap in your live secret key and live webhook secret.

## Before taking real payments

- Add your cancellation and refund terms. Under UK consumer law, customers who book a service online usually have 14 days to cancel, unless they ask for the clean to happen sooner.
- Check the privacy notice TODOs.
- Prices live in `SIZES`, `EXTRAS` and `CARPET` at the top of `pay/worker.js`. Keep them in step with the page.
