# PowerShell script to initialize database
# Run this with: .\init-db.ps1

Write-Host ""
Write-Host "[INIT] Initializing Garage360 Database" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "[OK] Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "        Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check if .env.local exists
if (Test-Path ".env.local") {
    Write-Host "[OK] .env.local file found" -ForegroundColor Green
} else {
    Write-Host "[WARN] .env.local file NOT found!" -ForegroundColor Red
    Write-Host "       Creating .env.local with your database credentials..." -ForegroundColor Yellow
    
    $envContent = @"
# PostgreSQL Database Configuration
POSTGRES_HOST=10.199.100.34
POSTGRES_PORT=5432
POSTGRES_DATABASE=garage360_db
POSTGRES_USER=user_garage360
POSTGRES_PASSWORD=lmdi@123

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-change-this-in-production-min-32-chars

# Node Environment
NODE_ENV=development
"@
    
    Set-Content -Path ".env.local" -Value $envContent -Encoding UTF8
    Write-Host "[OK] Created .env.local file" -ForegroundColor Green
}

Write-Host ""
Write-Host "[INFO] Creating database tables and sample data..." -ForegroundColor Cyan
Write-Host ""

# Run the initialization script
node scripts/init-database.js

Write-Host ""
Write-Host "[SUCCESS] Database initialization complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Run 'npm run dev' to start the development server" -ForegroundColor White
Write-Host "  2. Open http://localhost:3000 in your browser" -ForegroundColor White
Write-Host "  3. Test creating/updating users" -ForegroundColor White
Write-Host ""

