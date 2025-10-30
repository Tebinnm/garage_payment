@echo off
echo ========================================
echo   Garage Payment Manager - Starting
echo ========================================
echo.

cd /d "%~dp0"

echo [1/4] Checking Node.js...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found!
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo [2/4] Checking dependencies...
if not exist "node_modules\" (
    echo Installing dependencies...
    call npm install
) else (
    echo Dependencies already installed.
)

echo.
echo [3/4] Checking environment file...
if not exist ".env.local" (
    echo WARNING: .env.local not found!
    echo Creating default .env.local...
    (
        echo DATABASE_URL="postgresql://postgres:password@localhost:5432/garage_payment_manager"
        echo NEXTAUTH_SECRET="dev-secret-key-change-in-production-must-be-32-chars-minimum"
        echo BETTER_AUTH_SECRET="dev-better-auth-secret-change-in-production-32-chars-min"
        echo NEXTAUTH_URL="http://localhost:3000"
        echo BETTER_AUTH_URL="http://localhost:3000"
        echo NEXT_PUBLIC_APP_URL="http://localhost:3000"
        echo NODE_ENV="development"
    ) > .env.local
    echo .env.local created!
)

echo.
echo [4/4] Starting development server...
echo.
echo ========================================
echo   Server will start on: http://localhost:3000
echo   Press Ctrl+C to stop
echo ========================================
echo.

call npm run dev

pause

