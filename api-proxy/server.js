// Simple Express proxy server for Anthropic API
// This solves CORS issues when calling Claude from the browser

const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: '../.env' });

const app = express();
const PORT = 3001;

// Enable CORS for your frontend
app.use(cors({
  origin: 'http://localhost:5173', // Vite default port
  credentials: true,
}));

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Proxy server is running' });
});

// Proxy endpoint for Claude API
app.post('/api/claude/analyze', async (req, res) => {
  const apiKey = process.env.VITE_ANTHROPIC_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: 'API key not configured. Set VITE_ANTHROPIC_API_KEY in .env file',
    });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(req.body),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Anthropic API error:', errorData);
      return res.status(response.status).json({
        error: errorData.error?.message || 'API request failed',
        details: errorData,
      });
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({
      error: 'Failed to call Anthropic API',
      message: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Claude API Proxy Server running on http://localhost:${PORT}`);
  console.log(`✓ CORS enabled for http://localhost:5173`);
  console.log(`✓ API Key: ${process.env.VITE_ANTHROPIC_API_KEY ? 'Configured' : 'NOT CONFIGURED'}`);
  console.log(`\n📝 Endpoints:`);
  console.log(`   GET  /health              - Health check`);
  console.log(`   POST /api/claude/analyze - Claude analysis`);
});
