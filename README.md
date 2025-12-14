# AI Communication & Productivity Platform

A unified, AI-powered communication and productivity platform built for universities, colleges, schools, and companies. This platform replaces fragmented tools (WhatsApp, Zoom, Google Calendar, Gmail, Notion) with one integrated system.

## 🎯 Project Vision

Build a scalable web + mobile platform that serves:
- Universities, colleges, schools
- Companies and organizations  
- Students, faculty, employees, workers

## 🏗️ Architecture

This is a **microservices-based** platform with the following structure:

```
AI-Booking System/
├── services/           # Backend microservices
│   ├── auth-service/   # Authentication & authorization
│   ├── user-service/   # User & organization management
│   └── ...             # Future services (messaging, AI, etc.)
├── apps/
│   ├── web/            # React web application
│   └── mobile/         # React Native mobile app
├── packages/
│   └── shared/         # Shared TypeScript types & utilities
└── database/
    └── migrations/     # Database schemas
```

### System Architecture

```
┌─────────────────────────────────────────┐
│          Client Layer                   │
│   ┌──────────┐      ┌──────────┐       │
│   │ Web App  │      │ Mobile   │       │
│   │ (React)  │      │ (RN)     │       │
│   └──────────┘      └──────────┘       │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│         API Gateway (Future)            │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│         Microservices Layer             │
│   ┌──────────┐  ┌──────────┐           │
│   │  Auth    │  │  User    │  ...      │
│   │ Service  │  │ Service  │           │
│   └──────────┘  └──────────┘           │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│          Data Layer                     │
│   ┌──────────┐  ┌──────────┐           │
│   │PostgreSQL│  │  Redis   │           │
│   └──────────┘  └──────────┘           │
└─────────────────────────────────────────┘
```

## 🚀 Tech Stack

### Backend
- **Framework**: NestJS (Node.js + TypeScript)
- **Authentication**: JWT + OAuth (Google, Microsoft)
- **Database**: PostgreSQL
- **Cache**: Redis
- **Real-time**: Socket.IO (Phase 2)
- **Video**: WebRTC (Phase 2)

### Frontend
- **Web**: React + TypeScript + Material UI + Vite
- **Mobile**: React Native + Expo
- **State Management**: React Context API

### Infrastructure
- **Containerization**: Docker
- **Orchestration**: Kubernetes-ready
- **Cloud**: Cloud-agnostic (AWS/GCP/Azure)

## 📋 Completed Features (Hackathon 2025)

### ✅ Phase 1: Foundation & Auth
- [x] Secure JWT Authentication (Login/Register)
- [x] Role-Based Access Control (RBAC)
- [x] Organization & User Management
- [x] Modern Material-UI Dashboard

### ✅ Phase 2: Real-Time Communication
- [x] **Instant Messaging**: Real-time 1:1 chat with Blue/Indigo bubbles
- [x] **Live Presence**: Online/Offline status indicators
- [x] **Optimistic UI**: Instant message updates before server confirmation
- [x] **Socket.IO Architecture**: Bi-directional communication layer

### ✅ Phase 3: AIVA Assistant (AI Core)
- [x] **Smart Persona**: "AIVA" - Professional SaaS Assistant
- [x] **Multi-Model Support**: Powered by OpenRouter / Gemini Flash 2.0
- [x] **Robust Fallback Engine**: System prompts + smart mocks ensure 100% uptime
- [x] **Workflow Automation**:
    - "Schedule a meeting..." -> Checks calendar & slots
    - "Draft an email..." -> Generates professional copy
    - "Task management" -> Breaks down goals

### ✅ Phase 4: Video Architecture
- [x] **WebRTC Signaling**: Foundations built for P2P video calls
- [x] **Call UI**: Professional videocall interface ready for production

## 🛠️ Getting Started

### Prerequisites
- Node.js >= 18.0.0
- Docker & Docker Compose
- PostgreSQL 16+ (or use Docker)
- Redis 7+ (or use Docker)

### Installation

