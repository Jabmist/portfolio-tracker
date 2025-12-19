import { useState, useMemo, useEffect } from 'react';
import { INITIAL_POSITIONS, INITIAL_WATCHLIST } from '../data/mockMarketData';
import { getMultipleMarketData, getBenchmarkData } from '../data/marketData';
import { calculatePortfolioMetrics, calculateHoldingMetrics } from '../utils/calculations';

const STORAGE_KEYS = {
  POSITIONS: 'portfolio_positions',
  WATCHLIST: 'portfolio_watchlist',
};

// Load data from localStorage with fallback to initial data
function loadFromStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.error(`Error loading ${key} from localStorage:`, error);
    return fallback;
  }
}

// Save data to localStorage
function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
  }
}

export function usePortfolio() {
  const [positions, setPositions] = useState(() =>
    loadFromStorage(STORAGE_KEYS.POSITIONS, INITIAL_POSITIONS)
  );
  const [watchlist, setWatchlist] = useState(() =>
    loadFromStorage(STORAGE_KEYS.WATCHLIST, INITIAL_WATCHLIST)
  );
  const [marketData, setMarketData] = useState({});
  const [previousMarketData, setPreviousMarketData] = useState({});
  const [benchmark, setBenchmark] = useState({ current: 0, dailyChange: 0, ytdReturn: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isLiveData, setIsLiveData] = useState(false);

  // Save positions to localStorage whenever they change
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.POSITIONS, positions);
  }, [positions]);

  // Save watchlist to localStorage whenever it changes
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.WATCHLIST, watchlist);
  }, [watchlist]);

  // Fetch market data for all tickers
  const fetchMarketData = async () => {
    setIsLoading(true);
    try {
      const allTickers = [
        ...new Set([
          ...positions.map(p => p.ticker),
          ...watchlist.map(w => w.ticker),
        ]),
      ];

      const [quotes, benchmarkData] = await Promise.all([
        getMultipleMarketData(allTickers),
        getBenchmarkData(),
      ]);

      // Check if we got real data (has volume field) or mock data
      const hasRealData = Object.values(quotes).some(quote => quote && quote.volume !== undefined);
      setIsLiveData(hasRealData);

      if (!hasRealData) {
        console.warn('Using mock data - Yahoo Finance may be blocked by CORS');
      }

      // Save previous market data before updating
      setPreviousMarketData(marketData);
      setMarketData(quotes);
      setBenchmark(benchmarkData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching market data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data on mount and when positions/watchlist change
  useEffect(() => {
    fetchMarketData();
  }, [positions.length, watchlist.length]);

  // Calculate enriched holdings with current market data
  const holdings = useMemo(() => {
    return positions.map(position => {
      const tickerData = marketData[position.ticker];
      if (!tickerData) return null;

      const previousPrice = previousMarketData[position.ticker]?.price;
      const priceChange = previousPrice ? tickerData.price - previousPrice : 0;
      const priceChangePct = previousPrice ? ((tickerData.price - previousPrice) / previousPrice) * 100 : 0;

      return {
        ...position,
        ...tickerData,
        ...calculateHoldingMetrics(position, tickerData),
        priceChange,
        priceChangePct,
      };
    }).filter(Boolean);
  }, [positions, marketData, previousMarketData]);

  // Calculate portfolio-level metrics
  const portfolioMetrics = useMemo(() => {
    return calculatePortfolioMetrics(holdings);
  }, [holdings]);

  // Position CRUD operations
  const addPosition = (positionData) => {
    const newPosition = {
      id: Date.now(),
      ticker: positionData.ticker.toUpperCase(),
      quantity: parseFloat(positionData.quantity),
      costBasis: parseFloat(positionData.costBasis),
      dateAdded: positionData.dateAdded || new Date().toISOString().split('T')[0],
    };
    setPositions([...positions, newPosition]);
  };

  const updatePosition = (id, updates) => {
    setPositions(positions.map(pos =>
      pos.id === id ? { ...pos, ...updates } : pos
    ));
  };

  const deletePosition = (id) => {
    setPositions(positions.filter(pos => pos.id !== id));
  };

  // Watchlist CRUD operations
  const addToWatchlist = (ticker, notes = '') => {
    const newItem = {
      id: Date.now(),
      ticker: ticker.toUpperCase(),
      notes,
    };
    setWatchlist([...watchlist, newItem]);
  };

  const updateWatchlistItem = (id, updates) => {
    setWatchlist(watchlist.map(item =>
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const removeFromWatchlist = (id) => {
    setWatchlist(watchlist.filter(item => item.id !== id));
  };

  // Reset to demo data
  const resetToDemo = () => {
    if (window.confirm('This will reset all positions and watchlist to demo data. Are you sure?')) {
      setPositions(INITIAL_POSITIONS);
      setWatchlist(INITIAL_WATCHLIST);
    }
  };

  // Clear all data
  const clearAll = () => {
    if (window.confirm('This will delete all positions and watchlist items. Are you sure?')) {
      setPositions([]);
      setWatchlist([]);
    }
  };

  const enrichedWatchlist = useMemo(() => {
    return watchlist.map(item => ({
      ...item,
      ...marketData[item.ticker],
    }));
  }, [watchlist, marketData]);

  return {
    holdings,
    portfolioMetrics,
    positions,
    watchlist: enrichedWatchlist,
    benchmark,
    isLoading,
    lastUpdated,
    isLiveData,
    refreshData: fetchMarketData,
    addPosition,
    updatePosition,
    deletePosition,
    addToWatchlist,
    updateWatchlistItem,
    removeFromWatchlist,
    resetToDemo,
    clearAll,
  };
}
