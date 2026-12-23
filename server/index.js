import express from 'express'
import cors from 'cors'
import mysql from 'mysql2/promise'

const app = express()
const PORT = process.env.PORT || 5000

// Database Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'srv1925.hstgr.io',
  user: process.env.DB_USER || 'u344535597_tooloud',
  password: process.env.DB_PASSWORD || 'Tooloud1234',
  database: process.env.DB_NAME || 'u344535597_tooloud',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10,
  idleTimeout: 30000,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
})

// Resilient query wrapper with automatic retry on remote socket reset
async function queryDB(sql, params = [], retries = 2) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await pool.query(sql, params)
    } catch (err) {
      const isRetryable =
        err.code === 'ECONNRESET' ||
        err.code === 'PROTOCOL_CONNECTION_LOST' ||
        err.code === 'ETIMEDOUT' ||
        err.code === 'EPIPE' ||
        err.fatal === true

      if (isRetryable && attempt < retries) {
        console.warn(`[MySQL] Connection reset (${err.code}). Retrying query (attempt ${attempt + 1}/${retries})...`)
        await new Promise(res => setTimeout(res, 300))
        continue
      }
      throw err
    }
  }
}

app.use(cors())
app.use(express.json({ limit: '20mb' }))

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const [result] = await queryDB('SELECT 1 as val')
    res.json({ status: 'ok', database: 'connected', time: new Date().toISOString() })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// ========================================================
// PRODUCTS API
// ========================================================

// GET /api/products
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await queryDB('SELECT * FROM products ORDER BY id DESC')
    const formatted = rows.map(r => ({
      id: r.id,
      name: r.name,
      category: r.category,
      price: r.price,
      oldPrice: r.old_price || '',
      discount: r.discount || 0,
      tag: r.tag || '',
      description: r.description || '',
      sizes: typeof r.sizes === 'string' ? JSON.parse(r.sizes || '[]') : (r.sizes || []),
      colors: typeof r.colors === 'string' ? JSON.parse(r.colors || '[]') : (r.colors || []),
      images: typeof r.images === 'string' ? JSON.parse(r.images || '[]') : (r.images || []),
      get svg() {
        return (this.images && this.images[0]) || ''
      }
    }))
    res.json(formatted)
  } catch (err) {
    console.error('Error fetching products:', err)
    res.status(500).json({ error: 'Failed to fetch products', details: err.message })
  }
})

// GET /api/products/:id
app.get('/api/products/:id', async (req, res) => {
  try {
    const [rows] = await queryDB('SELECT * FROM products WHERE id = ?', [req.params.id])
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' })
    }
    const r = rows[0]
    const product = {
      id: r.id,
      name: r.name,
      category: r.category,
      price: r.price,
      oldPrice: r.old_price || '',
      discount: r.discount || 0,
      tag: r.tag || '',
      description: r.description || '',
      sizes: typeof r.sizes === 'string' ? JSON.parse(r.sizes || '[]') : (r.sizes || []),
      colors: typeof r.colors === 'string' ? JSON.parse(r.colors || '[]') : (r.colors || []),
      images: typeof r.images === 'string' ? JSON.parse(r.images || '[]') : (r.images || [])
    }
    res.json(product)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product', details: err.message })
  }
})

