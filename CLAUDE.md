# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Portfolio Tracker is a professional-grade portfolio management web application designed for financial analysts. Built with React, Vite, and Recharts, it provides Bloomberg Terminal-inspired UI with modern SaaS polish for tracking equities, ETFs, and funds.

## Development Commands

### Start Development Server
```bash
npm run dev
```
Starts Vite dev server on http://localhost:3000 with hot module replacement.

### Build for Production
```bash
npm run build
```
Creates optimized production bundle in `dist/` directory.

### Preview Production Build
```bash
npm run preview
```

### Code Quality
```bash
npm run lint      # Run ESLint
npm run format    # Format code with Prettier
```

## Architecture

### Real-Time Market Data Integration

The application fetches **real market data from Yahoo Finance** with automatic fallback to mock data:

**Yahoo Finance Service** ([src/services/yahooFinance.js](src/services/yahooFinance.js)):
- Fetches real-time quotes and historical prices
- 1-minute cache to minimize API calls
- Supports intraday (5min), daily, weekly data
- No API key required
- CORS-friendly public endpoint

**Market Data Layer** ([src/data/marketData.js](src/data/marketData.js)):
- Abstracts Yahoo Finance integration
- Automatically falls back to mock data if API fails
- Enriches quotes with sector and asset class
- Validates tickers against real market data

**Key Features:**
- Real-time price updates
- Historical chart data from Yahoo Finance
- Automatic retry and error handling
- Works with any valid ticker symbol

### State Management & Persistence
- **usePortfolio Hook** ([src/hooks/usePortfolio.js](src/hooks/usePortfolio.js)): Central state management for portfolio positions and watchlist
- **LocalStorage Persistence**: Positions and watchlist automatically saved to browser localStorage
  - Data persists across page reloads and browser sessions
  - Storage keys: `portfolio_positions` and `portfolio_watchlist`
  - Graceful fallback to demo data on first load or if localStorage fails
- Fetches real market data on mount and when positions change
- Uses React's useState and useMemo for derived calculations
- Provides CRUD operations for positions and watchlist items
- Calculates enriched holdings data by combining positions with market data
- Includes `refreshData()` function for manual updates
- Includes `resetToDemo()` and `clearAll()` for data management
- Exports `isLoading` and `lastUpdated` for UI feedback

### Data Flow
1. **Yahoo Finance API** → Real market quotes and historical data
2. **Market Data Layer** ([src/data/marketData.js](src/data/marketData.js)) → Fetch and cache with fallback to mock data
3. **usePortfolio Hook** → Merges positions with market data
4. **Calculations** ([src/utils/calculations.js](src/utils/calculations.js)) → Computes portfolio metrics, allocations, P/L
5. **Components** → Render metrics and provide user interactions

### Key Calculations
All portfolio metrics are calculated in [src/utils/calculations.js](src/utils/calculations.js):
- `calculateHoldingMetrics()`: Per-position market value, unrealized G/L, daily P/L
- `calculatePortfolioMetrics()`: Total portfolio value, sector/asset class allocation, aggregate returns
- Formatting utilities for currency, percentages, and numbers

### Component Structure

**App.jsx**: Main container, manages modal state, coordinates child components

**Dashboard.jsx**: Top-level metrics cards (total value, daily P/L, returns, benchmark comparison)

**HoldingsTable.jsx**: Dense sortable table with all position details
- Click column headers to sort
- Supports multi-column sorting with visual indicators
- Inline edit/delete actions

**Charts.jsx**: Three chart components using Recharts
- PortfolioValueChart: Historical line chart (365 days)
- SectorAllocationChart: Pie chart of sector distribution
- AssetClassChart: Pie chart of equity vs ETF breakdown

**PositionModal.jsx**: Form for adding/editing positions
- Validates ticker against available market data
- Prevents editing ticker symbol on existing positions
- Auto-fills current date

**Watchlist.jsx**: Track potential investments
- Inline add/edit/delete
- Shows live prices and notes

### Mock Data System

**MARKET_DATA** object contains 30+ tickers with:
- Current price and daily change
- Company name, sector, asset class
- Used for both holdings valuation and watchlist display

**Historical Data Generation**:
- `generateHistoricalData(ticker, days)`: Creates price history with realistic volatility
- `generatePortfolioHistory(positions, days)`: Generates portfolio value over time
- Uses random walk with slight upward drift

**Available Tickers**: AAPL, MSFT, GOOGL, AMZN, NVDA, TSLA, META, JPM, V, JNJ, WMT, PG, MA, DIS, BAC, XOM, KO, NFLX, CSCO, INTC (stocks) and SPY, QQQ, VTI, IWM, EFA, VWO, AGG, GLD, VNQ, XLF (ETFs)

### Styling System

**Bloomberg Terminal-Inspired Design** ([src/styles/index.css](src/styles/index.css)):
- CSS custom properties for theming
- Dark color palette (`--bg-primary`, `--bg-secondary`, etc.)
- Monospace fonts for numbers (`--font-mono`)
- Color-coded P/L (green for gains, red for losses)
- Dense table layouts with sticky headers
- Responsive grid for dashboard and charts

**Key CSS Classes**:
- `.metric-card`: Dashboard metric containers
- `.table-container`: Scrollable table wrapper
- `.card`: Standard content container with header
- `.modal-overlay`, `.modal`: Modal dialog system
- `.positive`, `.negative`: Color-coded gains/losses

## Adding New Features

### Adding a New Ticker
1. Add entry to `MARKET_DATA` in [src/data/mockMarketData.js](src/data/mockMarketData.js)
2. Include: name, sector, assetClass, price, dailyChange
3. Ticker is immediately available in position modal and watchlist

### Adding New Metrics
1. Add calculation logic to [src/utils/calculations.js](src/utils/calculations.js)
2. Return new field from `calculateHoldingMetrics()` or `calculatePortfolioMetrics()`
3. Access in components via `portfolioMetrics` or individual `holding` props

### Adding Table Columns
1. Add `<th>` in [src/components/HoldingsTable.jsx](src/components/HoldingsTable.jsx) with `sortable` class
2. Add corresponding `<td>` in tbody
3. Sorting logic automatically handles new column if key matches data field

### Modifying Chart Data
1. Edit data generation in [src/data/mockMarketData.js](src/data/mockMarketData.js)
2. Charts in [src/components/Charts.jsx](src/components/Charts.jsx) consume data from props
3. Customize Recharts configuration for styling/tooltips

## Code Conventions

- Use functional components with hooks (no class components)
- Extract reusable calculations to [src/utils/calculations.js](src/utils/calculations.js)
- Format currency with `formatCurrency()`, percentages with `formatPercent()`
- Apply `.positive` or `.negative` classes based on value sign
- Use monospace fonts for all numeric displays
- Keep components focused on presentation; logic in hooks/utils

## Development Rules

### Testing Before Claiming Fixes
**CRITICAL RULE**: Never claim something "works" or is "fixed" without explicit testing.

- ❌ **WRONG**: "This should fix it" or "The code is correct now"
- ✅ **CORRECT**: "I've made these changes. Please test and let me know if it works"
- If unable to test: State clearly "I haven't tested this, but here's what I changed..."
- Always run unit tests or verification before claiming code works
- Assumptions are not verification
