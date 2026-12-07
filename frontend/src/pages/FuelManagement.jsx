import { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  FuelIcon,
  PlusIcon,
  EditIcon,
  AlertIcon,
  CheckCircleIcon,
} from '../components/Icons';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

const getFuelBadgeVariant = (fuelName) => {
  if (fuelName === 'Petrol') return 'primary';
  if (fuelName === 'Diesel') return 'success';
  return 'warning';
};

const getFuelAccentColor = (fuelName) => {
  if (fuelName === 'Petrol') return 'var(--accent-primary)';
  if (fuelName === 'Diesel') return 'var(--success)';
  return 'var(--warning)';
};

const FuelManagement = () => {
  const [fuels, setFuels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [stockModal, setStockModal] = useState(null);
  const [form, setForm] = useState({ name: 'Petrol', pricePerLiter: '', stock: '' });
  const [editForm, setEditForm] = useState({ pricePerLiter: '', stock: '' });
  const [stockAmount, setStockAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchFuels = async () => {
    try {
      setLoading(true);
      const res = await api.get('/fuel');
      setFuels(res.data.data.fuels);
    } catch {
      setError('Failed to load fuel data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFuels(); }, []);

  const showMsg = (msg, isError = false) => {
    if (isError) setError(msg); else setSuccess(msg);
    setTimeout(() => { setError(''); setSuccess(''); }, 3500);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setModalError('');
    setSubmitting(true);
    try {
      await api.post('/fuel', form);
      showMsg(`${form.name} added successfully!`);
      setShowAddModal(false);
      setModalError('');
      setForm({ name: 'Petrol', pricePerLiter: '', stock: '' });
      fetchFuels();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to add fuel.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setModalError('');
    setSubmitting(true);
    try {
      await api.put(`/fuel/${editModal._id}`, editForm);
      showMsg('Fuel updated successfully!');
      setEditModal(null);
      setModalError('');
      fetchFuels();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to update fuel.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    setModalError('');
    setSubmitting(true);
    try {
      await api.put(`/fuel/${stockModal._id}/addstock`, { amount: parseFloat(stockAmount) });
      showMsg(`Stock updated for ${stockModal.name}!`);
      setStockModal(null);
      setModalError('');
      setStockAmount('');
      fetchFuels();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to add stock.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="ui-card ui-card-padded" style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
        <div style={{ color: 'var(--accent-primary)', marginBottom: 10 }}>
          <FuelIcon size={32} />
        </div>
        <p style={{ margin: 0, fontSize: 14 }}>Loading fuel data...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Fuel Management</h1>
          <p className="page-subtitle">Manage fuel types, prices and stock levels</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setModalError('');
            setShowAddModal(true);
          }}
          className="ui-button ui-button-primary"
        >
          <PlusIcon size={16} />
          <span>Add Fuel Type</span>
        </button>
      </div>

      {error && (
        <div className="auth-alert" role="alert">
          <AlertIcon size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="ui-alert-success" role="status">
          <CheckCircleIcon size={16} style={{ flexShrink: 0 }} />
          <span>{success}</span>
        </div>
      )}

      {fuels.length === 0 ? (
        <div className="ui-card ui-card-padded" style={{ padding: '56px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ marginBottom: 10 }}>
            <FuelIcon size={36} />
          </div>
          <p style={{ margin: 0, fontSize: 14 }}>
            No fuel types added yet. Click &quot;Add Fuel Type&quot; to get started.
          </p>
        </div>
      ) : (
        <div className="fuel-grid">
          {fuels.map((fuel) => {
            const pct = Math.min((fuel.stock / 10000) * 100, 100);
            const barColor = pct < 20 ? 'var(--danger)' : pct < 50 ? 'var(--warning)' : 'var(--success)';
            return (
              <div
                key={fuel._id}
                className="ui-card ui-card-padded"
                style={{ borderTop: `3px solid ${getFuelAccentColor(fuel.name)}` }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <Badge variant={getFuelBadgeVariant(fuel.name)}>{fuel.name}</Badge>
                  <Badge variant="success">ACTIVE</Badge>
                </div>

                <div className="fuel-metrics-grid">
                  <div className="fuel-metric-well">
                    <p className="fuel-metric-label">Price / Liter</p>
                    <p className="fuel-metric-value ui-tabular">₹{fuel.pricePerLiter}</p>
                  </div>
                  <div className="fuel-metric-well">
                    <p className="fuel-metric-label">Stock</p>
                    <p
                      className="fuel-metric-value ui-tabular"
                      style={{ color: pct < 20 ? 'var(--danger)' : 'var(--text-primary)' }}
                    >
                      {fuel.stock.toFixed(1)} L
                    </p>
                  </div>
                </div>

                {/* Stock bar */}
                <div style={{ marginBottom: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Stock Level</span>
                    <span className="ui-tabular" style={{ fontSize: 12, color: barColor, fontWeight: 600 }}>
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="dash-stock-track" style={{ height: 6 }}>
                    <div
                      className="dash-stock-fill"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                  {pct < 20 && (
                    <p style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--danger)', fontSize: 12, fontWeight: 500, margin: '6px 0 0' }}>
                      <AlertIcon size={13} />
                      <span>Low stock alert!</span>
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setModalError('');
                      setEditModal(fuel);
                      setEditForm({ pricePerLiter: fuel.pricePerLiter, stock: fuel.stock });
                    }}
                    className="ui-button ui-button-secondary ui-button-sm"
                    style={{ flex: 1 }}
                  >
                    <EditIcon size={14} />
                    <span>Edit Price</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalError('');
                      setStockModal(fuel);
                    }}
                    className="ui-button ui-button-primary ui-button-sm"
                    style={{ flex: 1 }}
                  >
                    <PlusIcon size={14} />
                    <span>Add Stock</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Fuel Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setModalError('');
        }}
        title="Add Fuel Type"
        maxWidth={420}
      >
        {modalError && (
          <div className="auth-alert" role="alert">
            <AlertIcon size={16} style={{ flexShrink: 0 }} />
            <span>{modalError}</span>
          </div>
        )}
        <form onSubmit={handleAdd}>
          <div style={{ marginBottom: 14 }}>
            <label htmlFor="add-fuel-name" className="ui-label">Fuel Type</label>
            <select
              id="add-fuel-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="ui-select"
            >
              <option>Petrol</option>
              <option>Diesel</option>
              <option>CNG</option>
            </select>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label htmlFor="add-fuel-price" className="ui-label">Price per Liter (₹)</label>
            <input
              id="add-fuel-price"
              type="number"
              step="0.01"
              min="0"
              required
              value={form.pricePerLiter}
              onChange={(e) => setForm({ ...form, pricePerLiter: e.target.value })}
              placeholder="e.g. 96.72"
              className="ui-input ui-tabular"
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label htmlFor="add-fuel-stock" className="ui-label">Initial Stock (Liters)</label>
            <input
              id="add-fuel-stock"
              type="number"
              step="0.1"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              placeholder="e.g. 5000"
              className="ui-input ui-tabular"
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false);
                setModalError('');
              }}
              className="ui-button ui-button-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="ui-button ui-button-primary"
              style={{ flex: 1 }}
            >
              {submitting ? 'Adding...' : 'Add Fuel'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Fuel Modal */}
      <Modal
        isOpen={Boolean(editModal)}
        onClose={() => {
          setEditModal(null);
          setModalError('');
        }}
        title={editModal ? `Edit ${editModal.name}` : 'Edit Fuel'}
        maxWidth={420}
      >
        {modalError && (
          <div className="auth-alert" role="alert">
            <AlertIcon size={16} style={{ flexShrink: 0 }} />
            <span>{modalError}</span>
          </div>
        )}
        <form onSubmit={handleUpdate}>
          <div style={{ marginBottom: 14 }}>
            <label htmlFor="edit-fuel-price" className="ui-label">Price per Liter (₹)</label>
            <input
              id="edit-fuel-price"
              type="number"
              step="0.01"
              min="0"
              required
              value={editForm.pricePerLiter}
              onChange={(e) => setEditForm({ ...editForm, pricePerLiter: e.target.value })}
              className="ui-input ui-tabular"
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label htmlFor="edit-fuel-stock" className="ui-label">Current Stock (Liters)</label>
            <input
              id="edit-fuel-stock"
              type="number"
              step="0.1"
              min="0"
              value={editForm.stock}
              onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
              className="ui-input ui-tabular"
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => {
                setEditModal(null);
                setModalError('');
              }}
              className="ui-button ui-button-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="ui-button ui-button-primary"
              style={{ flex: 1 }}
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Stock Modal */}
      <Modal
        isOpen={Boolean(stockModal)}
        onClose={() => {
          setStockModal(null);
          setModalError('');
        }}
        title={stockModal ? `Add Stock: ${stockModal.name}` : 'Add Stock'}
        subtitle={stockModal ? `Current stock: ${stockModal.stock.toFixed(1)} L` : undefined}
        maxWidth={420}
      >
        {modalError && (
          <div className="auth-alert" role="alert">
            <AlertIcon size={16} style={{ flexShrink: 0 }} />
            <span>{modalError}</span>
          </div>
        )}
        <form onSubmit={handleAddStock}>
          <div style={{ marginBottom: 20 }}>
            <label htmlFor="add-stock-amount" className="ui-label">Amount to Add (Liters)</label>
            <input
              id="add-stock-amount"
              type="number"
              step="0.1"
              min="1"
              required
              value={stockAmount}
              onChange={(e) => setStockAmount(e.target.value)}
              placeholder="e.g. 1000"
              className="ui-input ui-tabular"
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => {
                setStockModal(null);
                setModalError('');
              }}
              className="ui-button ui-button-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="ui-button ui-button-primary"
              style={{ flex: 1 }}
            >
              {submitting ? 'Adding...' : 'Add Stock'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FuelManagement;
