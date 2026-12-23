// Production apparel catalog starts completely empty - all products are fetched live from Hostinger MySQL
export const initialProducts = []

const PRODUCTS_STORAGE_KEY = 'panda_products_mysql_v1'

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
    localStorage.removeItem('tooloud_products_mysql_v3')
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
      <path d="M28 16 L12 27 L17 48 L25 44 L25 70 L55 70 L55 44 L63 48 L68 27 L52 16 L46 21 L40 23 L34 21 Z" fill="#e5e7eb" stroke="#111827" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="40" y1="23" x2="40" y2="70" stroke="#c85a32" stroke-width="2.2"/>
      <path d="M31 16 L34 24 L40 23 L46 24 L49 16" fill="none" stroke="#111827" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="29" y1="48" x2="36" y2="48" stroke="#1f2937" stroke-width="2" stroke-linecap="round"/>
      <line x1="44" y1="48" x2="51" y2="48" stroke="#1f2937" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'pants',
    name: 'Pants & Joggers',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <path d="M24 14 L56 14 L58 68 L44 68 L40 36 L36 68 L22 68 Z" fill="#374151" stroke="#111827" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="24" y1="22" x2="56" y2="22" stroke="#111827" stroke-width="2"/>
      <path d="M38 18 L36 27 M42 18 L44 27" stroke="#c85a32" stroke-width="2" stroke-linecap="round"/>
      <line x1="22" y1="63" x2="36" y2="63" stroke="#111827" stroke-width="2"/>
      <line x1="44" y1="63" x2="58" y2="63" stroke="#111827" stroke-width="2"/>
    </svg>`
  },
  {
    id: 'shorts',
    name: 'Shorts',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <path d="M22 18 L58 18 L63 56 L44 58 L40 42 L36 58 L17 56 Z" fill="#f1f5f9" stroke="#1f2937" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="22" y1="26" x2="58" y2="26" stroke="#1f2937" stroke-width="2"/>
      <path d="M38 22 L36 31 M42 22 L44 31" stroke="#c85a32" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'caps',
    name: 'Caps & Headwear',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <path d="M18 46 C18 28 30 20 42 20 C54 20 62 28 62 44 L18 46 Z" fill="#1f2937" stroke="#111827" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M16 46 C30 43 52 44 68 51 C62 56 44 56 18 52 C15 51 14 48 16 46 Z" fill="#c85a32" stroke="#111827" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="41" cy="19" r="3" fill="#111827"/>
      <path d="M40 20 C36 28 35 36 36 44" stroke="#4b5563" stroke-width="1.6" fill="none"/>
    </svg>`
  },
  {
    id: 'footwear',
    name: 'Sneakers & Footwear',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <path d="M14 48 L16 32 L26 30 L34 38 L52 42 C60 44 66 49 66 55 L14 55 Z" fill="#f8fafc" stroke="#111827" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M14 55 L66 55 L65 61 L14 61 Z" fill="#e5e7eb" stroke="#111827" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M32 39 L40 35 M37 42 L45 38" stroke="#c85a32" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M22 48 L36 48" stroke="#111827" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'accessories',
    name: 'Bags & Accessories',
    svg: `<svg width="80" height="80" viewBox="0 0 80 80">
      <rect x="20" y="28" width="40" height="38" rx="6" fill="#2d3748" stroke="#111827" stroke-width="2.4"/>
      <path d="M30 28 L30 21 C30 16 50 16 50 21 L50 28" fill="none" stroke="#111827" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="26" y="42" width="28" height="16" rx="3" fill="#1f2937" stroke="#111827" stroke-width="1.8"/>
      <line x1="20" y1="36" x2="60" y2="36" stroke="#c85a32" stroke-width="2.2"/>
    </svg>`
  }
]
