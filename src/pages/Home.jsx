import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getStoredProducts, categories, fetchProductsFromDB } from '../data/products'

export default function Home() {
  const [countdown, setCountdown] = useState({ days: 259, hours: 14, minutes: 44, seconds: 52 })
  const [productList, setProductList] = useState(getStoredProducts())

  useEffect(() => {
    fetchProductsFromDB().then(data => {
      if (Array.isArray(data)) setProductList(data)
    })
    const handleUpdate = () => setProductList(getStoredProducts())
    window.addEventListener('products_updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('products_updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(prev => {
        let { days, hours, minutes, seconds } = prev
        seconds--
        if (seconds < 0) { seconds = 59; minutes-- }
        if (minutes < 0) { minutes = 59; hours-- }
        if (hours < 0) { hours = 23; days-- }
        if (days < 0) { days = 0; hours = 0; minutes = 0; seconds = 0 }
        return { days, hours, minutes, seconds }
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const ProductCard = ({ product }) => {
    const pImg = (product.images && product.images[0]) || product.svg
    return (
      <Link to={`/product/${product.id}`} className="p">
        <div className="img">
          {product.tag && <span className="tag h">{product.tag}</span>}
          {product.discount > 0 && <span className="tag d">-{product.discount}%</span>}
          {typeof pImg === 'string' && pImg.trim().startsWith('<svg') ? (
            <div dangerouslySetInnerHTML={{ __html: pImg }} />
          ) : (
            <img src={pImg} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '10px' }} />
          )}
          {product.timer && (
            <div className="timer">
              End in : <b className="cd">{countdown.days}d : {countdown.hours}h : {countdown.minutes}m : {countdown.seconds}s</b>
            </div>
          )}
        </div>
        <h4>{product.name}</h4>
        <div className="price">
          {product.oldPrice && <s>{product.oldPrice}</s>}
          {product.discount > 0 ? <b>{product.price}</b> : product.price}
          {product.price2 && ` – ${product.price2}`}
        </div>
      </Link>
    )
  }

  return (
    <div id="home">
      <section className="hero">
        <div className="sun"></div>
        <Link to="/shop" className="art" aria-label="Explore Collection">
          {/* Clothing Rack & Fashion Artwork */}
          <div style={{ position: 'relative', width: '320px', height: '260px' }}>
            <svg width="320" height="260" viewBox="0 0 320 260" fill="none">
              {/* Stand / Clothes Rack */}
              <path d="M40 35 H280" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
              <path d="M60 35 V240 M260 35 V240" stroke="#1f2937" strokeWidth="3.5" />
              <path d="M40 240 H80 M240 240 H280" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
              
              {/* Hanger 1 - Left: Heavyweight Terracotta Chore Jacket */}
              <path d="M95 35 L115 52 L135 35" stroke="#94a3b8" strokeWidth="2.5" fill="none" />
              <path d="M115 35 V42" stroke="#94a3b8" strokeWidth="2" />
              <path d="M90 54 L72 70 L82 95 L94 86 L94 175 L136 175 L136 86 L148 95 L158 70 L140 54 C130 60 100 60 90 54 Z" fill="#c85a32" stroke="#1f2937" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M115 58 V175" stroke="#7c2d12" strokeWidth="2" strokeDasharray="3 2" />
              <rect x="98" y="110" width="14" height="18" rx="2" fill="#9a3412" stroke="#1f2937" strokeWidth="1.5" />
              <rect x="120" y="110" width="14" height="18" rx="2" fill="#9a3412" stroke="#1f2937" strokeWidth="1.5" />

              {/* Hanger 2 - Right: Oversized Sage Hoodie */}
              <path d="M185 35 L205 52 L225 35" stroke="#94a3b8" strokeWidth="2.5" fill="none" />
              <path d="M205 35 V42" stroke="#94a3b8" strokeWidth="2" />
              <path d="M180 54 L162 70 L172 98 L184 90 L184 195 L230 195 L230 90 L242 98 L252 70 L234 54" fill="#2d6a4f" stroke="#1f2937" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M186 54 C186 40 224 40 224 54 C224 62 218 65 205 65 C192 65 186 62 186 54 Z" fill="#1b4332" stroke="#1f2937" strokeWidth="2" />
              <path d="M194 135 L198 128 L212 128 L216 135 L216 156 L194 156 Z" fill="#1b4332" stroke="#1f2937" strokeWidth="1.8" />

              {/* Minimalist Floating Cap / Accessory on Top */}
              <g transform="translate(24, 120)">
                <path d="M12 40 C10 18 48 18 46 40 Z" fill="#1f2937" stroke="#111827" strokeWidth="2" />
                <rect x="8" y="38" width="42" height="12" rx="3" fill="#374151" stroke="#111827" strokeWidth="2" />
                <rect x="23" y="41" width="10" height="6" fill="#c85a32" rx="1" />
              </g>
            </svg>
          </div>
        </Link>
        <div className="dots">
          <i></i><i></i><i></i>
        </div>
      </section>

      <main className="wrap">
        {/* Category Browsing */}
        <div className="cats-section">
          <div className="cats-header">
            <div>
              <h2>Shop by Categories</h2>
              <div className="ul"></div>
            </div>
            <Link className="all" to="/shop">ALL APPAREL ›</Link>
          </div>

          <div className="cat-grid">
            {categories.map(cat => (
              <Link key={cat.id} to={`/shop?category=${cat.id}`} className="cat-card">
                <div className="cat-card-icon" dangerouslySetInnerHTML={{ __html: cat.svg }} />
                <h4>{cat.name}</h4>
              </Link>
            ))}
          </div>
        </div>

        {/* Streetwear Promotional Banners */}
        <div className="banners">
          <Link className="ban" to="/shop?category=hoodies" style={{ background: '#fdf8f5', borderColor: '#f0e4dc' }}>
            <svg viewBox="0 0 280 164" preserveAspectRatio="xMidYMid slice">
              <rect width="280" height="164" fill="#faf2ed" />
              <rect y="110" width="280" height="54" fill="#f4e6de" />
              <g opacity="0.3" transform="translate(180, 20)">
                <path d="M30 15 L14 26 L20 42 L28 36 L28 68 L56 68 L56 36 L64 42 L70 26 L54 15 C48 19 36 19 30 15 Z" fill="#c85a32" />
              </g>
              <circle cx="50" cy="30" r="14" fill="#c85a32" opacity="0.1" />
            </svg>
            <small style={{ color: 'var(--highlight)' }}>30 % OFF ALL HOODIES &amp; TEES</small>
            <h3>Streetwear Essentials</h3>
            <span className="btn">Shop now</span>
          </Link>
          <Link className="ban" to="/shop?category=jackets" style={{ background: '#f4f8f6', borderColor: '#dcece3' }}>
            <svg viewBox="0 0 280 164" preserveAspectRatio="xMidYMid slice">
              <rect width="280" height="164" fill="#eff6f3" />
              <rect y="110" width="280" height="54" fill="#dbeef4" />
              <g opacity="0.25" transform="translate(180, 20)">
                <path d="M30 16 C35 19 45 19 50 16 L65 26 L58 55 L50 48 L50 72 L30 72 L30 48 L22 55 L15 26 Z" fill="#2d6a4f" />
              </g>
              <circle cx="50" cy="30" r="14" fill="#2d6a4f" opacity="0.1" />
            </svg>
            <small style={{ color: 'var(--accent-sage)' }}>NEW SEASON DROP</small>
            <h3>Outerwear &amp; Jackets</h3>
            <span className="btn">Shop now</span>
          </Link>
        </div>

        {/* Hot Products */}
        <div className="hothead">
          <div>
            <h2>Trending Garments</h2>
            <div className="ul"></div>
          </div>
          <Link className="all" to="/shop">All apparel →</Link>
        </div>
        {productList.length === 0 ? (
          <div style={{
            background: '#ffffff',
            border: '1px dashed var(--line)',
            borderRadius: 'var(--radius-md)',
            padding: '50px 24px',
            textAlign: 'center',
            margin: '20px 0 40px'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: '#fdf8f5',
              border: '1px solid #f0e4dc',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
              color: 'var(--highlight)'
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--ink)', marginBottom: '8px' }}>
              New Collection Arriving Soon
            </h3>
            <p style={{ color: 'var(--mute)', fontSize: '14px', maxWidth: '420px', margin: '0 auto 20px', lineHeight: '1.5' }}>
              Fresh heavy-cotton tees, luxury fleece hoodies, and street essentials are being prepared.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/shop" style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                background: 'var(--ink)',
                color: '#ffffff',
                borderRadius: 'var(--radius-sm)',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none'
              }}>
                Browse Categories
              </Link>
              <Link to="/admin/products" style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                background: '#ffffff',
                color: 'var(--ink)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none'
              }}>
                Add Garments (Admin) →
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid">
            {productList.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
