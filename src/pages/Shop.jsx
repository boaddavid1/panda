import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getStoredProducts, categories } from '../data/products'
import Banner from '../components/Banner'

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCat = searchParams.get('category') || 'all'
  const [selectedCategory, setSelectedCategory] = useState(initialCat)
  const [searchQuery, setSearchQuery] = useState('')
  const [productList, setProductList] = useState(getStoredProducts())

  useEffect(() => {
    const handleUpdate = () => setProductList(getStoredProducts())
    window.addEventListener('products_updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('products_updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  useEffect(() => {
    const cat = searchParams.get('category')
    if (cat && categories.some(c => c.id === cat)) {
      setSelectedCategory(cat)
    }
  }, [searchParams])

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId)
    if (catId === 'all') {
      searchParams.delete('category')
    } else {
      searchParams.set('category', catId)
    }
    setSearchParams(searchParams)
  }

  const filteredProducts = productList.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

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
    <>
      <Banner
        title="Apparel Collection"
        subtitle="Discover our collection of modern streetwear and timeless apparel"
      />
      <main className="wrap" style={{ minHeight: '60vh' }}>
        <p style={{ color: 'var(--mute)', marginBottom: '32px' }}>
          Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
        </p>

        <div className="shop-layout">
          {/* Sidebar Filters */}
          <aside>
            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', color: 'var(--ink)' }}>Search</h3>
              <input
                type="text"
                placeholder="Search apparel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--radius-sm)',
                  background: '#ffffff',
                  color: 'var(--ink)',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'var(--transition)'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--highlight)'
                  e.target.style.boxShadow = '0 0 0 3px rgba(200,90,50,0.1)'
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--line)'
                  e.target.style.boxShadow = 'none'
                }}
              />
            </div>

            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', color: 'var(--ink)' }}>Categories</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  onClick={() => handleCategoryChange('all')}
                  style={{
                    padding: '8px 12px',
                    border: 'none',
                    background: selectedCategory === 'all' ? 'var(--highlight-light)' : 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '14px',
                    color: selectedCategory === 'all' ? 'var(--highlight)' : 'var(--mute)',
                    fontWeight: selectedCategory === 'all' ? 700 : 500,
                    borderRadius: 'var(--radius-sm)',
                    borderLeft: selectedCategory === 'all' ? '3px solid var(--highlight)' : '3px solid transparent',
                    transition: 'var(--transition)'
                  }}
                >
                  All Apparel ({productList.length})
                </button>
                {categories.map(cat => {
                  const count = productList.filter(p => p.category === cat.id).length
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryChange(cat.id)}
                      style={{
                        padding: '8px 12px',
                        border: 'none',
                        background: selectedCategory === cat.id ? 'var(--highlight-light)' : 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontSize: '14px',
                        color: selectedCategory === cat.id ? 'var(--highlight)' : 'var(--mute)',
                        fontWeight: selectedCategory === cat.id ? 700 : 500,
                        borderRadius: 'var(--radius-sm)',
                        borderLeft: selectedCategory === cat.id ? '3px solid var(--highlight)' : '3px solid transparent',
                        transition: 'var(--transition)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <span>{cat.name}</span>
                      <small style={{ opacity: 0.6, fontSize: '12px' }}>({count})</small>
                    </button>
                  )
                })}
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div>
            {filteredProducts.length > 0 ? (
              <div className="grid">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                background: '#ffffff',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--line)'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>👕</div>
                <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px', color: 'var(--ink)' }}>No apparel found</h3>
                <p style={{ color: 'var(--mute)' }}>Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
