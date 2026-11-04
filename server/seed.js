import mysql from 'mysql2/promise'
import { initialProducts } from '../src/data/products.js'

const dbConfig = {
  host: 'srv1925.hstgr.io',
  user: 'u344535597_tooloud',
  password: 'Tooloud1234',
  database: 'u344535597_tooloud',
  port: 3306
}

async function seed() {
  const connection = await mysql.createConnection(dbConfig)
  try {
    const [existing] = await connection.execute('SELECT COUNT(*) as count FROM products')
    console.log('Existing products in DB:', existing[0].count)

    if (existing[0].count === 0) {
      console.log('Seeding products table with apparel catalog...')
      for (const p of initialProducts) {
        await connection.execute(
          `INSERT INTO products (id, name, category, price, old_price, discount, tag, description, sizes, colors, images)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.id + 1, // 1-based IDs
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
      console.log(`✅ Successfully seeded ${initialProducts.length} apparel products into MySQL!`)
    } else {
      console.log('Products table already has data, skipping seed.')
    }

    // Verify orders table is empty (mock data deleted)
    const [ordersCount] = await connection.execute('SELECT COUNT(*) as count FROM orders')
    console.log(`Orders in DB (mock data deleted): ${ordersCount[0].count} orders`)

  } finally {
    await connection.end()
  }
}

seed().catch(err => {
  console.error('Seed error:', err)
  process.exit(1)
})