// POST /api/products
app.post('/api/products', async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      oldPrice = '',
      discount = 0,
      tag = '',
      description = '',
      sizes = [],
      colors = [],
      images = []
    } = req.body

    if (!name || !price || !category) {
      return res.status(400).json({ error: 'Name, price, and category are required' })
    }

    const sizesJson = JSON.stringify(sizes)
    const colorsJson = JSON.stringify(colors)
    const imagesJson = JSON.stringify(images)

    const [result] = await queryDB(
      `INSERT INTO products (name, category, price, old_price, discount, tag, description, sizes, colors, images)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, category, price, oldPrice, discount, tag, description, sizesJson, colorsJson, imagesJson]
    )

    const newProduct = {
      id: result.insertId,
      name,
      category,
      price,
      oldPrice,
      discount,
      tag,
      description,
      sizes,
      colors,
      images
    }
    res.status(201).json(newProduct)
  } catch (err) {
    console.error('Error creating product:', err)
    res.status(500).json({ error: 'Failed to create product', details: err.message })
  }
})

// PUT /api/products/:id
app.put('/api/products/:id', async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      oldPrice = '',
      discount = 0,
      tag = '',
      description = '',
      sizes = [],
      colors = [],
      images = []
    } = req.body

    const sizesJson = JSON.stringify(sizes)
    const colorsJson = JSON.stringify(colors)
    const imagesJson = JSON.stringify(images)

    const [result] = await queryDB(
      `UPDATE products
       SET name = ?, category = ?, price = ?, old_price = ?, discount = ?, tag = ?, description = ?, sizes = ?, colors = ?, images = ?
       WHERE id = ?`,
      [name, category, price, oldPrice, discount, tag, description, sizesJson, colorsJson, imagesJson, req.params.id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' })
    }

    res.json({
      id: Number(req.params.id),
      name,
      category,
      price,
      oldPrice,
      discount,
      tag,
      description,
      sizes,
      colors,
      images
    })
  } catch (err) {
    console.error('Error updating product:', err)
    res.status(500).json({ error: 'Failed to update product', details: err.message })
  }
})

// DELETE /api/products/:id
app.delete('/api/products/:id', async (req, res) => {
  try {
    const [result] = await queryDB('DELETE FROM products WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' })
    }
    res.json({ success: true, message: `Product ${req.params.id} deleted` })
  } catch (err) {
    console.error('Error deleting product:', err)
    res.status(500).json({ error: 'Failed to delete product', details: err.message })
  }
})

// ========================================================
// ORDERS API
// ========================================================

// GET /api/orders
app.get('/api/orders', async (req, res) => {
  try {
    const [rows] = await queryDB('SELECT * FROM orders ORDER BY created_at DESC')
    const formatted = rows.map(r => ({
      id: r.id,
      date: r.order_date,
      status: r.status,
      customer: {
        fullName: r.customer_name,
        email: r.customer_email,
        phone: r.customer_phone,
        address: r.customer_address,
        city: r.customer_city,
        region: r.customer_region || 'Greater Accra',
        postalCode: r.customer_postal_code || '',
        notes: r.customer_notes || ''
      },
      payment: typeof r.payment_details === 'string' ? JSON.parse(r.payment_details || '{}') : (r.payment_details || { method: r.payment_method }),
      shipping: {
        method: r.shipping_method,
        speed: r.shipping_method === 'express' ? '1–2 Business Days' : '3–5 Business Days',
        cost: Number(r.shipping_cost || 0)
      },
      items: typeof r.items === 'string' ? JSON.parse(r.items || '[]') : (r.items || []),
      subtotal: Number(r.subtotal || 0),
      discountAmount: Number(r.discount_amount || 0),
      shippingCost: Number(r.shipping_cost || 0),
      tax: Number(r.tax || 0),
      total: Number(r.total || 0)
    }))
    res.json(formatted)
  } catch (err) {
    console.error('Error fetching orders:', err)
    res.status(500).json({ error: 'Failed to fetch orders', details: err.message })
  }
})

// POST /api/orders
app.post('/api/orders', async (req, res) => {
  try {
    const {
      id = `PC-${Math.floor(10000 + Math.random() * 90000)}`,
      date = new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      status = 'Processing',
      customer = {},
      payment = {},
      shipping = {},
      items = [],
      subtotal = 0,
      discountAmount = 0,
      shippingCost = 0,
      tax = 0,
      total = 0
    } = req.body

    const paymentDetailsJson = JSON.stringify(payment)
    const itemsJson = JSON.stringify(items)

    await queryDB(
      `INSERT INTO orders (
        id, order_date, status,
        customer_name, customer_email, customer_phone, customer_address, customer_city, customer_region, customer_postal_code, customer_notes,
        payment_method, payment_details,
        shipping_method, shipping_cost,
        subtotal, discount_amount, tax, total,
        items
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        date,
        status,
        customer.fullName || 'Guest Customer',
        customer.email || '',
        customer.phone || '',
        customer.address || '',
        customer.city || 'Accra',
        customer.region || 'Greater Accra',
        customer.postalCode || '',
        customer.notes || '',
        payment.method || 'momo',
        paymentDetailsJson,
        shipping.method || 'standard',
        shippingCost || (shipping.cost || 0),
        subtotal,
        discountAmount,
        tax,
        total,
        itemsJson
      ]
    )

    res.status(201).json({
      id,
      date,
      status,
      customer,
      payment,
      shipping,
      items,
      subtotal,
      discountAmount,
      shippingCost,
      tax,
      total
    })
  } catch (err) {
    console.error('Error creating order:', err)
    res.status(500).json({ error: 'Failed to create order', details: err.message })
  }
})

// PUT /api/orders/:id/status
app.put('/api/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body
    if (!status) {
      return res.status(400).json({ error: 'Status is required' })
    }

    const [result] = await queryDB('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' })
    }
    res.json({ id: req.params.id, status })
  } catch (err) {
    console.error('Error updating order status:', err)
    res.status(500).json({ error: 'Failed to update order status', details: err.message })
  }
})

// DELETE /api/orders/:id
app.delete('/api/orders/:id', async (req, res) => {
  try {
    const [result] = await queryDB('DELETE FROM orders WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' })
    }
    res.json({ success: true, message: `Order ${req.params.id} deleted` })
  } catch (err) {
    console.error('Error deleting order:', err)
    res.status(500).json({ error: 'Failed to delete order', details: err.message })
  }
})

// ========================================================
// SEED DEFAULT APPAREL PRODUCTS IF EMPTY
// ========================================================
app.post('/api/seed-products', async (req, res) => {
  try {
    const { initialProducts } = await import('../src/data/products.js')
    const [existing] = await queryDB('SELECT COUNT(*) as count FROM products')
    if (existing[0].count > 0) {
      return res.json({ message: 'Products table already has data', count: existing[0].count })
    }

    for (const p of initialProducts) {
      await queryDB(
        `INSERT INTO products (name, category, price, old_price, discount, tag, description, sizes, colors, images)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.name,
          p.category,
          p.price,
          p.oldPrice || '',
          p.discount || 0,
          p.tag || '',
          p.description || '',
          JSON.stringify(p.sizes || []),
          JSON.stringify(p.colors || []),
          JSON.stringify(p.images || [p.svg].filter(Boolean))
        ]
      )
    }

    const [after] = await queryDB('SELECT COUNT(*) as count FROM products')
    res.json({ success: true, message: 'Seeded initial apparel products', count: after[0].count })
  } catch (err) {
    console.error('Error seeding products:', err)
    res.status(500).json({ error: 'Failed to seed products', details: err.message })
  }
})

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Panda Collections MySQL API Server running on http://localhost:${PORT}`)
  })
}

export default app
