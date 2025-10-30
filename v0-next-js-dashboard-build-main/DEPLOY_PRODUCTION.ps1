# PowerShell script for production deployment
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Garage Payment Manager - Production Deploy" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if npm is available
try {
    $npmVersion = npm --version
    Write-Host "npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "ERROR: npm is not available" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Step 1: Installing dependencies..." -ForegroundColor Yellow
npm install --legacy-peer-deps
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to install dependencies" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Step 2: Creating production build..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Build failed" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Step 3: Build completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Choose deployment option:" -ForegroundColor Cyan
Write-Host "1. Start local production server" -ForegroundColor White
Write-Host "2. Deploy to Vercel" -ForegroundColor White
Write-Host "3. Deploy to Netlify" -ForegroundColor White
Write-Host "4. Deploy to Railway" -ForegroundColor White
Write-Host "5. Docker deployment" -ForegroundColor White
Write-Host "6. Exit" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter your choice (1-6)"

switch ($choice) {
    "1" {
        Write-Host "Starting local production server..." -ForegroundColor Green
        npm start
    }
    "2" {
        Write-Host "Deploying to Vercel..." -ForegroundColor Green
        vercel --prod
    }
    "3" {
        Write-Host "Deploying to Netlify..." -ForegroundColor Green
        netlify deploy --prod
    }
    "4" {
        Write-Host "Deploying to Railway..." -ForegroundColor Green
        railway up
    }
    "5" {
        Write-Host "Building Docker image..." -ForegroundColor Green
        docker build -t garage-payment-manager .
        Write-Host "Starting Docker container..." -ForegroundColor Green
        docker run -p 3000:3000 garage-payment-manager
    }
    "6" {
        Write-Host "Exiting..." -ForegroundColor Yellow
        exit 0
    }
    default {
        Write-Host "Invalid choice. Exiting..." -ForegroundColor Red
        exit 1
    }
}

Read-Host "Press Enter to continue"
