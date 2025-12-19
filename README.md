# Portfolio Tracker

A professional-grade portfolio tracking web application designed for buy-side and sell-side financial analysts. Built with React and featuring a Bloomberg Terminal-inspired interface with modern SaaS polish.

## Features

### Dashboard Metrics
- **Total Portfolio Value**: Real-time portfolio valuation
- **Daily P/L**: Intraday profit and loss with percentage change
- **Total Return**: Cumulative unrealized gains/losses since purchase
- **S&P 500 Benchmark**: Live benchmark comparison
- **Portfolio vs Benchmark**: Year-to-date relative performance
- **Position Count**: Total number of holdings

### Holdings Management
- Dense, sortable table showing all portfolio positions
- Key metrics per holding:
  - Ticker symbol and company name
  - Sector and asset class classification
  - Quantity, cost basis, and current price
  - Market value and portfolio allocation percentage
  - Unrealized gain/loss (dollar and percentage)
  - Daily P/L for each position
- CRUD operations: Add, edit, and delete positions
- Click column headers to sort by any metric

### Interactive Charts
- **Portfolio Value Over Time**: 1-year historical performance chart
- **Sector Allocation**: Pie chart showing portfolio distribution by sector
- **Asset Class Allocation**: Pie chart showing equity vs ETF breakdown

### Watchlist
- Track potential investments with notes
- View real-time prices and daily changes
- Add, edit, and remove watchlist items

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Technology Stack

- **React 18**: UI framework
- **Vite**: Build tool and development server
- **Recharts**: Interactive charting library
- **Lucide React**: Icon library
- **date-fns**: Date manipulation utilities

## Mock Data

The application uses realistic mock market data with:
- 30+ major stocks (AAPL, MSFT, GOOGL, NVDA, etc.)
- 10+ popular ETFs (SPY, QQQ, VTI, etc.)
- Realistic price movements with daily changes
- Historical data generation for charts
- S&P 500 benchmark data

Available tickers include: AAPL, MSFT, GOOGL, AMZN, NVDA, TSLA, META, JPM, V, JNJ, WMT, PG, MA, DIS, BAC, XOM, KO, NFLX, CSCO, INTC, SPY, QQQ, VTI, IWM, EFA, VWO, AGG, GLD, VNQ, XLF

## Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard.jsx    # Top-level metrics dashboard
│   ├── HoldingsTable.jsx    # Sortable holdings table
│   ├── Charts.jsx       # Portfolio and allocation charts
│   ├── PositionModal.jsx    # Add/edit position form
│   └── Watchlist.jsx    # Watchlist component
├── data/
│   └── mockMarketData.js    # Market data and generators
├── hooks/
│   └── usePortfolio.js  # Portfolio state management
├── utils/
│   └── calculations.js  # Financial calculations
├── styles/
│   └── index.css        # Bloomberg-inspired styling
├── App.jsx              # Main application component
└── main.jsx             # Application entry point
```

## Design Philosophy

The UI draws inspiration from Bloomberg Terminal's information density and professional clarity while incorporating modern web design principles:

- **Dark Theme**: Reduces eye strain during extended use
- **Monospace Numbers**: Improves readability and alignment of financial data
- **Color Coding**: Green for gains, red for losses
- **Dense Tables**: Maximum information per screen
- **Sortable Columns**: Flexible data exploration
- **Real-time Updates**: Live timestamp display

## License

MIT
