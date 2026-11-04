export const initialProducts = [
  {
    id: 0,
    name: 'Heavyweight Boxy Tee',
    category: 'tees',
    tag: 'NEW',
    discount: 18,
    oldPrice: 'GH₵55.00',
    price: 'GH₵45.00',
    price2: '',
    timer: true,
    description: 'Crafted from 100% combed ringspun cotton at a substantial 280 GSM. Features dropped shoulders, a relaxed boxy drape, and a dense 1.25" bound ribbed collar that holds its shape wash after wash.',
    colors: ['Off-White', 'Washed Black', 'Terracotta'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M34 20 L16 32 L24 48 L33 42 L33 82 L67 82 L67 42 L76 48 L84 32 L66 20 C58 26 42 26 34 20 Z" fill="#f8fafc" stroke="#1f2937" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M40 20 C43 25 57 25 60 20" stroke="#c85a32" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M33 42 L24 48 M67 42 L76 48" stroke="#1f2937" stroke-width="1.8"/>
        <path d="M33 78 L67 78" stroke="#e2e8f0" stroke-width="1.6"/>
        <rect x="42" y="38" width="16" height="18" rx="2" fill="#c85a32" opacity="0.9"/>
        <path d="M46 45 H54 M46 49 H52" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M34 20 L16 32 L24 48 L33 42 L33 82 L67 82 L67 42 L76 48 L84 32 L66 20 C58 22 42 22 34 20 Z" fill="#f1f5f9" stroke="#1f2937" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M34 20 C42 22 58 22 66 20" stroke="#1f2937" stroke-width="2.2" fill="none"/>
        <path d="M50 21 V82" stroke="#e2e8f0" stroke-width="1.5" stroke-dasharray="3 3"/>
        <rect x="44" y="26" width="12" height="6" rx="1" fill="#1f2937"/>
        <text x="46" y="30.5" font-size="3.5" fill="#ffffff" font-family="sans-serif" font-weight="bold">TL-26</text>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="20" y="20" width="60" height="60" rx="8" fill="#f8fafc" stroke="#1f2937" stroke-width="2"/>
        <path d="M20 38 H80" stroke="#c85a32" stroke-width="3"/>
        <rect x="36" y="46" width="28" height="20" rx="2" fill="#c85a32"/>
        <text x="40" y="58" font-size="6" fill="#ffffff" font-family="sans-serif" font-weight="bold">280 GSM</text>
        <circle cx="50" cy="74" r="3" fill="#1f2937"/>
      </svg>`
    ],
    get svg() { return this.images[0] }
  },
  {
    id: 1,
    name: 'Oversized Fleece Hoodie',
    category: 'hoodies',
    tag: 'HOT',
    discount: 22,
    oldPrice: 'GH₵110.00',
    price: 'GH₵85.00',
    price2: '',
    timer: false,
    description: 'Ultra-heavy 450 GSM organic French terry cotton. Double-layered crossover hood without drawstrings for a modern aesthetic, deep kangaroo front pocket, and robust 2x2 ribbed cuffs.',
    colors: ['Washed Black', 'Vintage Olive', 'Charcoal'],
    sizes: ['S', 'M', 'L', 'XL'],
    images: [
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M34 24 L14 36 L22 56 L32 48 L32 84 L68 84 L68 48 L78 56 L86 36 L66 24" fill="#2d3748" stroke="#111827" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M34 24 C34 11 66 11 66 24 C66 32 58 34 50 34 C42 34 34 32 34 24 Z" fill="#1f2937" stroke="#111827" stroke-width="2.2"/>
        <path d="M38 60 L42 54 L58 54 L62 60 L62 76 L38 76 Z" fill="#1a202c" stroke="#111827" stroke-width="2" stroke-linejoin="round"/>
        <path d="M46 34 V44 M54 34 V42" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
        <path d="M32 80 H68" stroke="#111827" stroke-width="2.5"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M34 24 L14 36 L22 56 L32 48 L32 84 L68 84 L68 48 L78 56 L86 36 L66 24" fill="#1f242d" stroke="#111827" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M32 16 C32 8 68 8 68 16 L64 36 C56 40 44 40 36 36 Z" fill="#2d3748" stroke="#111827" stroke-width="2.2"/>
        <path d="M50 36 V84" stroke="#111827" stroke-width="1.8" stroke-dasharray="4 2"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="22" y="22" width="56" height="56" rx="6" fill="#1f2937" stroke="#111827" stroke-width="2"/>
        <path d="M30 46 L38 38 L62 38 L70 46 L70 66 L30 66 Z" fill="#2d3748" stroke="#111827" stroke-width="2"/>
        <text x="36" y="56" font-size="5" fill="#e2e8f0" font-family="sans-serif" font-weight="bold">450 GSM</text>
      </svg>`
    ],
    get svg() { return this.images[0] }
  },
  {
    id: 2,
    name: 'Vintage Utility Bomber',
    category: 'jackets',
    tag: 'HOT',
    discount: 22,
    oldPrice: 'GH₵180.00',
    price: 'GH₵140.00',
    price2: '',
    timer: false,
    description: 'Water-resistant coated nylon twill shell lined with diamond-quilted thermal insulation. Antique brass two-way front zipper, signature utility arm pocket, and storm-proof elasticized rib trims.',
    colors: ['Sage Slate', 'Midnight Ink'],
    sizes: ['M', 'L', 'XL'],
    images: [
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M38 20 C44 24 56 24 62 20" stroke="#c85a32" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M36 22 L15 36 L24 56 L33 48 L33 82 L67 82 L67 48 L76 56 L85 36 L64 22 Z" fill="#334155" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M50 24 V82" stroke="#d97706" stroke-width="2.2" stroke-dasharray="2 1.5"/>
        <rect x="36" y="56" width="10" height="12" rx="2" fill="#1e293b" stroke="#0f172a" stroke-width="1.6"/>
        <rect x="54" y="56" width="10" height="12" rx="2" fill="#1e293b" stroke="#0f172a" stroke-width="1.6"/>
        <rect x="19" y="42" width="7" height="10" rx="1.5" fill="#c85a32" stroke="#0f172a" stroke-width="1.5"/>
        <path d="M33 78 H67" stroke="#c85a32" stroke-width="3"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M36 22 L15 36 L24 56 L33 48 L33 82 L67 82 L67 48 L76 56 L85 36 L64 22 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M38 20 C44 23 56 23 62 20" stroke="#c85a32" stroke-width="3" stroke-linecap="round"/>
        <path d="M36 38 H64 M34 52 H66" stroke="#334155" stroke-width="1.5" stroke-dasharray="3 3"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="24" y="24" width="52" height="52" rx="4" fill="#334155" stroke="#0f172a" stroke-width="2"/>
        <rect x="34" y="34" width="20" height="28" rx="2" fill="#1e293b" stroke="#0f172a" stroke-width="1.6"/>
        <path d="M44 34 V62" stroke="#d97706" stroke-width="2" stroke-dasharray="2 1.5"/>
        <rect x="58" y="38" width="6" height="14" fill="#c85a32"/>
      </svg>`
    ],
    get svg() { return this.images[0] }
  },
  {
    id: 3,
    name: 'Pleated Relaxed Trousers',
    category: 'pants',
    tag: '',
    discount: 0,
    oldPrice: '',
    price: 'GH₵78.00',
    price2: 'GH₵90.00',
    timer: false,
    description: 'Tailored with a high-rise waist and double inverted front pleats that fall into a wide, relaxed silhouette. Spun from a midweight wool-blend twill with natural stretch and wrinkle resistance.',
    colors: ['Charcoal Grey', 'Warm Taupe', 'Navy'],
    sizes: ['30', '32', '34', '36'],
    images: [
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="31" y="15" width="38" height="7" rx="2" fill="#475569" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M32 22 L25 85 L46 85 L50 48 L54 85 L75 85 L68 22 Z" fill="#64748b" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M38 32 V82 M62 32 V82" stroke="#cbd5e1" stroke-width="1.6" stroke-dasharray="4 2"/>
        <path d="M33 28 L41 38 M67 28 L59 38" stroke="#1e293b" stroke-width="2"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="31" y="15" width="38" height="7" rx="2" fill="#334155" stroke="#1e293b" stroke-width="2.2"/>
        <path d="M32 22 L25 85 L46 85 L50 48 L54 85 L75 85 L68 22 Z" fill="#475569" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
        <rect x="37" y="27" width="10" height="6" rx="1" fill="#1e293b"/>
        <rect x="53" y="27" width="10" height="6" rx="1" fill="#1e293b"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="22" y="22" width="56" height="56" rx="4" fill="#64748b" stroke="#1e293b" stroke-width="2"/>
        <path d="M40 22 V78 M60 22 V78" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 2"/>
        <text x="32" y="54" font-size="6" fill="#ffffff" font-family="sans-serif" font-weight="bold">PLEAT</text>
      </svg>`
    ],
    get svg() { return this.images[0] }
  },
  {
    id: 4,
    name: 'Minimalist Wool Cap',
    category: 'accessories',
    tag: '',
    discount: 24,
    oldPrice: 'GH₵42.00',
    price: 'GH₵32.00',
    price2: '',
    timer: false,
    description: '100% Merino wool ribbed knit with an adjustable fold-over cuff and signature woven brand label. Breathable, itch-free, and thermo-regulating for year-round everyday wear.',
    colors: ['Rust Terracotta', 'Heather Slate', 'Jet Black'],
    sizes: ['One Size'],
    images: [
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M26 56 C24 28 76 28 74 56 Z" fill="#c85a32" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="22" y="54" width="56" height="18" rx="4" fill="#b44b25" stroke="#1e293b" stroke-width="2.6"/>
        <path d="M29 55 V71 M37 55 V71 M45 55 V71 M55 55 V71 M63 55 V71 M71 55 V71" stroke="#8c3314" stroke-width="1.6"/>
        <rect x="44" y="58" width="12" height="9" rx="1.5" fill="#1e293b"/>
        <text x="46" y="65" font-size="5.5" fill="#ffffff" font-family="sans-serif" font-weight="bold">TL</text>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M26 56 C24 28 76 28 74 56 Z" fill="#9a3412" stroke="#1e293b" stroke-width="2.6"/>
        <rect x="22" y="54" width="56" height="18" rx="4" fill="#7c2d12" stroke="#1e293b" stroke-width="2.6"/>
        <path d="M50 30 V72" stroke="#1e293b" stroke-width="1.8" stroke-dasharray="3 2"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="25" y="30" width="50" height="40" rx="4" fill="#c85a32" stroke="#1e293b" stroke-width="2"/>
        <rect x="36" y="42" width="28" height="16" rx="2" fill="#1e293b"/>
        <text x="40" y="53" font-size="6" fill="#ffffff" font-family="sans-serif" font-weight="bold">100%</text>
        <text x="40" y="62" font-size="4" fill="#ffffff" font-family="sans-serif">MERINO</text>
      </svg>`
    ],
    get svg() { return this.images[0] }
  },
  {
    id: 5,
    name: 'Raw Denim Wide-Leg Jeans',
    category: 'pants',
    tag: 'HOT',
    discount: 24,
    oldPrice: 'GH₵125.00',
    price: 'GH₵95.00',
    price2: '',
    timer: false,
    description: 'Authentic 14oz Japanese selvedge raw indigo denim. Stiff initially, designed to break in and form unique honeycombs and whiskers conforming to your lifestyle over time.',
    colors: ['Raw Indigo', 'Stonewash Blue'],
    sizes: ['30', '32', '34', '36'],
    images: [
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="30" y="15" width="40" height="7" rx="2" fill="#1e3a5f" stroke="#0f172a" stroke-width="2.2"/>
        <path d="M31 22 L23 86 L46 86 L50 46 L54 86 L77 86 L69 22 Z" fill="#254774" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/>
        <circle cx="50" cy="18.5" r="2.2" fill="#d97706"/>
        <path d="M31 26 C37 27 41 33 42 38 M69 26 C63 27 59 33 58 38" stroke="#d97706" stroke-width="1.6" fill="none"/>
        <path d="M50 22 V44" stroke="#d97706" stroke-width="2"/>
        <path d="M23 82 H46 M54 82 H77" stroke="#d97706" stroke-width="1.6"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="30" y="15" width="40" height="7" rx="2" fill="#172e4d" stroke="#0f172a" stroke-width="2.2"/>
        <path d="M31 22 L23 86 L46 86 L50 46 L54 86 L77 86 L69 22 Z" fill="#1e3a5f" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M36 28 L44 38 M64 28 L56 38" stroke="#d97706" stroke-width="1.8"/>
        <rect x="34" y="32" width="12" height="14" rx="2" fill="#254774" stroke="#d97706" stroke-width="1.4"/>
        <rect x="54" y="32" width="12" height="14" rx="2" fill="#254774" stroke="#d97706" stroke-width="1.4"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="24" y="24" width="52" height="52" rx="4" fill="#254774" stroke="#0f172a" stroke-width="2"/>
        <path d="M24 50 H76" stroke="#ffffff" stroke-width="2"/>
        <path d="M24 50 H76" stroke="#ef4444" stroke-width="1.4" stroke-dasharray="3 2"/>
        <text x="30" y="66" font-size="5" fill="#d97706" font-family="sans-serif" font-weight="bold">SELVEDGE</text>
      </svg>`
    ],
    get svg() { return this.images[0] }
  },
  {
    id: 6,
    name: 'Canvas Crossbody Bag',
    category: 'accessories',
    tag: 'HOT',
    discount: 20,
    oldPrice: 'GH₵60.00',
    price: 'GH₵48.00',
    price2: '',
    timer: true,
    description: 'Heavy 18oz cotton duck canvas with reinforced bar-tack stitching and antique brass hardware. Features an internal 13" laptop sleeve and quick-release tactical shoulder buckle.',
    colors: ['Natural Canvas', 'Olive Drab', 'Ink Black'],
    sizes: ['One Size'],
    images: [
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M30 46 C30 16 70 16 70 46" stroke="#2d6a4f" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <rect x="25" y="44" width="50" height="42" rx="5" fill="#faf5ee" stroke="#1f2937" stroke-width="2.6"/>
        <path d="M25 56 H75" stroke="#1f2937" stroke-width="2.2"/>
        <rect x="33" y="62" width="34" height="20" rx="3" fill="#e8dfd3" stroke="#1f2937" stroke-width="2"/>
        <rect x="46" y="69" width="8" height="6" rx="1" fill="#c85a32"/>
        <circle cx="50" cy="50" r="2.5" fill="#d97706"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M30 46 C30 16 70 16 70 46" stroke="#1b4332" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <rect x="25" y="44" width="50" height="42" rx="5" fill="#f0eae0" stroke="#1f2937" stroke-width="2.6"/>
        <rect x="32" y="52" width="36" height="24" rx="2" fill="#ded5c5" stroke="#1f2937" stroke-width="1.8"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="22" y="22" width="56" height="56" rx="6" fill="#faf5ee" stroke="#1f2937" stroke-width="2"/>
        <circle cx="50" cy="46" r="10" fill="#d97706" stroke="#92400e" stroke-width="2"/>
        <text x="36" y="68" font-size="5" fill="#1f2937" font-family="sans-serif" font-weight="bold">18oz DUCK</text>
      </svg>`
    ],
    get svg() { return this.images[0] }
  },
  {
    id: 7,
    name: 'Chore Coat in Cotton Twill',
    category: 'jackets',
    tag: 'HOT',
    discount: 0,
    oldPrice: '',
    price: 'GH₵115.00',
    price2: 'GH₵135.00',
    timer: false,
    description: 'Inspired by traditional French workwear. Cut from durable 10oz cotton drill with triple-needle felled seams, reinforced patch pockets, and custom genuine horn buttons.',
    colors: ['Forest Sage', 'Workwear Tan', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL'],
    images: [
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M38 17 L50 28 L62 17 L58 13 L42 13 Z" fill="#2d6a4f" stroke="#143527" stroke-width="2.2"/>
        <path d="M36 19 L15 34 L24 56 L33 48 L33 84 L67 84 L67 48 L76 56 L85 34 L64 19 Z" fill="#3b7a5d" stroke="#143527" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M50 28 V84" stroke="#143527" stroke-width="2.2"/>
        <circle cx="50" cy="38" r="2.2" fill="#d97706"/>
        <circle cx="50" cy="52" r="2.2" fill="#d97706"/>
        <circle cx="50" cy="66" r="2.2" fill="#d97706"/>
        <rect x="36" y="36" width="9" height="11" rx="1.5" fill="#28533e" stroke="#143527" stroke-width="1.6"/>
        <rect x="36" y="60" width="11" height="14" rx="1.5" fill="#28533e" stroke="#143527" stroke-width="1.6"/>
        <rect x="53" y="60" width="11" height="14" rx="1.5" fill="#28533e" stroke="#143527" stroke-width="1.6"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <path d="M36 19 L15 34 L24 56 L33 48 L33 84 L67 84 L67 48 L76 56 L85 34 L64 19 Z" fill="#28533e" stroke="#143527" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M38 17 L50 23 L62 17 Z" fill="#2d6a4f" stroke="#143527" stroke-width="2"/>
        <path d="M50 24 V84" stroke="#143527" stroke-width="1.8" stroke-dasharray="4 2"/>
      </svg>`,
      `<svg width="100" height="100" viewBox="0 0 100 100">
        <rect x="24" y="24" width="52" height="52" rx="4" fill="#3b7a5d" stroke="#143527" stroke-width="2"/>
        <rect x="34" y="34" width="18" height="22" rx="2" fill="#28533e" stroke="#143527" stroke-width="1.6"/>
        <circle cx="43" cy="64" r="3" fill="#d97706"/>
        <text x="34" y="76" font-size="4.5" fill="#ffffff" font-family="sans-serif">HORN BUTTON</text>
      </svg>`
    ],
    get svg() { return this.images[0] }
  }
]

