import { useState, useEffect } from 'react';
import { X, TrendingUp, TrendingDown, Activity, DollarSign, BarChart3, Sparkles } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { fetchHistoricalData } from '../services/yahooFinance';
import { analyzeWithClaude, isClaudeConfigured, getConfigInstructions } from '../services/claudeAI';
import { formatCurrency } from '../utils/calculations';

const TIME_PERIODS = [
  { label: '1D', days: 1 },
  { label: '5D', days: 5 },
  { label: '1M', days: 30 },
  { label: '3M', days: 90 },
  { label: '1Y', days: 365 },
  { label: 'ALL', days: 1825 }, // 5 years
];

function calculateTechnicalIndicators(historicalData) {
  if (!historicalData || historicalData.length === 0) return null;

  const prices = historicalData.map(d => d.price);
  const volumes = historicalData.map(d => d.volume || 0);

  // Current price
  const currentPrice = prices[prices.length - 1];
  const firstPrice = prices[0];

  // Price change
  const priceChange = currentPrice - firstPrice;
  const priceChangePercent = ((priceChange / firstPrice) * 100).toFixed(2);

  // 52-week high/low
  const high52Week = Math.max(...prices);
  const low52Week = Math.min(...prices);

  // Average volume
  const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;

  // Simple Moving Averages
  const sma20 = prices.length >= 20 ?
    prices.slice(-20).reduce((a, b) => a + b, 0) / 20 : currentPrice;
  const sma50 = prices.length >= 50 ?
    prices.slice(-50).reduce((a, b) => a + b, 0) / 50 : currentPrice;
  const sma200 = prices.length >= 200 ?
    prices.slice(-200).reduce((a, b) => a + b, 0) / 200 : currentPrice;

  // Volatility (standard deviation)
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const variance = prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length;
  const volatility = Math.sqrt(variance);

  return {
    currentPrice,
    priceChange,
    priceChangePercent,
    high52Week,
    low52Week,
    avgVolume,
    sma20,
    sma50,
    sma200,
    volatility,
  };
}

function analyzeTrend(indicators, historicalData) {
  if (!indicators || !historicalData) {
    return {
      direction: 'neutral',
      strength: 'moderate',
      signals: ['Insufficient data for analysis'],
    };
  }

  const signals = [];
  let bullishSignals = 0;
  let bearishSignals = 0;

  // Price vs SMAs
  if (indicators.currentPrice > indicators.sma20) {
    signals.push('Price above 20-day SMA (Short-term bullish)');
    bullishSignals++;
  } else {
    signals.push('Price below 20-day SMA (Short-term bearish)');
    bearishSignals++;
  }

  if (indicators.currentPrice > indicators.sma50) {
    signals.push('Price above 50-day SMA (Medium-term bullish)');
    bullishSignals++;
  } else {
    signals.push('Price below 50-day SMA (Medium-term bearish)');
    bearishSignals++;
  }

  if (indicators.currentPrice > indicators.sma200) {
    signals.push('Price above 200-day SMA (Long-term bullish)');
    bullishSignals++;
  } else {
    signals.push('Price below 200-day SMA (Long-term bearish)');
    bearishSignals++;
  }

  // Golden Cross / Death Cross
  if (indicators.sma50 > indicators.sma200) {
    signals.push('50-day SMA above 200-day SMA (Golden Cross - Bullish)');
    bullishSignals++;
  } else if (indicators.sma50 < indicators.sma200) {
    signals.push('50-day SMA below 200-day SMA (Death Cross - Bearish)');
    bearishSignals++;
  }

  // Recent momentum (last 20 days)
  const recentPrices = historicalData.slice(-20).map(d => d.price);
  const recentTrend = recentPrices[recentPrices.length - 1] - recentPrices[0];
  if (recentTrend > 0) {
    signals.push('Positive momentum over last 20 days');
    bullishSignals++;
  } else {
    signals.push('Negative momentum over last 20 days');
    bearishSignals++;
  }

  // Volatility assessment
  const volatilityPercent = (indicators.volatility / indicators.currentPrice) * 100;
  if (volatilityPercent > 3) {
    signals.push(`High volatility (${volatilityPercent.toFixed(1)}%) - Increased risk`);
  } else if (volatilityPercent < 1.5) {
    signals.push(`Low volatility (${volatilityPercent.toFixed(1)}%) - Stable price action`);
  }

  // Distance from 52-week high
  const distanceFromHigh = ((indicators.high52Week - indicators.currentPrice) / indicators.high52Week) * 100;
  if (distanceFromHigh < 5) {
    signals.push('Near 52-week high (potential resistance)');
  } else if (distanceFromHigh > 30) {
    signals.push('Well below 52-week high (potential recovery opportunity)');
  }

  // Determine overall direction
  let direction = 'neutral';
  let strength = 'moderate';

  const netSignals = bullishSignals - bearishSignals;
  if (netSignals >= 3) {
    direction = 'bullish';
    strength = 'strong';
  } else if (netSignals >= 1) {
    direction = 'bullish';
    strength = 'moderate';
  } else if (netSignals <= -3) {
    direction = 'bearish';
    strength = 'strong';
  } else if (netSignals <= -1) {
    direction = 'bearish';
    strength = 'moderate';
  }

  return {
    direction,
    strength,
    signals,
    bullishSignals,
    bearishSignals,
  };
}

