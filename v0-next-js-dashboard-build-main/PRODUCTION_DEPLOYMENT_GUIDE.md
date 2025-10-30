# Production Deployment Guide for Garage Payment Manager

## 🚀 Quick Start

### Prerequisites
- Linux server (Ubuntu 20.04+ recommended)
- Node.js 18+ installed
- PostgreSQL 12+ installed and running
- PM2 installed globally (`npm install -g pm2`)
- SSL certificate (for HTTPS)

### 1. Environment Setup

Copy the production environment template:
```bash
cp .env.production.example .env.production
```

Edit `.env.production` with your actual values:
```bash
# Database Configuration - REQUIRED
DATABASE_URL=postgresql://username:password@host:port/database_name

# BetterAuth Configuration - REQUIRED
BETTER_AUTH_SECRET=your-super-secret-key-min-32-chars-long-change-this-in-production
BETTER_AUTH_URL=https://your-domain.com

# Next.js Configuration
NEXT_PUBLIC_APP_URL=https://your-domain.com
NODE_ENV=production
```

### 2. Database Setup

Ensure PostgreSQL is running and create the database:
```bash
# Create database
sudo -u postgres createdb garage_payment_manager

# Test connection
npm run db:test
```

### 3. Production Setup

Run the automated setup script:
```bash
chmod +x setup-production.sh
./setup-production.sh
```

This script will:
- ✅ Validate environment variables
- ✅ Install dependencies
- ✅ Test database connection
- ✅ Setup BetterAuth tables
- ✅ Setup main database tables
- ✅ Build the application
- ✅ Create systemd service
- ✅ Setup PM2 configuration
- ✅ Configure log rotation
- ✅ Create management scripts

### 4. Start the Application

```bash
# Start with PM2 (recommended)
./start-production.sh

# Or start with systemd
sudo systemctl start garage-payment-manager
```

## 🔧 Management Commands

### Application Control
```bash
# Start application
./start-production.sh

# Stop application
./stop-production.sh

# Check health
./health-check.sh

# Database backup
./backup-db.sh
```

### PM2 Commands
```bash
# View status
pm2 status

# View logs
pm2 logs garage-payment-manager

# Restart application
pm2 restart garage-payment-manager

# Monitor dashboard
pm2 monit
```

### Systemd Commands
```bash
# Start service
sudo systemctl start garage-payment-manager

# Stop service
sudo systemctl stop garage-payment-manager

# Restart service
sudo systemctl restart garage-payment-manager

# View logs
journalctl -u garage-payment-manager -f

# Check status
sudo systemctl status garage-payment-manager
```

## 📊 Monitoring & Health Checks

### Health Check Endpoint
The application provides a health check endpoint at `/api/health`:

```bash
curl http://localhost:3000/api/health
```

Response includes:
- Database connectivity status
- Environment variable validation
- Memory usage
- Application uptime
- Detailed error information

### Database Health Check
```bash
npm run db:health
```

### Log Monitoring
```bash
# Application logs
pm2 logs garage-payment-manager

# System logs
journalctl -u garage-payment-manager -f

# Log files location
tail -f logs/combined.log
```

## 🔒 Security Configuration

### SSL/HTTPS Setup
1. Obtain SSL certificate (Let's Encrypt recommended)
2. Configure reverse proxy (Nginx recommended)
3. Update environment variables with HTTPS URLs

### Firewall Configuration
```bash
# Allow SSH, HTTP, HTTPS
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443

# Enable firewall
sudo ufw enable
```

### Database Security
- Use strong passwords
- Enable SSL connections
- Restrict database access by IP
- Regular security updates

## 🗄️ Database Management

### Backup Strategy
```bash
# Manual backup
./backup-db.sh

# Automated daily backups (add to crontab)
0 2 * * * /path/to/your/app/backup-db.sh
```

### Database Maintenance
```bash
# Check database status
npm run db:check

# Verify data integrity
npm run db:verify

# Update database schema
npm run db:setup
```

## 🚨 Troubleshooting

### Common Issues

#### BetterAuth Database Adapter Error
**Error**: `Failed to initialize database adapter`

**Solutions**:
1. Check DATABASE_URL format: `postgresql://user:pass@host:port/db`
2. Verify database server is running
3. Check network connectivity
4. Validate credentials
5. Ensure database exists

```bash
# Test database connection
npm run db:test

# Check environment variables
echo $DATABASE_URL
```

#### Application Won't Start
**Solutions**:
1. Check logs: `pm2 logs garage-payment-manager`
2. Verify environment variables
3. Check port availability
4. Validate database connection

#### Database Connection Issues
**Solutions**:
1. Check PostgreSQL status: `sudo systemctl status postgresql`
2. Verify connection string format
3. Check firewall rules
4. Test with psql: `psql $DATABASE_URL`

### Log Analysis
```bash
# Application errors
grep "ERROR" logs/err.log

# Database errors
grep "Database" logs/combined.log

# Performance issues
grep "Slow query" logs/out.log
```

## 📈 Performance Optimization

### Database Optimization
- Enable connection pooling
- Configure appropriate pool sizes
- Monitor slow queries
- Regular VACUUM and ANALYZE

### Application Optimization
- Use PM2 cluster mode
- Configure memory limits
- Enable compression
- Optimize images and assets

### Monitoring
- Set up application monitoring
- Monitor database performance
- Track error rates
- Monitor resource usage

## 🔄 Updates & Maintenance

### Application Updates
```bash
# Pull latest changes
git pull origin main

# Install dependencies
npm ci

# Run database migrations
npm run db:setup

# Build and restart
npm run build
pm2 restart garage-payment-manager
```

### System Updates
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Update Node.js (if needed)
# Use Node Version Manager (nvm)
```

## 📞 Support

### Health Check Commands
```bash
# Overall health
curl http://localhost:3000/api/health

# Database health
npm run db:health

# Application status
pm2 status
```

### Log Locations
- Application logs: `logs/`
- System logs: `journalctl -u garage-payment-manager`
- PM2 logs: `pm2 logs`

### Emergency Procedures
1. **Application down**: `pm2 restart garage-payment-manager`
2. **Database issues**: Check PostgreSQL status and logs
3. **Memory issues**: `pm2 restart garage-payment-manager`
4. **SSL issues**: Check certificate validity and configuration

---

## 📋 Production Checklist

- [ ] Environment variables configured
- [ ] Database created and accessible
- [ ] SSL certificate installed
- [ ] Firewall configured
- [ ] Application built successfully
- [ ] Health checks passing
- [ ] Monitoring configured
- [ ] Backup strategy implemented
- [ ] Log rotation configured
- [ ] Performance optimized

---

**Need help?** Check the logs first, then review this guide for common solutions.

