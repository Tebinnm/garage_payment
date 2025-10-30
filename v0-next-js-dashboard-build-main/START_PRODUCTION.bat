@echo off
echo Starting Garage Payment Manager in Production Mode...
echo.

REM Set production environment
set NODE_ENV=production

REM Start the production server
echo Starting Next.js production server on port 3000...
npm start

pause