export function HoldingDetailModal({ holding, isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('1Y');
  const [historicalData, setHistoricalData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [indicators, setIndicators] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);

  useEffect(() => {
    if (isOpen && holding) {
      fetchHistoricalDataForHolding();
    }
  }, [isOpen, holding, selectedPeriod]);

  const fetchHistoricalDataForHolding = async () => {
    if (!holding) return;

    setIsLoading(true);
    try {
      const period = TIME_PERIODS.find(p => p.label === selectedPeriod);
      const data = await fetchHistoricalData(holding.ticker, period.days);

      if (data && data.length > 0) {
        setHistoricalData(data);
        const calculatedIndicators = calculateTechnicalIndicators(data);
        setIndicators(calculatedIndicators);
        setAnalysis(analyzeTrend(calculatedIndicators, data));
      } else {
        // Generate mock historical data if real data not available
        const mockData = generateMockHistoricalData(holding.price, period.days);
        setHistoricalData(mockData);
        const calculatedIndicators = calculateTechnicalIndicators(mockData);
        setIndicators(calculatedIndicators);
        setAnalysis(analyzeTrend(calculatedIndicators, mockData));
      }
    } catch (error) {
      console.error('Error fetching historical data:', error);
      // Fallback to mock data
      const period = TIME_PERIODS.find(p => p.label === selectedPeriod);
      const mockData = generateMockHistoricalData(holding.price, period.days);
      setHistoricalData(mockData);
      const calculatedIndicators = calculateTechnicalIndicators(mockData);
      setIndicators(calculatedIndicators);
      setAnalysis(analyzeTrend(calculatedIndicators, mockData));
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAIAnalysis = async () => {
    if (!holding || !indicators || !historicalData || !analysis) {
      setAiError('Missing data for AI analysis');
      return;
    }

    setIsAiLoading(true);
    setAiError(null);

    try {
      const result = await analyzeWithClaude({
        ticker: holding.ticker,
        name: holding.name,
        indicators,
        historicalData,
        basicAnalysis: analysis,
      });

      if (result && result.error) {
        setAiError(result.error);
        setAiAnalysis(null);
      } else if (result) {
        setAiAnalysis(result);
      } else {
        setAiError('AI analysis not available');
      }
    } catch (error) {
      console.error('Error fetching AI analysis:', error);
      setAiError(error.message);
    } finally {
      setIsAiLoading(false);
    }
  };

  const generateMockHistoricalData = (currentPrice, days) => {
    const data = [];
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    let price = currentPrice * 0.85; // Start 15% below current

    for (let i = days; i >= 0; i--) {
      const date = new Date(now - i * dayMs);
      const change = (Math.random() - 0.48) * (currentPrice * 0.02); // Slight upward bias
      price += change;

      data.push({
        date: date.toISOString(),
        price: parseFloat(price.toFixed(2)),
        open: parseFloat((price + (Math.random() - 0.5) * 2).toFixed(2)),
        high: parseFloat((price + Math.random() * 3).toFixed(2)),
        low: parseFloat((price - Math.random() * 3).toFixed(2)),
        volume: Math.floor(Math.random() * 10000000) + 1000000,
      });
    }

    // Ensure last price matches current price
    data[data.length - 1].price = currentPrice;

    return data;
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const days = TIME_PERIODS.find(p => p.label === selectedPeriod)?.days || 365;

    if (days === 1) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (days <= 30) {
      return `${date.getMonth() + 1}/${date.getDate()}`;
    } else {
      return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear().toString().slice(-2)}`;
    }
  };

  if (!isOpen || !holding) return null;

  const chartData = historicalData.map(d => ({
    date: formatDate(d.date),
    price: d.price,
    volume: d.volume,
  }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '1200px', maxHeight: '90vh', overflow: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', color: 'var(--text-primary)' }}>
              {holding.ticker}
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--text-secondary)' }}>
              {holding.name}
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '24px',
          paddingBottom: '0'
        }}>
          {['overview', 'charts', 'analysis'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '12px 24px',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent',
                color: activeTab === tab ? 'var(--primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
                textTransform: 'capitalize',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              <div className="card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <DollarSign size={16} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Current Price</span>
                </div>
                <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {formatCurrency(holding.price)}
                </div>
                <div style={{ fontSize: '12px', color: holding.dailyChange >= 0 ? 'var(--green)' : 'var(--red)', marginTop: '4px' }}>
                  {holding.dailyChange >= 0 ? '+' : ''}{holding.dailyChange.toFixed(2)}%
                </div>
              </div>

              <div className="card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Activity size={16} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Your Position</span>
                </div>
                <div style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {holding.quantity} shares
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Cost Basis: {formatCurrency(holding.costBasis)}
                </div>
              </div>

              <div className="card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  {holding.unrealizedGainLoss >= 0 ?
                    <TrendingUp size={16} style={{ color: 'var(--green)' }} /> :
                    <TrendingDown size={16} style={{ color: 'var(--red)' }} />
                  }
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Unrealized P/L</span>
                </div>
                <div style={{ fontSize: '20px', fontWeight: 600, color: holding.unrealizedGainLoss >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {formatCurrency(holding.unrealizedGainLoss, 0)}
                </div>
                <div style={{ fontSize: '12px', color: holding.unrealizedGainLoss >= 0 ? 'var(--green)' : 'var(--red)', marginTop: '4px' }}>
                  {holding.unrealizedGainLossPct >= 0 ? '+' : ''}{holding.unrealizedGainLossPct.toFixed(2)}%
                </div>
              </div>

              <div className="card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <BarChart3 size={16} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Market Value</span>
                </div>
                <div style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {formatCurrency(holding.marketValue, 0)}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Sector: {holding.sector}
                </div>
              </div>
            </div>

            {indicators && (
              <div className="card" style={{ padding: '20px', marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: 'var(--text-primary)' }}>
                  Technical Indicators ({selectedPeriod})
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginBottom: '4px' }}>52-Week High</div>
                    <div style={{ fontSize: '16px', color: 'var(--text-primary)' }}>{formatCurrency(indicators.high52Week)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginBottom: '4px' }}>52-Week Low</div>
                    <div style={{ fontSize: '16px', color: 'var(--text-primary)' }}>{formatCurrency(indicators.low52Week)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginBottom: '4px' }}>SMA 20</div>
                    <div style={{ fontSize: '16px', color: 'var(--text-primary)' }}>{formatCurrency(indicators.sma20)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginBottom: '4px' }}>SMA 50</div>
                    <div style={{ fontSize: '16px', color: 'var(--text-primary)' }}>{formatCurrency(indicators.sma50)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginBottom: '4px' }}>SMA 200</div>
                    <div style={{ fontSize: '16px', color: 'var(--text-primary)' }}>{formatCurrency(indicators.sma200)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginBottom: '4px' }}>Volatility</div>
                    <div style={{ fontSize: '16px', color: 'var(--text-primary)' }}>{formatCurrency(indicators.volatility)}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Charts Tab */}
        {activeTab === 'charts' && (
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', justifyContent: 'flex-end' }}>
              {TIME_PERIODS.map(period => (
                <button
                  key={period.label}
                  className={`small ${selectedPeriod === period.label ? 'primary' : ''}`}
                  onClick={() => setSelectedPeriod(period.label)}
                  style={{ minWidth: '50px' }}
                >
                  {period.label}
                </button>
              ))}
            </div>

            {isLoading ? (
              <div style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                Loading chart data...
              </div>
            ) : (
              <>
                <div className="card" style={{ padding: '20px', marginBottom: '20px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: 'var(--text-primary)' }}>Price History</h3>
                  <ResponsiveContainer width="100%" height={350}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4a9eff" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#4a9eff" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2a303a" />
                      <XAxis
                        dataKey="date"
                        stroke="#7a828c"
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        stroke="#7a828c"
                        tick={{ fontSize: 11 }}
                        tickFormatter={(value) => `$${value.toFixed(0)}`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#12161d',
                          border: '1px solid #2a303a',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                        formatter={(value) => [formatCurrency(value), 'Price']}
                      />
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke="#4a9eff"
                        strokeWidth={2}
                        fill="url(#colorPrice)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="card" style={{ padding: '20px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: 'var(--text-primary)' }}>Volume</h3>
                  <ResponsiveContainer width="100%" height={150}>
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2a303a" />
                      <XAxis
                        dataKey="date"
                        stroke="#7a828c"
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        stroke="#7a828c"
                        tick={{ fontSize: 11 }}
                        tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#12161d',
                          border: '1px solid #2a303a',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                        formatter={(value) => [value.toLocaleString(), 'Volume']}
                      />
                      <Area
                        type="monotone"
                        dataKey="volume"
                        stroke="#00e676"
                        strokeWidth={1}
                        fill="#00e676"
                        fillOpacity={0.3}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </div>
        )}

        {/* Analysis Tab */}
        {activeTab === 'analysis' && (
          <div>
            {isLoading ? (
              <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                Analyzing trends...
              </div>
            ) : analysis ? (
              <>
                <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                    {analysis.direction === 'bullish' ? (
                      <TrendingUp size={32} style={{ color: 'var(--green)' }} />
                    ) : analysis.direction === 'bearish' ? (
                      <TrendingDown size={32} style={{ color: 'var(--red)' }} />
                    ) : (
                      <Activity size={32} style={{ color: 'var(--yellow)' }} />
                    )}
                    <div>
                      <h3 style={{ margin: 0, fontSize: '20px', color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                        {analysis.direction} Trend
                      </h3>
                      <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                        {analysis.strength} signals
                      </p>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    gap: '24px',
                    padding: '16px',
                    background: 'var(--bg-secondary)',
                    borderRadius: '4px',
                    marginTop: '16px'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                        Bullish Signals
                      </div>
                      <div style={{ fontSize: '32px', fontWeight: 600, color: 'var(--green)' }}>
                        {analysis.bullishSignals}
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                        Bearish Signals
                      </div>
                      <div style={{ fontSize: '32px', fontWeight: 600, color: 'var(--red)' }}>
                        {analysis.bearishSignals}
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI-Powered Analysis Section */}
                <div className="card" style={{ padding: '24px', marginBottom: '24px', background: 'linear-gradient(135deg, rgba(74, 158, 255, 0.05) 0%, rgba(147, 51, 234, 0.05) 100%)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Sparkles size={20} style={{ color: 'var(--primary)' }} />
                      <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)' }}>
                        AI-Powered Analysis
                      </h3>
                    </div>
                    {!aiAnalysis && !isAiLoading && (
                      <button
                        className="small primary"
                        onClick={fetchAIAnalysis}
                        disabled={isAiLoading || !isClaudeConfigured()}
                      >
                        {isClaudeConfigured() ? 'Analyze with Claude AI' : 'Configure API Key'}
                      </button>
                    )}
                  </div>

                  {isAiLoading && (
                    <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      <Sparkles size={32} style={{ color: 'var(--primary)', marginBottom: '12px', animation: 'pulse 2s infinite' }} />
                      <div>Analyzing with Claude AI...</div>
                      <div style={{ fontSize: '12px', marginTop: '8px' }}>This may take a few moments</div>
                    </div>
                  )}

                  {aiError && !isClaudeConfigured() && (
                    <div style={{
                      padding: '20px',
                      background: 'rgba(255, 193, 7, 0.1)',
                      border: '1px solid rgba(255, 193, 7, 0.3)',
                      borderRadius: '4px',
                      fontSize: '13px',
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: '12px', color: 'var(--yellow)' }}>
                        {getConfigInstructions().message}
                      </div>
                      <ol style={{ margin: '8px 0 0 20px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                        {getConfigInstructions().steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {aiError && isClaudeConfigured() && (
                    <div style={{
                      padding: '16px',
                      background: 'rgba(255, 82, 82, 0.1)',
                      border: '1px solid rgba(255, 82, 82, 0.3)',
                      borderRadius: '4px',
                      fontSize: '13px',
                      color: 'var(--red)',
                    }}>
                      Error: {aiError}
                    </div>
                  )}

                  {aiAnalysis && !isAiLoading && (
                    <div style={{
                      padding: '20px',
                      background: 'var(--bg-primary)',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                    }}>
                      <div style={{
                        whiteSpace: 'pre-wrap',
                        lineHeight: 1.7,
                        fontSize: '14px',
                        color: 'var(--text-primary)',
                      }}>
                        {aiAnalysis.analysis}
                      </div>
                      <div style={{
                        marginTop: '16px',
                        paddingTop: '16px',
                        borderTop: '1px solid var(--border-color)',
                        fontSize: '11px',
                        color: 'var(--text-tertiary)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}>
                        <span>Powered by {aiAnalysis.model}</span>
                        <span>{new Date(aiAnalysis.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="card" style={{ padding: '24px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: 'var(--text-primary)' }}>
                    Technical Signals (Local Analysis)
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {analysis.signals.map((signal, index) => (
                      <div
                        key={index}
                        style={{
                          padding: '12px 16px',
                          background: 'var(--bg-secondary)',
                          borderRadius: '4px',
                          borderLeft: `3px solid ${
                            signal.includes('bullish') || signal.includes('Bullish') || signal.includes('Positive') || signal.includes('above')
                              ? 'var(--green)'
                              : signal.includes('bearish') || signal.includes('Bearish') || signal.includes('Negative') || signal.includes('below')
                              ? 'var(--red)'
                              : 'var(--yellow)'
                          }`,
                          fontSize: '13px',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {signal}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{
                  marginTop: '24px',
                  padding: '16px',
                  background: 'rgba(255, 193, 7, 0.1)',
                  border: '1px solid rgba(255, 193, 7, 0.3)',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                }}>
                  <strong style={{ color: 'var(--yellow)' }}>Disclaimer:</strong> This analysis is based on historical price data and technical indicators.
                  It should not be considered as financial advice. Always conduct your own research and consult with a financial advisor before making investment decisions.
                </div>
              </>
            ) : (
              <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No analysis available
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
