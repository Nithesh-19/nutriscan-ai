import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  Camera,
  CalendarDays,
  LineChart,
  UserCircle,
  LogOut,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import './AppLayout.css';

const APP_LINKS = [
  { to: '/app/dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard },
  { to: '/app/scan', label: 'Food Scanner', short: 'Scan', icon: Camera },
  { to: '/app/history', label: 'Nutrition History', short: 'History', icon: CalendarDays },
  { to: '/app/insights', label: 'Nutrition Insights', short: 'Insights', icon: LineChart },
  { to: '/app/profile', label: 'Profile & Goals', short: 'Profile', icon: UserCircle },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div>
          <BrandLogo to="/app/dashboard" />

          <nav className="app-sidebar-nav" aria-label="Application navigation">
            {APP_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `app-nav-item ${isActive ? 'active' : ''}`}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="app-nav-pill"
                          className="app-nav-pill"
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        />
                      )}
                      <Icon size={18} strokeWidth={1.85} />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="app-sidebar-footer">
          <div style={{ padding: '0 6px' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
              {user?.name || 'Member'}
            </div>
            <div
              style={{
                fontSize: '0.78rem',
                color: 'var(--color-text-secondary)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user?.email}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start', width: '100%', color: 'var(--color-text-secondary)' }}
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-mobile-bar">
          <BrandLogo to="/app/dashboard" />
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-ghost btn-sm"
            aria-label="Log out"
          >
            <LogOut size={16} />
            Log out
          </button>
        </header>

        <main className="app-content">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>

        <nav className="app-mobile-nav" aria-label="Mobile navigation">
          {APP_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `app-mobile-tab ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.short}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
