/* ==========================================================
   api/stk-push.js  (server side, runs on Vercel)
   Purpose: receives the request from the page and triggers the
   M-Pesa prompt through Paylor. It exists so your secret API key
   never reaches the browser.
   [KEEP] Same on every website, except the two [EDIT] lines.
   ========================================================== */
export default async function handler(req, res) {
  // Only accept POST
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  // Data sent by index.html
  const { phone, amount, reference } = req.body || {};
  if (!phone || !amount || !reference) return res.status(400).json({ error: 'phone, amount, reference required' });

  // [EDIT] Your Paylor channel ID. Better: set PAYLORKE_CHANNEL_ID in Vercel
  //        env vars and the fallback below is ignored.
  const channelId = process.env.PAYLORKE_CHANNEL_ID || 'PAYL-4SGHZQ';

  // Call Paylor. [EDIT] PAYLORKE_API_KEY is set per project in Vercel
  // (Settings > Environment Variables).
  const resp = await fetch('https://api.paylorke.com/api/v1/merchants/payments/stk-push', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${process.env.PAYLORKE_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, amount: Number(amount), reference, channelId })
  });

  // Pass Paylor's answer (and status code) straight back to the page.
  // Success looks like { transactionId, status: "SENT" }.
  const data = await resp.json();
  return res.status(resp.status).json(data);
}
