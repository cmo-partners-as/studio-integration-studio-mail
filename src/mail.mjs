// Minimal client for CMO Studio Mail. No dependencies, Node 22+.
// The API has the same shape as Resend: POST /emails with a Bearer key.

/** CMO_MAIL_URL may be the base address or the full .../emails address. Both work. */
function endpoint(url) {
  const u = String(url || '').replace(/\/+$/, '');
  return u.endsWith('/emails') ? u : `${u}/emails`;
}

/**
 * Send one email.
 *
 * @param {object} mail
 * @param {string} mail.from      "Shop <noreply@your-verified-domain.com>"
 * @param {string|string[]} mail.to
 * @param {string} mail.subject
 * @param {string} [mail.html]
 * @param {string} [mail.text]    always send a text part too: better deliverability
 * @param {string} [mail.replyTo]
 * @param {Record<string,string>} [mail.headers]  e.g. List-Unsubscribe for newsletters
 * @param {boolean} [mail.bulk]   true for newsletters: Studio sends them after sign-in codes and one-off emails
 * @param {{filename:string, content:Buffer|string, contentType:string, contentId?:string}[]} [mail.attachments]
 * @returns {Promise<{ok:boolean, status:number, id?:string, error?:string}>}
 */
export async function sendMail(mail, { url = process.env.CMO_MAIL_URL, key = process.env.CMO_MAIL_API_KEY } = {}) {
  if (!url || !key) return { ok: false, status: 0, error: 'CMO_MAIL_URL or CMO_MAIL_API_KEY is not set' };

  const body = {
    from: mail.from,
    to: Array.isArray(mail.to) ? mail.to : [mail.to],
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    reply_to: mail.replyTo,
    headers: mail.headers,
    priority: mail.bulk ? 'bulk' : undefined,
    attachments: mail.attachments?.map((a) => ({
      filename: a.filename,
      content: Buffer.isBuffer(a.content) ? a.content.toString('base64') : Buffer.from(a.content).toString('base64'),
      content_type: a.contentType,
      content_id: a.contentId, // inline images: reference as cid:<id> in the html
    })),
  };

  let res;
  try {
    res = await fetch(endpoint(url), {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body), // undefined fields are dropped
      signal: AbortSignal.timeout(15000),
    });
  } catch (e) {
    return { ok: false, status: 0, error: `Mail service unreachable: ${e.message}` };
  }

  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  if (res.ok) return { ok: true, status: res.status, id: json?.id };
  // 422 invalid_recipient: the domain does not exist or has no mail server (a typo like gmial.com).
  // Show it to the person so they can fix the address.
  return { ok: false, status: res.status, error: (text || '').slice(0, 500) };
}
