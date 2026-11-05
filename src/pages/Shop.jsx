import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getStoredProducts, categories, fetchProductsFromDB } from '../data/products'
import Banner from '../components/Banner'

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCat = searchParams.get('category') || 'all'
  const [selectedCategory, setSelectedCategory] = useState(initialCat)
  const [searchQuery, setSearchQuery] = useState('')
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
                padding: '60px 24px',
                background: '#ffffff',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--line)'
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
                  margin: '0 auto 16px',
                  color: 'var(--highlight)'
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: 'var(--ink)' }}>
                  {productList.length === 0 ? 'Catalog Currently Empty' : 'No garments match your filters'}
                </h3>
                <p style={{ color: 'var(--mute)', fontSize: '14px', maxWidth: '380px', margin: '0 auto 20px' }}>
                  {productList.length === 0
                    ? 'New inventory drop arriving shortly. Visit the Admin to add products.'
                    : 'Try clearing your search terms or selecting a different apparel category.'}
                </p>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  {(selectedCategory !== 'all' || searchQuery) && (
                    <button
                      onClick={() => { setSelectedCategory('all'); setSearchQuery('') }}
                      style={{
                        padding: '10px 18px',
                        background: 'var(--ink)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Reset Filters
                    </button>
                  )}
                  {productList.length === 0 && (
                    <Link
                      to="/admin/products"
                      style={{
                        padding: '10px 18px',
                        background: 'var(--ink)',
                        color: '#ffffff',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '13px',
                        fontWeight: 600,
                        textDecoration: 'none'
                      }}
                    >
                      Add Products in Admin →
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
