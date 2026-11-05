import mysql from 'mysql2/promise'

const dbConfig = {
  host: 'srv1925.hstgr.io',
  user: 'u344535597_tooloud',
  password: 'Tooloud1234',
  database: 'u344535597_tooloud',
  port: 3306
}

async function emptyDatabase() {
  console.log('Connecting to MySQL hostinger database...')
  const connection = await mysql.createConnection(dbConfig)
  try {
    console.log('Deleting all rows from products table...')
    await connection.execute('DELETE FROM products')
    await connection.execute('ALTER TABLE products AUTO_INCREMENT = 1')
    
    console.log('Deleting all rows from orders table...')
    await connection.execute('DELETE FROM orders')

    const [prodCount] = await connection.execute('SELECT COUNT(*) as count FROM products')
    const [ordCount] = await connection.execute('SELECT COUNT(*) as count FROM orders')

    console.log(`✅ Production database emptied:`)
    console.log(`   Products in DB: ${prodCount[0].count}`)
    console.log(`   Orders in DB: ${ordCount[0].count}`)
  } catch (err) {
    console.error('Error emptying database:', err)
  } finally {
    await connection.end()
  }
}

emptyDatabase()
