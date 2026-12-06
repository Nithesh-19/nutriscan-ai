import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, ArrowRight } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import './PublicLayout.css';

const NAV_ITEMS = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/features', label: 'Features' },
  { to: '/about', label: 'About' },
];

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="public-header">
        <div className="container public-nav-inner">
          <BrandLogo to="/" />

          <nav className="public-nav-links" aria-label="Public navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `public-nav-link ${isActive ? 'active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="public-nav-underline"
                        className="public-nav-underline"
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="public-nav-actions">
            {isAuthenticated ? (
              <Link to="/app/dashboard" className="btn btn-primary btn-sm">
                Open Dashboard
                <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Log in
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm">
                  Analyze your meal
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mobile-drawer"
            >
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  style={{ fontWeight: 500, padding: '6px 0', color: 'var(--color-text-primary)' }}
                >
                  {item.label}
                </Link>
              ))}
              <hr style={{ border: 0, borderTop: '1px solid var(--color-border)', margin: '4px 0' }} />
              {isAuthenticated ? (
                <Link
                  to="/app/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="btn btn-primary"
                >
                  Open Dashboard
                </Link>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="btn btn-secondary"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="btn btn-primary"
                  >
                    Analyze your meal
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main style={{ flex: 1 }}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      <footer className="public-footer">
        <div className="container">
          <div className="footer-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <BrandLogo to="/" />
              <p style={{ fontSize: '0.925rem', color: 'var(--color-text-secondary)', maxWidth: '300px' }}>
                Understand your food. Own your nutrition. Calm, intelligent meal analysis built for everyday home-cooked and restaurant plates.
              </p>
            </div>

            <div>
              <div className="footer-col-title">Product</div>
              <div className="footer-links">
                <Link to="/how-it-works">How it works</Link>
                <Link to="/features">Features</Link>
                <Link to="/app/scan">AI Food Scanner</Link>
                <Link to="/app/dashboard">Nutrition Dashboard</Link>
              </div>
            </div>

            <div>
              <div className="footer-col-title">Features</div>
              <div className="footer-links">
                <Link to="/features">Indian & Global Dishes</Link>
                <Link to="/features">Macro & Calorie Insights</Link>
                <Link to="/features">Manual Food Logging</Link>
                <Link to="/about">Our Methodology</Link>
              </div>
            </div>

            <div>
              <div className="footer-col-title">Trust & Contact</div>
              <div className="footer-links">
                <Link to="/about">Privacy & Data Handling</Link>
                <Link to="/about">Nutrition Estimate Policy</Link>
                <a href="mailto:hello@nutriscan.ai">hello@nutriscan.ai</a>
                <Link to="/signup">Create Account</Link>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} NutriScan AI. All nutrition figures are estimates for informational use.</span>
            <span>Understand your food. Own your nutrition.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
