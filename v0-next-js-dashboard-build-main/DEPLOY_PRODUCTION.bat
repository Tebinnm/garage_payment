@echo off
echo ========================================
echo Garage Payment Manager - Production Deploy
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is available
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm is not available
    pause
    exit /b 1
)

echo Step 1: Installing dependencies...
npm install --legacy-peer-deps
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Step 2: Creating production build...
npm run build
if %errorlevel% neq 0 (
    echo ERROR: Build failed
    pause
    exit /b 1
)

echo.
echo Step 3: Build completed successfully!
echo.
echo Choose deployment option:
echo 1. Start local production server
echo 2. Deploy to Vercel
echo 3. Deploy to Netlify
echo 4. Deploy to Railway
echo 5. Docker deployment
echo 6. Exit
echo.

set /p choice="Enter your choice (1-6): "

if "%choice%"=="1" (
    echo Starting local production server...
    npm start
) else if "%choice%"=="2" (
    echo Deploying to Vercel...
    vercel --prod
) else if "%choice%"=="3" (
    echo Deploying to Netlify...
    netlify deploy --prod
) else if "%choice%"=="4" (
    echo Deploying to Railway...
    railway up
) else if "%choice%"=="5" (
    echo Building Docker image...
    docker build -t garage-payment-manager .
    echo Starting Docker container...
    docker run -p 3000:3000 garage-payment-manager
) else if "%choice%"=="6" (
    echo Exiting...
    exit /b 0
) else (
    echo Invalid choice. Exiting...
    exit /b 1
)

pause
