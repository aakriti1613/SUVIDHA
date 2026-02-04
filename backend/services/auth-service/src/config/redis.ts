import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

export const redisClient = createClient({
  url: `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || '6379'}`,
  password: process.env.REDIS_PASSWORD || undefined,
  socket: {
    connectTimeout: 5000, // 5 seconds timeout
    reconnectStrategy: (retries) => {
      if (retries > 3) {
        console.error('Redis: Max reconnection attempts reached');
        return false; // Stop reconnecting
      }
      return Math.min(retries * 100, 3000);
    },
  },
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));

export const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      // Add timeout wrapper to prevent hanging
      const connectPromise = redisClient.connect();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Redis connection timeout after 3 seconds')), 3000)
      );
      
      await Promise.race([connectPromise, timeoutPromise]);
      console.log('✅ Redis connected');
    }
  } catch (error: any) {
    console.error('❌ Redis connection error:', error?.message || error);
    // In development, allow server to start without Redis
    if (process.env.NODE_ENV === 'development') {
      console.warn('⚠️  Continuing without Redis (development mode)');
      return; // Don't throw, allow server to start
    }
    throw error; // In production, Redis is critical
  }
};

// Helper function to safely check if Redis is available
export const isRedisAvailable = (): boolean => {
  return redisClient.isOpen;
};



