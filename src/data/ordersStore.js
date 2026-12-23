const ORDERS_KEY = 'panda_orders_mysql_v1'

// In-memory cache synced with MySQL
let memoryOrders = []
let pendingOrdersFetch = null

// Fetch live orders from MySQL backend
export async function fetchOrdersFromDB() {
  if (pendingOrdersFetch) return pendingOrdersFetch

  pendingOrdersFetch = (async () => {
    try {
      const res = await fetch('/api/orders')
      if (res.ok) {
        const liveOrders = await res.json()
        if (Array.isArray(liveOrders)) {
          memoryOrders = liveOrders
          localStorage.setItem(ORDERS_KEY, JSON.stringify(liveOrders))
          window.dispatchEvent(new Event('orders_updated'))
          return liveOrders
        }
      }
    } catch (err) {
      console.warn('Could not fetch orders from MySQL backend, falling back to cache:', err.message)
    } finally {
      pendingOrdersFetch = null
    }
    return getStoredOrders()
  })()

  return pendingOrdersFetch
}

// Initial bootstrap fetch
if (typeof window !== 'undefined') {
  // Clear any old mock orders from previous localStorage keys
  try {
    localStorage.removeItem('tooloud_orders_v2')
    localStorage.removeItem('tooloud_orders_v1')
    localStorage.removeItem('tooloud_orders_mysql_v1')
    localStorage.removeItem('tooloud_orders_mysql_v2')
  } catch {}

  fetchOrdersFromDB().catch(() => {})
}

export function getStoredOrders() {
  if (memoryOrders.length > 0) return memoryOrders
  try {
    const raw = localStorage.getItem(ORDERS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        memoryOrders = parsed
        return parsed
      }
    }
  } catch {
    // If parse fails, return empty list
  }
  return memoryOrders
}

export function saveStoredOrders(orders) {
  try {
    memoryOrders = orders
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
    window.dispatchEvent(new Event('orders_updated'))
  } catch (e) {
    console.error('Failed to save orders to cache:', e)
  }
}

// Create new customer order (persisted to MySQL)
export function createOrder({
  customer,
  payment,
  shipping,
  items,
  subtotal,
  discountAmount = 0,
  shippingCost = 0,
  tax = 0,
  total
}) {
  const currentOrders = getStoredOrders()
  const randomSuffix = Math.floor(10000 + Math.random() * 90000)
  const orderId = `PC-${randomSuffix}`

  const now = new Date()
  const dateFormatted = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }) + ', ' + now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })

  // Format and preserve full product details including image
  const preparedItems = (items || []).map(item => ({
    id: item.id,
    name: item.name,
    sku: item.sku || `PC-${1000 + item.id}`,
    price: typeof item.price === 'number' ? item.price : parseFloat(String(item.price).replace(/[^0-9.]/g, '')) || 0,
    priceStr: item.priceStr || (typeof item.price === 'number' ? `GH₵${item.price.toFixed(2)}` : item.price),
    size: item.size || 'M',
    color: item.color || 'Standard',
    quantity: item.quantity || 1,
    image: item.image || item.svg || '',
    images: item.images || [item.image || item.svg || ''],
    itemTotal: (typeof item.price === 'number' ? item.price : parseFloat(String(item.price).replace(/[^0-9.]/g, '')) || 0) * (item.quantity || 1)
  }))

  const newOrder = {
    id: orderId,
    date: dateFormatted,
    status: 'Processing',
    customer: {
      fullName: customer.fullName || '',
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
      city: customer.city || 'Accra',
      region: customer.region || 'Greater Accra',
      postalCode: customer.postalCode || '',
      notes: customer.notes || ''
    },
    payment: {
      method: payment.method || 'card',
      momoNetwork: payment.momoNetwork || '',
      momoNumber: payment.momoNumber || '',
      cardLast4: payment.cardNumber ? payment.cardNumber.slice(-4) : '9012'
    },
    shipping: {
      method: shipping.method || 'standard',
      speed: shipping.method === 'express' ? '1–2 Business Days' : '3–5 Business Days',
      cost: shippingCost
    },
    items: preparedItems,
    subtotal: Number(subtotal || 0),
    discountAmount: Number(discountAmount || 0),
    shippingCost: Number(shippingCost || 0),
    tax: Number(tax || 0),
    total: typeof total === 'number' ? total : parseFloat(total) || 0
  }

  // Optimistically save locally
  const updated = [newOrder, ...currentOrders]
  saveStoredOrders(updated)

  // Asynchronously persist to MySQL database
  fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newOrder)
  })
    .then(res => {
      if (!res.ok) console.error('Failed to persist order to MySQL:', res.statusText)
      return res.json()
    })
    .catch(err => console.error('Error saving order to MySQL:', err))

  return newOrder
}

// Update order status (persisted to MySQL)
export function updateOrderStatus(orderId, newStatus) {
  const currentOrders = getStoredOrders()
  const updated = currentOrders.map(order => {
    if (order.id === orderId) {
      return { ...order, status: newStatus }
    }
    return order
  })
  saveStoredOrders(updated)

  // Persist update to MySQL
  fetch(`/api/orders/${orderId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: newStatus })
  }).catch(err => console.error('Error updating order status in MySQL:', err))

  return updated
}

// Delete order (persisted to MySQL)
export function deleteOrder(orderId) {
  const currentOrders = getStoredOrders()
  const updated = currentOrders.filter(order => order.id !== orderId)
  saveStoredOrders(updated)

  // Persist delete to MySQL
  fetch(`/api/orders/${orderId}`, {
    method: 'DELETE'
  }).catch(err => console.error('Error deleting order in MySQL:', err))

  return updated
}
