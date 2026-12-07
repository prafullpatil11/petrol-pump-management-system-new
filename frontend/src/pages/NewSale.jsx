import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import {
  SalesIcon,
  ReceiptIcon,
  DownloadIcon,
  CheckCircleIcon,
  AlertIcon,
  FuelIcon,
} from '../components/Icons';
import Badge from '../components/ui/Badge';

const getFuelBadgeVariant = (fuelName) => {
  if (fuelName === 'Petrol') return 'primary';
  if (fuelName === 'Diesel') return 'success';
  return 'warning';
};

const NewSale = () => {
  const navigate = useNavigate();
  const [fuels, setFuels] = useState([]);
  const [form, setForm] = useState({
    fuelType: '',
    quantity: '',
    customerName: '',
    vehicleNumber: '',
    paymentMethod: 'cash',
  });
  const [selectedFuel, setSelectedFuel] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    api.get('/fuel').then((res) => setFuels(res.data.data.fuels)).catch(() => setError('Failed to load fuels.'));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    setForm(updated);
    setError('');

    if (name === 'fuelType') {
      const fuel = fuels.find((f) => f._id === value);
      setSelectedFuel(fuel || null);
      if (fuel && updated.quantity) {
        setTotalAmount(parseFloat((fuel.pricePerLiter * parseFloat(updated.quantity)).toFixed(2)));
      } else {
        setTotalAmount(0);
      }
    }

    if (name === 'quantity') {
      if (selectedFuel && value) {
        setTotalAmount(parseFloat((selectedFuel.pricePerLiter * parseFloat(value)).toFixed(2)));
      } else {
        setTotalAmount(0);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fuelType) { setError('Please select a fuel type.'); return; }
    if (!form.quantity || parseFloat(form.quantity) <= 0) { setError('Please enter a valid quantity.'); return; }
    if (selectedFuel && parseFloat(form.quantity) > selectedFuel.stock) {
      setError(`Insufficient stock. Available: ${selectedFuel.stock.toFixed(1)} L`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/sales', form);
      setSuccess(res.data.data.sale);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record sale.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadBill = async (saleId) => {
    try {
      const res = await api.get(`/sales/${saleId}/bill`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `bill-${success.billNumber}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Failed to download bill.');
    }
  };

  // Success screen
  if (success) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 420 }}>
        <div className="ui-card" style={{ padding: '32px', maxWidth: 440, width: '100%', textAlign: 'center', boxShadow: 'var(--shadow-lg)' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', margin: '0 auto 14px',
            backgroundColor: 'var(--success-soft)', color: 'var(--success)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <CheckCircleIcon size={28} />
          </div>
          <h2 style={{ color: 'var(--text-primary)', fontSize: 20, fontWeight: 700, margin: 0 }}>
            Sale Recorded!
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13.5, margin: '6px 0 22px' }}>
            Transaction completed successfully
          </p>

          <div className="sale-summary-well" style={{ textAlign: 'left', marginBottom: 22 }}>
            <div className="sale-receipt-row">
              <span style={{ color: 'var(--text-muted)' }}>Bill Number</span>
              <span className="ui-mono" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                {success.billNumber}
              </span>
            </div>
            <div className="sale-receipt-row">
              <span style={{ color: 'var(--text-muted)' }}>Fuel</span>
              <Badge variant={getFuelBadgeVariant(success.fuelName)}>{success.fuelName}</Badge>
            </div>
            <div className="sale-receipt-row">
              <span style={{ color: 'var(--text-muted)' }}>Quantity</span>
              <span className="ui-tabular" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {success.quantity} L
              </span>
            </div>
            <div className="sale-receipt-row">
              <span style={{ color: 'var(--text-muted)' }}>Rate</span>
              <span className="ui-tabular" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                ₹{success.pricePerLiter}/L
              </span>
            </div>
            <div className="sale-receipt-row">
              <span style={{ color: 'var(--text-muted)' }}>Payment</span>
              <Badge variant="neutral">{success.paymentMethod?.toUpperCase()}</Badge>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 12, marginTop: 4, borderTop: '1px solid var(--border-strong)' }}>
              <span style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>Total Amount</span>
              <span className="ui-tabular" style={{ color: 'var(--text-primary)', fontSize: 20, fontWeight: 700 }}>
                ₹{success.totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => handleDownloadBill(success._id)}
              className="ui-button ui-button-primary"
              style={{ flex: 1 }}
            >
              <DownloadIcon size={16} />
              <span>Download Bill</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSuccess(null);
                setForm({ fuelType: '', quantity: '', customerName: '', vehicleNumber: '', paymentMethod: 'cash' });
                setTotalAmount(0);
                setSelectedFuel(null);
              }}
              className="ui-button ui-button-secondary"
              style={{ flex: 1 }}
            >
              New Sale
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate('/sales')}
            className="ui-button ui-button-ghost"
            style={{ width: '100%', marginTop: 10, border: '1px solid var(--border-subtle)' }}
          >
            <ReceiptIcon size={15} />
            <span>View All Sales</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">New Sale Entry</h1>
          <p className="page-subtitle">Record a new fuel sale transaction</p>
        </div>
      </div>

      {error && (
        <div className="auth-alert" role="alert">
          <AlertIcon size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div className="sale-layout">
        {/* Main Sale Form */}
        <div className="ui-card ui-card-padded">
          <form onSubmit={handleSubmit}>
            <div className="sale-form-grid">
              {/* Fuel Type */}
              <div className="sale-full-span">
                <label htmlFor="sale-fuel" className="ui-label">Fuel Type *</label>
                <select
                  id="sale-fuel"
                  name="fuelType"
                  value={form.fuelType}
                  onChange={handleChange}
                  required
                  className="ui-select"
                >
                  <option value="">-- Select Fuel --</option>
                  {fuels.map((f) => (
                    <option key={f._id} value={f._id} disabled={f.stock < 0.1}>
                      {f.name} — ₹{f.pricePerLiter}/L (Stock: {f.stock.toFixed(1)} L)
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity */}
              <div>
                <label htmlFor="sale-quantity" className="ui-label">Quantity (Liters) *</label>
                <input
                  id="sale-quantity"
                  type="number"
                  name="quantity"
                  min="0.1"
                  step="0.1"
                  value={form.quantity}
                  onChange={handleChange}
                  placeholder="e.g. 10.5"
                  className="ui-input ui-tabular"
                  required
                />
                {selectedFuel && (
                  <p className="ui-tabular" style={{ color: 'var(--text-muted)', fontSize: 12, margin: '6px 0 0' }}>
                    Max available: {selectedFuel.stock.toFixed(1)} L
                  </p>
                )}
              </div>

              {/* Total (read-only) */}
              <div>
                <label className="ui-label">Total Amount</label>
                <div className="sale-total-display ui-tabular">
                  ₹{totalAmount.toFixed(2)}
                </div>
              </div>

              {/* Customer */}
              <div>
                <label htmlFor="sale-customer" className="ui-label">Customer Name</label>
                <input
                  id="sale-customer"
                  type="text"
                  name="customerName"
                  value={form.customerName}
                  onChange={handleChange}
                  placeholder="Walk-in Customer"
                  className="ui-input"
                />
              </div>

              {/* Vehicle */}
              <div>
                <label htmlFor="sale-vehicle" className="ui-label">Vehicle Number</label>
                <input
                  id="sale-vehicle"
                  type="text"
                  name="vehicleNumber"
                  value={form.vehicleNumber}
                  onChange={handleChange}
                  placeholder="e.g. MH01AB1234"
                  className="ui-input ui-mono"
                />
              </div>

              {/* Payment */}
              <div className="sale-full-span">
                <span className="ui-label">Payment Method</span>
                <div className="sale-pm-grid">
                  {['cash', 'card', 'upi'].map((pm) => (
                    <label
                      key={pm}
                      className={`sale-pm-option ${form.paymentMethod === pm ? 'active' : ''}`.trim()}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={pm}
                        checked={form.paymentMethod === pm}
                        onChange={handleChange}
                        style={{ display: 'none' }}
                      />
                      <span>{pm.toUpperCase()}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="ui-button ui-button-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="ui-button ui-button-primary"
                style={{ flex: 1, padding: '11px 16px' }}
              >
                <SalesIcon size={16} />
                <span>{submitting ? 'Processing...' : 'Record Sale'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Live Calculation Summary Card */}
        <div className="ui-card ui-card-padded">
          <div className="dash-section-header" style={{ marginBottom: 14 }}>
            <h3 className="dash-section-title">
              <FuelIcon size={17} style={{ color: 'var(--accent-primary)' }} />
              <span>Transaction Summary</span>
            </h3>
          </div>

          <div className="sale-summary-well">
            <div className="sale-receipt-row">
              <span style={{ color: 'var(--text-muted)' }}>Selected Fuel</span>
              {selectedFuel ? (
                <Badge variant={getFuelBadgeVariant(selectedFuel.name)}>{selectedFuel.name}</Badge>
              ) : (
                <span style={{ color: 'var(--text-muted)' }}>—</span>
              )}
            </div>
            <div className="sale-receipt-row">
              <span style={{ color: 'var(--text-muted)' }}>Rate per Liter</span>
              <span className="ui-tabular" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {selectedFuel ? `₹${selectedFuel.pricePerLiter}/L` : '—'}
              </span>
            </div>
            <div className="sale-receipt-row">
              <span style={{ color: 'var(--text-muted)' }}>Quantity</span>
              <span className="ui-tabular" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {form.quantity ? `${form.quantity} L` : '0.0 L'}
              </span>
            </div>
            <div className="sale-receipt-row">
              <span style={{ color: 'var(--text-muted)' }}>Payment</span>
              <Badge variant="neutral">{form.paymentMethod.toUpperCase()}</Badge>
            </div>
          </div>

          <div style={{
            marginTop: 16,
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--accent-soft)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
          }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
              Payable Total
            </span>
            <span className="ui-tabular" style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent-primary)' }}>
              ₹{totalAmount.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewSale;
