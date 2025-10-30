#!/bin/bash

# Production Setup Script for Garage Payment Manager
# This script sets up the application for production deployment on Linux

set -e  # Exit on any error

echo "🚀 Starting production setup for Garage Payment Manager..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    print_warning "Running as root. Consider using a non-root user for security."
fi

# Check Node.js version
print_status "Checking Node.js version..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18+ is required. Current version: $(node --version)"
    exit 1
fi

print_success "Node.js version: $(node --version)"

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    print_error ".env.production file not found!"
    print_status "Please create .env.production file with your database configuration."
    print_status "You can copy from .env.production.example and update the values."
    exit 1
fi

# Load environment variables
print_status "Loading environment variables..."
export $(cat .env.production | grep -v '^#' | xargs)

# Validate required environment variables
print_status "Validating environment variables..."
REQUIRED_VARS=("DATABASE_URL" "BETTER_AUTH_SECRET" "BETTER_AUTH_URL" "NEXT_PUBLIC_APP_URL")

for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        print_error "Required environment variable $var is not set!"
        exit 1
    fi
done

print_success "All required environment variables are set"

# Install dependencies
print_status "Installing dependencies..."
npm ci --production=false

# Test database connection
print_status "Testing database connection..."
if ! npm run db:test; then
    print_error "Database connection test failed!"
    print_status "Please check your DATABASE_URL in .env.production"
    exit 1
fi

print_success "Database connection test passed"

# Setup BetterAuth database tables
print_status "Setting up BetterAuth database tables..."
if ! npm run db:betterauth; then
    print_error "BetterAuth database setup failed!"
    exit 1
fi

print_success "BetterAuth database tables created"

# Setup main database tables
print_status "Setting up main database tables..."
if ! npm run db:setup; then
    print_error "Main database setup failed!"
    exit 1
fi

print_success "Main database tables created"

# Build the application
print_status "Building the application..."
if ! npm run build; then
    print_error "Application build failed!"
    exit 1
fi

print_success "Application built successfully"

# Create systemd service file
print_status "Creating systemd service file..."
sudo tee /etc/systemd/system/garage-payment-manager.service > /dev/null <<EOF
[Unit]
Description=Garage Payment Manager
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$(pwd)
Environment=NODE_ENV=production
EnvironmentFile=$(pwd)/.env.production
ExecStart=$(which node) server.js
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

print_success "Systemd service file created"

# Reload systemd and enable service
print_status "Enabling and starting service..."
sudo systemctl daemon-reload
sudo systemctl enable garage-payment-manager

print_success "Service enabled (not started yet)"

# Create PM2 ecosystem file for alternative process management
print_status "Creating PM2 ecosystem configuration..."
cat > ecosystem.config.js <<EOF
module.exports = {
  apps: [{
    name: 'garage-payment-manager',
    script: 'server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production'
    },
    env_production: {
      NODE_ENV: 'production'
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=1024'
  }]
}
EOF

print_success "PM2 ecosystem configuration created"

# Create logs directory
mkdir -p logs

# Set up log rotation
print_status "Setting up log rotation..."
sudo tee /etc/logrotate.d/garage-payment-manager > /dev/null <<EOF
$(pwd)/logs/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
    postrotate
        systemctl reload garage-payment-manager 2>/dev/null || true
    endscript
}
EOF

print_success "Log rotation configured"

# Create health check script
print_status "Creating health check script..."
cat > health-check.sh <<'EOF'
#!/bin/bash

# Health check script for Garage Payment Manager
APP_URL="http://localhost:3000"
HEALTH_ENDPOINT="$APP_URL/api/health"

# Check if the application is responding
if curl -f -s "$HEALTH_ENDPOINT" > /dev/null; then
    echo "✅ Application is healthy"
    exit 0
else
    echo "❌ Application health check failed"
    exit 1
fi
EOF

chmod +x health-check.sh
print_success "Health check script created"

# Create backup script
print_status "Creating database backup script..."
cat > backup-db.sh <<'EOF'
#!/bin/bash

# Database backup script
BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/garage_db_backup_$DATE.sql"

mkdir -p "$BACKUP_DIR"

# Create database backup
pg_dump "$DATABASE_URL" > "$BACKUP_FILE"

if [ $? -eq 0 ]; then
    echo "✅ Database backup created: $BACKUP_FILE"
    
    # Keep only last 7 backups
    ls -t "$BACKUP_DIR"/garage_db_backup_*.sql | tail -n +8 | xargs -r rm
    
    echo "✅ Old backups cleaned up"
else
    echo "❌ Database backup failed"
    exit 1
fi
EOF

chmod +x backup-db.sh
mkdir -p backups
print_success "Database backup script created"

# Create production start script
print_status "Creating production start script..."
cat > start-production.sh <<'EOF'
#!/bin/bash

# Production start script for Garage Payment Manager
echo "🚀 Starting Garage Payment Manager in production mode..."

# Load environment variables
export $(cat .env.production | grep -v '^#' | xargs)

# Start with PM2 (recommended for production)
if command -v pm2 &> /dev/null; then
    echo "Starting with PM2..."
    pm2 start ecosystem.config.js --env production
    pm2 save
    pm2 startup
else
    echo "PM2 not found, starting with systemd..."
    sudo systemctl start garage-payment-manager
    sudo systemctl status garage-payment-manager
fi

echo "✅ Application started successfully!"
echo "📊 Monitor logs with: pm2 logs garage-payment-manager"
echo "🔍 Check status with: pm2 status"
EOF

chmod +x start-production.sh
print_success "Production start script created"

# Create production stop script
print_status "Creating production stop script..."
cat > stop-production.sh <<'EOF'
#!/bin/bash

# Production stop script for Garage Payment Manager
echo "🛑 Stopping Garage Payment Manager..."

# Stop with PM2 if available
if command -v pm2 &> /dev/null && pm2 list | grep -q garage-payment-manager; then
    echo "Stopping with PM2..."
    pm2 stop garage-payment-manager
    pm2 delete garage-payment-manager
else
    echo "Stopping with systemd..."
    sudo systemctl stop garage-payment-manager
fi

echo "✅ Application stopped successfully!"
EOF

chmod +x stop-production.sh
print_success "Production stop script created"

# Final instructions
print_success "🎉 Production setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Review your .env.production configuration"
echo "2. Start the application: ./start-production.sh"
echo "3. Monitor logs: pm2 logs garage-payment-manager"
echo "4. Check status: pm2 status"
echo "5. Set up SSL certificate if needed"
echo "6. Configure firewall rules"
echo ""
echo "🔧 Management commands:"
echo "  Start:   ./start-production.sh"
echo "  Stop:    ./stop-production.sh"
echo "  Health:  ./health-check.sh"
echo "  Backup:  ./backup-db.sh"
echo ""
echo "📊 Monitoring:"
echo "  PM2 Dashboard: pm2 monit"
echo "  System logs:   journalctl -u garage-payment-manager -f"
echo "  App logs:      pm2 logs garage-payment-manager"
echo ""
print_warning "Remember to:"
echo "  - Set up SSL certificates for HTTPS"
echo "  - Configure firewall rules"
echo "  - Set up regular database backups"
echo "  - Monitor application performance"
echo "  - Keep dependencies updated"

