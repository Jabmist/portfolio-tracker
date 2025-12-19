# Quick Start Guide

## Installation and Setup

1. **Install dependencies**:
```bash
npm install
```

2. **Start the development server**:
```bash
npm run dev
```

3. **Open your browser** to http://localhost:3000

## First Steps

### View the Demo Portfolio
The application loads with 10 sample positions demonstrating all features:
- Tech stocks (AAPL, MSFT, GOOGL, NVDA, META)
- Financial services (JPM, V)
- Consumer (TSLA)
- ETFs (SPY, QQQ)

### Explore the Dashboard
Six metric cards at the top show:
- Total portfolio value
- Daily P/L with percentage
- Total return since purchase
- S&P 500 benchmark
- Performance vs. benchmark
- Number of positions

### Sort the Holdings Table
Click any column header to sort:
- Click once: ascending order
- Click twice: descending order
- Visual indicator shows current sort

### Add a Position
1. Click "Add Position" button
2. Enter ticker (e.g., AMZN)
3. Enter quantity and cost basis
4. Click "Add Position"

Available tickers: AAPL, MSFT, GOOGL, AMZN, NVDA, TSLA, META, JPM, V, JNJ, WMT, PG, MA, DIS, BAC, XOM, KO, NFLX, CSCO, INTC, SPY, QQQ, VTI, IWM, EFA, VWO, AGG, GLD, VNQ, XLF

### Edit or Delete Positions
- Click pencil icon to edit quantity or cost basis
- Click trash icon to delete (confirmation required)

### Use the Watchlist
1. Click "Add Symbol" in watchlist
2. Enter ticker
3. Add optional notes (e.g., "Wait for entry below $150")
4. Edit notes with pencil icon
5. Remove with trash icon

### View Charts
Scroll down to see three charts:
- **Portfolio Value**: 1-year performance history
- **Sector Allocation**: Distribution by industry
- **Asset Class**: Equity vs ETF breakdown

## Tips for Testing

- **Gains vs Losses**: Current prices are higher than cost basis for most positions, showing green gains
- **Daily P/L**: Based on mock daily changes (±2%)
- **Sorting**: Try sorting by % G/L to find best/worst performers
- **Allocation**: Notice how large positions show higher % allocation
- **Benchmark**: Compare your portfolio return against S&P 500's YTD return

## Customization

### Add More Tickers
Edit [src/data/mockMarketData.js](src/data/mockMarketData.js):
```javascript
NEWT: {
  name: 'New Ticker Inc.',
  sector: 'Technology',
  assetClass: 'Equity',
  price: 100.00,
  dailyChange: 0.50
}
```

### Modify Styling
Edit [src/styles/index.css](src/styles/index.css) CSS variables:
```css
:root {
  --accent-blue: #4a9eff;  /* Change primary color */
  --green: #00e676;         /* Change gain color */
  --red: #ff5252;           /* Change loss color */
}
```

### Adjust Chart Timeframes
In [src/components/Charts.jsx](src/components/Charts.jsx), change:
```javascript
generatePortfolioHistory(positions, 365)  // Change 365 to desired days
```

## Troubleshooting

**"Ticker not found" error**: Check that ticker exists in MARKET_DATA object

**Charts not showing**: Ensure you have at least one position

**Values not updating**: React's state is immutable - component rerenders on state changes

**Styling issues**: Clear browser cache or try incognito mode
