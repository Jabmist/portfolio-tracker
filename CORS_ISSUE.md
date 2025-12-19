# Yahoo Finance CORS Issue

## Problem

When running the portfolio tracker in a browser, you may see **"DEMO DATA"** instead of **"LIVE DATA"** in the header. This means Yahoo Finance's API is being blocked by CORS (Cross-Origin Resource Sharing) restrictions.

### What is CORS?

CORS is a browser security feature that prevents web pages from making requests to different domains. Yahoo Finance's API doesn't allow direct browser requests, so the app falls back to mock data.

## Solutions

### Option 1: Use a CORS Proxy (Quick Fix)

Install and run a local CORS proxy:

```bash
# Install cors-anywhere
npx cors-anywhere

# Or use a simpler proxy
npm install -g local-cors-proxy
lcp --proxyUrl https://query1.finance.yahoo.com
```

Then update `src/services/yahooFinance.js` to use the proxy:
```javascript
const YAHOO_FINANCE_ENDPOINTS = [
  'http://localhost:8010/proxy/v8/finance/chart', // CORS proxy
];
```

### Option 2: Browser Extension

Install a CORS browser extension:
- **Chrome**: "CORS Unblock" or "Allow CORS"
- **Firefox**: "CORS Everywhere"

⚠️ **Warning**: Only enable these extensions while testing. They reduce browser security.

### Option 3: Build a Backend Proxy (Production Solution)

Create a simple Express.js proxy server:

```javascript
// server.js
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());

app.get('/api/quote/:ticker', async (req, res) => {
  const { ticker } = req.params;
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=1d`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3001, () => console.log('Proxy running on :3001'));
```

Then update the app to use your proxy instead of Yahoo Finance directly.

### Option 4: Deploy as a Progressive Web App

When deployed to a production server (Vercel, Netlify, etc.), you can:
1. Add serverless functions as a proxy
2. Configure CORS headers properly
3. Use a backend API route

Example Vercel serverless function (`api/quote.js`):
```javascript
export default async function handler(req, res) {
  const { ticker } = req.query;
  const response = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=1d`
  );
  const data = await response.json();
  res.json(data);
}
```

## Current Behavior

The app **gracefully falls back to mock data** when Yahoo Finance is blocked:

- ✅ All features work normally
- ✅ Demo portfolio with realistic prices
- ✅ Charts and calculations function correctly
- ⚠️ Prices don't update with real market data
- ⚠️ Header shows "DEMO DATA" in yellow

## Checking Status

1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for messages:
   - **"Successfully fetched quote..."** = Live data working ✅
   - **"CORS issue"** or **"Using mock data"** = Fallback to demo data ⚠️

## Recommended Approach

For **development/testing**: Use mock data (current default)

For **production deployment**:
1. Deploy to Vercel/Netlify
2. Add serverless function proxy
3. Update API endpoints

The app is designed to work in both modes!
