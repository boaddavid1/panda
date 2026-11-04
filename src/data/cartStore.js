import { getStoredProducts } from './products'

const CART_KEY = 'tooloud_cart_v3' // v3 for Ghana Cedis (GH₵)

function getDefaultInitialCart() {
  const currentProducts = getStoredProducts()
  const p1 = currentProducts[0] || {}
  const p2 = currentProducts[1] || {}
  return [
    {
      id: p1.id ?? 0,
      name: p1.name || 'Heavyweight Boxy Tee',
      price: typeof p1.price === 'number' ? p1.price : (parseFloat(String(p1.price || '45').replace(/[^0-9.]/g, '')) || 45),
      priceStr: p1.price || 'GH₵45.00',
      oldPrice: p1.oldPrice || 'GH₵55.00',
      quantity: 1,
      size: 'L',
      image: (p1.images && p1.images[0]) || p1.svg || '',
      svg: (p1.images && p1.images[0]) || p1.svg || '',
      images: p1.images || (p1.svg ? [p1.svg] : []),
      sku: `TL-${1000 + (p1.id ?? 0)}`
    },
    {
      id: p2.id ?? 1,
      name: p2.name || 'Oversized Fleece Hoodie',
      price: typeof p2.price === 'number' ? p2.price : (parseFloat(String(p2.price || '85').replace(/[^0-9.]/g, '')) || 85),
      priceStr: p2.price || 'GH₵85.00',
      oldPrice: p2.oldPrice || 'GH₵110.00',
      quantity: 1,
      size: 'XL',
      image: (p2.images && p2.images[0]) || p2.svg || '',
      svg: (p2.images && p2.images[0]) || p2.svg || '',
      images: p2.images || (p2.svg ? [p2.svg] : []),
      sku: `TL-${1000 + (p2.id ?? 1)}`
    }
  ]
}

export function getCartItems() {
  try {
    const data = localStorage.getItem(CART_KEY)
    if (!data) {
      const initial = getDefaultInitialCart()
      localStorage.setItem(CART_KEY, JSON.stringify(initial))
      return initial
    }
    const parsed = JSON.parse(data)
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return []
    }
    return parsed
  } catch {
    return getDefaultInitialCart()
  }
}

export function saveCartItems(items) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items))
    window.dispatchEvent(new Event('cart_updated'))
  } catch (e) {
    console.error('Failed to save cart', e)
  }
}

export function addItemToCart(product, quantity = 1, size = 'M', color = null) {
  const current = getCartItems()
  const cleanPrice = typeof product.price === 'number'
    ? product.price
    : parseFloat(String(product.price).replace(/[^0-9.]/g, '')) || 45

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
      svg: (product.images && product.images[0]) || product.svg,
      image: (product.images && product.images[0]) || product.svg,
      images: product.images || (product.svg ? [product.svg] : []),
      sku: `TL-${1000 + product.id}`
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
