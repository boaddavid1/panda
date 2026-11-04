import mysql from 'mysql2/promise'

const dbConfig = {
  host: 'srv1925.hstgr.io',
  user: 'u344535597_tooloud',
  password: 'Tooloud1234',
  database: 'u344535597_tooloud',
  port: 3306,
  connectTimeout: 10000
}

async function testConnection() {
  console.log('Connecting to MySQL at', dbConfig.host, 'database:', dbConfig.database)
  try {
    const connection = await mysql.createConnection(dbConfig)
    console.log('✅ Successfully connected to MySQL database!')

    const [rows] = await connection.execute('SHOW TABLES')
    console.log('Existing tables:', rows)

    await connection.end()
  } catch (err) {
    console.error('❌ Connection error:', err.message)
    console.error('Code:', err.code)
  }
}

testConnection()

