// Claude AI service for enhanced trend analysis
// Note: This requires an Anthropic API key

const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;
// Use proxy server to avoid CORS issues
// Set to true to use local proxy, false to call Anthropic API directly
const USE_PROXY = true;
const ANTHROPIC_API_URL = USE_PROXY
  ? 'http://localhost:3001/api/claude/analyze'
  : 'https://api.anthropic.com/v1/messages';

/**
 * Analyze stock/crypto with Claude AI
 * @param {Object} params - Analysis parameters
 * @param {string} params.ticker - Stock ticker symbol
 * @param {string} params.name - Company/asset name
 * @param {Object} params.indicators - Technical indicators
 * @param {Array} params.historicalData - Historical price data
 * @param {Object} params.basicAnalysis - Basic local analysis
 * @returns {Promise<Object>} AI-powered analysis
 */
export async function analyzeWithClaude({ ticker, name, indicators, historicalData, basicAnalysis }) {
  if (!ANTHROPIC_API_KEY) {
    console.warn('Anthropic API key not configured. Set VITE_ANTHROPIC_API_KEY in .env file.');
    return null;
  }

  console.log('🤖 Calling Claude AI...');
  console.log('Mode:', USE_PROXY ? 'PROXY' : 'DIRECT');
  console.log('API Key present:', ANTHROPIC_API_KEY ? `Yes (${ANTHROPIC_API_KEY.substring(0, 15)}...)` : 'No');
  console.log('API URL:', ANTHROPIC_API_URL);

  try {
    // Prepare data summary for Claude
    const dataSummary = prepareDataForClaude({ ticker, name, indicators, historicalData, basicAnalysis });

    const requestBody = {
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `You are a professional financial analyst. Analyze the following stock/asset and provide detailed insights.

**Asset Information:**
- Ticker: ${ticker}
- Name: ${name}

**Current Technical Indicators:**
- Current Price: $${indicators.currentPrice.toFixed(2)}
- 52-Week High: $${indicators.high52Week.toFixed(2)}
- 52-Week Low: $${indicators.low52Week.toFixed(2)}
- SMA 20: $${indicators.sma20.toFixed(2)}
- SMA 50: $${indicators.sma50.toFixed(2)}
- SMA 200: $${indicators.sma200.toFixed(2)}
- Volatility: $${indicators.volatility.toFixed(2)}
- Price Change: ${indicators.priceChangePercent}%

**Basic Technical Analysis:**
- Direction: ${basicAnalysis.direction}
- Strength: ${basicAnalysis.strength}
- Bullish Signals: ${basicAnalysis.bullishSignals}
- Bearish Signals: ${basicAnalysis.bearishSignals}

**Key Signals:**
${basicAnalysis.signals.map(s => `- ${s}`).join('\n')}

**Historical Data Summary:**
- Data points: ${historicalData.length}
- Time period: ${historicalData.length} days
- Price range: $${Math.min(...historicalData.map(d => d.price)).toFixed(2)} - $${Math.max(...historicalData.map(d => d.price)).toFixed(2)}

Please provide:
1. **Market Context**: Brief overview of current market position and trend
2. **Technical Analysis**: Deeper insights beyond basic indicators
3. **Risk Assessment**: Key risks and concerns to consider
4. **Potential Catalysts**: What could drive price movement (up or down)
5. **Recommendation**: Overall outlook (Bullish/Bearish/Neutral) with reasoning
6. **Price Targets**: Potential support/resistance levels

Keep the analysis concise, professional, and actionable. Format with clear sections and bullet points.

IMPORTANT: This is for educational/informational purposes only. Include a disclaimer that this is not financial advice.`,
        },
      ],
    };

    console.log('Request body keys:', Object.keys(requestBody));
    console.log('Request headers:', {
      'Content-Type': 'application/json',
      'X-Api-Key': ANTHROPIC_API_KEY ? `${ANTHROPIC_API_KEY.substring(0, 15)}...` : 'MISSING',
      'anthropic-version': '2023-06-01',
    });

    // Build headers - proxy mode doesn't need API key in headers
    const headers = {
      'Content-Type': 'application/json',
    };

    if (!USE_PROXY) {
      headers['X-Api-Key'] = ANTHROPIC_API_KEY;
      headers['anthropic-version'] = '2023-06-01';
    }

    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody),
    });

    console.log('Response status:', response.status, response.statusText);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Claude API error:', errorData);
      throw new Error(`Claude API returned status ${response.status}: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    console.log('✓ Claude AI response received successfully');

    if (data.content && data.content[0] && data.content[0].text) {
      return {
        analysis: data.content[0].text,
        timestamp: new Date().toISOString(),
        model: data.model,
      };
    }

    throw new Error('Invalid response format from Claude API');
  } catch (error) {
    console.error('Error calling Claude AI:', error);
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      stack: error.stack,
    });

    // Provide helpful error messages
    let errorMessage = error.message;

    // Only show CORS message for actual network errors, not API errors
    if (error.name === 'TypeError' && (error.message.includes('NetworkError') || error.message.includes('Failed to fetch'))) {
      errorMessage = 'Network error: Cannot reach Anthropic API. Check CORS extension or network connection.';
    } else if (error.message.includes('401')) {
      errorMessage = 'Authentication failed (401). Invalid API key. Check your VITE_ANTHROPIC_API_KEY in .env file.';
    } else if (error.message.includes('403')) {
      errorMessage = 'Access forbidden (403). API key may lack permissions or be invalid.';
    } else if (error.message.includes('429')) {
      errorMessage = 'Rate limit exceeded (429). Please wait a moment before trying again.';
    }
    // Otherwise use the original error message

    return {
      error: errorMessage,
      fallback: true,
    };
  }
}

/**
 * Prepare data summary for Claude
 */
function prepareDataForClaude({ ticker, name, indicators, historicalData, basicAnalysis }) {
  // Calculate additional insights
  const recentData = historicalData.slice(-30); // Last 30 days
  const recentPrices = recentData.map(d => d.price);
  const recentVolumes = recentData.map(d => d.volume || 0);

  const avgRecentPrice = recentPrices.reduce((a, b) => a + b, 0) / recentPrices.length;
  const avgRecentVolume = recentVolumes.reduce((a, b) => a + b, 0) / recentVolumes.length;

  return {
    ticker,
    name,
    currentPrice: indicators.currentPrice,
    priceChange: indicators.priceChangePercent,
    sma: {
      sma20: indicators.sma20,
      sma50: indicators.sma50,
      sma200: indicators.sma200,
    },
    range: {
      high52Week: indicators.high52Week,
      low52Week: indicators.low52Week,
    },
    volatility: indicators.volatility,
    recentMetrics: {
      avgPrice: avgRecentPrice,
      avgVolume: avgRecentVolume,
      dataPoints: recentData.length,
    },
    technicalSignals: {
      direction: basicAnalysis.direction,
      strength: basicAnalysis.strength,
      bullishCount: basicAnalysis.bullishSignals,
      bearishCount: basicAnalysis.bearishSignals,
    },
  };
}

/**
 * Check if Claude AI is configured
 */
export function isClaudeConfigured() {
  return !!ANTHROPIC_API_KEY;
}

/**
 * Get configuration instructions
 */
export function getConfigInstructions() {
  return {
    message: 'To enable AI-powered analysis, add your Anthropic API key:',
    steps: [
      '1. Get an API key from https://console.anthropic.com/',
      '2. Create a .env file in the project root',
      '3. Add: VITE_ANTHROPIC_API_KEY=your_api_key_here',
      '4. Restart the development server',
    ],
  };
}
