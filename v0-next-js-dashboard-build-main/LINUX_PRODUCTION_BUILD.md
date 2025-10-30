# 🚀 Linux Production Build Guide

Complete guide for building and deploying the Garage Payment Manager application on Linux servers in a production-ready manner.

## 📋 Overview

This guide provides multiple deployment options for Linux production environments:

1. **Standalone Build** - Traditional Linux server deployment
2. **Docker Deployment** - Containerized deployment with Docker Compose
3. **Automated Deployment** - One-click deployment script

## 🛠️ Prerequisites

### System Requirements
- **OS**: Ubuntu 20.04+ or Debian 11+ (recommended)
- **RAM**: Minimum 2GB, Recommended 4GB+
- **Storage**: Minimum 10GB free space
- **CPU**: 2+ cores recommended

### Software Requirements
- **Node.js**: 18.0.0 or higher
- **NPM**: 8.0.0 or higher
- **PostgreSQL**: 13+ (for database)
- **Nginx**: Latest stable version
- **Git**: For version control

## 🚀 Quick Start

### Option 1: Automated Deployment (Recommended)

```bash
# 1. Clone and prepare the repository
git clone <your-repo-url>
cd garage-payment-manager

# 2. Create production environment file
cp env.production.example .env.production
# Edit .env.production with your production values

# 3. Run automated deployment
sudo chmod +x deploy-linux-production.sh
sudo ./deploy-linux-production.sh
```

### Option 2: Manual Build and Deploy

```bash
# 1. Build the application
chmod +x build-linux-production.sh
./build-linux-production.sh

# 2. Deploy to server
scp -r dist/ user@your-server:/opt/garage-payment-manager/
scp .env.production user@your-server:/opt/garage-payment-manager/.env

# 3. On the server, install dependencies and start
cd /opt/garage-payment-manager
npm install --production
./start.sh
```

### Option 3: Docker Deployment

```bash
# 1. Build and start with Docker Compose
docker-compose -f docker-compose.prod.yml up -d

# 2. Check status
docker-compose -f docker-compose.prod.yml ps
```

## 📁 Build Output Structure

After running the build script, you'll get a `dist/` directory with:

```
dist/
├── .next/                 # Next.js build output
├── public/               # Static assets
├── server.js             # Production server
├── package.json          # Production dependencies
├── .env                  # Environment variables
├── start.sh              # Start script
├── health-check.sh       # Health check script
├── ecosystem.config.js   # PM2 configuration
├── garage-payment-manager.service  # Systemd service
└── DEPLOYMENT.md         # Deployment instructions
```

## 🔧 Configuration

### Environment Variables

Create `.env.production` with these required variables:

```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@host:port/database_name
POSTGRES_HOST=your-production-host
POSTGRES_PORT=5432
POSTGRES_DATABASE=garage_payment_db_prod
POSTGRES_USER=your_production_user
POSTGRES_PASSWORD=your_production_password

# Authentication
BETTER_AUTH_SECRET=your-production-secret-key-here
BETTER_AUTH_URL=https://your-production-domain.com
NEXT_PUBLIC_APP_URL=https://your-production-domain.com

# Environment
NODE_ENV=production
PORT=3000
```

### Nginx Configuration

The deployment script automatically configures Nginx with:

- **Reverse proxy** to the Node.js application
- **Rate limiting** for API endpoints
- **Gzip compression** for better performance
- **Security headers** for enhanced security
- **Static file caching** for optimal performance

### Systemd Service

The application runs as a systemd service with:

- **Automatic restart** on failure
- **Resource limits** for memory and CPU
- **Security hardening** with restricted permissions
- **Logging** to systemd journal

## 📊 Monitoring and Health Checks

### Health Check Endpoints

- **Application Health**: `http://your-domain.com/api/health`
- **Nginx Health**: `http://your-domain.com/health`

### Monitoring Scripts

```bash
# Real-time monitoring dashboard
/opt/garage-payment-manager/monitoring/scripts/monitoring-dashboard.sh

# Health check
/opt/garage-payment-manager/monitoring/scripts/health-check.sh

# Database backup
/opt/garage-payment-manager/monitoring/scripts/backup.sh
```

### Log Locations

