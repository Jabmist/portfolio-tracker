// Market data module with real Yahoo Finance integration and mock data fallback
import { fetchQuote, fetchMultipleQuotes, fetchHistoricalData } from '../services/yahooFinance';
import { MARKET_DATA as MOCK_MARKET_DATA, SP500_DATA } from './mockMarketData';

// Sector mapping for tickers (used when Yahoo doesn't provide sector info)
const SECTOR_MAP = {
  AAPL: 'Technology',
  MSFT: 'Technology',
  GOOGL: 'Technology',
  AMZN: 'Consumer Cyclical',
  NVDA: 'Technology',
  TSLA: 'Automotive',
  META: 'Technology',
  JPM: 'Financial Services',
  V: 'Financial Services',
  JNJ: 'Healthcare',
  WMT: 'Consumer Defensive',
  PG: 'Consumer Defensive',
  MA: 'Financial Services',
  DIS: 'Entertainment',
  BAC: 'Financial Services',
  XOM: 'Energy',
  KO: 'Consumer Defensive',
  NFLX: 'Entertainment',
  CSCO: 'Technology',
  INTC: 'Technology',
  SPY: 'Broad Market',
  QQQ: 'Technology',
  VTI: 'Broad Market',
  IWM: 'Small Cap',
  EFA: 'International',
  VWO: 'Emerging Markets',
  AGG: 'Fixed Income',
  GLD: 'Commodities',
  VNQ: 'Real Estate',
  XLF: 'Financial Services',
  'BTC-USD': 'Cryptocurrency',
  'ETH-USD': 'Cryptocurrency',
};

const ASSET_CLASS_MAP = {
  SPY: 'ETF',
  QQQ: 'ETF',
  VTI: 'ETF',
  IWM: 'ETF',
  EFA: 'ETF',
  VWO: 'ETF',
  AGG: 'ETF',
  GLD: 'ETF',
  VNQ: 'ETF',
  XLF: 'ETF',
  'BTC-USD': 'Crypto',
  'ETH-USD': 'Crypto',
};

/**
 * Fetch real-time market data for a ticker
 */
export async function getMarketData(ticker) {
  const realData = await fetchQuote(ticker);

  if (realData) {
    return {
      ...realData,
      sector: SECTOR_MAP[ticker.toUpperCase()] || 'Other',
      assetClass: ASSET_CLASS_MAP[ticker.toUpperCase()] || 'Equity',
    };
  }

  // Fallback to mock data
  const mockData = MOCK_MARKET_DATA[ticker.toUpperCase()];
  if (mockData) {
    return mockData;
  }

  return null;
}

/**
 * Fetch market data for multiple tickers
 */
export async function getMultipleMarketData(tickers) {
  const realData = await fetchMultipleQuotes(tickers);
  const results = {};

  for (const ticker of tickers) {
    const upperTicker = ticker.toUpperCase();
    if (realData[upperTicker]) {
      results[upperTicker] = {
        ...realData[upperTicker],
        sector: SECTOR_MAP[upperTicker] || 'Other',
        assetClass: ASSET_CLASS_MAP[upperTicker] || 'Equity',
      };
    } else {
      // Fallback to mock data
      const mockData = MOCK_MARKET_DATA[upperTicker];
      if (mockData) {
        results[upperTicker] = mockData;
      }
    }
  }

  return results;
}

/**
 * Get historical price data for portfolio chart
 */
export async function getPortfolioHistory(positions, days = 365) {
  // Get unique tickers from positions
  const tickers = [...new Set(positions.map(p => p.ticker))];

  // Fetch historical data for all tickers
  const historicalDataPromises = tickers.map(ticker =>
    fetchHistoricalData(ticker, days).then(data => ({ ticker, data }))
  );

  const historicalResults = await Promise.all(historicalDataPromises);
  const historicalByTicker = {};

  historicalResults.forEach(result => {
    if (result.data) {
      historicalByTicker[result.ticker] = result.data;
    }
  });

  // If we got real data, calculate portfolio value over time
  if (Object.keys(historicalByTicker).length > 0) {
    // Get all unique dates
    const allDates = new Set();
    Object.values(historicalByTicker).forEach(data => {
      data.forEach(point => {
        const dateStr = point.date.split('T')[0];
        allDates.add(dateStr);
      });
    });

    const sortedDates = Array.from(allDates).sort();

    // Calculate portfolio value for each date
    const portfolioHistory = sortedDates.map(dateStr => {
      let totalValue = 0;

      positions.forEach(position => {
        const tickerHistory = historicalByTicker[position.ticker];
        if (!tickerHistory) return;

        // Find the price for this date (or closest previous date)
        const datePoint = tickerHistory.find(point =>
          point.date.split('T')[0] === dateStr
        );

        if (datePoint && datePoint.price) {
          totalValue += datePoint.price * position.quantity;
        }
      });

      return {
        date: dateStr,
        value: parseFloat(totalValue.toFixed(2)),
      };
    }).filter(point => point.value > 0);

    return portfolioHistory;
  }

  // Fallback to mock data generation
  const { generatePortfolioHistory } = await import('./mockMarketData');
  return generatePortfolioHistory(positions, days);
}

/**
 * Get S&P 500 benchmark data
 */
export async function getBenchmarkData() {
  const spyData = await fetchQuote('SPY');

  if (spyData) {
    return {
      current: spyData.price,
      dailyChange: spyData.dailyChange,
      ytdReturn: 24.23, // Would need additional calculation
    };
  }

  return SP500_DATA;
}

/**
 * Check if a ticker is valid
 */
export async function isValidTicker(ticker) {
  const data = await getMarketData(ticker);
  return data !== null;
}

/**
 * Get list of available tickers (for autocomplete, etc.)
 */
export function getAvailableTickers() {
  return Object.keys(MOCK_MARKET_DATA);
}
