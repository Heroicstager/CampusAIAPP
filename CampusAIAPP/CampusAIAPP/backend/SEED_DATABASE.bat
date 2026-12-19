@echo off
setlocal
cd /d "%~dp0"
echo Seeding CampusAIAPP products into local MongoDB...
call npm run seed
if errorlevel 1 (
  echo.
  echo Seed failed. Check that the MongoDB Windows service is running.
  pause
  exit /b 1
)
echo.
echo Seed completed successfully.
pause
