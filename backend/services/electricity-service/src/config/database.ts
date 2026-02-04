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
    console.log('✅ Electricity Service: PostgreSQL connected');
    
    // Create bills table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS electricity_bills (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        bill_number VARCHAR(50) UNIQUE NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        due_date DATE NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        period VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create service requests table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS electricity_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        request_type VARCHAR(50) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        description TEXT,
        documents TEXT[],
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (error) {
    console.error('❌ Database connection error:', error);
  }
};





