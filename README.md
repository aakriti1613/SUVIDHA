<div align="center">

# 🏛️ SUVIDHA Kiosk System

**Unified Self-Service Kiosk Interface for Civic Utility Offices**

*Empowering citizens with seamless access to Electricity, Gas, and Water services*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)

---

## 📸 Prototype & Demo

<!-- Add your prototype images/videos here -->
<div style="display: flex; gap: 20px; justify-content: center; margin: 30px 0;">
  <div>
    <h3>📱 Kiosk Interface</h3>
    <p><em>Add screenshot/demo link here</em></p>
  </div>
  <div>
    <h3>💻 Admin Dashboard</h3>
    <p><em>Add screenshot/demo link here</em></p>
  </div>
</div>

**🔗 Live Demo**: [Add your demo link here]  
**📹 Video Walkthrough**: [Add your video link here]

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

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

<div align="center">

**Made with ❤️ for better civic services**

[Report Bug](https://github.com/your-repo/issues) · [Request Feature](https://github.com/your-repo/issues) · [Documentation](docs/)

</div>
