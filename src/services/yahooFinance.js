// Yahoo Finance API service for fetching real market data

// Try multiple endpoints - Yahoo Finance can be blocked by CORS
const YAHOO_FINANCE_ENDPOINTS = [
  'https://query1.finance.yahoo.com/v8/finance/chart',
  'https://query2.finance.yahoo.com/v8/finance/chart',
];

let currentEndpointIndex = 0;
const CACHE_DURATION = 60000; // 1 minute cache

// In-memory cache
const cache = {
  quotes: {},
  historical: {},
};

/**
 * Fetch current quote data for a ticker
 */
export async function fetchQuote(ticker) {
  const cacheKey = ticker.toUpperCase();
  const cached = cache.quotes[cacheKey];

  // Return cached data if still valid
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  try {
    const YAHOO_FINANCE_API = YAHOO_FINANCE_ENDPOINTS[currentEndpointIndex];
    const url = `${YAHOO_FINANCE_API}/${ticker}?interval=1d&range=1d`;

    console.log(`Fetching quote for ${ticker} from ${YAHOO_FINANCE_API}`);
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });

    if (!response.ok) {
      console.error(`Yahoo Finance returned status ${response.status} for ${ticker}`);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.chart?.result?.[0]) {
      throw new Error('Invalid response from Yahoo Finance');
    }

    const result = data.chart.result[0];
    const meta = result.meta;
    const quote = result.indicators.quote[0];

    // Extract the latest data
    const currentPrice = meta.regularMarketPrice || meta.previousClose;
    const previousClose = meta.previousClose || meta.chartPreviousClose;
    const dailyChange = previousClose ? ((currentPrice - previousClose) / previousClose) * 100 : 0;

    const quoteData = {
      ticker: ticker.toUpperCase(),
      name: meta.longName || meta.shortName || ticker,
      price: currentPrice,
      dailyChange: dailyChange,
      previousClose: previousClose,
      volume: meta.regularMarketVolume,
      marketCap: meta.marketCap,
    };

    // Cache the result
    cache.quotes[cacheKey] = {
      data: quoteData,
      timestamp: Date.now(),
    };

    console.log(`Successfully fetched quote for ${ticker}:`, quoteData);
    return quoteData;
  } catch (error) {
    console.error(`Error fetching quote for ${ticker}:`, error);
    console.error('This is likely a CORS issue. Yahoo Finance API may be blocked by your browser.');
    console.error('Falling back to mock data for ticker:', ticker);
    return null;
  }
}

/**
 * Fetch historical price data for a ticker
 */
export async function fetchHistoricalData(ticker, days = 365) {
  const cacheKey = `${ticker.toUpperCase()}_${days}`;
  const cached = cache.historical[cacheKey];

  // Return cached data if still valid
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  try {
    // Map days to Yahoo Finance range parameter
    let range = '1y';
    let interval = '1d';

    if (days === 1) {
      range = '1d';
      interval = '5m';
    } else if (days <= 5) {
      range = '5d';
      interval = '1h';
    } else if (days <= 30) {
      range = '1mo';
      interval = '1d';
    } else if (days <= 90) {
      range = '3mo';
      interval = '1d';
    } else if (days <= 365) {
      range = '1y';
      interval = '1d';
    } else {
      range = '5y';
      interval = '1wk';
    }

    const YAHOO_FINANCE_API = YAHOO_FINANCE_ENDPOINTS[currentEndpointIndex];
    const url = `${YAHOO_FINANCE_API}/${ticker}?interval=${interval}&range=${range}`;

    console.log(`Fetching historical data for ${ticker} from ${YAHOO_FINANCE_API}`);
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.chart?.result?.[0]) {
      throw new Error('Invalid response from Yahoo Finance');
    }

    const result = data.chart.result[0];
    const timestamps = result.timestamp;
    const quotes = result.indicators.quote[0];

    // Convert to our format
    const historicalData = timestamps.map((timestamp, index) => ({
      date: new Date(timestamp * 1000).toISOString(),
      price: quotes.close[index],
      open: quotes.open[index],
      high: quotes.high[index],
      low: quotes.low[index],
      volume: quotes.volume[index],
    })).filter(item => item.price != null);

    // Cache the result
    cache.historical[cacheKey] = {
      data: historicalData,
      timestamp: Date.now(),
    };

    console.log(`Successfully fetched historical data for ${ticker}: ${historicalData.length} data points`);
    return historicalData;
  } catch (error) {
    console.error(`Error fetching historical data for ${ticker}:`, error);
    console.error('This is likely a CORS issue. Yahoo Finance API may be blocked by your browser.');
    console.error('Falling back to mock data for historical data');
    return null;
  }
}

/**
 * Fetch quotes for multiple tickers at once
 */
export async function fetchMultipleQuotes(tickers) {
  const promises = tickers.map(ticker => fetchQuote(ticker));
  const results = await Promise.allSettled(promises);

  return results.reduce((acc, result, index) => {
    if (result.status === 'fulfilled' && result.value) {
      acc[tickers[index].toUpperCase()] = result.value;
    }
    return acc;
  }, {});
}

/**
 * Clear the cache (useful for manual refresh)
 */
export function clearCache() {
  cache.quotes = {};
  cache.historical = {};
}
