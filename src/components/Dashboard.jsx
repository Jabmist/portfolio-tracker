import { formatCurrency, formatPercent } from '../utils/calculations';

export function Dashboard({ portfolioMetrics, benchmark }) {
  const {
    totalValue,
    dailyPL,
    dailyPLPct,
    totalUnrealizedGainLoss,
    totalUnrealizedGainLossPct,
  } = portfolioMetrics;

  return (
    <div className="dashboard-grid">
      <div className="metric-card">
        <div className="metric-label">Total Portfolio Value</div>
        <div className="metric-value">{formatCurrency(totalValue, 0)}</div>
      </div>

      <div className="metric-card">
        <div className="metric-label">Daily P/L</div>
        <div className="metric-value">
          <span className={dailyPL >= 0 ? 'positive' : 'negative'}>
            {formatCurrency(dailyPL, 2)}
          </span>
        </div>
        <div className={`metric-change ${dailyPL >= 0 ? 'positive' : 'negative'}`}>
          {formatPercent(dailyPLPct)}
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-label">Total Return</div>
        <div className="metric-value">
          <span className={totalUnrealizedGainLoss >= 0 ? 'positive' : 'negative'}>
            {formatCurrency(totalUnrealizedGainLoss, 0)}
          </span>
        </div>
        <div className={`metric-change ${totalUnrealizedGainLoss >= 0 ? 'positive' : 'negative'}`}>
          {formatPercent(totalUnrealizedGainLossPct)}
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-label">S&P 500 (Benchmark)</div>
        <div className="metric-value">{formatCurrency(benchmark.current, 2)}</div>
        <div className={`metric-change ${benchmark.dailyChange >= 0 ? 'positive' : 'negative'}`}>
          {formatPercent(benchmark.dailyChange)} today
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-label">vs. Benchmark (YTD)</div>
        <div className="metric-value">
          <span className={totalUnrealizedGainLossPct - benchmark.ytdReturn >= 0 ? 'positive' : 'negative'}>
            {formatPercent(totalUnrealizedGainLossPct - benchmark.ytdReturn)}
          </span>
        </div>
        <div className="metric-change text-tertiary">
          Portfolio: {formatPercent(totalUnrealizedGainLossPct)}
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-label">Positions</div>
        <div className="metric-value">{portfolioMetrics.positionCount}</div>
      </div>
    </div>
  );
}
