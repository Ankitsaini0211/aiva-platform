# Quick Start Guide - AI Communication Platform

This guide will get you up and running in 5 minutes.

## Prerequisites
- Node.js 18+ installed
- Docker Desktop installed and running
- Terminal or PowerShell

## 🚀 5-Minute Setup

### 1. Start Database (30 seconds)

```powershell
# Navigate to project
cd "c:\Users\222sa\Documents\AI-Booking System"

# Start PostgreSQL and Redis
docker-compose up -d postgres redis

# Wait for containers to be healthy (check with)
docker-compose ps
```

### 2. Run Database Migration (30 seconds)

```powershell
# Option A: If you have psql installed
psql -U aiplatform -h localhost -f database/migrations/001_initial_schema.sql

# Option B: Using Docker
docker exec -i aiplatform-postgres psql -U aiplatform -d aiplatform < database/migrations/001_initial_schema.sql

# Password when prompted: aiplatform123
```

### 3. Copy Environment File (5 seconds)

```powershell
# Create .env from .env.example
copy .env.example .env
```

### 4. Install Dependencies & Start Services (2 minutes)

Open **3 separate terminals** and run these commands:

**Terminal 1 - Auth Service:**
```powershell
cd "c:\Users\222sa\Documents\AI-Booking System\services\auth-service"
npm install
npm run start:dev
```

**Terminal 2 - User Service:**
```powershell
cd "c:\Users\222sa\Documents\AI-Booking System\services\user-service"
npm install
npm run start:dev
```

**Terminal 3 - Web App:**
```powershell
cd "c:\Users\222sa\Documents\AI-Booking System\apps\web"
npm install
npm run dev
```

### 5. Test the Platform (1 minute)

1. **Open browser:** http://localhost:5173
2. **Click** "Sign up"
3. **Create account:**
   - First Name: Your Name
   - Last Name: Your Last Name
   - Email: test@example.com
   - Password: TestPassword123
4. **Click** "Sign Up"
5. **You should be redirected to Dashboard!** ✅

---

## 🎯 What You Should See

### Backend Services Running:
- Auth Service: http://localhost:3001/health
- User Service: http://localhost:3002/health

### Frontend Running:
- Web App: http://localhost:5173
- Login page with OAuth buttons
- Registration form
- Dashboard with user info

---

## 🧪 Quick Test Commands

```powershell
# Test health endpoints
curl http://localhost:3001/health
curl http://localhost:3002/health

# Test registration
curl -X POST http://localhost:3001/auth/register -H "Content-Type: application/json" -d "{\"email\":\"demo@test.com\",\"password\":\"Demo12345\",\"firstName\":\"Demo\",\"lastName\":\"User\"}"
```

---

## 🐛 Troubleshooting

### Docker containers not starting?
```powershell
docker-compose down
docker-compose up -d postgres redis
```

### Port already in use?
```powershell
# Find and kill process on port 3001 (Auth)
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Find and kill process on port 3002 (User)
netstat -ano | findstr :3002
taskkill /PID <PID> /F
```

### Can't connect to database?
```powershell
# Check Docker status
docker ps

# Check PostgreSQL logs
docker logs aiplatform-postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### npm install errors?
```powershell
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -r node_modules
npm install
```

---

## 📱 Optional: Mobile App

If you want to test the mobile app:

```powershell
cd "c:\Users\222sa\Documents\AI-Booking System\apps\mobile"
npm install
npx expo start
```

**Then:**
1. Install "Expo Go" app on your phone
2. Scan the QR code
3. Test login/registration on mobile

---

## ✅ Success Checklist

- [ ] Docker containers running (postgres, redis)
- [ ] Auth Service responds at :3001
- [ ] User Service responds at :3002
- [ ] Web app opens at :5173
- [ ] Can create account
- [ ] Can login
- [ ] Can see dashboard

---

## 🎓 Next Steps

Now that Phase 1 is running:

1. **Read** the [walkthrough.md](file:///C:/Users/222sa/.gemini/antigravity/brain/09d27435-e6f0-4f2e-b78d-c83ceda41441/walkthrough.md) for detailed architecture
2. **Explore** the [README.md](file:///c:/Users/222sa/Documents/AI-Booking%20System/README.md) for full documentation
3. **Review** the API endpoints in service READMEs
4. **Prepare** for Phase 2: Messaging & Video Calls

---

## 📞 Need Help?

- Check [walkthrough.md](file:///C:/Users/222sa/.gemini/antigravity/brain/09d27435-e6f0-4f2e-b78d-c83ceda41441/walkthrough.md) for detailed troubleshooting
- Review service logs in terminals
- Check Docker container health: `docker-compose ps`

**Happy Building! 🚀**
