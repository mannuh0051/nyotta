const PAYLOR_API_KEY = 'pk_wfJ7Gna0GNzrF9HFwyWgTEQub_VEdmUL';
const PAYLOR_BASE = 'https://api.paylorke.com/api/v1';

exports.handler = async (event, context) => {
    // CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    };

    // Handle preflight
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    try {
        // event.path can arrive as either the original request path
        // (/api/paylor-proxy/stk-push) or the rewritten function path
        // (/.netlify/functions/paylor-proxy/stk-push) depending on how
        // Netlify processes the redirect. Match on suffix instead of a
        // hardcoded prefix so both cases work.
        const rawPath = event.path || '';
        let targetUrl = '';

        // Route: POST .../stk-push
        if (event.httpMethod === 'POST' && rawPath.endsWith('/stk-push')) {
            targetUrl = `${PAYLOR_BASE}/merchants/payments/stk-push`;
        }
        // Route: GET .../transactions/:id
        else if (event.httpMethod === 'GET' && rawPath.includes('/transactions/')) {
            const id = rawPath.split('/transactions/').pop();
            targetUrl = `${PAYLOR_BASE}/merchants/payments/transactions/${id}`;
        } else {
            return {
                statusCode: 404,
                headers,
                body: JSON.stringify({ error: 'Not found', receivedPath: rawPath, method: event.httpMethod })
            };
        }

        // Forward the request
        const fetchOptions = {
            method: event.httpMethod,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${PAYLOR_API_KEY}`
            }
        };