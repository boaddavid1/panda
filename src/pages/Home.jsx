import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { getStoredProducts, categories, fetchProductsFromDB } from '../data/products'
import HeroSlider from '../components/HeroSlider'

export default function Home() {
  const [countdown, setCountdown] = useState({ days: 259, hours: 14, minutes: 44, seconds: 52 })
  const [productList, setProductList] = useState(getStoredProducts())
  const [isCatPaused, setIsCatPaused] = useState(false)
  const catTrackRef = useRef(null)

  const scrollCategories = (direction) => {
    const track = catTrackRef.current
    if (!track) return
    const maxScroll = track.scrollWidth - track.clientWidth
    if (maxScroll <= 0) return

    const step = Math.max(220, Math.round(track.clientWidth * 0.6))
    if (direction > 0) {
      if (track.scrollLeft >= maxScroll - 8) {
        track.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' })
      }
    } else {
      if (track.scrollLeft <= 8) {
        track.scrollTo({ left: maxScroll, behavior: 'smooth' })
      } else {
        track.scrollBy({ left: -step, behavior: 'smooth' })
      }
    }
  }

  useEffect(() => {
    if (isCatPaused) return
    const timer = setInterval(() => {
      scrollCategories(1)
    }, 4000)
    return () => clearInterval(timer)
  }, [isCatPaused])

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
      {/* Featured Streetwear Hero Slider */}
      <HeroSlider />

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

          <div
            className="cat-slider-wrap"
            onMouseEnter={() => setIsCatPaused(true)}
            onMouseLeave={() => setIsCatPaused(false)}
            onTouchStart={() => setIsCatPaused(true)}
            onTouchEnd={() => setIsCatPaused(false)}
          >
            <button
              type="button"
              className="cat-slider-arrow prev"
              onClick={() => scrollCategories(-1)}
              aria-label="Previous categories"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <div className="cat-grid" ref={catTrackRef}>
              {categories.map(cat => (
                <Link key={cat.id} to={`/shop?category=${cat.id}`} className="cat-card">
                  <div className="cat-card-icon" dangerouslySetInnerHTML={{ __html: cat.svg }} />
                  <h4>{cat.name}</h4>
                </Link>
              ))}
            </div>

            <button
              type="button"
              className="cat-slider-arrow next"
              onClick={() => scrollCategories(1)}
              aria-label="Next categories"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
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
          <Link className="ban" to="/shop?category=tees" style={{ background: '#f4f8f6', borderColor: '#dcece3' }}>
            <svg viewBox="0 0 280 164" preserveAspectRatio="xMidYMid slice">
              <rect width="280" height="164" fill="#eff6f3" />
              <rect y="110" width="280" height="54" fill="#dbeef4" />
              <g opacity="0.25" transform="translate(180, 20)">
                <path d="M26 18 L12 28 L18 42 L25 36 L25 70 L55 70 L55 36 L62 42 L68 28 L54 18 C48 23 32 23 26 18 Z" fill="#2d6a4f" />
              </g>
              <circle cx="50" cy="30" r="14" fill="#2d6a4f" opacity="0.1" />
            </svg>
            <small style={{ color: 'var(--accent-sage)' }}>NEW SEASON DROP</small>
            <h3>Graphic &amp; Boxy Tees</h3>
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
                Browse Categories →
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
