// Realistic mock market data generator for portfolio tracking

export const MARKET_DATA = {
  // Major stocks with realistic prices
  AAPL: { name: 'Apple Inc.', sector: 'Technology', assetClass: 'Equity', price: 178.42, dailyChange: 0.87 },
  MSFT: { name: 'Microsoft Corporation', sector: 'Technology', assetClass: 'Equity', price: 374.51, dailyChange: 1.23 },
  GOOGL: { name: 'Alphabet Inc.', sector: 'Technology', assetClass: 'Equity', price: 139.67, dailyChange: -0.34 },
  AMZN: { name: 'Amazon.com Inc.', sector: 'Consumer Cyclical', assetClass: 'Equity', price: 151.94, dailyChange: 0.56 },
  NVDA: { name: 'NVIDIA Corporation', sector: 'Technology', assetClass: 'Equity', price: 495.22, dailyChange: 2.14 },
  TSLA: { name: 'Tesla Inc.', sector: 'Automotive', assetClass: 'Equity', price: 248.48, dailyChange: -1.45 },
  META: { name: 'Meta Platforms Inc.', sector: 'Technology', assetClass: 'Equity', price: 338.14, dailyChange: 0.92 },
  JPM: { name: 'JPMorgan Chase & Co.', sector: 'Financial Services', assetClass: 'Equity', price: 157.23, dailyChange: 0.41 },
  V: { name: 'Visa Inc.', sector: 'Financial Services', assetClass: 'Equity', price: 251.67, dailyChange: 0.33 },
  JNJ: { name: 'Johnson & Johnson', sector: 'Healthcare', assetClass: 'Equity', price: 156.89, dailyChange: -0.12 },
  WMT: { name: 'Walmart Inc.', sector: 'Consumer Defensive', assetClass: 'Equity', price: 164.32, dailyChange: 0.28 },
  PG: { name: 'Procter & Gamble Co.', sector: 'Consumer Defensive', assetClass: 'Equity', price: 152.44, dailyChange: 0.19 },
  MA: { name: 'Mastercard Inc.', sector: 'Financial Services', assetClass: 'Equity', price: 412.78, dailyChange: 0.67 },
  DIS: { name: 'The Walt Disney Company', sector: 'Entertainment', assetClass: 'Equity', price: 91.23, dailyChange: -0.89 },
  BAC: { name: 'Bank of America Corp.', sector: 'Financial Services', assetClass: 'Equity', price: 33.45, dailyChange: 0.52 },
  XOM: { name: 'Exxon Mobil Corporation', sector: 'Energy', assetClass: 'Equity', price: 102.34, dailyChange: 1.12 },
  KO: { name: 'The Coca-Cola Company', sector: 'Consumer Defensive', assetClass: 'Equity', price: 58.91, dailyChange: 0.15 },
  NFLX: { name: 'Netflix Inc.', sector: 'Entertainment', assetClass: 'Equity', price: 478.33, dailyChange: 1.87 },
  CSCO: { name: 'Cisco Systems Inc.', sector: 'Technology', assetClass: 'Equity', price: 49.67, dailyChange: 0.44 },
  INTC: { name: 'Intel Corporation', sector: 'Technology', assetClass: 'Equity', price: 43.21, dailyChange: -0.78 },

  // ETFs
  SPY: { name: 'SPDR S&P 500 ETF Trust', sector: 'Broad Market', assetClass: 'ETF', price: 469.32, dailyChange: 0.61 },
  QQQ: { name: 'Invesco QQQ Trust', sector: 'Technology', assetClass: 'ETF', price: 389.45, dailyChange: 0.94 },
  VTI: { name: 'Vanguard Total Stock Market ETF', sector: 'Broad Market', assetClass: 'ETF', price: 234.67, dailyChange: 0.53 },
  IWM: { name: 'iShares Russell 2000 ETF', sector: 'Small Cap', assetClass: 'ETF', price: 197.82, dailyChange: 0.38 },
  EFA: { name: 'iShares MSCI EAFE ETF', sector: 'International', assetClass: 'ETF', price: 73.45, dailyChange: 0.22 },
  VWO: { name: 'Vanguard FTSE Emerging Markets ETF', sector: 'Emerging Markets', assetClass: 'ETF', price: 41.23, dailyChange: -0.15 },
  AGG: { name: 'iShares Core U.S. Aggregate Bond ETF', sector: 'Fixed Income', assetClass: 'ETF', price: 98.76, dailyChange: 0.08 },
  GLD: { name: 'SPDR Gold Trust', sector: 'Commodities', assetClass: 'ETF', price: 185.34, dailyChange: 0.45 },
  VNQ: { name: 'Vanguard Real Estate ETF', sector: 'Real Estate', assetClass: 'ETF', price: 86.91, dailyChange: 0.31 },
  XLF: { name: 'Financial Select Sector SPDR Fund', sector: 'Financial Services', assetClass: 'ETF', price: 38.12, dailyChange: 0.49 },

  // Cryptocurrency
  'BTC-USD': { name: 'Bitcoin USD', sector: 'Cryptocurrency', assetClass: 'Crypto', price: 42850.75, dailyChange: 2.34 },
  'ETH-USD': { name: 'Ethereum USD', sector: 'Cryptocurrency', assetClass: 'Crypto', price: 2248.92, dailyChange: 1.87 },
};

