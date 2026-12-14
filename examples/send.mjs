// One transactional email. Run: npm run send
import { sendMail } from '../src/mail.mjs';

const r = await sendMail({
  from: process.env.MAIL_FROM,
  to: process.env.MAIL_TO,
  subject: 'Your order is confirmed',
  html: '<p>Hi! Thanks for your order. We will send it tomorrow.</p>',
  text: 'Hi! Thanks for your order. We will send it tomorrow.',
});
console.log(r);
process.exit(r.ok ? 0 : 1);
