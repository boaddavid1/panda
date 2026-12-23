const CART_KEY = 'panda_cart_v1'

// Clear any old mock cart sessions
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem('tooloud_cart_v4')
    localStorage.removeItem('tooloud_cart_v3')
    localStorage.removeItem('tooloud_cart_v2')
    localStorage.removeItem('tooloud_cart_v1')
  } catch {}
}

export function getCartItems() {
  try {
    const data = localStorage.getItem(CART_KEY)
    if (!data) return []
    const parsed = JSON.parse(data)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export function saveCartItems(items) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items || []))
    window.dispatchEvent(new Event('cart_updated'))
  } catch (e) {
    console.error('Failed to save cart', e)
  }
}

export function addItemToCart(product, quantity = 1, size = 'M', color = null) {
  const current = getCartItems()
  const cleanPrice = typeof product.price === 'number'
    ? product.price
    : parseFloat(String(product.price).replace(/[^0-9.]/g, '')) || 0

  const resolvedColor = color || (product.colors && product.colors.length > 0 ? product.colors[0] : null)

  const existingIndex = current.findIndex(item =>
    item.id === product.id &&
    item.size === size &&
    (resolvedColor ? item.color === resolvedColor : true)
  )

  if (existingIndex > -1) {
    current[existingIndex].quantity += quantity
  } else {
    current.push({
      id: product.id,
      name: product.name,
      price: cleanPrice,
      priceStr: product.price,
      oldPrice: product.oldPrice || '',
      quantity,
      size,
      color: resolvedColor,
      svg: (product.images && product.images[0]) || product.svg || '',
      image: (product.images && product.images[0]) || product.svg || '',
      images: product.images || (product.svg ? [product.svg] : []),
      sku: `PC-${1000 + product.id}`
    })
  }
  saveCartItems(current)
}

export function updateItemQuantity(id, quantity, size = null, color = null) {
  let current = getCartItems()
  const matches = (item) => (
    item.id === id &&
    (!size || item.size === size) &&
    (!color || item.color === color)
  )

  if (quantity <= 0) {
    current = current.filter(item => !matches(item))
  } else {
    current = current.map(item => {
      if (matches(item)) {
        return { ...item, quantity }
      }
      return item
    })
  }
  saveCartItems(current)
}

export function removeItemFromCart(id, size = null, color = null) {
  const matches = (item) => (
    item.id === id &&
    (!size || item.size === size) &&
    (!color || item.color === color)
  )
  const current = getCartItems().filter(item => !matches(item))
  saveCartItems(current)
}

export function clearCartItems() {
  saveCartItems([])
}
