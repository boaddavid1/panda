import { Link } from 'react-router-dom'
import footerLogo from '../assets/footer-logo.png'

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="fg">
          <div className="footer-col footer-brand">
            <Link to="/" className="footer-logo" aria-label="TooLoud Home">
              <img src={footerLogo} alt="TooLoud" className="footer-logo-img" />
            </Link>
            <p>Contemporary streetwear and premium wardrobe essentials delivered straight to your door.</p>
            <form className="nl" onSubmit={(e) => { e.preventDefault(); e.target.innerHTML = '<span>Thanks, you are subscribed.</span>' }}>
              <input type="email" placeholder="Your email" aria-label="Email" required />
              <button>Subscribe</button>
            </form>
          </div>
          <div className="footer-col footer-links">
            <h5>Shop Apparel</h5>
            <ul>
              <li><Link to="/shop?category=tees">T-Shirts &amp; Tops</Link></li>
              <li><Link to="/shop?category=hoodies">Hoodies &amp; Sweats</Link></li>
              <li><Link to="/shop?category=jackets">Jackets &amp; Outerwear</Link></li>
              <li><Link to="/shop?category=pants">Pants &amp; Denim</Link></li>
              <li><Link to="/shop?category=accessories">Caps &amp; Accessories</Link></li>
            </ul>
          </div>
          <div className="footer-col footer-links">
            <h5>Customer care</h5>
            <ul>
              <li><Link to="/cart">Track your order</Link></li>
              <li><Link to="/contact">Shipping &amp; delivery</Link></li>
              <li><Link to="/contact">Returns &amp; exchanges</Link></li>
              <li><Link to="/contact">FAQs</Link></li>
            </ul>
          </div>
          <div className="footer-col footer-contact">
            <h5>Contact &amp; Socials</h5>
            <ul className="footer-contact-list">
              <li>
                <a href="tel:0541492783">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  <span>0541492783</span>
                </a>
              </li>
              <li>
                <a href="mailto:tl.tooloud@yahoo.com">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <span>tl.tooloud@yahoo.com</span>
                </a>
              </li>
              <li>
                <a href="https://instagram.com/tooloud_tl" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                  <span>@tooloud_tl</span>
                </a>
              </li>
              <li>
                <a href="https://tiktok.com/@toooloud1" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                  <span>@toooloud1</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="fb">
          <span>© 2026 Tooloud Apparel. All rights reserved.</span>
          <span>Privacy · Terms · Sizing &amp; Care</span>
        </div>
      </div>
    </footer>
  )
}
