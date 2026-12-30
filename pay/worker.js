// FreshLease payment server. A Cloudflare Worker: paste this whole file into the Worker's code editor.
// The booking form sends the booking here. This works out the price itself (never trusting the browser),
// opens a Stripe Checkout page for it, and, once Stripe says it's paid, emails you the booking.
// Keys are Worker secrets, never in this file. Setup steps are in pay/README.md.
//
// Settings on the Worker (Settings > Variables and Secrets):
//   STRIPE_SECRET_KEY      secret  your Stripe secret key (sk_live_... or sk_test_... for testing)
//   ALLOWED_ORIGINS        text    sites allowed to book, comma separated, e.g. https://fresh-lease.co.uk,https://www.fresh-lease.co.uk
//   SITE_URL               text    where people come back to after paying, e.g. https://fresh-lease.co.uk
//   STRIPE_WEBHOOK_SECRET  secret  optional: the signing secret of your Stripe webhook (whsec_...), so paid bookings are emailed to you
//   RESEND_API_KEY         secret  optional: Resend key, for those emails
//   NOTIFY_EMAIL           secret  optional: the inbox that gets them
//   NOTIFY_FROM            text    optional: sender, e.g. FreshLease <bookings@yourdomain>. Defaults to Resend's test sender.
//   LIMITER                binding optional: a Rate Limiting binding, to cap bookings per visitor

// Prices in pence. Keep these in step with the Prices section of index.html.
const SIZES = { studio: ["Studio clean", 15000], "1bed": ["1 bedroom clean", 17500], "2bed": ["2 bedroom clean", 21500], "3bed": ["3 bedroom clean", 26500] };
const EXTRAS = { oven: ["Oven deep clean", 4500], fridge: ["Fridge or freezer clean", 2500] };
const CARPET = ["Carpet clean (per room)", 3000];
const MAX_CARPET_ROOMS = 6;
const WHO = ["Letting agent", "Landlord", "Tenant"];

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname.replace(/\/+$/, "");
    if (path === "/webhook" && request.method === "POST") return webhook(request, env);

    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    const cors = allowed.includes(origin)
      ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" }
      : null;
    if (request.method === "OPTIONS") return new Response(null, { status: cors ? 204 : 403, headers: cors || {} });
    if (!cors) return reply({ error: "This site can't book." }, 403);
    if (path !== "/checkout" || request.method !== "POST") return reply({ error: "Not found." }, 404, cors);

    if (env.LIMITER) {
      const { success } = await env.LIMITER.limit({ key: request.headers.get("CF-Connecting-IP") || "unknown" });
      if (!success) return reply({ error: "busy" }, 429, cors);
    }

    let body;
    try { body = await request.json(); } catch { return reply({ error: "Bad request." }, 400, cors); }
    const b = checkBooking(body);
    if (!b) return reply({ error: "Some booking details are missing or not valid." }, 400, cors);

    const items = [SIZES[b.size]];
    b.extras.forEach((x) => items.push(EXTRAS[x]));
    const form = new URLSearchParams();
    let i = 0;
    for (const [name, pence] of items) addItem(form, i++, name, pence, 1);
    if (b.carpet_rooms) addItem(form, i++, CARPET[0], CARPET[1], b.carpet_rooms);

    const site = (env.SITE_URL || origin).replace(/\/+$/, "");
    form.set("mode", "payment");
    form.set("customer_email", b.email);
    form.set("success_url", site + "/?booked=1#book");
    form.set("cancel_url", site + "/?cancelled=1#book");
    const meta = {
      booking_as: b.customer_type + (b.agency ? " (" + b.agency + ")" : ""), name: b.name, phone: b.phone,
      address: b.address, postcode: b.postcode, preferred_date: b.date, access: b.access || "Not given",
      carpet_rooms: String(b.carpet_rooms),
    };
    for (const [k, v] of Object.entries(meta)) { form.set("metadata[" + k + "]", v); form.set("payment_intent_data[metadata][" + k + "]", v); }
    form.set("payment_intent_data[description]", SIZES[b.size][0] + ", " + b.postcode + ", " + b.date);

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: "Bearer " + env.STRIPE_SECRET_KEY, "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) {
      console.log("Stripe error", res.status, data && data.error && data.error.message);
      return reply({ error: "Payment page didn't open." }, 502, cors);
    }
    return reply({ url: data.url }, 200, cors);
  },
};

