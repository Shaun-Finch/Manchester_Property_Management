# Ask Gizmo: the chat server

The "Ask Gizmo" chat on the website needs a small server, because the AI key must never sit in the website's code. The server is one file, `worker.js`, which runs free on Cloudflare Workers.

What it does with each visitor message:

1. Checks the message comes from your website and isn't too long.
2. Asks Claude (Anthropic's AI) for Gizmo's reply. Gizmo only knows the facts written at the top of `worker.js`.
3. Sends the reply back to the chat window.
4. Emails you the question and the reply. Each conversation keeps the same subject ("Gizmo chat" plus a code), so your inbox groups it into one thread.

Until you finish step 4 below, the Gizmo icon still works but gives set answers from the page (`answer()` in `js/chat.js`), and you don't get emails.

## Set it up (about 20 minutes)

### 1. Get a Claude API key

1. Sign up at platform.claude.com and add a payment method.
2. Go to **API keys** and create a key. Copy it somewhere safe for a moment.
3. Go to **Limits** and set a monthly spend limit, for example £10. This caps what the chat can ever cost.

Each answer costs roughly 1 to 3p. The model is set at the top of `worker.js` (`MODEL`).

### 2. Get an email key (so you see every message)

1. Sign up at resend.com with the inbox you want the chats sent to.
2. Go to **API keys** and create a key.

Until you add your own domain in Resend, it can only send to the email you signed up with. That's all the chat needs.

### 3. Create the Worker

1. Sign up at cloudflare.com (the free plan is fine).
2. Go to **Workers & Pages** > **Create** > **Create Worker**. Name it, for example `freshlease-chat`, and click **Deploy**.
3. Click **Edit code**, delete what's there, paste in the whole of `worker.js`, and click **Deploy**.
4. Go to the Worker's **Settings** > **Variables and Secrets** and add:

   | Name | Type | Value |
   |---|---|---|
   | `ANTHROPIC_API_KEY` | Secret | your Claude key |
   | `ALLOWED_ORIGINS` | Text | `https://quarterfix.uk,https://www.quarterfix.uk` |
   | `RESEND_API_KEY` | Secret | your Resend key |
   | `NOTIFY_EMAIL` | Secret | the inbox you signed up to Resend with |

5. Optional, recommended: under **Settings** > **Bindings**, add a **Rate limiting** binding named `LIMITER` (for example 20 requests per 60 seconds). That stops one visitor sending hundreds of messages.

Copy the Worker's address. It looks like `https://freshlease-chat.yourname.workers.dev`.

### 4. Switch the chat on

Put that address in `js/config.js`:

```js
chatUrl: "https://freshlease-chat.yourname.workers.dev"
```

Merge that change and Gizmo starts answering with AI, and you start getting the emails.

Before you switch it on, read the TODO in the "Chat with Gizmo" section of `privacy.html`.

## Change what Gizmo knows

Edit `SYSTEM` at the top of `worker.js`, then paste the file into the Worker again and deploy. Also update the set answers in `js/chat.js`. Keep it to facts that are on the website. If prices or the checklist change on the page, change them here too.

When you buy the FreshLease domain, add it to `ALLOWED_ORIGINS`, for example `https://freshlease.co.uk,https://www.freshlease.co.uk`.

## If it isn't working

- In Cloudflare, open the Worker and click **Logs** to see errors.
- "This site can't use the chat": the website's address isn't in `ALLOWED_ORIGINS`.
- No emails: check `RESEND_API_KEY` and `NOTIFY_EMAIL`, and your spam folder.
