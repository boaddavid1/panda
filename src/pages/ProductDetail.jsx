import { useParams, Link } from 'react-router-dom'
import { getStoredProducts, fetchProductsFromDB } from '../data/products'
import { useState, useEffect } from 'react'
import { addItemToCart } from '../data/cartStore'

// Helper renderer for product images (SVG or URL)
function ProductImageRenderer({ src, alt = '', isMain = false, isThumb = false }) {
  if (!src) return null
  if (typeof src === 'string' && src.trim().startsWith('<svg')) {
    const scale = isMain ? 2.2 : (isThumb ? 0.55 : 1)
    return <div dangerouslySetInnerHTML={{ __html: src }} style={{ transform: `scale(${scale})` }} />
  }
  return (
    <img
      src={src}
      alt={alt}
      style={{
        maxWidth: isMain ? '90%' : '100%',
        maxHeight: isMain ? '90%' : '100%',
        width: isThumb ? '100%' : 'auto',
        height: isThumb ? '100%' : 'auto',
        objectFit: 'contain'
      }}
    />
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const [allProducts, setAllProducts] = useState(getStoredProducts())

  useEffect(() => {
    fetchProductsFromDB().then(data => {
      if (Array.isArray(data)) setAllProducts(data)
    })
    const handleUpdate = () => setAllProducts(getStoredProducts())
    window.addEventListener('products_updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('products_updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  const product = allProducts.find(p => String(p.id) === String(id))
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState(product?.sizes ? product.sizes[0] : 'M')
  const [selectedColor, setSelectedColor] = useState(product?.colors ? product.colors[0] : 'Standard')
  const [added, setAdded] = useState(false)

  // Extract the 2 to 3 product images
  const productImages = (product?.images && product.images.length > 0)
    ? product.images
    : (product?.svg ? [product.svg] : [])

  useEffect(() => {
    if (product) {
      if (product.sizes && product.sizes.length > 0) setSelectedSize(product.sizes[0])
      if (product.colors && product.colors.length > 0) setSelectedColor(product.colors[0])
      setActiveImageIndex(0)
      setQuantity(1)
      window.scrollTo(0, 0)
    }
  }, [id, product])

  if (!product) {
    return (
      <div className="wrap" style={{ padding: '120px 24px', textAlign: 'center' }}>
        <h2>Garment not found</h2>
        <Link to="/shop" className="btn" style={{ marginTop: '20px' }}>Back to Shop</Link>
      </div>
    )
  }

  const relatedProducts = allProducts.filter(p => String(p.id) !== String(product.id)).slice(0, 4)

  const handleAddToCart = () => {
    addItemToCart(product, quantity, selectedSize, selectedColor)
    setAdded(true)
    setTimeout(() => setAdded(false), 2500)
  }

  const ProductCard = ({ p }) => {
    const pImg = (p.images && p.images[0]) || p.svg
    return (
      <Link to={`/product/${p.id}`} className="p">
        <div className="img">
          {p.tag && <span className="tag h">{p.tag}</span>}
          {p.discount > 0 && <span className="tag d">-{p.discount}%</span>}
          <ProductImageRenderer src={pImg} alt={p.name} />
        </div>
        <h4>{p.name}</h4>
        <div className="price">
          {p.oldPrice && <s>{p.oldPrice}</s>}
          {p.discount > 0 ? <b>{p.price}</b> : p.price}
          {p.price2 && ` – ${p.price2}`}
        </div>
      </Link>
    )
  }

  return (
    <main className="wrap" id="detail">
      <div className="crumb">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <span>{product.name}</span>
      </div>

      <div className="dt">
        {/* Left: Product Media Gallery (2 to 3 Images) */}
        <div>
          <div className="main">
            {product.tag && <span className="tag h">{product.tag}</span>}
            {product.discount > 0 && <span className="tag d">-{product.discount}%</span>}
            <ProductImageRenderer
              src={productImages[activeImageIndex] || productImages[0]}
              alt={`${product.name} view ${activeImageIndex + 1}`}
              isMain={true}
            />
          </div>

          {/* Interactive Thumbnails for 2 to 3 Images */}
          {productImages.length > 1 && (
            <div className="thumbs">
              {productImages.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  style={{
                    borderColor: activeImageIndex === idx ? 'var(--highlight)' : 'var(--line)',
                    borderWidth: activeImageIndex === idx ? '2.5px' : '1px',
                    boxShadow: activeImageIndex === idx ? '0 0 0 3px rgba(200,90,50,0.15)' : 'none',
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                  }}
                  title={`View image ${idx + 1}`}
                >
                  <ProductImageRenderer src={img} alt={`View ${idx + 1}`} isThumb={true} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details */}
        <div>
          <h1>{product.name}</h1>

          <div className="pr">
            {product.oldPrice && <s>{product.oldPrice}</s>}
            <b>{product.price}</b>
            {product.price2 && ` – ${product.price2}`}
          </div>

          <p>
            {product.description || 'Premium streetwear garment built from responsibly sourced materials with reinforced stitching and relaxed contemporary drape. Designed for everyday versatility.'}
          </p>

          {/* Color Selector */}
          {product.colors && product.colors.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink)', marginBottom: '8px' }}>
                Color: <span style={{ color: 'var(--highlight)' }}>{selectedColor}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {product.colors.map(col => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setSelectedColor(col)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: selectedColor === col ? '2px solid var(--highlight)' : '1px solid var(--line)',
                      background: selectedColor === col ? 'var(--highlight-light)' : '#ffffff',
                      color: selectedColor === col ? 'var(--highlight)' : 'var(--ink)',
                      fontSize: '12px',
                      fontWeight: selectedColor === col ? 600 : 500,
                      cursor: 'pointer',
                      transition: 'var(--transition)'
                    }}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink)' }}>
                  Size: <span style={{ color: 'var(--highlight)' }}>{selectedSize}</span>
                </span>
                <span style={{ fontSize: '12px', color: 'var(--mute)', textDecoration: 'underline', cursor: 'pointer' }}>
                  Size Guide
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {product.sizes.map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    style={{
                      minWidth: '44px',
                      height: '42px',
                      padding: '0 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: selectedSize === size ? '2px solid var(--highlight)' : '1px solid var(--line)',
                      background: selectedSize === size ? 'var(--highlight-light)' : '#ffffff',
                      color: selectedSize === size ? 'var(--highlight)' : 'var(--ink)',
                      fontSize: '13px',
                      fontWeight: selectedSize === size ? 700 : 500,
                      cursor: 'pointer',
                      transition: 'var(--transition)'
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="opts">
            <div className="qty">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease">−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} aria-label="Increase">+</button>
            </div>
            <button className="add" onClick={handleAddToCart} style={{ flex: 1 }}>
              {added ? `Added to Bag ✓ (${quantity} × ${selectedSize})` : 'Add to Bag'}
            </button>
          </div>

          {/* Garment Meta & Specs */}
          <div className="meta">
            <div><b>SKU:</b> PC-{1000 + product.id}</div>
            <div><b>Availability:</b> <span style={{ color: 'var(--accent-sage)', fontWeight: 600 }}>● In stock (Ready to ship)</span></div>
            <div><b>Care:</b> Machine wash cold inside out, hang dry recommended</div>
            <div><b>Shipping:</b> Free express delivery on orders over GH₵500</div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <div className="rel">
        <h2>Complete the Look</h2>
        <div className="ul"></div>
        <div className="grid" style={{ marginBottom: 0 }}>
          {relatedProducts.map(p => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </div>
    </main>
  )
}
