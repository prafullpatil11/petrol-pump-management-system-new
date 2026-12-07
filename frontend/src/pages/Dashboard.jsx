import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  FuelIcon,
  ReportsIcon,
  ReceiptIcon,
  DashboardIcon,
  ChevronRightIcon,
  AlertIcon,
} from '../components/Icons';
import Badge from '../components/ui/Badge';

const StatCard = ({ label, value, icon, accentColor, accentSoft, sub }) => (
  <div className="ui-card dash-kpi-card" style={{ borderTop: `3px solid ${accentColor}` }}>
    <div style={{ minWidth: 0 }}>
      <p className="dash-kpi-label">{label}</p>
      <h3 className="dash-kpi-value ui-tabular">{value}</h3>
      {sub && <p className="dash-kpi-sub">{sub}</p>}
    </div>
    <span
      className="dash-kpi-icon"
      style={{ backgroundColor: accentSoft, color: accentColor }}
      aria-hidden="true"
    >
      {icon}
    </span>
  </div>
);

const getFuelBadgeVariant = (fuelName) => {
  if (fuelName === 'Petrol') return 'primary';
  if (fuelName === 'Diesel') return 'success';
  return 'warning';
};

const Dashboard = () => {
  const { isAdmin } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/sales/dashboard');
        setData(res.data.data);

        // Generate 7-day chart data from recent sales
        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push(d.toISOString().split('T')[0]);
        }

        if (isAdmin) {
          const reportRes = await api.get('/sales/reports?type=monthly');
          const breakdown = reportRes.data.data.report.breakdown || [];
          const chartD = days.map((day) => {
            const dayNum = parseInt(day.split('-')[2]);
            const found = breakdown.find((b) => b._id === dayNum);
            return {
              day: day.slice(5),
              revenue: found ? parseFloat(found.totalRevenue.toFixed(0)) : 0,
              liters: found ? parseFloat(found.totalLiters.toFixed(0)) : 0,
            };
          });
          setChartData(chartD);
        }
      } catch {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="ui-card ui-card-padded" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 360 }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ color: 'var(--accent-primary)', marginBottom: 12 }}>
            <FuelIcon size={36} />
          </div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="auth-alert" role="alert">
        <AlertIcon size={18} style={{ flexShrink: 0 }} />
        <span>{error}</span>
      </div>
    );
  }

  const today = data?.today || {};
  const month = data?.thisMonth || {};
  const stocks = data?.fuelStocks || [];
  const recent = data?.recentSales || [];

  const gridStroke = isDark ? '#3D4549' : '#E0E2DF';
  const axisTickColor = isDark ? '#B8C0C2' : '#737A7E';
  const barColorPrimary = isDark ? '#D6B442' : '#B58B22';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of today&apos;s operations</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="dash-kpi-grid">
        <StatCard
          label="Today's Revenue"
          value={`₹${(today.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
          icon={<ReportsIcon size={20} />}
          accentColor="var(--accent-primary)"
          accentSoft="var(--accent-soft)"
          sub={`${today.count || 0} transactions`}
        />
        <StatCard
          label="Liters Sold Today"
          value={`${(today.totalLiters || 0).toFixed(1)} L`}
          icon={<FuelIcon size={20} />}
          accentColor="var(--success)"
          accentSoft="var(--success-soft)"
          sub="All fuel types"
        />
        {isAdmin && (
          <StatCard
            label="Monthly Revenue"
            value={`₹${(month.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
            icon={<DashboardIcon size={20} />}
            accentColor="var(--warning)"
            accentSoft="var(--warning-soft)"
            sub={`${month.count || 0} sales this month`}
          />
        )}
      </div>

      <div className={`dash-mid-grid ${!isAdmin ? 'single-col' : ''}`.trim()}>
        {/* Fuel Stock */}
        <div className="ui-card ui-card-padded">
          <div className="dash-section-header">
            <h3 className="dash-section-title">
              <FuelIcon size={17} style={{ color: 'var(--accent-primary)' }} />
              <span>Fuel Stock Levels</span>
            </h3>
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('/fuel')}
                className="ui-button ui-button-secondary ui-button-sm"
              >
                <span>Manage</span>
                <ChevronRightIcon size={14} />
              </button>
            )}
          </div>

          {stocks.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0', margin: 0, fontSize: 13.5 }}>
              No fuel data available
            </p>
          ) : (
            stocks.map((fuel) => {
              const pct = Math.min((fuel.stock / 10000) * 100, 100);
              const barColor = pct < 20 ? 'var(--danger)' : pct < 50 ? 'var(--warning)' : 'var(--success)';
              return (
                <div key={fuel._id} className="dash-stock-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, marginBottom: 6 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {fuel.name}
                    </span>
                    <span className="ui-tabular" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      {fuel.stock.toFixed(1)} L · ₹{fuel.pricePerLiter}/L
                    </span>
                  </div>
                  <div className="dash-stock-track">
                    <div
                      className="dash-stock-fill"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Chart (admin) */}
        {isAdmin && (
          <div className="ui-card ui-card-padded">
            <div className="dash-section-header">
              <h3 className="dash-section-title">
                <ReportsIcon size={17} style={{ color: 'var(--accent-primary)' }} />
                <span>7-Day Revenue (₹)</span>
              </h3>
            </div>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={195}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: axisTickColor }}
                    axisLine={{ stroke: gridStroke }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: axisTickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(v) => [`₹${v}`, 'Revenue']}
                    cursor={{ fill: isDark ? 'rgba(214, 180, 66, 0.10)' : 'rgba(181, 139, 34, 0.08)' }}
                    contentStyle={{
                      backgroundColor: isDark ? '#30363A' : '#FFFFFF',
                      border: `1px solid ${isDark ? '#3D4549' : '#E0E2DF'}`,
                      borderRadius: 8,
                      color: isDark ? '#F1F2EF' : '#252A2E',
                      fontSize: 12.5,
                      boxShadow: 'var(--shadow-md)',
                    }}
                  />
                  <Bar dataKey="revenue" fill={barColorPrimary} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0', margin: 0, fontSize: 13.5 }}>
                No data for chart
              </p>
            )}
          </div>
        )}
      </div>

      {/* Recent Sales */}
      <div className="ui-card" style={{ overflow: 'hidden' }}>
        <div className="dash-section-header" style={{ padding: '18px 22px', marginBottom: 0, borderBottom: '1px solid var(--border-subtle)' }}>
          <h3 className="dash-section-title">
            <ReceiptIcon size={17} style={{ color: 'var(--accent-primary)' }} />
            <span>Recent Sales</span>
          </h3>
          <button
            type="button"
            onClick={() => navigate('/sales')}
            className="ui-button ui-button-secondary ui-button-sm"
          >
            <span>View All</span>
            <ChevronRightIcon size={14} />
          </button>
        </div>

        {recent.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '32px 20px', margin: 0, fontSize: 13.5 }}>
            No recent sales
          </p>
        ) : (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  {['Bill No', 'Customer', 'Fuel', 'Qty (L)', 'Amount', 'Date'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((s) => (
                  <tr key={s._id}>
                    <td className="ui-mono" style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: 12.5 }}>
                      {s.billNumber}
                    </td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {s.customerName}
                    </td>
                    <td>
                      <Badge variant={getFuelBadgeVariant(s.fuelName)}>{s.fuelName}</Badge>
                    </td>
                    <td className="ui-tabular">{s.quantity} L</td>
                    <td className="ui-tabular" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                      ₹{s.totalAmount.toFixed(2)}
                    </td>
                    <td className="ui-tabular" style={{ color: 'var(--text-muted)' }}>
                      {new Date(s.date).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
