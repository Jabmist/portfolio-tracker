import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { isValidTicker } from '../data/marketData';

export function PositionModal({ isOpen, onClose, onSave, position = null }) {
  const [formData, setFormData] = useState({
    ticker: '',
    quantity: '',
    costBasis: '',
    dateAdded: new Date().toISOString().split('T')[0],
  });

  const [error, setError] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    if (position) {
      setFormData({
        ticker: position.ticker,
        quantity: position.quantity,
        costBasis: position.costBasis,
        dateAdded: position.dateAdded,
      });
    } else {
      setFormData({
        ticker: '',
        quantity: '',
        costBasis: '',
        dateAdded: new Date().toISOString().split('T')[0],
      });
    }
    setError('');
  }, [position, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.ticker) {
      setError('Ticker is required');
      return;
    }

    const ticker = formData.ticker.toUpperCase();

    // Validate ticker with Yahoo Finance
    if (!position) { // Only validate ticker for new positions
      setIsValidating(true);
      const valid = await isValidTicker(ticker);
      setIsValidating(false);

      if (!valid) {
        setError(`Ticker "${ticker}" not found. Please enter a valid stock or ETF ticker symbol.`);
        return;
      }
    }

    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }

    if (!formData.costBasis || parseFloat(formData.costBasis) <= 0) {
      setError('Cost basis must be greater than 0');
      return;
    }

    onSave({
      ...formData,
      ticker: ticker,
      quantity: parseFloat(formData.quantity),
      costBasis: parseFloat(formData.costBasis),
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{position ? 'Edit Position' : 'Add Position'}</h2>
          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div style={{
                padding: '12px',
                marginBottom: '16px',
                backgroundColor: '#cc4242',
                color: 'white',
                borderRadius: '4px',
                fontSize: '12px'
              }}>
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="ticker">Ticker Symbol</label>
              <input
                id="ticker"
                type="text"
                value={formData.ticker}
                onChange={(e) => setFormData({ ...formData, ticker: e.target.value.toUpperCase() })}
                placeholder="e.g., AAPL"
                disabled={!!position}
                style={position ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
              />
            </div>

            <div className="form-group">
              <label htmlFor="quantity">Quantity</label>
              <input
                id="quantity"
                type="number"
                step="0.01"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="100"
              />
            </div>

            <div className="form-group">
              <label htmlFor="costBasis">Cost Basis (per share)</label>
              <input
                id="costBasis"
                type="number"
                step="0.01"
                value={formData.costBasis}
                onChange={(e) => setFormData({ ...formData, costBasis: e.target.value })}
                placeholder="150.00"
              />
            </div>

            <div className="form-group">
              <label htmlFor="dateAdded">Date Added</label>
              <input
                id="dateAdded"
                type="date"
                value={formData.dateAdded}
                onChange={(e) => setFormData({ ...formData, dateAdded: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" onClick={onClose} disabled={isValidating}>
              Cancel
            </button>
            <button type="submit" className="primary" disabled={isValidating}>
              {isValidating ? 'Validating...' : position ? 'Update Position' : 'Add Position'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
