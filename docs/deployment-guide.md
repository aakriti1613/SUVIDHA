# Deployment Guide

## Prerequisites

- Node.js 18+
- Docker and Docker Compose
- PostgreSQL 15+
- Redis 7+

## Local Development Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd SUVIDHA
npm install
cd frontend && npm install
cd ../admin-dashboard && npm install
cd ../backend && npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Update the following:
- Database credentials
- Redis connection
- API keys (Twilio, Razorpay, SendGrid, Cloudinary)

### 3. Start Docker Services

```bash
docker-compose up -d
```

This starts:
- PostgreSQL on port 5432
- Redis on port 6379
- MongoDB on port 27017

### 4. Start Development Servers

**Terminal 1 - Backend Services:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - Admin Dashboard:**
```bash
cd admin-dashboard
npm run dev
```

## Production Deployment

### Using Docker

1. Build images:
```bash
docker-compose -f docker-compose.prod.yml build
```

2. Start services:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Manual Deployment

1. Build all services:
```bash
npm run build
```

2. Start services with PM2:
```bash
pm2 start ecosystem.config.js
```

## Environment Variables

See `.env.example` for all required environment variables.

## Database Migrations

Run database migrations on first setup:
```bash
# Tables are auto-created on service startup
```

## Monitoring

- Health checks: `http://localhost:3000/health`
- Service status: Check individual service health endpoints




