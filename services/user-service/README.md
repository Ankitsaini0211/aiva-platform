# User Service

User profile and organization management microservice for the AI Communication Platform.

## Features

- **User Profiles**: View and update user information
- **Organization Management**: Create and manage institutions/companies
- **Multi-tenancy**: Users can belong to multiple organizations
- **Role-based Access**: Different roles (student, faculty, employee, admin)
- **Secure Access**: JWT-protected endpoints

## Tech Stack

- NestJS (Node.js + TypeScript)
- PostgreSQL for data persistence
- JWT authentication via Passport
- Input validation with class-validator

## API Endpoints

### Health Check
```
GET /health
Response: { "status": "ok", "service": "user-service", "timestamp": "..." }
```

### User Profile
```
GET /users/profile
Headers: { "Authorization": "Bearer <token>" }
Response: {
  "id": "...",
  "email": "...",
  "firstName": "...",
  "lastName": "...",
  "role": "student",
  "organizations": [...]
}
```

### Update Profile
```
PUT /users/profile
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "firstName": "Jane",
  "lastName": "Smith",
  "phone": "+1234567890",
  "avatarUrl": "https://..."
}
Response: { updated user profile }
```

### Get User by ID
```
GET /users/:id
Headers: { "Authorization": "Bearer <token>" }
Response: { user profile }
```

### List Organizations
```
GET /organizations
Headers: { "Authorization": "Bearer <token>" }
Response: [
  {
    "id": "...",
    "name": "Demo University",
    "type": "university",
    "domain": "demo.edu",
    ...
  },
  ...
]
```

### Create Organization
```
POST /organizations
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "name": "New University",
  "type": "university",
  "domain": "new.edu",
  "settings": {}
}
Response: { created organization }
```

### Update Organization
```
PUT /organizations/:id
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "name": "Updated Name",
  "settings": { ... }
}
Response: { updated organization }
```

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# Redis
REDIS_URL=redis://localhost:6379

# JWT (must match auth service)
JWT_SECRET=your-secret-key

# Service Port
PORT=3002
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
docker build -t aiplatform-user .

# Run container
docker run -p 3002:3002 \
  -e DATABASE_URL=postgresql://... \
  -e JWT_SECRET=... \
  aiplatform-user
```

## Database Schema

The user service uses the following tables:
- `users` - User accounts and profiles
- `organizations` - Institutions and companies
- `user_organizations` - Many-to-many relationship

See `database/migrations/001_initial_schema.sql` for full schema.

## Authorization

All endpoints require a valid JWT token obtained from the auth service. The token must be passed in the `Authorization` header as a Bearer token.

## Future Enhancements

- Admin-only endpoints with role checking
- User search and filtering
- Organization invitations
- Profile picture upload
- Advanced permissions system
