@echo off
setlocal
cd /d "%~dp0"
echo ============================================
echo CampusAIAPP - START EVERYTHING
echo ============================================
call "%~dp0START_MONGODB.bat"
if errorlevel 1 exit /b 1
start "CampusAIAPP Backend" cmd /k ""%~dp0backend\START_BACKEND.bat""
timeout /t 3 /nobreak >nul
start "CampusAIAPP Phone / Expo" cmd /k ""%~dp0START_PHONE.bat""
echo.
echo Backend and Expo are opening in separate windows.
pause
