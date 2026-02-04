import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { redisClient, isRedisAvailable } from '../config/redis';
import { pool } from '../config/database';
import { sendSMS } from '../services/smsService';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '15m';

export const sendOtp = async (req: Request, res: Response) => {
  const startTime = Date.now();
  console.log(`[Auth] sendOtp called at ${new Date().toISOString()}`);
  
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Always log OTP in development mode
    console.log(`[DEV MODE] OTP for ${phoneNumber}: ${otp}`);

    // Store OTP in Redis with 5-minute expiry (completely non-blocking)
    if (isRedisAvailable()) {
      // Fire and forget - don't wait for Redis
      redisClient.setEx(`otp:${phoneNumber}`, 300, otp).catch((redisError: any) => {
        console.error('Redis setEx error (non-blocking):', redisError?.message || redisError);
      });
    } else {
      console.log('[Auth] Redis not available, skipping storage');
    }

    // Send OTP via SMS (MSG91) - completely non-blocking
    sendSMS(phoneNumber, `Your SUVIDHA OTP is: ${otp}. Valid for 5 minutes.`).catch((smsError) => {
      console.error('SMS sending failed:', smsError);
    });

    // Respond immediately
    const responseTime = Date.now() - startTime;
    console.log(`[Auth] Sending response after ${responseTime}ms`);
    res.json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error('Send OTP error:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Failed to send OTP' });
    }
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({ message: 'Phone number and OTP are required' });
    }

    // Get stored OTP from Redis (non-blocking with timeout)
    let storedOtp: string | null = null;
    if (isRedisAvailable()) {
      try {
        // Add timeout to prevent hanging
        const getPromise = redisClient.get(`otp:${phoneNumber}`);
        const timeoutPromise = new Promise<string | null>((resolve) => 
          setTimeout(() => resolve(null), 2000)
        );
        storedOtp = await Promise.race([getPromise, timeoutPromise]);
      } catch (redisError: any) {
        console.error('Redis get error:', redisError?.message || redisError);
        // In production, fail if Redis is unavailable
        if (process.env.NODE_ENV !== 'development') {
          return res.status(500).json({ message: 'Service temporarily unavailable' });
        }
      }
    }
    
    // In development mode, skip OTP verification if Redis is unavailable
    if (!isRedisAvailable() && process.env.NODE_ENV === 'development') {
      console.warn('[DEV MODE] Redis unavailable - skipping OTP verification');
      // Continue with user creation/login
    } else if (storedOtp && storedOtp !== otp) {
      return res.status(401).json({ message: 'Invalid OTP' });
    } else if (!storedOtp && process.env.NODE_ENV !== 'development') {
      return res.status(401).json({ message: 'OTP expired or invalid' });
    }

    // Delete OTP after successful verification
    if (isRedisAvailable()) {
      try {
        await redisClient.del(`otp:${phoneNumber}`);
      } catch (err) {
        // Ignore delete errors
      }
    }

    // Get or create user
    let userResult = await pool.query(
      'SELECT * FROM users WHERE phone_number = $1',
      [phoneNumber]
    );

    let user;
    if (userResult.rows.length === 0) {
      // Create new user
      const newUserResult = await pool.query(
        'INSERT INTO users (phone_number) VALUES ($1) RETURNING *',
        [phoneNumber]
      );
      user = newUserResult.rows[0];
    } else {
      user = userResult.rows[0];
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, phoneNumber: user.phone_number },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    res.json({
      token,
      user: {
        id: user.id,
        phoneNumber: user.phone_number,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ message: 'Failed to verify OTP' });
  }
};



