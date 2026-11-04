import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem('isAdmin')) {
      navigate('/admin/login')
    }
  }, [navigate])

  // Automatically close mobile menu when navigating
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    localStorage.removeItem('isAdmin')
    navigate('/admin/login')
  }

  const isDashboard = location.pathname === '/admin'
  const isProducts = location.pathname.startsWith('/admin/products')

  return (
    <div className="admin-layout">
      {/* Mobile Top App Bar */}
      <div className="admin-mobile-topbar">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle admin menu"
          style={{
            background: 'none',
            border: 'none',
            fontSize: '22px',
            color: 'var(--ink)',
            cursor: 'pointer',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>

        <Link
          to="/admin"
          style={{
            fontSize: '18px',
            fontWeight: 700,
            color: 'var(--ink)',
            textDecoration: 'none'
          }}
        >
          Admin Portal<span style={{ color: 'var(--highlight)' }}>.</span>
        </Link>

        <Link
          to="/"
          title="View Storefront"
          style={{
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--highlight)',
            background: 'var(--highlight-light)',
            padding: '5px 10px',
            borderRadius: '4px',
            textDecoration: 'none',
            border: '1px solid var(--highlight-border)'
          }}
        >
          Store ↗
        </Link>
      </div>

      {/* Backdrop for Mobile Sidebar Drawer */}
      <div
        className={`admin-backdrop ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Sidebar (Desktop Fixed + Mobile Slide-In Drawer) */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
          paddingBottom: '20px',
          borderBottom: '1px solid var(--line)'
        }}>
          <div style={{
            fontSize: '20px',
            fontWeight: 700,
            color: 'var(--ink)'
          }}>
            Admin Portal<span style={{ color: 'var(--highlight)' }}>.</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar"
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              color: 'var(--mute)',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            ✕
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <Link
            to="/admin"
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              color: isDashboard ? '#ffffff' : '#555555',
              textDecoration: 'none',
              transition: 'var(--transition)',
              background: isDashboard ? '#111827' : 'transparent',
              fontWeight: isDashboard ? 600 : 500,
              borderLeft: isDashboard ? '4px solid var(--highlight)' : '4px solid transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <span>📊</span> Orders &amp; Dashboard
          </Link>
          <Link
            to="/admin/products"
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              color: isProducts ? '#ffffff' : '#555555',
              textDecoration: 'none',
              transition: 'var(--transition)',
              background: isProducts ? '#111827' : 'transparent',
              fontWeight: isProducts ? 600 : 500,
              borderLeft: isProducts ? '4px solid var(--highlight)' : '4px solid transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <span>📦</span> Products Catalog
          </Link>
          <Link
            to="/"
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              color: '#555555',
              textDecoration: 'none',
              transition: 'var(--transition)',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <span>🌐</span> View Storefront ↗
          </Link>
        </nav>

        <button
          onClick={handleLogout}
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            background: '#fafafa',
            color: 'var(--ink)',
            border: '1px solid var(--line)',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            transition: 'var(--transition)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          <span>🚪</span> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <Outlet />
      </main>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <div className="admin-mobile-bottom-nav">
        <Link
          to="/admin"
          className={`admin-mobile-bottom-item ${isDashboard ? 'active' : ''}`}
        >
          <span style={{ fontSize: '18px' }}>📊</span>
          <span>Orders</span>
        </Link>
        <Link
          to="/admin/products"
          className={`admin-mobile-bottom-item ${isProducts ? 'active' : ''}`}
        >
          <span style={{ fontSize: '18px' }}>📦</span>
          <span>Products</span>
        </Link>
        <Link
          to="/"
          className="admin-mobile-bottom-item"
        >
          <span style={{ fontSize: '18px' }}>🌐</span>
          <span>Store</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`admin-mobile-bottom-item ${mobileMenuOpen ? 'active' : ''}`}
        >
          <span style={{ fontSize: '18px' }}>☰</span>
          <span>Menu</span>
        </button>
      </div>
    </div>
  )
}
