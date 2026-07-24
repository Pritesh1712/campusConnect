import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { adminAPI } from '../../api/admin';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { pathname } = useLocation(); // ✅ reactive to React Router navigation

  useEffect(() => {
    adminAPI.getStats()
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const STAT_CARDS = stats ? [
    { icon: '👥', label: 'Total Users', value: stats.users },
    { icon: '🏪', label: 'Active Shops', value: stats.shops },
    { icon: '🛍️', label: 'Products', value: stats.products },
    { icon: '📦', label: 'Total Orders', value: stats.orders },
    { icon: '⏳', label: 'Pending Shops', value: stats.pendingShops },
    { icon: '🔔', label: 'Pending Orders', value: stats.pendingOrders },
  ] : [];

  const isExactAdmin = pathname === '/admin';

  return (
    <div className="page-wrapper" style={{ paddingTop: 'var(--nav-height)' }}>
      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <p style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem', padding: '0 0.5rem' }}>
            Admin Panel
          </p>
          {[
            { to: '/admin', label: '📊 Dashboard', end: true },
            { to: '/admin/users', label: '👥 Users' },
            { to: '/admin/shops', label: '🏪 Shops' },
            { to: '/admin/orders', label: '📦 Orders' },
          ].map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `admin-sidebar-link ${isActive ? 'active' : ''}`}
              id={`admin-nav-${link.label.split(' ')[1].toLowerCase()}`}
            >
              {link.label}
            </NavLink>
          ))}
        </aside>

        {/* Main Content */}
        <main className="admin-content">
          {/* Nested page content (Users / Shops / Orders) */}
          {!isExactAdmin && <Outlet context={{ stats, loading }} />}

          {/* Default Dashboard Overview — only shown at /admin exactly */}
          {isExactAdmin && (
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '1.5rem' }}>
                🛡️ Admin Dashboard
              </h1>
              {loading ? (
                <div className="spinner-container"><div className="spinner"></div></div>
              ) : (
                <div className="stat-grid">
                  {STAT_CARDS.map((s) => (
                    <div key={s.label} className="stat-card">
                      <div className="stat-icon">{s.icon}</div>
                      <div className="stat-value">{s.value}</div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  ))}
                </div>
              )}

              {stats?.pendingShops > 0 && (
                <div className="alert alert-info" style={{ marginTop: '1rem' }}>
                  ⚠️ <strong>{stats.pendingShops}</strong> shop(s) pending approval.{' '}
                  <Link to="/admin/shops" style={{ color: 'var(--primary)', fontWeight: '600' }}>Review now →</Link>
                </div>
              )}

              <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {[
                  { to: '/admin/users', icon: '👥', label: 'Manage Users' },
                  { to: '/admin/shops', icon: '🏪', label: 'Approve Shops' },
                  { to: '/admin/orders', icon: '📦', label: 'View Orders' },
                ].map((item) => (
                  <Link key={item.to} to={item.to} className="card" style={{ padding: '1.25rem', textAlign: 'center', textDecoration: 'none' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{item.icon}</div>
                    <div style={{ fontWeight: '600', color: 'var(--primary)' }}>{item.label} →</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
