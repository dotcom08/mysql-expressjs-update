import mysql from 'mysql2';
import 'dotenv/config';

let pool;


export const connectDB = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      acquireTimeout: 60000,
      timeout: 60000,
      reconnect: true
    });

    // Test de connexion
    const connection = await pool.promise().getConnection();
    console.log('✅ Connected to MySQL database');
    connection.release();
    
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
};


export const getDB = () => {
  if (!pool) {
    throw new Error('Database not initialized. Call connectDB first.');
  }
  return pool.promise();
};


export const closeDB = async () => {
  if (pool) {
    await pool.end();
    console.log('✅ Database connection closed');
  }
};