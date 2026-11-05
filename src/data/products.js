// Production apparel catalog starts completely empty - all products are fetched live from Hostinger MySQL
export const initialProducts = []

const PRODUCTS_STORAGE_KEY = 'tooloud_products_mysql_v3'

let memoryProducts = null
let pendingFetch = null

// Fetch products live from MySQL backend
export async function fetchProductsFromDB() {
  if (pendingFetch) return pendingFetch

  pendingFetch = (async () => {
    try {
      const res = await fetch('/api/products')
      if (res.ok) {
        const liveProducts = await res.json()
        if (Array.isArray(liveProducts)) {
          memoryProducts = liveProducts
          try {
            localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(liveProducts))
          } catch {}
          window.dispatchEvent(new Event('products_updated'))
          return liveProducts
        }
      }
    } catch (err) {
      console.warn('Could not fetch products from MySQL backend, using cache/fallback:', err.message)
    } finally {
      pendingFetch = null
    }
    return getStoredProducts()
  })()

  return pendingFetch
}

// Initial bootstrap fetch and legacy mock cache evictions
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem('tooloud_products_v2')
    localStorage.removeItem('tooloud_products_v1')
    localStorage.removeItem('tooloud_products_mysql_v1')
    localStorage.removeItem('tooloud_products_mysql_v2')
  } catch {}
  fetchProductsFromDB().catch(() => {})
}

export function getStoredProducts() {
  if (memoryProducts !== null && Array.isArray(memoryProducts)) {
    return memoryProducts
  }
  try {
    const data = localStorage.getItem(PRODUCTS_STORAGE_KEY)
    if (data !== null) {
      const parsed = JSON.parse(data)
      if (Array.isArray(parsed)) {
        memoryProducts = parsed
        return parsed
      }
    }
  } catch (e) {
    console.error('Failed to read products from cache', e)
  }
  return initialProducts
}

export function saveStoredProducts(newProducts) {
  try {
    memoryProducts = newProducts
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(newProducts))
    window.dispatchEvent(new Event('products_updated'))
    window.dispatchEvent(new Event('storage'))
  } catch (e) {
    console.error('Failed to save products to cache', e)
  }
}

// Create product in MySQL
export async function createProductInDB(productData) {
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    })
    if (res.ok) {
      const created = await res.json()
      await fetchProductsFromDB()
      return created
    }
  } catch (err) {
    console.error('Error creating product in MySQL:', err)
  }
  // Fallback to local save
  const current = getStoredProducts()
  const newId = current.length > 0 ? Math.max(...current.map(p => p.id)) + 1 : 1
  const fallback = { ...productData, id: newId }
  saveStoredProducts([fallback, ...current])
  return fallback
}

// Update product in MySQL
export async function updateProductInDB(id, productData) {
  try {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    })
    if (res.ok) {
      const updated = await res.json()
      await fetchProductsFromDB()
      return updated
    }
  } catch (err) {
    console.error('Error updating product in MySQL:', err)
  }
  // Fallback
  const current = getStoredProducts()
  const updatedList = current.map(p => p.id === id ? { ...p, ...productData } : p)
  saveStoredProducts(updatedList)
  return productData
}

// Delete product in MySQL
export async function deleteProductFromDB(id) {
  try {
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE'
    })
    if (res.ok) {
      await fetchProductsFromDB()
      return true
    }
  } catch (err) {
    console.error('Error deleting product in MySQL:', err)
  }
  // Fallback
  const current = getStoredProducts()
  saveStoredProducts(current.filter(p => p.id !== id))
  return true
}

// Dynamic proxy so any direct access to `products` always fetches latest data
export const products = new Proxy([], {
  get(target, prop) {
    const current = getStoredProducts()
    if (prop === 'length') return current.length
    if (prop === Symbol.iterator) return current[Symbol.iterator].bind(current)
    if (typeof current[prop] === 'function') {
      return current[prop].bind(current)
    }
    return current[prop]
  }
})

export const categories = [
  {
    id: 'tees',
    name: 'T-Shirts & Tops',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <path d="M26 18 L12 28 L18 42 L25 36 L25 70 L55 70 L55 36 L62 42 L68 28 L54 18 C48 23 32 23 26 18 Z" fill="#f8fafc" stroke="#1f2937" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M32 18 C34 22 46 22 48 18" stroke="#c85a32" stroke-width="2" fill="none"/>
    </svg>`
  },
  {
    id: 'hoodies',
    name: 'Hoodies & Sweats',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <path d="M27 22 L12 32 L18 48 L26 42 L26 72 L54 72 L54 42 L62 48 L68 32 L53 22" fill="#2d3748" stroke="#111827" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M27 22 C27 10 53 10 53 22 C53 28 47 30 40 30 C33 30 27 28 27 22 Z" fill="#1f2937" stroke="#111827" stroke-width="2"/>
      <path d="M31 52 L34 47 L46 47 L49 52 L49 65 L31 65 Z" fill="#1a202c" stroke="#111827" stroke-width="1.8"/>
    </svg>`
  },
  {
    id: 'jackets',
    name: 'Jackets & Outerwear',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <path d="M30 18 C35 21 45 21 50 18" stroke="#c85a32" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M28 20 L12 32 L19 48 L27 42 L27 72 L53 72 L53 42 L61 48 L68 32 L52 20 Z" fill="#334155" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M40 21 V72" stroke="#d97706" stroke-width="1.8" stroke-dasharray="2 1.5"/>
    </svg>`
  },
  {
    id: 'pants',
    name: 'Pants & Denim',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <rect x="25" y="14" width="30" height="6" rx="2" fill="#1e3a5f" stroke="#0f172a" stroke-width="2"/>
      <path d="M26 20 L20 74 L37 74 L40 44 L43 74 L60 74 L54 20 Z" fill="#254774" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M40 20 V38" stroke="#d97706" stroke-width="1.6"/>
    </svg>`
  },
  {
    id: 'accessories',
    name: 'Caps & Accessories',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <path d="M22 46 C20 24 60 24 58 46 Z" fill="#c85a32" stroke="#1e293b" stroke-width="2.4"/>
      <rect x="18" y="44" width="44" height="15" rx="3" fill="#b44b25" stroke="#1e293b" stroke-width="2.4"/>
      <rect x="35" y="47" width="10" height="8" rx="1.5" fill="#1e293b"/>
      <text x="37" y="53" font-size="5" fill="#ffffff" font-family="sans-serif" font-weight="bold">TL</text>
    </svg>`
  }
]