1. **Clone the repository**
   ```bash
   cd "AI-Booking System"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start infrastructure with Docker**
   ```bash
   docker-compose up -d postgres redis
   ```

5. **Run database migrations**
   ```bash
   # Connect to PostgreSQL and run the migration
   psql -U aiplatform -d aiplatform -f database/migrations/001_initial_schema.sql
   ```

6. **Start development servers**
   
   **Backend Services:**
   ```bash
   # Terminal 1: Auth Service
   cd services/auth-service
   npm install
   npm run start:dev

   # Terminal 2: User Service
   cd services/user-service
   npm install
   npm run start:dev
   ```

   **Frontend:**
   ```bash
   # Terminal 3: Web App
   cd apps/web
   npm install
   npm run dev
   ```

   **Mobile (Optional):**
   ```bash
   # Terminal 4: Mobile App
   cd apps/mobile
   npm install
   npx expo start
   ```

### Quick Start (All Services)
```bash
# From root directory
npm run docker:up   # Start PostgreSQL & Redis
npm run dev         # Start auth, user services, and web app
```

### Access the Platform

- **Web App**: http://localhost:5173
- **Auth Service**: http://localhost:3001
- **User Service**: http://localhost:3002
- **Mobile App**: Use Expo Go app and scan QR code

## 📚 API Documentation

### Auth Service (Port 3001)

#### `POST /auth/register`
Register a new user
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### `POST /auth/login`
Login with email and password
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### `POST /auth/refresh`
Refresh access token
```json
{
  "refreshToken": "uuid-refresh-token"
}
```

#### `GET /auth/oauth/google`
Initiate Google OAuth flow

#### `GET /auth/oauth/microsoft`
Initiate Microsoft OAuth flow

### User Service (Port 3002)

#### `GET /users/profile`
Get current user profile (requires JWT)

#### `PUT /users/profile`
Update current user profile (requires JWT)
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

#### `GET /organizations`
List all organizations (requires JWT)

#### `POST /organizations`
Create a new organization (requires JWT)
```json
{
  "name": "Demo University",
  "type": "university",
  "domain": "demo.edu"
}
```

## 🧪 Testing

```bash
# Test auth service
cd services/auth-service
npm test

# Test user service
cd services/user-service
npm test

# Test web app
cd apps/web
npm test
```

## 📦 Building for Production

```bash
# Build all services
npm run build

# Build Docker images
docker-compose build

# Deploy to Kubernetes
kubectl apply -f k8s/
```

## 🔐 OAuth Setup

To enable Google and Microsoft OAuth:

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3001/auth/oauth/google/callback`
6. Update `.env` with `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`

### Microsoft OAuth
1. Go to [Azure Portal](https://portal.azure.com/)
2. Register a new app
3. Add a platform (Web) with redirect URI: `http://localhost:3001/auth/oauth/microsoft/callback`
4. Create a client secret
5. Update `.env` with `MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET`

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Write tests
4. Submit a pull request

## 📝 License

MIT License

## 🎓 Project Structure Details

### Services
Each service follows clean architecture principles:
- `src/main.ts` - Entry point
- `src/app.module.ts` - Main module
- `src/auth/` or `src/users/` - Feature modules
- `src/database/` - Database service

### Shared Package
Reusable TypeScript types and utilities:
- `types/` - Shared interfaces and enums
- `utils/` - Common utilities (API client, etc.)

### Apps
- **Web**: Vite + React with Material UI
- **Mobile**: Expo + React Native with native styling

## 🔜 Next Steps

1. **Phase 2 Implementation**: Real-time messaging with Socket.IO
2. **WebRTC Integration**: Video calling infrastructure
3. **AI Integration**: OpenAI API for intelligent features
4. **Mobile Push Notifications**: Firebase Cloud Messaging
5. **CI/CD Pipeline**: GitHub Actions or GitLab CI

## 📞 Support

For questions or issues, please create a GitHub issue or contact the development team.

---

**Built with ❤️ for universities, companies, and organizations worldwide.**
