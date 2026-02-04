import express from 'express';
import dotenv from 'dotenv';
import { sendOtp, verifyOtp } from './controllers/authController';
import { connectRedis } from './config/redis';
import { connectDB } from './config/database';

dotenv.config();

// Set NODE_ENV to development if not set
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'development';
}

const app = express();
const PORT = process.env.AUTH_SERVICE_PORT || 3001;

app.use(express.json());

// Routes
app.post('/send-otp', sendOtp);
app.post('/verify-otp', verifyOtp);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'auth-service' });
});

// Test endpoint (no dependencies)
app.post('/test', (req, res) => {
  console.log('Test endpoint called:', req.body);
  res.json({ message: 'Test successful', timestamp: new Date().toISOString() });
});

// Initialize connections and start server
const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    // In development, continue anyway
    if (process.env.NODE_ENV !== 'development') {
      process.exit(1);
    }
  }

  // Try to connect Redis, but don't block server startup
  connectRedis().catch((error) => {
    console.error('❌ Redis connection failed:', error);
    // Server will continue without Redis in development
  });
  
  app.listen(PORT, () => {
    console.log(`🔐 Auth Service running on port ${PORT}`);
    console.log(`📝 NODE_ENV: ${process.env.NODE_ENV || 'not set (defaulting to development behavior)'}`);
  });
};

startServer();



