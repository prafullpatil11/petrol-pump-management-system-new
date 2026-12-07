import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  DashboardIcon,
  FuelIcon,
  SalesIcon,
  ReceiptIcon,
  ReportsIcon,
  StaffIcon,
  MenuIcon,
  CloseIcon,
  SunIcon,
  MoonIcon,
  LogoutIcon,
} from './Icons';
import PPMSLogo from './PPMSLogo';
import Badge from './ui/Badge';

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: DashboardIcon, roles: ['admin', 'staff'] },
  { label: 'Fuel Management', path: '/fuel', icon: FuelIcon, roles: ['admin'] },
  { label: 'New Sale', path: '/sales/new', icon: SalesIcon, roles: ['admin', 'staff'] },
  { label: 'Sales History', path: '/sales', icon: ReceiptIcon, roles: ['admin', 'staff'] },
  { label: 'Reports', path: '/reports', icon: ReportsIcon, roles: ['admin'] },
  { label: 'Staff Management', path: '/staff', icon: StaffIcon, roles: ['admin'] },
];

const Layout = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [mobileOpen]);

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 768) {
      setMobileOpen((prev) => !prev);
    } else {
      setSidebarOpen((prev) => !prev);
    }
  };

  const visibleNav = navItems.filter((item) => item.roles.includes(user?.role));
  const currentNav = visibleNav.find((item) => item.path === location.pathname);
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="app-shell">
      {mobileOpen && (
        <div
          className="app-mobile-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`app-sidebar ${!sidebarOpen ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`.trim()}
        aria-label="Primary Navigation"
      >
        <div className="app-sidebar-brand">
          <PPMSLogo
            variant={sidebarOpen || mobileOpen ? 'full' : 'compact'}
            size="sm"
            surface="dark"
          />
          <button
            type="button"
            className="app-mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <nav className="app-nav">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/sales'}
                onClick={() => setMobileOpen(false)}
                title={!sidebarOpen ? item.label : undefined}
                className={({ isActive }) => `app-nav-link ${isActive ? 'active' : ''}`.trim()}
              >
                <span className="app-nav-icon">
                  <Icon size={18} />
                </span>
                {(sidebarOpen || mobileOpen) && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="app-sidebar-footer" style={{ justifyContent: sidebarOpen || mobileOpen ? 'flex-start' : 'center' }}>
          <span className="app-user-avatar" aria-hidden="true">
            {userInitial}
          </span>
          {(sidebarOpen || mobileOpen) && (
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  color: '#F8FAFC',
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.name}
              </div>
              <div style={{ marginTop: 3 }}>
                <Badge variant={isAdmin ? 'primary' : 'success'}>
                  <span style={{ textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.04em' }}>
                    {user?.role}
                  </span>
                </Badge>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="app-content-wrap">
        <header className="app-topbar">
          <div className="app-topbar-left">
            <button
              type="button"
              onClick={handleToggleSidebar}
              className="ui-button ui-button-ghost ui-button-sm"
              aria-label="Toggle navigation sidebar"
              style={{ padding: 7 }}
            >
              <MenuIcon size={18} />
            </button>
            <h2 className="app-topbar-title">
              {currentNav ? currentNav.label : 'Petrol Pump Management'}
            </h2>
          </div>

          <div className="app-topbar-right">
            <span className="app-date-pill">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              className="ui-button ui-button-secondary ui-button-sm"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              style={{ padding: 7 }}
            >
              {isDark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="ui-button ui-button-danger ui-button-sm"
            >
              <LogoutIcon size={15} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="app-main">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
