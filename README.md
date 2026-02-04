<div align="center">

# 🏛️ SUVIDHA Kiosk System

**Unified Self-Service Kiosk Interface for Civic Utility Offices**

*Empowering citizens with seamless access to Electricity, Gas, and Water services*

---

## 📸 Prototype & Demo

<!-- Add your prototype images/videos here -->
<div style="display: flex; gap: 20px; justify-content: center; margin: 30px 0;">
  <div>
    <h3>📱 Kiosk Interface</h3>
    <img width="1514" height="762" alt="image" src="https://github.com/user-attachments/assets/13a2d01e-44ad-4417-98ed-402627463081" />
    <img width="1760" height="730" alt="image" src="https://github.com/user-attachments/assets/9f08c3ab-a804-4146-b3e0-5d894bd96d6a" />
    <img width="1639" height="697" alt="image" src="https://github.com/user-attachments/assets/d652a412-6578-4f2f-b32e-b8f690d6d50a" />
    <img width="1601" height="494" alt="image" src="https://github.com/user-attachments/assets/097d8e4b-da70-40cb-920b-2448b5e9dc8e" />
    <img width="1438" height="788" alt="image" src="https://github.com/user-attachments/assets/ef71b49e-4f89-4d78-8ca9-08a7e997b901" />
    <img width="1605" height="597" alt="image" src="https://github.com/user-attachments/assets/f0d273e9-3eee-49d9-8c0b-6d9cc8e02934" />
  </div>
  <div>
    <h3>💻 Admin Dashboard</h3>
    <img width="1689" height="724" alt="image" src="https://github.com/user-attachments/assets/e8dfa0b6-d8c0-49fa-9f38-17a8c5d14b7f" />
    <img width="1643" height="809" alt="image" src="https://github.com/user-attachments/assets/00137aa0-2d55-40b4-89d4-9934a981132e" />
  </div>
</div>

**🔗 User Dashboard Link**: https://drive.google.com/file/d/1Cl60G6zYe47haM1-YdiwpzP06vkxztkM/view?usp=sharing  
**📹 Admin Dashboard Link**: https://drive.google.com/file/d/1qdGvguGoqbgh7B-aCplpJvqHhm6B8r9T/view?usp=sharing

---

</div>

## ✨ Introduction

**SUVIDHA** is a comprehensive self-service kiosk system designed to revolutionize how citizens interact with utility departments. Built with modern web technologies and a microservices architecture, it provides a seamless, multilingual, and user-friendly interface for managing electricity, gas, and water services.

### 🎯 Key Highlights

- 🎨 **Modern UI/UX** - Touch-friendly interface optimized for kiosk environments
- 🌐 **Multilingual Support** - Hindi, English, and more languages
- 🔐 **Secure Authentication** - OTP-based login system
- 💳 **Real-time Payments** - Integrated PayU payment gateway
- 📄 **Document Management** - Upload and track documents seamlessly
- 📊 **Admin Dashboard** - Comprehensive monitoring and management tools
- 🚀 **Microservices Architecture** - Scalable and maintainable

---

## 🚀 Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd SUVIDHA

# Install ALL dependencies (consolidated in root node_modules)
npm install

# If you have existing node_modules, clean them first:
npm run clean && npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your API credentials

# Start Docker services
docker-compose up -d

# Start development servers
cd backend && npm run dev    # Terminal 1
cd frontend && npm run dev   # Terminal 2
```

**📖 For detailed setup instructions, see [SETUP_GUIDE.md](SETUP_GUIDE.md)**

---

## 🛠️ Tech Stack

### Frontend
- **React 18+** with TypeScript
- **Tailwind CSS** + Headless UI
- **Framer Motion** for animations
- **React Query** for data fetching
- **i18next** for internationalization

### Backend
- **Node.js** with Express.js and TypeScript
- **Microservices Architecture**
- **PostgreSQL** + **Redis**
- **Socket.io** for real-time updates
- **PayU** payment gateway integration

### Infrastructure
- **Docker** & Docker Compose
- **PostgreSQL** (Database)
- **Redis** (Caching & Sessions)
- **Cloudinary** (File Storage)

---

## 📋 Features

| Feature | Description |
|---------|-------------|
| 🔐 **Authentication** | OTP-based secure login with SMS verification |
| 💳 **Bill Payments** | Real-time payment processing with PayU integration |
| 📄 **Document Upload** | Secure document management with cloud storage |
| 📝 **Service Requests** | Apply for new connections, submit meter readings |
| 🐛 **Complaints** | Register and track complaints with status updates |
| 📊 **Status Tracking** | Real-time tracking of all requests and payments |
| 🔔 **Notifications** | SMS and email notifications for updates |
| 🌐 **Multilingual** | Support for Hindi, English, and more |
| 👤 **Admin Dashboard** | Comprehensive admin panel for monitoring |
| 🎨 **Modern UI** | Beautiful, responsive, touch-friendly interface |

---

## 📁 Project Structure

```
SUVIDHA/
├── frontend/              # React kiosk interface
│   ├── src/
│   │   ├── pages/        # Page components
│   │   ├── components/   # Reusable components
│   │   └── services/     # API services
│   └── package.json
│
├── admin-dashboard/       # Admin dashboard (React)
│   └── src/
│
├── backend/               # Backend services
│   ├── services/         # Microservices
│   │   ├── auth-service/
│   │   ├── payment-service/
│   │   ├── electricity-service/
│   │   ├── gas-service/
│   │   ├── water-service/
│   │   ├── notification-service/
│   │   └── document-service/
│   ├── gateway/          # API Gateway
│   └── shared/           # Shared utilities
│
├── docs/                 # Documentation
├── docker-compose.yml    # Docker configuration
└── .env                  # Environment variables
```

---

## 📚 Documentation

- **[📖 Complete Setup Guide](SETUP_GUIDE.md)** - Step-by-step setup with API account links
- **[📱 MSG91 Setup Guide](MSG91_SETUP_GUIDE.md)** - SMS OTP setup (100 SMS/day FREE)
- **[💳 PayU Setup Guide](docs/PAYU_REAL_INTEGRATION.md)** - Payment gateway setup
- **[📊 Project Review](PROJECT_REVIEW.md)** - Project status and checklist
- **[📝 API Documentation](docs/api-documentation.md)** - API endpoints reference
- **[🚀 Deployment Guide](docs/deployment-guide.md)** - Production deployment
- **[👤 User Manual](docs/user-manual.md)** - End-user guide

---

## 🎯 Project Specifications

### System Requirements
- **Node.js**: 18.0.0 or higher
- **Docker**: 20.10.0 or higher
- **PostgreSQL**: 14+ (via Docker)
- **Redis**: 6+ (via Docker)

### API Services Required
- **MSG91** - SMS OTP (Free tier: 100 SMS/day)
- **PayU** - Payment Gateway (Test mode available)
- **SendGrid** - Email Notifications (Free tier: 100 emails/day)
- **Cloudinary** - File Storage (Free tier: 25GB)

### Ports Used
- **3000** - API Gateway
- **3001** - Auth Service
- **3002** - Electricity Service
- **3003** - Gas Service
- **3004** - Water Service
- **3005** - Payment Service
- **3006** - Notification Service
- **3007** - Document Service
- **5173** - Frontend (Vite)
- **5174** - Admin Dashboard (Vite)

<div align="center">

**Made with ❤️ for better civic services**

[Report Bug](https://github.com/your-repo/issues) · [Request Feature](https://github.com/your-repo/issues) · [Documentation](docs/)

</div>
