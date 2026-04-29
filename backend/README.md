# Sands Backend - API Server

Backend API for Makueni Sand Mining Management System.

## Setup

```bash
npm install
```

## Environment Variables

Create `.env` file:

```env
# Server
NODE_ENV=development
PORT=5000
API_BASE_URL=http://localhost:5000

# Database
DATABASE_URL=mysql://user:password@localhost:3306/sands_db

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000

# Demo User (for development)
DEMO_MODE=false
```

## Development

```bash
npm run dev
```

## Database

### Setup MySQL

```bash
mysql -u root -p
CREATE DATABASE sands_db;
```

### Run Migrations

```bash
npm run prisma:migrate
```

### Seed Demo Data

```bash
npm run prisma:seed
```

## Build & Run

```bash
npm run build
npm start
```

## API Documentation

See `/docs` directory for endpoint documentation.

### Base URL

`http://localhost:5000/api`

### Key Endpoints

- **Auth**: `/auth/*`
- **Users**: `/users/*`
- **Sites**: `/sites/*`
- **Reports**: `/reports/*`
- **Blogs**: `/blogs/*`
- **Upload**: `/upload/*`

## Testing

```bash
npm test
```

## Production

1. Set `NODE_ENV=production`
2. Update all secrets and URLs
3. Configure HTTPS/reverse proxy
4. Setup database backups
5. Enable monitoring and logging
