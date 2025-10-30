# 🚀 Garage Payment Manager - Production Hosting Guide

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Build Process](#build-process)
4. [Local Production Testing](#local-production-testing)
5. [Cloud Hosting Options](#cloud-hosting-options)
6. [Database Configuration](#database-configuration)
7. [Security Considerations](#security-considerations)
8. [Performance Optimization](#performance-optimization)
9. [Monitoring & Logging](#monitoring--logging)
10. [Troubleshooting](#troubleshooting)
11. [Maintenance](#maintenance)

---

## Prerequisites

### System Requirements
- **Node.js**: Version 18.x or higher
- **npm**: Version 8.x or higher
- **Database**: PostgreSQL (recommended) or MySQL
- **Memory**: Minimum 2GB RAM
- **Storage**: Minimum 10GB free space

### Required Accounts
- Cloud hosting provider account (Vercel, Netlify, Railway, etc.)
- Database hosting service (if not using cloud provider's database)
- Domain name (optional but recommended)

---

## Environment Setup

### 1. Environment Variables

Create a `.env.production` file with the following variables:

```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@host:port/database_name
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=garage_payment_manager
DB_USER=your-db-user
DB_PASSWORD=your-secure-password

# Authentication
BETTER_AUTH_SECRET=your-super-secret-key-here
BETTER_AUTH_URL=https://your-domain.com

# Application Settings
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
PORT=3000

# Email Configuration (if using email features)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# File Upload (if applicable)
UPLOAD_MAX_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,application/pdf
```

### 2. Database Setup

#### PostgreSQL Setup
```sql
-- Create database
CREATE DATABASE garage_payment_manager;

-- Create user
CREATE USER garage_user WITH PASSWORD 'secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE garage_payment_manager TO garage_user;
```

#### Run Database Migrations
```bash
# Initialize database tables
npm run db:setup

# Seed initial data
npm run db:seed

# Verify database connection
npm run db:test
```

---

## Build Process

### 1. Pre-Build Checklist
- [ ] All environment variables configured
- [ ] Database connection tested
- [ ] Dependencies installed (`npm install --legacy-peer-deps`)
- [ ] Code linting passed
- [ ] Tests passing (if applicable)

### 2. Production Build Commands

```bash
# Install dependencies
npm install --legacy-peer-deps

# Create production build
npm run build

# Verify build output
ls -la .next/

# Test production build locally
npm start
```

### 3. Build Optimization

The build process includes:
- **Code splitting**: Automatic bundle optimization
- **Image optimization**: Next.js Image component optimization
- **Static generation**: Pre-rendered pages for better performance
- **Tree shaking**: Removal of unused code
- **Minification**: JavaScript and CSS compression

---

## Local Production Testing

### 1. Start Production Server
```bash
# Method 1: Direct command
npm start

# Method 2: Using start script
START_PRODUCTION.bat

# Method 3: PowerShell script
.\START_PRODUCTION.ps1
```

### 2. Test Production Build
```bash
# Test all routes
curl http://localhost:3000/api/health

# Test authentication
curl http://localhost:3000/api/auth/get-session

# Test database connection
curl http://localhost:3000/api/stats
```

### 3. Performance Testing
```bash
# Install testing tools
npm install -g lighthouse

# Run performance audit
lighthouse http://localhost:3000 --output html --output-path ./lighthouse-report.html
```

---

## Cloud Hosting Options

### 1. Vercel (Recommended for Next.js)

#### Setup Process
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

#### Vercel Configuration
Create `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "env": {
    "DATABASE_URL": "@database-url",
    "BETTER_AUTH_SECRET": "@better-auth-secret"
  }
}
```

#### Environment Variables in Vercel
1. Go to Vercel Dashboard → Project Settings → Environment Variables
2. Add all production environment variables
3. Set environment to "Production"

### 2. Netlify

#### Setup Process
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod
```

#### Netlify Configuration
Create `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200
```

### 3. Railway

#### Setup Process
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login to Railway
railway login

# Deploy
railway up
```

#### Railway Configuration
Create `railway.json`:
```json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "npm start",
    "healthcheckPath": "/api/health"
  }
}
```

### 4. DigitalOcean App Platform

#### Setup Process
1. Connect GitHub repository
2. Configure build settings:
   - **Build Command**: `npm run build`
   - **Run Command**: `npm start`
   - **Source Directory**: `/`

#### App Spec Configuration
```yaml
name: garage-payment-manager
services:
- name: web
  source_dir: /
  github:
    repo: your-username/garage-payment-manager
    branch: main
  run_command: npm start
  build_command: npm run build
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: NODE_ENV
    value: production
  - key: DATABASE_URL
    value: ${db.DATABASE_URL}
```

### 5. AWS (Advanced)

#### Using AWS Amplify
```bash
# Install AWS CLI
npm i -g @aws-amplify/cli

# Initialize Amplify
amplify init

# Add hosting
amplify add hosting

# Deploy
amplify publish
```

#### Using AWS EC2
```bash
# Install PM2 for process management
npm install -g pm2

# Create ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'garage-payment-manager',
    script: 'npm',
    args: 'start',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
EOF

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

---

## Database Configuration

### 1. Production Database Setup

#### PostgreSQL (Recommended)
```bash
# Install PostgreSQL client
npm install pg

# Create production database
createdb garage_payment_manager_prod

# Run migrations
npm run db:setup
```

#### Database Connection Pooling
```javascript
// lib/db-production.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export default pool;
```

### 2. Database Backup Strategy

#### Automated Backups
```bash
# Create backup script
cat > backup-db.sh << EOF
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump $DATABASE_URL > backup_$DATE.sql
aws s3 cp backup_$DATE.sql s3://your-backup-bucket/
EOF

# Make executable
chmod +x backup-db.sh

# Schedule with cron
crontab -e
# Add: 0 2 * * * /path/to/backup-db.sh
```

---

## Security Considerations

### 1. Environment Security
- [ ] Use strong, unique passwords
- [ ] Enable database SSL connections
- [ ] Set up proper CORS policies
- [ ] Configure rate limiting
- [ ] Enable HTTPS only

### 2. Authentication Security
```javascript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Security headers
  const response = NextResponse.next();
  
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  
  return response;
}
```

### 3. API Security
```javascript
// lib/api-security.ts
export const rateLimit = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
};

export const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-domain.com'] 
    : ['http://localhost:3000'],
  credentials: true,
};
```

---

## Performance Optimization

### 1. Next.js Optimizations
```javascript
// next.config.mjs
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  
  // Image optimization
  images: {
    domains: ['your-cdn-domain.com'],
    formats: ['image/webp', 'image/avif'],
  },
  
  // Bundle analyzer
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
    }
    return config;
  },
};
```

### 2. Caching Strategy
```javascript
// lib/cache.ts
import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export const cache = {
  async get(key: string) {
    return await redis.get(key);
  },
  
  async set(key: string, value: any, ttl: number = 3600) {
    return await redis.setex(key, ttl, JSON.stringify(value));
  },
  
  async del(key: string) {
    return await redis.del(key);
  }
};
```

### 3. Database Optimization
```sql
-- Create indexes for better performance
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_created_at ON payments(created_at);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_users_email ON users(email);
```

---

## Monitoring & Logging

### 1. Application Monitoring

#### Using PM2 (if self-hosting)
```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start npm --name "garage-payment-manager" -- start

# Monitor
pm2 monit

# View logs
pm2 logs garage-payment-manager
```

#### Health Check Endpoint
```javascript
// app/api/health/route.ts
export async function GET() {
  try {
    // Check database connection
    await db.query('SELECT 1');
    
    return Response.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  } catch (error) {
    return Response.json({
      status: 'unhealthy',
      error: error.message,
    }, { status: 500 });
  }
}
```

### 2. Logging Configuration
```javascript
// lib/logger.ts
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

export default logger;
```

---

## Troubleshooting

### Common Issues and Solutions

#### 1. Build Failures
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
npm run build
```

#### 2. Database Connection Issues
```bash
# Test database connection
npm run db:test

# Check environment variables
echo $DATABASE_URL

# Verify database is running
pg_isready -h $DB_HOST -p $DB_PORT
```

#### 3. Memory Issues
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
npm start
```

#### 4. Port Conflicts
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
PORT=3001 npm start
```

### Debug Commands
```bash
# Check application status
curl http://localhost:3000/api/health

# View application logs
pm2 logs garage-payment-manager

# Check system resources
htop
df -h
free -h
```

---

## Maintenance

### 1. Regular Updates
```bash
# Update dependencies
npm update

# Check for security vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

### 2. Database Maintenance
```sql
-- Analyze database performance
ANALYZE;

-- Vacuum database
VACUUM ANALYZE;

-- Check database size
SELECT pg_size_pretty(pg_database_size('garage_payment_manager'));
```

### 3. Backup Strategy
```bash
# Daily automated backup
0 2 * * * /path/to/backup-script.sh

# Weekly full backup
0 3 * * 0 /path/to/full-backup.sh

# Monthly archive
0 4 1 * * /path/to/archive-backup.sh
```

---

## Quick Reference

### Essential Commands
```bash
# Development
npm run dev

# Production build
npm run build

# Start production server
npm start

# Database setup
npm run db:setup

# Test database
npm run db:test
```

### Important Files
- `package.json` - Dependencies and scripts
- `next.config.mjs` - Next.js configuration
- `.env.production` - Production environment variables
- `START_PRODUCTION.bat` - Windows start script
- `START_PRODUCTION.ps1` - PowerShell start script

### Support Resources
- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Deployment Guide](https://vercel.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Better Auth Documentation](https://www.better-auth.com/docs)

---

## Conclusion

This guide provides comprehensive instructions for hosting your Garage Payment Manager application in production. Choose the hosting option that best fits your needs and budget, and always test thoroughly before deploying to production.

For additional support or questions, refer to the troubleshooting section or consult the official documentation of your chosen hosting platform.