// S&P 500 benchmark data
export const SP500_DATA = {
  current: 4697.24,
  dailyChange: 0.58,
  ytdReturn: 24.23,
};

// Generate historical price data for charts
export function generateHistoricalData(ticker, days = 365) {
  const data = [];
  const currentPrice = MARKET_DATA[ticker]?.price || 100;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  let price = currentPrice * 0.85; // Start 15% lower for realistic growth
  const volatility = 0.02; // 2% daily volatility

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);

    // Add random walk with slight upward drift
    const change = (Math.random() - 0.48) * volatility;
    price = price * (1 + change);

    // Ensure we end near current price
    if (i === days - 1) {
      price = currentPrice;
    }

    data.push({
      date: date.toISOString().split('T')[0],
      price: parseFloat(price.toFixed(2)),
    });
  }

  return data;
}

// Generate portfolio historical data
export function generatePortfolioHistory(positions, days = 365) {
  const data = [];

  // Calculate total portfolio value today
  const currentValue = positions.reduce((sum, pos) => {
    const price = MARKET_DATA[pos.ticker]?.price || 0;
    return sum + (price * pos.quantity);
  }, 0);

  // For 1 day view, generate intraday data (6.5 hours, every 5 minutes = 78 points)
  if (days === 1) {
    const now = new Date();
    const marketOpen = new Date(now);
    marketOpen.setHours(9, 30, 0, 0);

    const intervals = 78; // 6.5 hours * 60 / 5 minutes
    let value = currentValue * 0.998; // Start slightly lower for intraday
    const intradayVolatility = 0.002; // Lower volatility for 5-min intervals

    for (let i = 0; i < intervals; i++) {
      const timestamp = new Date(marketOpen);
      timestamp.setMinutes(marketOpen.getMinutes() + (i * 5));

      const change = (Math.random() - 0.47) * intradayVolatility;
      value = value * (1 + change);

      if (i === intervals - 1) {
        value = currentValue;
      }

      data.push({
        date: timestamp.toISOString(),
        value: parseFloat(value.toFixed(2)),
      });
    }

    return data;
  }

  // For multi-day views, generate daily data
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  let value = currentValue * 0.80; // Start 20% lower for long-term
  const portfolioVolatility = 0.015; // 1.5% daily volatility

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);

    const change = (Math.random() - 0.47) * portfolioVolatility;
    value = value * (1 + change);

    if (i === days - 1) {
      value = currentValue;
    }

    data.push({
      date: date.toISOString().split('T')[0],
      value: parseFloat(value.toFixed(2)),
    });
  }

  return data;
}

// Sample initial positions for demo
export const INITIAL_POSITIONS = [
  { id: 1, ticker: 'AAPL', quantity: 250, costBasis: 165.30, dateAdded: '2024-03-15' },
  { id: 2, ticker: 'MSFT', quantity: 150, costBasis: 342.10, dateAdded: '2024-02-20' },
  { id: 3, ticker: 'GOOGL', quantity: 300, costBasis: 128.50, dateAdded: '2024-04-10' },
  { id: 4, ticker: 'NVDA', quantity: 100, costBasis: 412.20, dateAdded: '2024-01-25' },
  { id: 5, ticker: 'SPY', quantity: 500, costBasis: 445.80, dateAdded: '2024-01-05' },
  { id: 6, ticker: 'QQQ', quantity: 200, costBasis: 368.90, dateAdded: '2024-03-01' },
  { id: 7, ticker: 'JPM', quantity: 180, costBasis: 149.25, dateAdded: '2024-02-14' },
  { id: 8, ticker: 'TSLA', quantity: 120, costBasis: 201.30, dateAdded: '2024-05-08' },
  { id: 9, ticker: 'V', quantity: 140, costBasis: 238.45, dateAdded: '2024-04-22' },
  { id: 10, ticker: 'META', quantity: 90, costBasis: 298.60, dateAdded: '2024-03-30' },
];

// Sample watchlist
export const INITIAL_WATCHLIST = [
  { id: 1, ticker: 'AMZN', notes: 'Waiting for entry below $145' },
  { id: 2, ticker: 'DIS', notes: 'Streaming business turnaround play' },
  { id: 3, ticker: 'NFLX', notes: 'Monitor subscriber growth' },
  { id: 4, ticker: 'VNQ', notes: 'REIT exposure if rates stabilize' },
];
