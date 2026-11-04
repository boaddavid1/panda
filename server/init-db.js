import mysql from 'mysql2/promise'

const dbConfig = {
  host: 'srv1925.hstgr.io',
  user: 'u344535597_tooloud',
  password: 'Tooloud1234',
  database: 'u344535597_tooloud',
  port: 3306,
  connectTimeout: 10000
}

export async function initDatabase() {
  console.log('Connecting to MySQL to initialize schema...')
  const connection = await mysql.createConnection(dbConfig)

  try {
    // 1. Products table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        price VARCHAR(50) NOT NULL,
        old_price VARCHAR(50) DEFAULT '',
        discount INT DEFAULT 0,
        tag VARCHAR(50) DEFAULT '',
        description TEXT,
        sizes JSON,
        colors JSON,
        images LONGTEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `)
    console.log('✅ products table ready')

    // 2. Orders table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(64) PRIMARY KEY,
        order_date VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Processing',
        customer_name VARCHAR(255) NOT NULL,
        customer_email VARCHAR(255) NOT NULL,
        customer_phone VARCHAR(50) NOT NULL,
        customer_address TEXT,
        customer_city VARCHAR(100) NOT NULL,
        customer_region VARCHAR(100) DEFAULT 'Greater Accra',
        customer_postal_code VARCHAR(50) DEFAULT '',
        customer_notes TEXT,
        payment_method VARCHAR(50) NOT NULL,
        payment_details JSON,
        shipping_method VARCHAR(50) NOT NULL DEFAULT 'standard',
        shipping_cost DECIMAL(10,2) DEFAULT 0.00,
        subtotal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        discount_amount DECIMAL(10,2) DEFAULT 0.00,
        tax DECIMAL(10,2) DEFAULT 0.00,
        total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        items LONGTEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `)
    console.log('✅ orders table ready')

    // Check row counts
    const [prodRows] = await connection.execute('SELECT COUNT(*) as count FROM products')
    const [orderRows] = await connection.execute('SELECT COUNT(*) as count FROM orders')
    console.log(`Current DB State: ${prodRows[0].count} products, ${orderRows[0].count} orders`)

  } finally {
    await connection.end()
  }
}

if (process.argv[1]?.endsWith('init-db.js')) {
  initDatabase().catch(err => {
    console.error('Schema initialization failed:', err)
    process.exit(1)
  })
}

