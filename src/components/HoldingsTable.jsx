import { useState } from 'react';
import { formatCurrency, formatPercent, formatNumber } from '../utils/calculations';
import { Pencil, Trash2 } from 'lucide-react';

export function HoldingsTable({ holdings, onEdit, onDelete, onTickerClick }) {
  const [sortConfig, setSortConfig] = useState({ key: 'allocation', direction: 'desc' });

  const sortedHoldings = [...holdings].sort((a, b) => {
    if (sortConfig.key === null) return 0;

    let aVal = a[sortConfig.key];
    let bVal = b[sortConfig.key];

    // Handle string comparisons
    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }

    if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const getSortClass = (key) => {
    if (sortConfig.key === key) {
      return `sortable sorted ${sortConfig.direction}`;
    }
    return 'sortable';
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Holdings</h2>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th className={getSortClass('ticker')} onClick={() => handleSort('ticker')}>
                Ticker
              </th>
              <th className={getSortClass('name')} onClick={() => handleSort('name')}>
                Company
              </th>
              <th className={getSortClass('sector')} onClick={() => handleSort('sector')}>
                Sector
              </th>
              <th className={getSortClass('quantity')} onClick={() => handleSort('quantity')}>
                Quantity
              </th>
              <th className={getSortClass('costBasis')} onClick={() => handleSort('costBasis')}>
                Cost Basis
              </th>
              <th className={getSortClass('currentPrice')} onClick={() => handleSort('currentPrice')}>
                Current Price
              </th>
              <th className={getSortClass('priceChange')} onClick={() => handleSort('priceChange')}>
                Price Change
              </th>
              <th className={getSortClass('marketValue')} onClick={() => handleSort('marketValue')}>
                Market Value
              </th>
              <th className={getSortClass('allocation')} onClick={() => handleSort('allocation')}>
                % Allocation
              </th>
              <th className={getSortClass('unrealizedGainLoss')} onClick={() => handleSort('unrealizedGainLoss')}>
                Unrealized G/L
              </th>
              <th className={getSortClass('unrealizedGainLossPct')} onClick={() => handleSort('unrealizedGainLossPct')}>
                % G/L
              </th>
              <th className={getSortClass('dailyPL')} onClick={() => handleSort('dailyPL')}>
                Daily P/L
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedHoldings.map((holding) => (
              <tr key={holding.id}>
                <td
                  className="ticker-cell"
                  style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--primary)' }}
                  onClick={() => onTickerClick && onTickerClick(holding)}
                  title="Click to view details"
                >
                  {holding.ticker}
                </td>
                <td className="company-cell">{holding.name}</td>
                <td>{holding.sector}</td>
                <td className="text-right">{formatNumber(holding.quantity, 0)}</td>
                <td className="text-right">{formatCurrency(holding.costBasis)}</td>
                <td className="text-right">{formatCurrency(holding.currentPrice)}</td>
                <td className={`text-right ${holding.priceChange > 0 ? 'positive' : holding.priceChange < 0 ? 'negative' : ''}`}>
                  {holding.priceChange !== 0 ? (
                    <>
                      {holding.priceChange > 0 ? '+' : ''}{formatCurrency(holding.priceChange)} ({holding.priceChange > 0 ? '+' : ''}{holding.priceChangePct.toFixed(2)}%)
                    </>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="text-right">{formatCurrency(holding.marketValue, 0)}</td>
                <td className="text-right">{holding.allocation.toFixed(2)}%</td>
                <td className={`text-right ${holding.unrealizedGainLoss >= 0 ? 'positive' : 'negative'}`}>
                  {formatCurrency(holding.unrealizedGainLoss, 0)}
                </td>
                <td className={`text-right ${holding.unrealizedGainLossPct >= 0 ? 'positive' : 'negative'}`}>
                  {formatPercent(holding.unrealizedGainLossPct)}
                </td>
                <td className={`text-right ${holding.dailyPL >= 0 ? 'positive' : 'negative'}`}>
                  {formatCurrency(holding.dailyPL)}
                </td>
                <td>
                  <div className="action-icons">
                    <button
                      className="icon-button small"
                      onClick={() => onEdit(holding)}
                      title="Edit position"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="icon-button small danger"
                      onClick={() => onDelete(holding.id)}
                      title="Delete position"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