const PRODUCTS_STORAGE_KEY = 'tooloud_products_mysql_v1'

let memoryProducts = []
let isFetchingProducts = false

// Fetch products live from MySQL backend
export async function fetchProductsFromDB() {
  if (isFetchingProducts) return memoryProducts
  isFetchingProducts = true
  try {
    const res = await fetch('/api/products')
    if (res.ok) {
      const liveProducts = await res.json()
      if (Array.isArray(liveProducts) && liveProducts.length > 0) {
        memoryProducts = liveProducts
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(liveProducts))
        window.dispatchEvent(new Event('products_updated'))
        return liveProducts
      }
    }
  } catch (err) {
    console.warn('Could not fetch products from MySQL backend, using cache/fallback:', err.message)
  } finally {
    isFetchingProducts = false
  }
  return getStoredProducts()
}

// Initial bootstrap fetch
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem('tooloud_products_v2')
  } catch { }
  fetchProductsFromDB().catch(() => { })
}

export function getStoredProducts() {
  if (memoryProducts.length > 0) return memoryProducts
  try {
    const data = localStorage.getItem(PRODUCTS_STORAGE_KEY)
    if (data) {
      const parsed = JSON.parse(data)
      if (Array.isArray(parsed) && parsed.length > 0) {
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

// Dynamic proxy so any direct access to `products` always fetches latest admin data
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
