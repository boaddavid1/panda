import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { getCartItems } from '../data/cartStore'
import logo from '../assets/logo.png'

export default function Header() {
  const location = useLocation()
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    const updateCount = () => {
      const items = getCartItems()
      const total = items.reduce((sum, item) => sum + item.quantity, 0)
      setCartCount(total)
    }
    updateCount()
    window.addEventListener('cart_updated', updateCount)
    window.addEventListener('storage', updateCount)
    return () => {
      window.removeEventListener('cart_updated', updateCount)
      window.removeEventListener('storage', updateCount)
    }
  }, [])

  return (
    <>
      <header>
        <div className="wrap header-wrap">
          {/* Logo - Centered on mobile view */}
          <Link to="/" className="logo" aria-label="Panda Collections Home">
            <img src={logo} alt="Panda Collections" className="logo-img" />
          </Link>

          {/* Desktop Navbar with Cart integrated */}
          <nav className="desktop-nav" aria-label="Main Navigation">
            <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link>
            <Link to="/shop" className={location.pathname === '/shop' ? 'active' : ''}>Shop</Link>
            <Link to="/contact" className={location.pathname === '/contact' ? 'active' : ''}>Contact</Link>
            <Link to="/cart" className={`nav-cart ${location.pathname === '/cart' ? 'active' : ''}`} aria-label="Cart">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span>Cart</span>
              <i className="cart-badge">{cartCount}</i>
            </Link>
          </nav>
        </div>
      </header>

      {/* Floating Cart for Mobile View */}
      <Link to="/cart" className="mobile-floating-cart" aria-label="Floating Cart">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
        <span className="floating-cart-badge">{cartCount}</span>
      </Link>

      {/* Mobile Navigator (App-Style Fixed Bottom Bar) */}
      <nav className="mobile-navigator" aria-label="Mobile Navigation">
        <Link to="/" className={`mobile-nav-item ${location.pathname === '/' ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>Home</span>
        </Link>
        <Link to="/shop" className={`mobile-nav-item ${location.pathname === '/shop' ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <span>Shop</span>
        </Link>
        <Link to="/contact" className={`mobile-nav-item ${location.pathname === '/contact' ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
          <span>Contact</span>
        </Link>
      </nav>
    </>
  )
}
