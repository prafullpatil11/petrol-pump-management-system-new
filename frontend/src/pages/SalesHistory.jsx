import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  ReceiptIcon,
  DownloadIcon,
  AlertIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../components/Icons';
import Badge from '../components/ui/Badge';

const getFuelBadgeVariant = (fuelName) => {
  if (fuelName === 'Petrol') return 'primary';
  if (fuelName === 'Diesel') return 'success';
  return 'warning';
};

const SalesHistory = () => {
  const { isAdmin } = useAuth();
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ date: '', startDate: '', endDate: '' });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [downloading, setDownloading] = useState(null);
  const LIMIT = 15;

  const fetchSales = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page, limit: LIMIT });
      if (filters.date) params.append('date', filters.date);
      else {
        if (filters.startDate) params.append('startDate', filters.startDate);
        if (filters.endDate) params.append('endDate', filters.endDate);
      }
      const res = await api.get(`/sales?${params.toString()}`);
      setSales(res.data.data.sales);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      setError('Failed to load sales.');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { fetchSales(); }, [fetchSales]);

  const handleDownloadBill = async (sale) => {
    setDownloading(sale._id);
    try {
      const res = await api.get(`/sales/${sale._id}/bill`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `bill-${sale.billNumber}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Failed to download bill.');
    } finally {
      setDownloading(null);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ date: '', startDate: '', endDate: '' });
    setPage(1);
  };

  const totalRevenue = sales.reduce((s, sale) => s + sale.totalAmount, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales History</h1>
          <p className="page-subtitle">View and manage all fuel sales transactions</p>
        </div>
      </div>

      {/* Filters */}
      <div className="ui-card sales-filter-bar">
        <div className="sales-filter-field">
          <label htmlFor="filter-date" className="ui-label" style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Specific Date
          </label>
          <input
            id="filter-date"
            type="date"
            name="date"
            value={filters.date}
            onChange={handleFilterChange}
            className="ui-input"
            style={{ padding: '8px 10px', fontSize: 13 }}
          />
        </div>

        <div className="sales-filter-or">OR</div>

        <div className="sales-filter-field">
          <label htmlFor="filter-start" className="ui-label" style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            From Date
          </label>
          <input
            id="filter-start"
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
            className="ui-input"
            style={{ padding: '8px 10px', fontSize: 13 }}
          />
        </div>

        <div className="sales-filter-field">
          <label htmlFor="filter-end" className="ui-label" style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            To Date
          </label>
          <input
            id="filter-end"
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
            className="ui-input"
            style={{ padding: '8px 10px', fontSize: 13 }}
          />
        </div>

        <button
          type="button"
          onClick={clearFilters}
          className="ui-button ui-button-secondary"
          style={{ padding: '9px 14px' }}
        >
          Clear
        </button>

        <div className="sales-filter-metrics">
          <div style={{ textAlign: 'right' }}>
            <p className="dash-kpi-label">Showing</p>
            <p className="ui-tabular" style={{ color: 'var(--text-primary)', fontSize: 15.5, fontWeight: 700, margin: '2px 0 0' }}>
              {total} sales
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p className="dash-kpi-label">Total Revenue</p>
            <p className="ui-tabular" style={{ color: 'var(--accent-primary)', fontSize: 15.5, fontWeight: 700, margin: '2px 0 0' }}>
              ₹{totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="auth-alert" role="alert">
          <AlertIcon size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div className="ui-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '56px 20px', color: 'var(--text-muted)', fontSize: 14 }}>
            Loading sales...
          </div>
        ) : sales.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '56px 20px', color: 'var(--text-muted)' }}>
            <div style={{ marginBottom: 10 }}>
              <ReceiptIcon size={34} />
            </div>
            <p style={{ margin: 0, fontSize: 14 }}>No sales found for the selected filters.</p>
          </div>
        ) : (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  {['Bill No', 'Date & Time', 'Customer', 'Vehicle', 'Fuel', 'Qty (L)', 'Rate', 'Amount', 'Payment', isAdmin && 'Staff', 'Bill']
                    .filter(Boolean)
                    .map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale._id}>
                    <td className="ui-mono" style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap' }}>
                      {sale.billNumber}
                    </td>
                    <td className="ui-tabular" style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                        {new Date(sale.date).toLocaleDateString('en-IN')}
                      </div>
                      <div style={{ fontSize: 11.5 }}>
                        {new Date(sale.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {sale.customerName}
                    </td>
                    <td className="ui-mono" style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>
                      {sale.vehicleNumber || '—'}
                    </td>
                    <td>
                      <Badge variant={getFuelBadgeVariant(sale.fuelName)}>{sale.fuelName}</Badge>
                    </td>
                    <td className="ui-tabular" style={{ color: 'var(--text-primary)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {sale.quantity} L
                    </td>
                    <td className="ui-tabular" style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      ₹{sale.pricePerLiter}
                    </td>
                    <td className="ui-tabular" style={{ color: 'var(--text-primary)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                      ₹{sale.totalAmount.toFixed(2)}
                    </td>
                    <td>
                      <Badge variant="neutral">{sale.paymentMethod?.toUpperCase()}</Badge>
                    </td>
                    {isAdmin && (
                      <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {sale.staffId?.name || sale.staffName || '—'}
                      </td>
                    )}
                    <td>
                      <button
                        type="button"
                        onClick={() => handleDownloadBill(sale)}
                        disabled={downloading === sale._id}
                        className="ui-button ui-button-secondary ui-button-sm"
                        aria-label={`Download PDF bill ${sale.billNumber}`}
                      >
                        <DownloadIcon size={13} />
                        <span>{downloading === sale._id ? '...' : 'PDF'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="sales-pagination">
            <button
              type="button"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="ui-button ui-button-secondary ui-button-sm"
              aria-label="Previous page"
              style={{ padding: '6px 10px' }}
            >
              <ChevronLeftIcon size={15} />
            </button>
            {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`ui-button ui-button-sm ${p === page ? 'ui-button-primary' : 'ui-button-secondary'}`}
                style={{ minWidth: 34 }}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(page + 1)}
              disabled={page === pages}
              className="ui-button ui-button-secondary ui-button-sm"
              aria-label="Next page"
              style={{ padding: '6px 10px' }}
            >
              <ChevronRightIcon size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalesHistory;