- **Application Logs**: `journalctl -u garage-payment-manager -f`
- **Nginx Logs**: `/var/log/nginx/access.log` and `/var/log/nginx/error.log`
- **Health Check Logs**: `/var/log/garage-payment-manager/health-check.log`
- **Backup Logs**: `/var/log/garage-payment-manager/backup.log`

## 🔒 Security Features

### Built-in Security

- **Non-root user** execution
- **Resource limits** to prevent resource exhaustion
- **Rate limiting** to prevent abuse
- **Security headers** for XSS and clickjacking protection
- **Input validation** and sanitization
- **SQL injection** protection through parameterized queries

### Recommended Additional Security

1. **Firewall Configuration**:
   ```bash
   sudo ufw enable
   sudo ufw allow ssh
   sudo ufw allow 'Nginx Full'
   ```

2. **SSL Certificate** (Let's Encrypt):
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

3. **Regular Updates**:
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

## 🚀 Performance Optimization

### Node.js Optimizations

- **Memory limit**: 4GB maximum
- **Cluster mode**: Multiple worker processes
- **Connection pooling**: Database connection optimization
- **Caching**: Static file and API response caching

### Nginx Optimizations

- **Gzip compression**: Reduces bandwidth usage
- **Static file caching**: 1-year cache for static assets
- **Connection keep-alive**: Reduces connection overhead
- **Worker processes**: Auto-scaling based on CPU cores

### Database Optimizations

- **Connection pooling**: Efficient database connections
- **Query optimization**: Indexed queries and efficient queries
- **Regular backups**: Automated daily backups

## 📈 Scaling Considerations

### Vertical Scaling

- Increase server resources (CPU, RAM, storage)
- Adjust Node.js memory limits
- Optimize database configuration

### Horizontal Scaling

- Use load balancer (HAProxy, Nginx)
- Multiple application instances
- Database read replicas
- Redis for session storage

## 🔧 Management Commands

### Service Management

```bash
# Start/Stop/Restart service
sudo systemctl start garage-payment-manager
sudo systemctl stop garage-payment-manager
sudo systemctl restart garage-payment-manager

# Check status
sudo systemctl status garage-payment-manager

# View logs
journalctl -u garage-payment-manager -f
```

### Application Management

```bash
# Health check
curl http://localhost:3000/api/health

# Database backup
/opt/garage-payment-manager/monitoring/scripts/backup.sh

# Monitoring dashboard
/opt/garage-payment-manager/monitoring/scripts/monitoring-dashboard.sh
```

### Docker Management (if using Docker)

```bash
# Start services
docker-compose -f docker-compose.prod.yml up -d

# Stop services
docker-compose -f docker-compose.prod.yml down

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Scale application
docker-compose -f docker-compose.prod.yml up -d --scale app=3
```

## 🐛 Troubleshooting

### Common Issues

1. **Application won't start**:
   ```bash
   # Check logs
   journalctl -u garage-payment-manager -f
   
   # Check environment variables
   cat /opt/garage-payment-manager/.env
   
   # Test database connection
   npm run db:test
   ```

2. **Nginx 502 Bad Gateway**:
   ```bash
   # Check if application is running
   sudo systemctl status garage-payment-manager
   
   # Check if port 3000 is listening
   sudo netstat -tlnp | grep :3000
   ```

3. **Database connection issues**:
   ```bash
   # Test database connectivity
   pg_isready -h your-host -p 5432 -U your-user
   
   # Check database logs
   sudo journalctl -u postgresql -f
   ```

### Performance Issues

1. **High memory usage**:
   - Check for memory leaks
   - Adjust Node.js memory limits
   - Monitor with `htop` or `free -h`

2. **Slow response times**:
   - Check database query performance
   - Monitor Nginx access logs
   - Use monitoring dashboard

## 📚 Additional Resources

- [Next.js Production Deployment](https://nextjs.org/docs/deployment)
- [Nginx Configuration Guide](https://nginx.org/en/docs/)
- [PostgreSQL Performance Tuning](https://wiki.postgresql.org/wiki/Performance_Optimization)
- [Linux System Administration](https://www.linux.org/docs/)

## 🤝 Support

For issues and questions:

1. Check the troubleshooting section above
2. Review application logs
3. Check system resources
4. Verify configuration files

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Happy Deploying! 🚀**
