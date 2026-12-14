// A newsletter: priority "bulk" plus an unsubscribe header. Run: npm run newsletter
import { sendMail } from '../src/mail.mjs';

const recipients = [process.env.MAIL_TO]; // replace with people who confirmed their address

for (const to of recipients) {
  const unsubscribe = `https://example.com/unsubscribe?token=REPLACE_ME`;
  const r = await sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: 'News this month',
    html: `<p>Hello! Here is what is new.</p><p><a href="${unsubscribe}">Unsubscribe</a></p>`,
    text: `Hello! Here is what is new.\n\nUnsubscribe: ${unsubscribe}`,
    headers: {
      'List-Unsubscribe': `<${unsubscribe}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
    bulk: true, // sent after sign-in links and one-off emails, so it never delays them
  });
  console.log(to.replace(/^(.).*(@.*)$/, '$1***$2'), r.ok ? 'sent' : `failed ${r.status}`);
}
