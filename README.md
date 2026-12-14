# CMO Studio Mail: send email from your app

Send order confirmations, sign-in links and newsletters from your own domain with a single `fetch` call. CMO Studio Mail uses the same `POST /emails` shape as Resend, so moving from Resend is a change of URL and key.

No dependencies. Node 22 or newer.

## When to use it

- Your app must send transactional email (receipts, bookings, sign-in links).
- You send an occasional newsletter and do not want it to delay sign-in links.

## Setup

1. In CMO Studio open **Mail > Domains**, add your domain, copy the DNS records (TXT, SPF, two DKIM CNAMEs, DMARC) to your DNS provider and press **Verify**.
2. Open **Mail > API Keys** and make a key for this project. It is shown once.
3. Copy `.env.example` to `.env` and fill in the values.

## Run locally

```bash
npm run send         # one transactional email
npm run newsletter   # a newsletter marked "priority":"bulk"
```

## The API in short

```http
POST {CMO_MAIL_URL}/emails
Authorization: Bearer <key>
Content-Type: application/json

{
  "from": "Shop <noreply@your-domain.com>",
  "to": ["person@example.com"],
  "subject": "Hello",
  "html": "<p>Hello</p>",
  "text": "Hello",
  "reply_to": "support@your-domain.com",
  "headers": { "List-Unsubscribe": "<https://example.com/unsub>" },
  "priority": "bulk",
  "attachments": [{ "filename": "a.pdf", "content": "<base64>", "content_type": "application/pdf" }]
}
```

The answer has an `id` for the email. **Mail > Emails** in Studio shows its delivery status.

Inline images: add an attachment with `content_id` and use `cid:<id>` in the HTML.

## Newsletters

Mark newsletters with `"priority": "bulk"` (or a `List-Unsubscribe` header). Studio sends them after sign-in links and one-off emails. A key that sends many emails within a few minutes is treated as a newsletter by itself.

## Good habits

- Confirm each address at sign-up with a link they click (double opt-in) before adding it to a newsletter.
- Keep bounces under 1 percent. An address that bounces is blocked automatically after the first bounce.
- An address whose domain does not exist (a typo like gmial.com) gets `422 invalid_recipient` at once. Show that to the person so they can fix it.
- Send emails only to people who agreed or where there is a legal basis. No cold emails, no bought lists.
- Email content is deleted after 30 days. Delivery records stay.

## Deploy on CMO Studio

This is a small library and examples, so there is nothing to deploy by itself. Copy `src/mail.mjs` into your app and deploy that app on CMO Studio. Templates: https://studio.cmopartners.co/templates/

On CMO Studio, `CMO_MAIL_URL` and `CMO_MAIL_API_KEY` can be written into your project for you without showing the key.

## For AI agents

- File to adapt: `src/mail.mjs`. Import `sendMail` where the app sends email. Do not rewrite the request shape.
- Env vars: `CMO_MAIL_URL`, `CMO_MAIL_API_KEY`, `MAIL_FROM`. In CMO Studio, call `create_mail_api_key` (puts the key and URL into the project), or set secrets with `request_env_values`. Never ask for the key in chat and never commit it.
- Pitfalls:
  - The `from` domain must be verified first, otherwise the send is refused.
  - Always send a `text` part as well as `html`.
  - Newsletters need `bulk: true` and an unsubscribe link.
  - Handle `422 invalid_recipient` by asking the person for a new address, not by retrying.
  - `CMO_MAIL_URL` may or may not end in `/emails`; the client accepts both.

## License

MIT, CMO Partners AS.

## Credit

Built by CMO Partners. **Used in:** [CMO Studio](https://studio.cmopartners.co/), [NorTender](https://nortender.no/).
