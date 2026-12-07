import { useState, useEffect, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from 'recharts';
import api from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import {
  ReportsIcon,
  SalesIcon,
  FuelIcon,
  StaffIcon,
  ReceiptIcon,
  DashboardIcon,
  AlertIcon,
} from '../components/Icons';
import Badge from '../components/ui/Badge';

const LIGHT_COLORS = ['#B58B22', '#16A34A', '#4B6478', '#D97706'];
const DARK_COLORS = ['#D6B442', '#22C55E', '#7E96A8', '#F59E0B'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const YEARS = [2023, 2024, 2025, 2026];

const getFuelBadgeVariant = (fuelName) => {
  if (fuelName === 'Petrol') return 'primary';
  if (fuelName === 'Diesel') return 'success';
  return 'warning';
};

const Reports = () => {
  const { isDark } = useTheme();
  const [reportType, setReportType] = useState('monthly');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const handleTabChange = (key) => {
    setReport(null);
    setReportType(key);
  };

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError('');
    setReport(null);
    try {
      const res = await api.get(`/sales/reports?type=${reportType}&month=${month}&year=${year}`);
      setReport(res.data.data.report);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load report.');
    } finally {
      setLoading(false);
    }
  }, [reportType, month, year]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  const COLORS = isDark ? DARK_COLORS : LIGHT_COLORS;
  const gridStroke = isDark ? '#3D4549' : '#E0E2DF';
  const axisTickColor = isDark ? '#B8C0C2' : '#737A7E';
  const barColorPrimary = isDark ? '#D6B442' : '#B58B22';
  const tooltipStyle = {
    backgroundColor: isDark ? '#30363A' : '#FFFFFF',
    border: `1px solid ${isDark ? '#3D4549' : '#E0E2DF'}`,
    borderRadius: 8,
    color: isDark ? '#F1F2EF' : '#252A2E',
    fontSize: 12.5,
    boxShadow: 'var(--shadow-md)',
  };
  const cursorStyle = { fill: isDark ? 'rgba(214, 180, 66, 0.10)' : 'rgba(181, 139, 34, 0.08)' };

  const tabs = [
    { key: 'daily', label: 'Today', icon: <ReceiptIcon size={15} /> },
    { key: 'monthly', label: 'Monthly', icon: <DashboardIcon size={15} /> },
    { key: 'fuel', label: 'By Fuel', icon: <FuelIcon size={15} /> },
    { key: 'staff', label: 'By Staff', icon: <StaffIcon size={15} /> },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports &amp; Analytics</h1>
          <p className="page-subtitle">Comprehensive sales reports and business insights</p>
        </div>
      </div>

      {/* Controls */}
      <div className="ui-card reports-controls">
        <div className="reports-tabs" role="tablist" aria-label="Report types">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={reportType === t.key}
              onClick={() => handleTabChange(t.key)}
              className={`reports-tab-btn ${reportType === t.key ? 'active' : ''}`.trim()}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {reportType !== 'daily' && (
          <div className="reports-date-selects">
            <select
              aria-label="Select month"
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value))}
              className="ui-select"
              style={{ width: 'auto', padding: '7px 12px', fontSize: 13 }}
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
            <select
              aria-label="Select year"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              className="ui-select"
              style={{ width: 'auto', padding: '7px 12px', fontSize: 13 }}
            >
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        )}
      </div>

      {error && (
        <div className="auth-alert" role="alert">
          <AlertIcon size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="ui-card ui-card-padded" style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 14 }}>
          Loading report...
        </div>
      ) : !report ? null : (
        <>
          {/* Daily Report */}
          {reportType === 'daily' && (
            <div>
              <div className="dash-kpi-grid">
                {[
                  {
                    label: "Today's Sales",
                    value: report.totalSales,
                    icon: <SalesIcon size={20} />,
                    color: 'var(--accent-primary)',
                    soft: 'var(--accent-soft)',
                  },
                  {
                    label: 'Revenue',
                    value: `₹${(report.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
                    icon: <ReportsIcon size={20} />,
                    color: 'var(--success)',
                    soft: 'var(--success-soft)',
                  },
                  {
                    label: 'Liters Sold',
                    value: `${(report.totalLiters || 0).toFixed(1)} L`,
                    icon: <FuelIcon size={20} />,
                    color: 'var(--warning)',
                    soft: 'var(--warning-soft)',
                  },
                ].map((s) => (
                  <div key={s.label} className="ui-card dash-kpi-card" style={{ borderTop: `3px solid ${s.color}` }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p className="dash-kpi-label">{s.label}</p>
                      <h3 className="dash-kpi-value ui-tabular">{s.value}</h3>
                    </div>
                    <span className="dash-kpi-icon" style={{ backgroundColor: s.soft, color: s.color }} aria-hidden="true">
                      {s.icon}
                    </span>
                  </div>
                ))}
              </div>

              <div className="ui-card" style={{ overflow: 'hidden' }}>
                <div className="dash-section-header" style={{ padding: '18px 22px', marginBottom: 0, borderBottom: '1px solid var(--border-subtle)' }}>
                  <h3 className="dash-section-title">
                    <ReceiptIcon size={17} style={{ color: 'var(--accent-primary)' }} />
                    <span>Today&apos;s Transactions</span>
                  </h3>
                </div>
                {(report.sales || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '36px 20px', margin: 0, fontSize: 13.5 }}>
                    No sales today yet.
                  </p>
                ) : (
                  <div className="ui-table-wrap">
                    <table className="ui-table">
                      <thead>
                        <tr>
                          {['Bill No', 'Customer', 'Fuel', 'Qty', 'Amount', 'Time'].map((h) => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {report.sales.map((s) => (
                          <tr key={s._id}>
                            <td className="ui-mono" style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: 12.5 }}>
                              {s.billNumber}
                            </td>
                            <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.customerName}</td>
                            <td>
                              <Badge variant={getFuelBadgeVariant(s.fuelName)}>{s.fuelName}</Badge>
                            </td>
                            <td className="ui-tabular">{s.quantity} L</td>
                            <td className="ui-tabular" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
                              ₹{s.totalAmount.toFixed(2)}
                            </td>
                            <td className="ui-tabular" style={{ color: 'var(--text-muted)' }}>
                              {new Date(s.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Monthly Report */}
          {reportType === 'monthly' && (
            <div>
              <div className="dash-kpi-grid">
                {[
                  {
                    label: 'Total Sales',
                    value: report.totalSales,
                    icon: <SalesIcon size={20} />,
                    color: 'var(--accent-primary)',
                    soft: 'var(--accent-soft)',
                  },
                  {
                    label: 'Monthly Revenue',
                    value: `₹${(report.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
                    icon: <ReportsIcon size={20} />,
                    color: 'var(--success)',
                    soft: 'var(--success-soft)',
                  },
                  {
                    label: 'Liters Sold',
                    value: `${(report.totalLiters || 0).toFixed(1)} L`,
                    icon: <FuelIcon size={20} />,
                    color: 'var(--warning)',
                    soft: 'var(--warning-soft)',
                  },
                ].map((s) => (
                  <div key={s.label} className="ui-card dash-kpi-card" style={{ borderTop: `3px solid ${s.color}` }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p className="dash-kpi-label">{s.label}</p>
                      <h3 className="dash-kpi-value ui-tabular">{s.value}</h3>
                    </div>
                    <span className="dash-kpi-icon" style={{ backgroundColor: s.soft, color: s.color }} aria-hidden="true">
                      {s.icon}
                    </span>
                  </div>
                ))}
              </div>

              <div className="ui-card ui-card-padded">
                <div className="dash-section-header">
                  <h3 className="dash-section-title">
                    <ReportsIcon size={17} style={{ color: 'var(--accent-primary)' }} />
                    <span>Daily Revenue — {MONTHS[month - 1]} {year}</span>
                  </h3>
                </div>
                {(report.breakdown || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '44px 0', margin: 0, fontSize: 13.5 }}>
                    No data for this period.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={(report.breakdown || []).map((d) => ({
                      day: `Day ${d._id}`,
                      revenue: parseFloat(d.totalRevenue.toFixed(0)),
                      liters: parseFloat(d.totalLiters.toFixed(1)),
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis dataKey="day" tick={{ fontSize: 11, fill: axisTickColor }} axisLine={{ stroke: gridStroke }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: axisTickColor }} axisLine={false} tickLine={false} />
                      <Tooltip
                        formatter={(v, n) => [n === 'revenue' ? `₹${v}` : `${v} L`, n === 'revenue' ? 'Revenue' : 'Liters']}
                        cursor={cursorStyle}
                        contentStyle={tooltipStyle}
                      />
                      <Bar dataKey="revenue" name="revenue" fill={barColorPrimary} radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          )}

          {/* Fuel-wise Report */}
          {reportType === 'fuel' && (
            <div className="reports-two-col">
              <div className="ui-card ui-card-padded">
                <div className="dash-section-header">
                  <h3 className="dash-section-title">
                    <FuelIcon size={17} style={{ color: 'var(--accent-primary)' }} />
                    <span>Revenue by Fuel Type</span>
                  </h3>
                </div>
                {(report.breakdown || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '44px 0', margin: 0, fontSize: 13.5 }}>
                    No data for this period.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height={265}>
                    <PieChart>
                      <Pie
                        data={report.breakdown}
                        dataKey="totalRevenue"
                        nameKey="_id"
                        cx="50%"
                        cy="50%"
                        outerRadius={84}
                      >
                        {report.breakdown.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v, name) => {
                          const totalRev = report.breakdown.reduce((sum, item) => sum + item.totalRevenue, 0);
                          const pct = totalRev > 0 ? ((v / totalRev) * 100).toFixed(0) : 0;
                          return [`₹${v.toFixed(2)} (${pct}%)`, name];
                        }}
                        contentStyle={tooltipStyle}
                        itemStyle={{ color: isDark ? '#F1F2EF' : '#252A2E' }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 12.5, color: axisTickColor }}
                        formatter={(value) => {
                          const totalRev = report.breakdown.reduce((sum, item) => sum + item.totalRevenue, 0);
                          const item = report.breakdown.find((b) => b._id === value);
                          const pct = totalRev > 0 && item ? ((item.totalRevenue / totalRev) * 100).toFixed(0) : 0;
                          return `${value} (${pct}%)`;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="ui-card ui-card-padded">
                <div className="dash-section-header">
                  <h3 className="dash-section-title">
                    <ReportsIcon size={17} style={{ color: 'var(--accent-primary)' }} />
                    <span>Fuel-wise Breakdown</span>
                  </h3>
                </div>
                {(report.breakdown || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '56px 0', margin: 0, fontSize: 13.5 }}>
                    No data available.
                  </p>
                ) : (
                  <div>
                    {report.breakdown.map((fuel, i) => (
                      <div
                        key={fuel._id}
                        className="reports-fuel-item"
                        style={{ borderLeft: `3px solid ${COLORS[i % COLORS.length]}` }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Badge variant={getFuelBadgeVariant(fuel._id)}>{fuel._id}</Badge>
                          <span className="ui-tabular" style={{ color: 'var(--success)', fontWeight: 700, fontSize: 15 }}>
                            ₹{fuel.totalRevenue.toFixed(2)}
                          </span>
                        </div>
                        <div className="reports-fuel-stats ui-tabular">
                          <div>
                            <span style={{ color: 'var(--text-muted)' }}>Sales: </span>
                            <strong style={{ color: 'var(--text-primary)' }}>{fuel.count}</strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-muted)' }}>Liters: </span>
                            <strong style={{ color: 'var(--text-primary)' }}>{fuel.totalLiters.toFixed(1)} L</strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-muted)' }}>Avg Rate: </span>
                            <strong style={{ color: 'var(--text-primary)' }}>₹{fuel.avgPrice.toFixed(2)}</strong>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Staff-wise Report */}
          {reportType === 'staff' && (
            <div className="ui-card" style={{ overflow: 'hidden' }}>
              <div className="dash-section-header" style={{ padding: '18px 22px', marginBottom: 0, borderBottom: '1px solid var(--border-subtle)' }}>
                <h3 className="dash-section-title">
                  <StaffIcon size={17} style={{ color: 'var(--accent-primary)' }} />
                  <span>Staff Performance — {MONTHS[month - 1]} {year}</span>
                </h3>
              </div>
              {(report.breakdown || []).length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '56px 20px', margin: 0, fontSize: 13.5 }}>
                  No data for this period.
                </p>
              ) : (
                <>
                  <div style={{ padding: '20px 22px 12px' }}>
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={report.breakdown} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                        <XAxis type="number" tick={{ fontSize: 11, fill: axisTickColor }} axisLine={{ stroke: gridStroke }} tickLine={false} />
                        <YAxis dataKey="staffName" type="category" tick={{ fontSize: 12, fill: axisTickColor }} width={120} axisLine={false} tickLine={false} />
                        <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} cursor={cursorStyle} contentStyle={tooltipStyle} />
                        <Bar dataKey="totalRevenue" fill={barColorPrimary} radius={[0, 5, 5, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="ui-table-wrap">
                    <table className="ui-table">
                      <thead>
                        <tr>
                          {['#', 'Staff Name', 'Total Sales', 'Liters Sold', 'Revenue'].map((h) => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {report.breakdown.map((s, i) => (
                          <tr key={s.staffName}>
                            <td>
                              <span
                                className="reports-rank-pill ui-tabular"
                                style={{ backgroundColor: COLORS[i % COLORS.length] }}
                              >
                                {i + 1}
                              </span>
                            </td>
                            <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.staffName}</td>
                            <td className="ui-tabular" style={{ color: 'var(--text-primary)' }}>{s.count}</td>
                            <td className="ui-tabular" style={{ color: 'var(--text-primary)' }}>{s.totalLiters.toFixed(1)} L</td>
                            <td className="ui-tabular" style={{ fontWeight: 700, color: 'var(--success)' }}>
                              ₹{s.totalRevenue.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Reports;
