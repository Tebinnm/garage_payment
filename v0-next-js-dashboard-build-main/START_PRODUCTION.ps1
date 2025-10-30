# PowerShell script to start the Garage Payment Manager in production mode
Write-Host "Starting Garage Payment Manager in Production Mode..." -ForegroundColor Green
Write-Host ""

# Set production environment
$env:NODE_ENV = "production"

# Start the production server
Write-Host "Starting Next.js production server on port 3000..." -ForegroundColor Yellow
npm start
