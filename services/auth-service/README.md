# Auth Service

Authentication and authorization microservice for the AI Communication Platform.

## Features

- **User Registration**: Email/password signup with validation
- **User Login**: Secure authentication with bcrypt password hashing
- **JWT Tokens**: Access and refresh token management
- **OAuth Integration**: Google and Microsoft social login
- **Token Refresh**: Automatic token rotation for security
- **Session Management**: Track active user sessions

## Tech Stack

- NestJS (Node.js + TypeScript)
- PostgreSQL for data persistence
- Redis for session caching
- Passport.js for authentication strategies
- bcrypt for password hashing
- JSON Web Tokens (JWT)

## API Endpoints

### Health Check
```
GET /health
Response: { "status": "ok", "service": "auth-service", "timestamp": "..." }
```

### Registration
```
POST /auth/register
Body: {
  "email": "user@example.com",
  "password": "securepassword",
  "firstName": "John",
  "lastName": "Doe",
  "role": "student"  // optional
}
Response: {
  "user": { "id": "...", "email": "...", ... },
  "accessToken": "...",
  "refreshToken": "..."
}
```

### Login
```
POST /auth/login
Body: {
  "email": "user@example.com",
  "password": "securepassword"
}
Response: {
  "user": { "id": "...", "email": "...", ... },
  "accessToken": "...",
  "refreshToken": "..."
}
```

### Refresh Token
```
POST /auth/refresh
Body: {
  "refreshToken": "uuid-token-here"
}
Response: {
  "user": { ... },
  "accessToken": "new-token",
  "refreshToken": "new-refresh-token"
}
```

### OAuth - Google
```
GET /auth/oauth/google
# Redirects to Google login

GET /auth/oauth/google/callback
# Callback from Google, redirects to frontend with tokens
```

### OAuth - Microsoft
```
GET /auth/oauth/microsoft
# Redirects to Microsoft login

GET /auth/oauth/microsoft/callback
# Callback from Microsoft, redirects to frontend with tokens
```

### Get Current User
```
GET /auth/me
Headers: {
  "Authorization": "Bearer <access-token>"
}
Response: {
  "id": "...",
  "email": "...",
  "firstName": "...",
  ...
}
```

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRATION=15m
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRATION=7d

# OAuth - Google
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3001/auth/oauth/google/callback

# OAuth - Microsoft
MICROSOFT_CLIENT_ID=your-microsoft-client-id
MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret
MICROSOFT_CALLBACK_URL=http://localhost:3001/auth/oauth/microsoft/callback

# Service Port
PORT=3001
```

## Running Locally

```bash
# Install dependencies
npm install

# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## Docker

```bash
# Build image
docker build -t aiplatform-auth .

# Run container
docker run -p 3001:3001 \
  -e DATABASE_URL=postgresql://... \
  -e JWT_SECRET=... \
  aiplatform-auth
```

## Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Security Features

- **Password Hashing**: bcrypt with salt rounds
- **Token Expiration**: Short-lived access tokens
- **Refresh Token Rotation**: Prevents token reuse
- **OAuth State Validation**: CSRF protection
- **SQL Injection Prevention**: Parameterized queries
- **Input Validation**: class-validator decorators

## Database Schema

The auth service uses the following tables:
- `users` - User accounts
- `refresh_tokens` - JWT refresh token storage
- `oauth_accounts` - OAuth provider linkages
- `sessions` - Active session tracking

See `database/migrations/001_initial_schema.sql` for full schema.
