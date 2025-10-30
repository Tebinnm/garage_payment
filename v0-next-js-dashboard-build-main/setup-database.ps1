# Automated Database Setup Script for Windows PowerShell
# Run this script to set up PostgreSQL database for Garage Payment Manager

Write-Host "🚀 Garage Payment Manager - Database Setup" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is installed
Write-Host "📦 Checking PostgreSQL installation..." -ForegroundColor Yellow
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue

if (-not $psqlPath) {
    Write-Host "❌ PostgreSQL is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install PostgreSQL first:" -ForegroundColor Yellow
    Write-Host "1. Download from: https://www.postgresql.org/download/windows/" -ForegroundColor White
    Write-Host "2. Run the installer" -ForegroundColor White
    Write-Host "3. Remember your password!" -ForegroundColor White
    Write-Host "4. Run this script again" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "✅ PostgreSQL found: $($psqlPath.Source)" -ForegroundColor Green
Write-Host ""

# Get PostgreSQL password
Write-Host "🔐 Enter PostgreSQL password for user 'postgres':" -ForegroundColor Yellow
$password = Read-Host -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
$plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

# Set environment variable for psql
$env:PGPASSWORD = $plainPassword

# Check if database exists
Write-Host "🔍 Checking if database exists..." -ForegroundColor Yellow
$dbExists = psql -U postgres -lqt 2>$null | Select-String -Pattern "garage_payment_manager"

if ($dbExists) {
    Write-Host "✅ Database 'garage_payment_manager' already exists" -ForegroundColor Green
} else {
    Write-Host "📝 Creating database 'garage_payment_manager'..." -ForegroundColor Yellow
    psql -U postgres -c "CREATE DATABASE garage_payment_manager;" 2>$null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database created successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to create database" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""

# Run schema file
Write-Host "📋 Creating tables and inserting sample data..." -ForegroundColor Yellow
$schemaFile = "lib\db-schema.sql"

if (Test-Path $schemaFile) {
    psql -U postgres -d garage_payment_manager -f $schemaFile 2>$null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Tables created and sample data inserted!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Schema execution completed with warnings" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ Schema file not found: $schemaFile" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Create .env file
Write-Host "⚙️  Creating .env file..." -ForegroundColor Yellow

$envContent = @"
# Database Connection
DATABASE_URL=postgresql://postgres:$plainPassword@localhost:5432/garage_payment_manager

# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=super-secret-key-change-this-in-production-$(Get-Random -Minimum 100000 -Maximum 999999)

# Note: In production, generate a secure secret with:
# openssl rand -base64 32
"@

$envContent | Out-File -FilePath ".env" -Encoding UTF8 -Force
Write-Host "✅ .env file created!" -ForegroundColor Green

Write-Host ""

# Verify setup
Write-Host "🔍 Verifying database setup..." -ForegroundColor Yellow
$tableCount = psql -U postgres -d garage_payment_manager -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>$null

if ($tableCount -gt 0) {
    Write-Host "✅ Found $($tableCount.Trim()) tables in database" -ForegroundColor Green
} else {
    Write-Host "⚠️  Could not verify tables" -ForegroundColor Yellow
}

# Check users
$userCount = psql -U postgres -d garage_payment_manager -t -c "SELECT COUNT(*) FROM users;" 2>$null
if ($userCount) {
    Write-Host "✅ Found $($userCount.Trim()) users in database" -ForegroundColor Green
}

# Check branches
$branchCount = psql -U postgres -d garage_payment_manager -t -c "SELECT COUNT(*) FROM branches;" 2>$null
if ($branchCount) {
    Write-Host "✅ Found $($branchCount.Trim()) branches in database" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🎉 Database Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Start your app: npm run dev" -ForegroundColor White
Write-Host "2. Login with: demo@example.com / demo123" -ForegroundColor White
Write-Host "3. Add/Edit users - they will save to database!" -ForegroundColor White
Write-Host ""
Write-Host "Demo accounts:" -ForegroundColor Yellow
Write-Host "  • demo@example.com / demo123 (Admin)" -ForegroundColor White
Write-Host "  • admin@garage360.com / admin123 (Admin)" -ForegroundColor White
Write-Host ""
Write-Host "Your data is now stored permanently in PostgreSQL! 🎊" -ForegroundColor Green

# Clear password from environment
$env:PGPASSWORD = ""

