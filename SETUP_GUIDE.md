# 🚀 SUVIDHA Kiosk System - Complete Setup Guide

<div align="center">

**Step-by-step guide to get your SUVIDHA system up and running**

*All services offer free tiers perfect for development and testing*

</div>

---

## 📋 Table of Contents

1. [Prerequisites](#-prerequisites)
2. [API Account Setup](#-api-account-setup)
3. [Local Development Setup](#-local-development-setup)
4. [Testing the System](#-testing-the-system)
5. [Troubleshooting](#-troubleshooting)

---

## 🔧 Prerequisites

### Required Software

| Software | Version | Download Link |
|----------|---------|---------------|
| **Node.js** | 18.0.0+ | [Download](https://nodejs.org/) |
| **Docker Desktop** | 20.10.0+ | [Download](https://www.docker.com/products/docker-desktop/) |
| **Git** | Latest | [Download](https://git-scm.com/) |
| **VS Code** | Latest | [Download](https://code.visualstudio.com/) |

### Verify Installation

```bash
node --version   # Should be v18.0.0 or higher
npm --version    # Should be 9.0.0 or higher
docker --version # Should be 20.10.0 or higher
```

---

## 🔑 API Account Setup

### 1. 📱 MSG91 (SMS OTP) - **FREE TIER AVAILABLE** ✅

**Website**: https://msg91.com/

#### Why MSG91?
- ✅ **100 SMS/day FREE** (no credit card required)
- ✅ No phone number purchase needed
- ✅ India-focused service
- ✅ Perfect for development and testing

#### Setup Steps:

1. **Sign Up**: Go to https://msg91.com/ and create an account
2. **Get Auth Key**:
   - Login to [MSG91 Dashboard](https://control.msg91.com/)
   - Go to **Settings** → **API** → **Auth Key**
   - Copy your Auth Key (or generate a new one)
3. **Set Sender ID**:
   - Go to **Settings** → **Sender ID**
   - Request a Sender ID (e.g., "SUVIDHA")
   - Usually approved instantly for free tier

**Dashboard**: https://control.msg91.com/

---

### 2. 💳 PayU (Payment Gateway) - **TEST MODE AVAILABLE** ✅

**Website**: https://payu.in/

#### Why PayU?
- ✅ **Test mode** - No charges for testing
- ✅ No website approval needed for test mode
- ✅ Real-time payment processing
- ✅ India's leading payment gateway

#### Setup Steps:

1. **Sign Up**: Go to https://payu.in/ and create a merchant account
2. **Get Test Credentials**:
   - Login to [PayU Dashboard](https://dashboard.payu.in/)
   - Go to **Settings** → **Payment Gateway** → **Integration**
   - Copy your **Merchant Key** and **Salt**
   - Use **Test Mode** for development

**Dashboard**: https://dashboard.payu.in/  
**Test Cards**: Use any test card (PayU test mode accepts any card)

---

### 3. 📧 SendGrid (Email Notifications) - **FREE TIER AVAILABLE** ✅

**Website**: https://signup.sendgrid.com/

#### Why SendGrid?
- ✅ **100 emails/day FREE** (forever)
- ✅ No credit card required initially
- ✅ Reliable email delivery
- ✅ Perfect for notifications

#### Setup Steps:

1. **Sign Up**: Create a free SendGrid account
2. **Verify Email**: Verify your email address
3. **Create API Key**:
   - Go to **Settings** → **API Keys**
   - Click **Create API Key**
   - Select **Full Access** or **Mail Send** permissions
   - **Copy the key** (shown only once!)

**Dashboard**: https://app.sendgrid.com/

---

### 4. ☁️ Cloudinary (File Storage) - **FREE TIER AVAILABLE** ✅

**Website**: https://cloudinary.com/users/register_free

#### Why Cloudinary?
- ✅ **25 GB storage FREE**
- ✅ **25 GB bandwidth/month FREE**
- ✅ Perfect for document uploads
- ✅ Image optimization included

#### Setup Steps:

1. **Sign Up**: Create a free Cloudinary account
2. **Get Credentials**:
   - After signup, go to Dashboard
   - Copy your **Cloud Name**, **API Key**, and **API Secret**

**Dashboard**: https://console.cloudinary.com/

**Note**: System works without Cloudinary (uses local storage fallback)

---

## 💻 Local Development Setup

### Step 1: Clone and Install

```bash
# Clone repository
git clone <repository-url>
cd SUVIDHA

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install admin dashboard dependencies
cd admin-dashboard
npm install
cd ..

# Install backend dependencies
cd backend
npm install
cd ..
```

---

### Step 2: Configure Environment Variables

1. **Create `.env` file**:
```bash
cp .env.example .env
```

2. **Edit `.env` file** with your API credentials:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/suvidha
REDIS_URL=redis://localhost:6379

# JWT Secret (Generate: openssl rand -base64 32)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars

# MSG91 Configuration
MSG91_AUTH_KEY=your_msg91_auth_key_here
MSG91_SENDER_ID=SUVIDHA

# PayU Configuration
PAYU_MERCHANT_KEY=your_merchant_key_here
PAYU_SALT=your_salt_here
PAYU_MODE=TEST

# SendGrid Configuration
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
SENDGRID_FROM_EMAIL=noreply@suvidha.gov.in

# Cloudinary Configuration (Optional)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

**Important Notes**:
- Replace all placeholder values with your actual API keys
- Never commit `.env` file to git (already in `.gitignore`)
- For `JWT_SECRET`, generate a random string: `openssl rand -base64 32`

---

### Step 3: Start Docker Services

```bash
# Start PostgreSQL, Redis, and MongoDB
docker-compose up -d

# Verify containers are running
docker ps
```

You should see:
- ✅ `suvidha-postgres` (PostgreSQL on port 5432)
- ✅ `suvidha-redis` (Redis on port 6379)
- ✅ `suvidha-mongodb` (MongoDB on port 27017)

---

### Step 4: Start Development Servers

#### Option A: Separate Terminals (Recommended)

**Terminal 1 - Backend Services:**
```bash
cd backend
npm run dev
```

This starts:
- 🚀 API Gateway (port 3000)
- 🔐 Auth Service (port 3001)
- ⚡ Electricity Service (port 3002)
- 🔥 Gas Service (port 3003)
- 💧 Water Service (port 3004)
- 💳 Payment Service (port 3005)
- 🔔 Notification Service (port 3006)
- 📄 Document Service (port 3007)

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend: http://localhost:5173

**Terminal 3 - Admin Dashboard:**
```bash
cd admin-dashboard
npm run dev
```
Admin Dashboard: http://localhost:5174

#### Option B: Root Scripts

```bash
# From root directory
npm run dev:frontend    # Start frontend
npm run dev:admin       # Start admin dashboard
```

---

### Step 5: Verify Installation

1. **Check API Gateway**: http://localhost:3000/health
   - Should return: `{"status":"ok","timestamp":"..."}`

2. **Check Frontend**: http://localhost:5173
   - Should show the login page with language selection

3. **Check Admin Dashboard**: http://localhost:5174
   - Should show the admin dashboard

---

## 🧪 Testing the System

### Test Authentication Flow

1. Open http://localhost:5173
2. Select your preferred language
3. Enter a phone number (format: +919876543210)
4. Click "Send OTP"
5. Check console logs for OTP (if MSG91 not configured, OTP will be logged)
6. Enter the OTP and verify
7. You should be redirected to the home page

### Test Bill Payment

1. Login to the system
2. Navigate to **Bills**
3. Select a bill
4. Click **"Pay Now"**
5. You'll be redirected to PayU payment gateway
6. Use test mode credentials to complete payment
7. Verify payment success page

### Test Document Upload

1. Navigate to **Complaints** or **Services**
2. Click **"New Connection"** or **"File Complaint"**
3. Upload a document (PDF, JPG, PNG)
4. Verify file is uploaded successfully
5. Check **Documents** page to see uploaded files

### Test Service Requests

1. Navigate to **Services**
2. Click **"New Connection"**
3. Fill in the form
4. Upload required documents
5. Submit the request
6. Check **Status** page to track your request

---

## 🐛 Troubleshooting

### Issue: Docker containers not starting

**Solution**:
```bash
# Check if ports are already in use
netstat -ano | findstr :5432  # PostgreSQL
netstat -ano | findstr :6379  # Redis
netstat -ano | findstr :27017 # MongoDB

# Stop and restart containers
docker-compose down
docker-compose up -d
```

### Issue: Database connection errors

**Solution**:
1. Verify Docker containers: `docker ps`
2. Check PostgreSQL logs: `docker logs suvidha-postgres`
3. Verify `.env` file has correct database credentials
4. Restart containers: `docker-compose restart`

### Issue: OTP not received

**Solution**:
1. Check MSG91 credentials in `.env`
2. Verify MSG91 account has credits
3. **Check console logs** - OTP is logged in development mode
4. Ensure phone number format: `+countrycode+number` (e.g., +919876543210)

### Issue: Payment gateway errors

**Solution**:
1. Verify PayU credentials in `.env`
2. Ensure `PAYU_MODE=TEST` for test mode
3. Check PayU dashboard for account status
4. Verify merchant key and salt are correct

### Issue: File upload fails

**Solution**:
1. If Cloudinary not configured, system uses local storage automatically
2. Check file size (max 10MB)
3. Verify file type (PDF, JPG, PNG only)
4. Check console logs for specific error

### Issue: Services not starting

**Solution**:
```bash
# Windows PowerShell - Check ports
Get-NetTCPConnection | Where-Object {$_.LocalPort -eq 3000}

# Kill process if needed (replace PID)
taskkill /PID <process_id> /F

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Quick Reference Links

### API Service Dashboards
- **MSG91**: https://control.msg91.com/
- **PayU**: https://dashboard.payu.in/
- **SendGrid**: https://app.sendgrid.com/
- **Cloudinary**: https://console.cloudinary.com/

### Documentation
- **MSG91 Setup**: [MSG91_SETUP_GUIDE.md](MSG91_SETUP_GUIDE.md)
- **PayU Setup**: [docs/PAYU_REAL_INTEGRATION.md](docs/PAYU_REAL_INTEGRATION.md)
- **API Docs**: [docs/api-documentation.md](docs/api-documentation.md)
- **Deployment**: [docs/deployment-guide.md](docs/deployment-guide.md)

---

## ✅ Setup Checklist

- [ ] Install Node.js 18+
- [ ] Install Docker Desktop
- [ ] Clone repository
- [ ] Install dependencies (root, frontend, backend)
- [ ] Sign up for MSG91 account
- [ ] Sign up for PayU account
- [ ] Sign up for SendGrid account
- [ ] Sign up for Cloudinary account (optional)
- [ ] Create `.env` file
- [ ] Configure API credentials in `.env`
- [ ] Start Docker services
- [ ] Start backend services
- [ ] Start frontend
- [ ] Start admin dashboard
- [ ] Test authentication
- [ ] Test payment flow
- [ ] Test document upload

---

<div align="center">

**🎉 Setup Complete! Happy Coding! 🚀**

*For more help, check the [Troubleshooting](#-troubleshooting) section or review the documentation.*

</div>
