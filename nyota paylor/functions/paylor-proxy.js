// functions/paylor-proxy.js
// Netlify serverless function – proxies requests to Paylor API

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
        const path = event.path.replace('/.netlify/functions/paylor-proxy', '');
        let targetUrl = '';

        // Route: POST /stk-push
        if (event.httpMethod === 'POST' && path === '/stk-push') {
            targetUrl = `${PAYLOR_BASE}/merchants/payments/stk-push`;
        }
        // Route: GET /transactions/:id
        else if (event.httpMethod === 'GET' && path.startsWith('/transactions/')) {
            const id = path.split('/transactions/')[1];
            targetUrl = `${PAYLOR_BASE}/merchants/payments/transactions/${id}`;
        } else {
            return {
                statusCode: 404,
                headers,
                body: JSON.stringify({ error: 'Not found' })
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

        if (event.httpMethod === 'POST' && event.body) {
            fetchOptions.body = event.body;
        }

        const response = await fetch(targetUrl, fetchOptions);
        const data = await response.text();

        return {
            statusCode: response.status,
            headers: {
                ...headers,
                'Content-Type': 'application/json'
            },
            body: data
        };

    } catch (error) {
        console.error('Proxy error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Internal server error', details: error.message })
        };
    }
};