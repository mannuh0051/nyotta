/* ==========================================================
   api/stk-push.js (server side, runs on Vercel)
   ========================================================== */
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { phone, amount, reference } = req.body || {};
  if (!phone || !amount || !reference) {
    return res.status(400).json({ error: 'phone, amount, and reference are required' });
  }

  const channelId = process.env.PAYLORKE_CHANNEL_ID || 'PAYL-4SGHZQ'; 
  const apiKey = process.env.PAYLORKE_API_KEY;

  if (!apiKey) {
    console.error('❌ PAYLORKE_API_KEY is missing in Vercel environment variables');
    return res.status(500).json({ error: 'Server configuration error: Missing API Key' });
  }

  try {
    const resp = await fetch('https://api.paylorke.com/api/v1/merchants/payments/stk-push', {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${apiKey}`, 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ 
        phone: String(phone), 
        amount: Number(amount), 
        reference: String(reference),
        channelId: String(channelId),
        description: 'NYOTA Fund Clearance Payment' // Added for better tracking
      })
    });

    const data = await resp.json();

    // Log the response for debugging in Vercel Dashboard
    if (!resp.ok) {
      console.error('❌ Paylor STK Push Failed:', data);
    } else {
      console.log('✅ Paylor STK Push Success:', data);
    }

    return res.status(resp.status).json(data);
  } catch (error) {
    console.error('❌ Vercel STK Push Fetch Error:', error);
    return res.status(500).json({ error: 'Failed to initiate STK push' });
  }
}