function addItem(form, i, name, pence, qty) {
  form.set(`line_items[${i}][price_data][currency]`, "gbp");
  form.set(`line_items[${i}][price_data][unit_amount]`, String(pence));
  form.set(`line_items[${i}][price_data][product_data][name]`, name);
  form.set(`line_items[${i}][quantity]`, String(qty));
}

function text(v, max, required = true) {
  if (typeof v !== "string") return required ? null : "";
  const t = v.replace(/[\u0000-\u001f]+/g, " ").trim();
  if (required && !t) return null;
  return t.length > max ? null : t;
}

function checkBooking(x) {
  if (!x || typeof x !== "object") return null;
  if (!SIZES[x.size]) return null;
  const extras = Array.isArray(x.extras) ? [...new Set(x.extras)] : [];
  if (extras.some((e) => !EXTRAS[e])) return null;
  const rooms = Number(x.carpet_rooms || 0);
  if (!Number.isInteger(rooms) || rooms < 0 || rooms > MAX_CARPET_ROOMS) return null;
  if (!WHO.includes(x.customer_type)) return null;
  const b = {
    size: x.size, extras, carpet_rooms: rooms, customer_type: x.customer_type,
    agency: x.customer_type === "Letting agent" ? text(x.agency, 100) : "",
    name: text(x.name, 100), email: text(x.email, 200), phone: text(x.phone, 30),
    address: text(x.address, 200), postcode: text(x.postcode, 10), date: text(x.date, 10), access: text(x.access, 400, false),
  };
  if (Object.values(b).some((v) => v === null)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date)) return null;
  return b;
}

// Stripe calls this when a payment completes. It checks Stripe's signature, then emails you the booking.
async function webhook(request, env) {
  const raw = await request.text();
  if (!env.STRIPE_WEBHOOK_SECRET || !(await signed(raw, request.headers.get("Stripe-Signature") || "", env.STRIPE_WEBHOOK_SECRET))) {
    return new Response("Bad signature", { status: 400 });
  }
  let event;
  try { event = JSON.parse(raw); } catch { return new Response("Bad request", { status: 400 }); }
  if (event.type === "checkout.session.completed" && env.RESEND_API_KEY && env.NOTIFY_EMAIL) {
    const s = event.data.object, m = s.metadata || {};
    const lines = [
      "New paid booking: £" + ((s.amount_total || 0) / 100).toFixed(2),
      "",
      "Booking as: " + (m.booking_as || ""),
      "Name: " + (m.name || ""),
      "Email: " + ((s.customer_details && s.customer_details.email) || s.customer_email || ""),
      "Phone: " + (m.phone || ""),
      "Address: " + (m.address || "") + ", " + (m.postcode || ""),
      "Preferred date: " + (m.preferred_date || ""),
      "Carpet rooms: " + (m.carpet_rooms || "0"),
      "Keys and access: " + (m.access || ""),
      "",
      "The items paid for are on the payment in your Stripe Dashboard (" + (s.payment_intent || s.id) + ").",
    ];
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.NOTIFY_FROM || "FreshLease bookings <onboarding@resend.dev>", to: [env.NOTIFY_EMAIL], subject: "New booking: " + (m.postcode || "") + ", " + (m.preferred_date || ""), text: lines.join("\n") }),
    });
    if (!r.ok) return new Response("Email failed", { status: 500 }); // Stripe retries
  }
  return new Response("ok");
}

async function signed(raw, header, secret) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")).filter((p) => p.length === 2 && p[0] !== "v1"));
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  const t = Number(parts.t);
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(t + "." + raw)));
  const hex = [...mac].map((x) => x.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => s.length === hex.length && [...s].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

function reply(obj, status, headers = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...headers } });
}
