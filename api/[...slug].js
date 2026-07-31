export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const PAYLOR_API_KEY = process.env.PAYLOR_API_KEY || 'pk_wfJ7Gna0GNzrF9HFwyWgTEQub_VEdmUL';
  const PAYLOR_BASE = 'https://api.paylorke.com/api/v1';

  // Derive path directly from the request URL rather than relying on
  // req.query.slug, which can behave inconsistently for catch-all routes.
  const path = (req.url || '').split('?')[0];

  let targetUrl = '';

  if (req.method === 'POST' && path.endsWith('/stk-push')) {
    targetUrl = `${PAYLOR_BASE}/merchants/payments/stk-push`;
  } else if (req.method === 'GET' && path.includes('/transactions/')) {
    const id = path.split('/transactions/').pop();
    targetUrl = `${PAYLOR_BASE}/merchants/payments/transactions/${id}`;
  } else {
    res.status(404).json({ error: 'Not found', receivedPath: path, method: req.method });
    return;
  }

  try {
    const fetchOptions = {
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${PAYLOR_API_KEY}`
      }
    };
    if (req.method === 'POST') {
      fetchOptions.body = JSON.stringify(req.body);
    }
    const response = await fetch(targetUrl, fetchOptions);
    const data = await response.text();
    res.status(response.status).setHeader('Content-Type', 'application/json').send(data);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
}
