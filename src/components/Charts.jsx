import { useMemo, useState, useEffect } from 'react';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getPortfolioHistory } from '../data/marketData';
import { formatCurrency } from '../utils/calculations';

const COLORS = ['#4a9eff', '#00e676', '#ffd740', '#ff9800', '#ff5252', '#9c27b0', '#00bcd4', '#8bc34a'];

const TIME_PERIODS = [
  { label: '1D', days: 1, format: 'time' },
  { label: '1M', days: 30, format: 'date' },
  { label: '1Y', days: 365, format: 'date' },
  { label: 'YTD', days: 'ytd', format: 'date' },
  { label: 'All', days: 'all', format: 'date' },
];

function calculateYTDDays() {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const diffTime = Math.abs(now - startOfYear);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

function calculateLifetimeDays(positions) {
  if (positions.length === 0) return 365;

  const oldestDate = positions.reduce((oldest, pos) => {
    const posDate = new Date(pos.dateAdded);
    return posDate < oldest ? posDate : oldest;
  }, new Date());

  const now = new Date();
  const diffTime = Math.abs(now - oldestDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(diffDays, 1);
}

export function PortfolioValueChart({ positions }) {
  const [selectedPeriod, setSelectedPeriod] = useState('1Y');
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const days = useMemo(() => {
    const period = TIME_PERIODS.find(p => p.label === selectedPeriod);
    if (period.days === 'ytd') return calculateYTDDays();
    if (period.days === 'all') return calculateLifetimeDays(positions);
    return period.days;
  }, [selectedPeriod, positions]);

  useEffect(() => {
    const fetchData = async () => {
      if (positions.length === 0) return;

      setIsLoading(true);
      const history = await getPortfolioHistory(positions, days);
      setData(history);
      setIsLoading(false);
    };

    fetchData();
  }, [positions, days]);

  const formatXAxis = (value) => {
    const date = new Date(value);
    if (days === 1) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Portfolio Value</h2>
        <div style={{ display: 'flex', gap: '4px' }}>
          {TIME_PERIODS.map(period => (
            <button
              key={period.label}
              className={`small ${selectedPeriod === period.label ? 'primary' : ''}`}
              onClick={() => setSelectedPeriod(period.label)}
              style={{ minWidth: '45px' }}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-container">
        {isLoading ? (
          <div style={{
            height: '300px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary)',
            fontSize: '13px'
          }}>
            Loading chart data...
          </div>
        ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a303a" />
            <XAxis
              dataKey="date"
              stroke="#7a828c"
              tick={{ fontSize: 11 }}
              tickFormatter={formatXAxis}
            />
            <YAxis
              stroke="#7a828c"
              tick={{ fontSize: 11 }}
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#12161d',
                border: '1px solid #2a303a',
                borderRadius: '4px',
                fontSize: '12px',
              }}
              formatter={(value) => [formatCurrency(value, 0), 'Value']}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#4a9eff"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function SectorAllocationChart({ sectorAllocation }) {
  const data = Object.entries(sectorAllocation).map(([sector, { value, percentage }]) => ({
    name: sector,
    value: value,
    percentage: percentage,
  }));

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Sector Allocation</h2>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              isAnimationActive={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#12161d',
                border: '1px solid #2a303a',
                borderRadius: '4px',
                fontSize: '12px',
              }}
              formatter={(value, name, props) => [
                `${formatCurrency(value, 0)} (${props.payload.percentage.toFixed(2)}%)`,
                'Value',
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function AssetClassChart({ assetClassAllocation }) {
  const data = Object.entries(assetClassAllocation).map(([assetClass, { value, percentage }]) => ({
    name: assetClass,
    value: value,
    percentage: percentage,
  }));

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Asset Class Allocation</h2>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              isAnimationActive={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#12161d',
                border: '1px solid #2a303a',
                borderRadius: '4px',
                fontSize: '12px',
              }}
              formatter={(value, name, props) => [
                `${formatCurrency(value, 0)} (${props.payload.percentage.toFixed(2)}%)`,
                'Value',
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
