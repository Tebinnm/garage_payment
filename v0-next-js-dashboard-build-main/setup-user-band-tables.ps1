# PowerShell script to set up user band configuration tables
# This script will add the necessary tables to store user band selections

Write-Host "🔧 Setting up user band configuration tables..." -ForegroundColor Cyan

# Check if PostgreSQL is available
try {
    $pgVersion = psql --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL client found: $pgVersion" -ForegroundColor Green
    } else {
        Write-Host "❌ PostgreSQL client not found. Please install PostgreSQL or add it to PATH." -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ PostgreSQL client not found. Please install PostgreSQL or add it to PATH." -ForegroundColor Red
    exit 1
}

# Database connection parameters (adjust these as needed)
$DB_HOST = "localhost"
$DB_PORT = "5432"
$DB_NAME = "garage_payment_manager"
$DB_USER = "postgres"

Write-Host "📡 Attempting to connect to database..." -ForegroundColor Yellow
Write-Host "   Host: $DB_HOST" -ForegroundColor Gray
Write-Host "   Port: $DB_PORT" -ForegroundColor Gray
Write-Host "   Database: $DB_NAME" -ForegroundColor Gray
Write-Host "   User: $DB_USER" -ForegroundColor Gray

# Read the SQL file
$sqlFile = "lib\add-user-band-config-table.sql"
if (Test-Path $sqlFile) {
    Write-Host "📄 Reading SQL file: $sqlFile" -ForegroundColor Green
    $sqlContent = Get-Content $sqlFile -Raw
    
    # Execute the SQL
    try {
        Write-Host "🔨 Executing SQL commands..." -ForegroundColor Yellow
        $sqlContent | psql -h $DB_HOST -p $DB_PORT -d $DB_NAME -U $DB_USER
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ User band configuration tables created successfully!" -ForegroundColor Green
            Write-Host "📊 Tables created:" -ForegroundColor Cyan
            Write-Host "   - user_band_config (stores band selections per user)" -ForegroundColor White
            Write-Host "   - user_billing_config (stores billing configuration per user)" -ForegroundColor White
            Write-Host ""
            Write-Host "🎯 Default configurations added for existing users:" -ForegroundColor Cyan
            Write-Host "   - Band 1 and Band 3 selected by default" -ForegroundColor White
            Write-Host "   - 5 individual users, 0 additional branches" -ForegroundColor White
            Write-Host "   - Monthly billing type" -ForegroundColor White
        } else {
            Write-Host "❌ Error executing SQL commands. Exit code: $LASTEXITCODE" -ForegroundColor Red
        }
    } catch {
        Write-Host "❌ Error executing SQL: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "❌ SQL file not found: $sqlFile" -ForegroundColor Red
    Write-Host "💡 Make sure you're running this script from the project root directory." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Setup complete! You can now use the edit user modal to save band selections." -ForegroundColor Green
