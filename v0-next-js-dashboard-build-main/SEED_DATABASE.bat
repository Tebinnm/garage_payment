@echo off
echo ====================================
echo  Garage Payment Manager
echo  Database Seeding Script
echo ====================================
echo.

cd v0-next-js-dashboard-build-main

echo Loading environment variables...
if exist .env (
    for /f "tokens=1,* delims==" %%a in (.env) do (
        set "%%a=%%b"
    )
    echo Environment variables loaded.
) else (
    echo WARNING: .env file not found!
    echo Please make sure you have a .env file with database credentials.
    pause
    exit /b 1
)

echo.
echo Starting database seeding...
echo.

node scripts/seed-database.js

echo.
echo ====================================
echo  Seeding Complete!
echo ====================================
pause

