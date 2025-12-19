# AI-Powered Analysis with Claude

The Portfolio Tracker now includes optional AI-powered analysis using Anthropic's Claude AI to provide advanced insights beyond basic technical indicators.

## Features

### Enhanced Analysis Capabilities

When enabled, Claude AI provides:

1. **Market Context**: Overview of current market position and broader trends
2. **Technical Analysis**: Deep insights beyond simple moving averages
3. **Risk Assessment**: Key risks and concerns specific to the asset
4. **Potential Catalysts**: Factors that could drive price movement
5. **Professional Recommendation**: Overall outlook with detailed reasoning
6. **Price Targets**: Potential support and resistance levels

### How It Works

The AI analysis:
- Uses real historical price data and technical indicators
- Analyzes trends, momentum, volatility, and market positioning
- Provides context-aware insights tailored to each specific asset
- Formats analysis in clear, actionable sections
- Includes appropriate disclaimers about financial advice

## Setup Instructions

### 1. Get an Anthropic API Key

1. Visit [https://console.anthropic.com/](https://console.anthropic.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (it starts with `sk-ant-`)

### 2. Configure Your Project

**Option A: Using .env file (Recommended)**

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your API key:
   ```
   VITE_ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
   ```

3. Restart the development server:
   ```bash
   npm run dev
   ```

**Option B: Environment Variables**

Set the environment variable before starting the app:
```bash
export VITE_ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
npm run dev
```

### 3. Using AI Analysis

1. Click on any ticker in the Holdings table
2. Navigate to the **Analysis** tab
3. Click the **"Analyze with Claude AI"** button
4. Wait a few moments for Claude to analyze the asset
5. Review the comprehensive AI-generated insights

## Cost Considerations

### Pricing

- Claude Sonnet 4.5 API pricing: ~$3 per million input tokens, ~$15 per million output tokens
- Each analysis uses approximately:
  - Input: ~800 tokens (data summary)
  - Output: ~1,500 tokens (analysis report)
- **Estimated cost per analysis: ~$0.025 (2.5 cents)**

### Usage Tips

1. **On-Demand**: AI analysis is only triggered when you click the button
2. **Not Cached**: Each analysis makes a fresh API call
3. **Rate Limits**: Anthropic has rate limits; be mindful if analyzing many assets rapidly
4. **Cost Control**: Monitor your usage in the Anthropic Console

## Technical Details

### Implementation

- **Service**: [src/services/claudeAI.js](src/services/claudeAI.js)
- **Model**: Claude Sonnet 4.5 (`claude-sonnet-4-20250514`)
- **Integration**: [src/components/HoldingDetailModal.jsx](src/components/HoldingDetailModal.jsx)

### Data Sent to Claude

The analysis sends:
- Ticker symbol and asset name
- Current price and technical indicators (SMAs, volatility, etc.)
- Historical price data summary (not raw data)
- Basic trend analysis results

**Privacy**: Only market data is sent. Your portfolio positions and personal information are NOT sent to the API.

### Fallback Behavior

If Claude AI is not configured:
- Basic technical analysis still works (calculated locally)
- A helpful configuration message is displayed
- The app remains fully functional without AI features

## Security Best Practices

1. **Never Commit API Keys**: The `.env` file is in `.gitignore`
2. **Use Environment Variables**: Keep keys separate from code
3. **Monitor Usage**: Check your Anthropic Console regularly
4. **Rotate Keys**: If exposed, generate a new key immediately
5. **Production Deployment**: Use platform environment variables (Vercel, Netlify, etc.)

## Troubleshooting

### "Configure API Key" Button Shows

- **Issue**: API key not detected
- **Solution**: Ensure `.env` file exists with `VITE_ANTHROPIC_API_KEY=...`
- **Check**: Restart dev server after adding the key

### API Errors

- **403 Forbidden**: Invalid or expired API key
- **429 Rate Limit**: Too many requests, wait a moment
- **500 Server Error**: Anthropic API issue, try again later

### No Analysis Appears

- Open browser console (F12)
- Look for error messages
- Verify API key is correctly formatted
- Check network tab for failed requests

## Example Analysis Output

```
**Market Context**
AAPL is currently trading near its 52-week high, showing strong momentum over the past year...

**Technical Analysis**
The stock demonstrates a clear uptrend with price above all major moving averages (20, 50, 200-day)...

**Risk Assessment**
- Key resistance at $185 (52-week high)
- High valuation metrics may limit upside
- Tech sector volatility remains a concern

**Potential Catalysts**
Bullish: iPhone sales, services growth, AI initiatives
Bearish: Regulatory pressure, China market weakness

**Recommendation**: Moderately Bullish
The technical setup supports continued strength, but watch for profit-taking near resistance levels...

**Disclaimer**: This analysis is for educational purposes only and should not be considered financial advice...
```

## Comparison: Local vs AI Analysis

| Feature | Local Analysis | AI Analysis |
|---------|---------------|-------------|
| **Speed** | Instant | 2-5 seconds |
| **Cost** | Free | ~$0.025 per analysis |
| **Depth** | Basic technical signals | Comprehensive insights |
| **Context** | Pattern-based | Market-aware |
| **Recommendations** | Signal count | Professional outlook |
| **Updates** | Real-time with data | On-demand |

Both analyses complement each other - use local for quick checks and AI for deeper research.

## Future Enhancements

Potential improvements:
- Cache AI analysis results (e.g., for 24 hours)
- Batch analysis for entire portfolio
- Comparative analysis between holdings
- Integration with news/sentiment data
- Custom analysis prompts
- Analysis history tracking

---

**Note**: AI analysis is an optional feature. The app works perfectly without it using local technical analysis calculations.
