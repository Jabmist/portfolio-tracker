import { useState, useEffect } from 'react';
import { usePortfolio } from './hooks/usePortfolio';
import { Dashboard } from './components/Dashboard';
import { HoldingsTable } from './components/HoldingsTable';
import { PortfolioValueChart, SectorAllocationChart, AssetClassChart } from './components/Charts';
import { PositionModal } from './components/PositionModal';
import { HoldingDetailModal } from './components/HoldingDetailModal';
import { Watchlist } from './components/Watchlist';
import { Plus, RefreshCw } from 'lucide-react';
import './styles/index.css';

function App() {
  const {
    holdings,
    portfolioMetrics,
    positions,
    watchlist,
    benchmark,
    isLoading,
    lastUpdated,
    isLiveData,
    refreshData,
    addPosition,
    updatePosition,
    deletePosition,
    addToWatchlist,
    updateWatchlistItem,
    removeFromWatchlist,
    resetToDemo,
    clearAll,
  } = usePortfolio();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);
  const [selectedHolding, setSelectedHolding] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastInteraction, setLastInteraction] = useState(Date.now());
  const [nextAutoRefresh, setNextAutoRefresh] = useState(null);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-refresh every 5 minutes if no user interaction
  useEffect(() => {
    const AUTO_REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

    const autoRefreshTimer = setInterval(() => {
      const timeSinceLastInteraction = Date.now() - lastInteraction;

      // Only auto-refresh if user hasn't interacted in the last 5 minutes
      if (timeSinceLastInteraction >= AUTO_REFRESH_INTERVAL && !isLoading) {
        console.log('Auto-refreshing market data...');
        refreshData();
        setLastInteraction(Date.now()); // Reset timer after auto-refresh
      }
    }, 60000); // Check every minute

    return () => clearInterval(autoRefreshTimer);
  }, [lastInteraction, isLoading, refreshData]);

  // Update next auto-refresh display time
  useEffect(() => {
    const AUTO_REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes
    setNextAutoRefresh(new Date(lastInteraction + AUTO_REFRESH_INTERVAL));
  }, [lastInteraction]);

  // Track user interactions
  useEffect(() => {
    const handleUserInteraction = () => {
      setLastInteraction(Date.now());
    };

    // Listen to various user interaction events
    window.addEventListener('click', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);
    window.addEventListener('scroll', handleUserInteraction);
    window.addEventListener('mousemove', handleUserInteraction);

    return () => {
      window.removeEventListener('click', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
      window.removeEventListener('scroll', handleUserInteraction);
      window.removeEventListener('mousemove', handleUserInteraction);
    };
  }, []);

  const handleAddPosition = () => {
    setEditingPosition(null);
    setIsModalOpen(true);
  };

  const handleEditPosition = (holding) => {
    setEditingPosition(holding);
    setIsModalOpen(true);
  };

  const handleSavePosition = (positionData) => {
    if (editingPosition) {
      updatePosition(editingPosition.id, positionData);
    } else {
      addPosition(positionData);
    }
  };

  const handleDeletePosition = (id) => {
    if (window.confirm('Are you sure you want to delete this position?')) {
      deletePosition(id);
    }
  };

  const handleTickerClick = (holding) => {
    setSelectedHolding(holding);
    setIsDetailModalOpen(true);
  };

  const formatTime = (date) => {
    return date.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <div className="app-title">PORTFOLIO TRACKER</div>
          <div className="app-subtitle">
            Professional Portfolio Management System
            {lastUpdated && (
              <>
                <span style={{ marginLeft: '16px', color: 'var(--text-tertiary)' }}>
                  • Last updated: {lastUpdated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                <span style={{
                  marginLeft: '16px',
                  color: isLiveData ? 'var(--green)' : 'var(--yellow)',
                  fontSize: '11px',
                  fontWeight: 500
                }}>
                  • {isLiveData ? 'LIVE DATA' : 'DEMO DATA'}
                </span>
                {nextAutoRefresh && (
                  <span style={{ marginLeft: '16px', color: 'var(--text-tertiary)', fontSize: '11px' }}>
                    • Auto-refresh: {nextAutoRefresh.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            className="small"
            onClick={refreshData}
            disabled={isLoading}
            style={{ opacity: isLoading ? 0.5 : 1 }}
          >
            <RefreshCw size={14} className={isLoading ? 'spinning' : ''} />
            {isLoading ? 'Loading...' : 'Refresh'}
          </button>
          <div className="timestamp">{formatTime(currentTime)}</div>
        </div>
      </header>

      {isLoading && holdings.length === 0 ? (
        <div style={{
          padding: '48px',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          fontSize: '14px'
        }}>
          Loading market data...
        </div>
      ) : (
        <>
          <Dashboard portfolioMetrics={portfolioMetrics} benchmark={benchmark} />

      <div style={{ marginBottom: '24px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button className="primary" onClick={handleAddPosition}>
          <Plus size={16} /> Add Position
        </button>
        <div style={{ flex: 1 }}></div>
        <button className="small" onClick={resetToDemo}>
          Reset to Demo
        </button>
        <button className="small danger" onClick={clearAll}>
          Clear All
        </button>
      </div>

      <HoldingsTable
        holdings={portfolioMetrics.holdingsWithAllocation}
        onEdit={handleEditPosition}
        onDelete={handleDeletePosition}
        onTickerClick={handleTickerClick}
      />

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '16px',
        marginTop: '24px',
        marginBottom: '24px'
      }}>
        <PortfolioValueChart positions={positions} />
        <SectorAllocationChart sectorAllocation={portfolioMetrics.sectorAllocation} />
        <AssetClassChart assetClassAllocation={portfolioMetrics.assetClassAllocation} />
      </div>

      <Watchlist
        watchlist={watchlist}
        onAdd={addToWatchlist}
        onUpdate={updateWatchlistItem}
        onRemove={removeFromWatchlist}
      />

      <PositionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSavePosition}
        position={editingPosition}
      />

      <HoldingDetailModal
        holding={selectedHolding}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      />
        </>
      )}
    </div>
  );
}

export default App;
