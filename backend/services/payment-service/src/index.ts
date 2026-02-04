import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';
import { createPayment, verifyPayment, generateReceipt } from './controllers/paymentController';
import { connectDB } from './config/database';

// Get directory paths for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Find actual project root by going up until we find the main package.json
// The root package.json should have "name": "suvidha-kiosk" and have "backend" folder
function findProjectRoot(startPath: string): string {
  let currentPath = startPath;
  const root = path.parse(currentPath).root;
  
  // Go up directories looking for the root package.json
  // We're starting from: SUVIDHA/backend/services/payment-service/src
  // So we need to go up 4 levels: src -> payment-service -> services -> backend -> SUVIDHA
  
  while (currentPath !== root) {
    const packageJsonPath = path.join(currentPath, 'package.json');
    const backendDirPath = path.join(currentPath, 'backend');
    const frontendDirPath = path.join(currentPath, 'frontend');
    
    // Check if this is the root by:
    // 1. Has package.json
    // 2. Has "backend" folder as a sibling (not parent)
    // 3. Package.json has "name": "suvidha-kiosk"
    if (fs.existsSync(packageJsonPath)) {
      try {
        const packageContent = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
        // Check if this is the root package.json
        if (packageContent.name === 'suvidha-kiosk' || 
            (fs.existsSync(backendDirPath) && fs.existsSync(frontendDirPath))) {
          return currentPath;
        }
      } catch (e) {
        // Continue searching
      }
    }
    
    currentPath = path.dirname(currentPath);
  }
  
  // Fallback: go up 4 levels from src/index.ts to reach project root
  // src -> payment-service -> services -> backend -> SUVIDHA
  const fallbackRoot = path.resolve(__dirname, '../../../..');
  return fallbackRoot;
}

// Find project root
const projectRoot = findProjectRoot(__dirname);
const rootEnvPath = path.join(projectRoot, '.env');
const backendEnvPath = path.join(projectRoot, 'backend', '.env');
const serviceEnvPath = path.join(__dirname, '../.env');

console.log('[Payment Service] Starting from:', __dirname);
console.log('[Payment Service] Detected project root:', projectRoot);
console.log('[Payment Service] Looking for .env files at:');
console.log('[Payment Service] 1. Project root:', rootEnvPath, fs.existsSync(rootEnvPath) ? '✅ EXISTS' : '❌ NOT FOUND');
console.log('[Payment Service] 2. Backend:', backendEnvPath, fs.existsSync(backendEnvPath) ? '✅ EXISTS' : '❌ NOT FOUND');
console.log('[Payment Service] 3. Service:', serviceEnvPath, fs.existsSync(serviceEnvPath) ? '✅ EXISTS' : '❌ NOT FOUND');

// Try loading from project root first (most common location)
let envLoaded = false;

if (fs.existsSync(rootEnvPath)) {
  const result = dotenv.config({ path: rootEnvPath });
  if (!result.error) {
    console.log('[Payment Service] ✅ Loaded .env from project root:', rootEnvPath);
    envLoaded = true;
  } else {
    console.log('[Payment Service] ❌ Error loading .env from root:', result.error.message);
  }
}

if (!envLoaded && fs.existsSync(backendEnvPath)) {
  const result = dotenv.config({ path: backendEnvPath });
  if (!result.error) {
    console.log('[Payment Service] ✅ Loaded .env from backend directory');
    envLoaded = true;
  }
}

if (!envLoaded && fs.existsSync(serviceEnvPath)) {
  const result = dotenv.config({ path: serviceEnvPath });
  if (!result.error) {
    console.log('[Payment Service] ✅ Loaded .env from service directory');
    envLoaded = true;
  }
}

if (!envLoaded) {
  // Fallback to default (current working directory)
  const result = dotenv.config();
  if (!result.error && result.parsed && Object.keys(result.parsed).length > 0) {
    console.log('[Payment Service] ✅ Loaded .env from current working directory:', process.cwd());
    envLoaded = true;
  } else {
    console.log('[Payment Service] ⚠️ No .env file found in any location');
    console.log('[Payment Service] Current working directory:', process.cwd());
    console.log('[Payment Service] Please create .env file at:', rootEnvPath);
    console.log('[Payment Service] Expected location:', rootEnvPath);
  }
}

// Log environment variable status
console.log('[Payment Service] ==========================================');
console.log('[Payment Service] Environment Variables Status:');
console.log('[Payment Service] PAYU_MERCHANT_KEY:', process.env.PAYU_MERCHANT_KEY ? '✅ SET (' + process.env.PAYU_MERCHANT_KEY.length + ' chars, ends with: ***' + process.env.PAYU_MERCHANT_KEY.slice(-4) + ')' : '❌ NOT SET');
console.log('[Payment Service] PAYU_SALT:', process.env.PAYU_SALT ? '✅ SET (' + process.env.PAYU_SALT.length + ' chars, ends with: ***' + process.env.PAYU_SALT.slice(-4) + ')' : '❌ NOT SET');
console.log('[Payment Service] PAYU_MODE:', process.env.PAYU_MODE || 'TEST (default)');
console.log('[Payment Service] ==========================================');

const app = express();
const PORT = process.env.PAYMENT_SERVICE_PORT || 3005;

// Increase body parser limit for payment requests
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Add timeout middleware
app.use((req, res, next) => {
  // Set timeout to 25 seconds (less than gateway's 30s)
  req.setTimeout(25000, () => {
    if (!res.headersSent) {
      res.status(504).json({ message: 'Request timeout' });
    }
  });
  next();
});

connectDB();

app.post('/create', createPayment);
app.post('/verify', verifyPayment);
app.get('/receipt/:paymentId', generateReceipt);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'payment-service' });
});

app.listen(PORT, () => {
  console.log(`💳 Payment Service running on port ${PORT}`);
});
