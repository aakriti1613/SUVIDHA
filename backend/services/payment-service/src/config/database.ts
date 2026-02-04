import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  user: process.env.POSTGRES_USER || 'suvidha_user',
  password: process.env.POSTGRES_PASSWORD || 'suvidha_password',
  database: process.env.POSTGRES_DB || 'suvidha_db',
});

export const connectDB = async () => {
  try {
    await pool.query('SELECT NOW()');
    console.log('✅ Payment Service: PostgreSQL connected');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        bill_id VARCHAR(255) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        payment_method VARCHAR(50),
        transaction_id VARCHAR(255),
        razorpay_order_id VARCHAR(255), -- Used for PayU transaction ID
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (error) {
    console.error('❌ Database connection error:', error);
  }
};



