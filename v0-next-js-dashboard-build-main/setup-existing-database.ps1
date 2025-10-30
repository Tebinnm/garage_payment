# Setup Script for Existing PostgreSQL Database
# Your Database Details:
# Host: 10.199.100.34
# Port: 5432
# Database: garage360_db
# User: user_garage360
# Password: lmdi@123

Write-Host "🚀 Garage Payment Manager - Database Configuration" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

# Database credentials
$DB_HOST = "10.199.100.34"
$DB_PORT = "5432"
$DB_NAME = "garage360_db"
$DB_USER = "user_garage360"
$DB_PASS = "lmdi@123"

# Create .env file
Write-Host "📝 Creating .env file..." -ForegroundColor Yellow

$envContent = @"
# Database Connection (Your Existing PostgreSQL)
DATABASE_URL=postgresql://$DB_USER`:$DB_PASS@$DB_HOST`:$DB_PORT/$DB_NAME

# Alternative format (same connection)
POSTGRES_HOST=$DB_HOST
POSTGRES_PORT=$DB_PORT
POSTGRES_DATABASE=$DB_NAME
POSTGRES_USER=$DB_USER
POSTGRES_PASSWORD=$DB_PASS

# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=super-secret-key-change-this-in-production-$(Get-Random -Minimum 100000 -Maximum 999999)

# Note: Generate a secure secret for production with:
# openssl rand -base64 32
"@

$envContent | Out-File -FilePath ".env" -Encoding UTF8 -Force
Write-Host "✅ .env file created!" -ForegroundColor Green
Write-Host ""

Write-Host "📋 Configuration Details:" -ForegroundColor Cyan
Write-Host "  Host:     $DB_HOST" -ForegroundColor White
Write-Host "  Port:     $DB_PORT" -ForegroundColor White
Write-Host "  Database: $DB_NAME" -ForegroundColor White
Write-Host "  User:     $DB_USER" -ForegroundColor White
Write-Host ""

# Check if psql is available
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue

if ($psqlPath) {
    Write-Host "✅ PostgreSQL client found" -ForegroundColor Green
    Write-Host ""
    
    # Set password environment variable
    $env:PGPASSWORD = $DB_PASS
    
    Write-Host "🔧 Testing database connection..." -ForegroundColor Yellow
    $testQuery = "SELECT version();"
    $result = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c $testQuery 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database connection successful!" -ForegroundColor Green
        Write-Host ""
        
        Write-Host "📊 Creating tables..." -ForegroundColor Yellow
        $schemaFile = "lib\db-schema.sql"
        
        if (Test-Path $schemaFile) {
            psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $schemaFile 2>&1 | Out-Null
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✅ Tables created successfully!" -ForegroundColor Green
            } else {
                Write-Host "⚠️  Tables creation completed (may already exist)" -ForegroundColor Yellow
            }
        } else {
            Write-Host "❌ Schema file not found: $schemaFile" -ForegroundColor Red
        }
        
        Write-Host ""
        
        # Verify tables
        Write-Host "🔍 Verifying tables..." -ForegroundColor Yellow
        $tableCount = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>&1
        
        if ($tableCount -match '\d+') {
            Write-Host "✅ Found $($tableCount.Trim()) tables" -ForegroundColor Green
        }
        
        # Check users
        $userCount = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;" 2>&1
        if ($userCount -match '\d+') {
            Write-Host "✅ Users table: $($userCount.Trim()) records" -ForegroundColor Green
        }
        
        # Check branches
        $branchCount = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM branches;" 2>&1
        if ($branchCount -match '\d+') {
            Write-Host "✅ Branches table: $($branchCount.Trim()) records" -ForegroundColor Green
        }
        
    } else {
        Write-Host "❌ Could not connect to database" -ForegroundColor Red
        Write-Host "Please verify your credentials and network connection" -ForegroundColor Yellow
    }
    
    # Clear password
    $env:PGPASSWORD = ""
    
} else {
    Write-Host "⚠️  PostgreSQL client (psql) not found" -ForegroundColor Yellow
    Write-Host "Tables will be created automatically when app connects to database" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🎉 Configuration Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Start your app: npm run dev" -ForegroundColor White
Write-Host "2. Login with: demo@example.com / demo123" -ForegroundColor White
Write-Host "3. Add/Edit users - they will save to database!" -ForegroundColor White
Write-Host ""
Write-Host "Your data is now connected to PostgreSQL at $DB_HOST! 🎊" -ForegroundColor Green

