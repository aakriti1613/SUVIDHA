import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware, Options } from 'http-proxy-middleware';
import dotenv from 'dotenv';
import { authMiddleware, AuthRequest } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.GATEWAY_PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// Health check (before body parsing)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Body parsing - Parse JSON for all routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Service URLs
const services = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  electricity: process.env.ELECTRICITY_SERVICE_URL || 'http://localhost:3002',
  gas: process.env.GAS_SERVICE_URL || 'http://localhost:3003',
  water: process.env.WATER_SERVICE_URL || 'http://localhost:3004',
  payment: process.env.PAYMENT_SERVICE_URL || 'http://localhost:3005',
  notification: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3006',
  document: process.env.DOCUMENT_SERVICE_URL || 'http://localhost:3007',
};

// Helper function to handle body forwarding for proxied requests
// When express.json() has already parsed the body, we need to manually write it
const handleProxyBody = (proxyReq: any, req: any) => {
  // Only handle POST, PUT, PATCH requests with body
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    // If body is already parsed by express.json(), manually write it
    if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
      const bodyData = JSON.stringify(req.body);
      proxyReq.setHeader('Content-Type', 'application/json');
      proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
      proxyReq.write(bodyData);
      // Mark that body has been written to prevent middleware from reading stream
      (req as any).bodyWritten = true;
    }
  }
};

// Auth routes (no auth required)
app.use('/api/auth', createProxyMiddleware({
  target: services.auth,
  changeOrigin: true,
  pathRewrite: { '^/api/auth': '' },
  timeout: 15000,
  proxyTimeout: 15000,
  xfwd: true,
  onProxyReq: handleProxyBody,
  onProxyRes: (proxyRes, req, res) => {
    console.log(`[Gateway] Response from auth service: ${proxyRes.statusCode} for ${req.url}`);
  },
  onError: (err, req, res) => {
    console.error('[Gateway] Proxy error for', req.url, ':', err.message);
    if (!res.headersSent) {
      res.status(504).json({ message: 'Gateway timeout - service unavailable' });
    }
  },
}));

// Protected routes - apply auth middleware first
app.use('/api', authMiddleware);

// Helper middleware to inject user info into request body for proxied services
const injectUserInfo = (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  if (req.user && req.body && typeof req.body === 'object') {
    // Add user info to request body so proxied services can access it
    req.body.userId = req.user.id;
    req.body.userPhoneNumber = req.user.phoneNumber;
  }
  next();
};

// Common proxy options
const createServiceProxy = (target: string, pathRewrite: string, timeout = 20000): Options => ({
  target,
  changeOrigin: true,
  pathRewrite: { [pathRewrite]: '' },
  timeout,
  proxyTimeout: timeout,
  onProxyReq: handleProxyBody,
  onError: (err, req, res) => {
    console.error(`[Gateway] Proxy error for ${req.url}:`, err.message);
    if (!res.headersSent) {
      res.status(504).json({ message: 'Service unavailable. Please try again.' });
    }
  },
});

app.use('/api/electricity', injectUserInfo, createProxyMiddleware(createServiceProxy(
  services.electricity,
  '^/api/electricity'
)));

app.use('/api/gas', injectUserInfo, createProxyMiddleware(createServiceProxy(
  services.gas,
  '^/api/gas'
)));

app.use('/api/water', injectUserInfo, createProxyMiddleware(createServiceProxy(
  services.water,
  '^/api/water'
)));

// Payment service with extended timeout
app.use('/api/payment', injectUserInfo, createProxyMiddleware({
  target: services.payment,
  changeOrigin: true,
  pathRewrite: { '^/api/payment': '' },
  timeout: 30000, // 30 seconds timeout
  proxyTimeout: 30000,
  onProxyReq: (proxyReq, req: AuthRequest, res) => {
    console.log(`[Gateway] Proxying ${req.method} ${req.url} to payment service`);
    console.log(`[Gateway] User ID: ${req.user?.id || 'none'}`);
    console.log(`[Gateway] Request body:`, JSON.stringify(req.body));
    
    // Handle body forwarding - write parsed body to proxy request
    handleProxyBody(proxyReq, req);
  },
  onProxyRes: (proxyRes, req, res) => {
    console.log(`[Gateway] Response from payment service: ${proxyRes.statusCode} for ${req.url}`);
  },
  onError: (err, req, res) => {
    console.error('[Gateway] Payment proxy error:', err.message, err.code);
    if (!res.headersSent) {
      res.status(504).json({ 
        message: 'Payment service unavailable. Please try again.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  },
}));

app.use('/api/notifications', injectUserInfo, createProxyMiddleware(createServiceProxy(
  services.notification,
  '^/api/notifications'
)));

app.use('/api/documents', injectUserInfo, createProxyMiddleware(createServiceProxy(
  services.document,
  '^/api/documents'
)));

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
});
