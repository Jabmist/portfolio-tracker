import { useState } from 'react';
import { formatCurrency, formatPercent } from '../utils/calculations';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { MARKET_DATA } from '../data/mockMarketData';

export function Watchlist({ watchlist, onAdd, onUpdate, onRemove }) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newTicker, setNewTicker] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [error, setError] = useState('');

  const handleAdd = () => {
    setError('');
    const ticker = newTicker.toUpperCase().trim();

    if (!ticker) {
      setError('Ticker is required');
      return;
    }

    if (!MARKET_DATA[ticker]) {
      setError(`Ticker "${ticker}" not found`);
      return;
    }

    onAdd(ticker, newNotes);
    setNewTicker('');
    setNewNotes('');
    setIsAdding(false);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setNewNotes(item.notes || '');
  };

  const handleSaveEdit = (id) => {
    onUpdate(id, { notes: newNotes });
    setEditingId(null);
    setNewNotes('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setNewNotes('');
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Watchlist</h2>
        <button className="primary small" onClick={() => setIsAdding(true)}>
          <Plus size={14} /> Add Symbol
        </button>
      </div>

      {isAdding && (
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)' }}>
          {error && (
            <div style={{
              padding: '8px',
              marginBottom: '12px',
              backgroundColor: '#cc4242',
              color: 'white',
              borderRadius: '4px',
              fontSize: '11px'
            }}>
              {error}
            </div>
          )}
          <div className="flex gap-sm" style={{ marginBottom: '8px' }}>
            <input
              type="text"
              placeholder="Ticker (e.g., AMZN)"
              value={newTicker}
              onChange={(e) => setNewTicker(e.target.value.toUpperCase())}
              style={{ flex: 1 }}
              autoFocus
            />
          </div>
          <div className="flex gap-sm">
            <input
              type="text"
              placeholder="Notes (optional)"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              style={{ flex: 1 }}
            />
            <button className="primary small" onClick={handleAdd}>
              Add
            </button>
            <button className="small" onClick={() => {
              setIsAdding(false);
              setNewTicker('');
              setNewNotes('');
              setError('');
            }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Ticker</th>
              <th>Company</th>
              <th>Price</th>
              <th>Change</th>
              <th>Sector</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {watchlist.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-tertiary)' }}>
                  No watchlist items. Click "Add Symbol" to track potential investments.
                </td>
              </tr>
            ) : (
              watchlist.map((item) => (
                <tr key={item.id}>
                  <td className="ticker-cell">{item.ticker}</td>
                  <td className="company-cell">{item.name}</td>
                  <td className="text-right">{formatCurrency(item.price)}</td>
                  <td className={`text-right ${item.dailyChange >= 0 ? 'positive' : 'negative'}`}>
                    {formatPercent(item.dailyChange)}
                  </td>
                  <td>{item.sector}</td>
                  <td>
                    {editingId === item.id ? (
                      <div className="flex gap-sm">
                        <input
                          type="text"
                          value={newNotes}
                          onChange={(e) => setNewNotes(e.target.value)}
                          style={{ flex: 1, fontSize: '11px' }}
                        />
                        <button className="small primary" onClick={() => handleSaveEdit(item.id)}>
                          Save
                        </button>
                        <button className="small" onClick={handleCancelEdit}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                        {item.notes || '—'}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="action-icons">
                      <button
                        className="icon-button small"
                        onClick={() => handleEdit(item)}
                        title="Edit notes"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="icon-button small danger"
                        onClick={() => onRemove(item.id)}
                        title="Remove from watchlist"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
