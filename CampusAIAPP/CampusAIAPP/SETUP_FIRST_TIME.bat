@echo off
setlocal
cd /d "%~dp0"
echo ============================================
echo CampusAIAPP - FIRST TIME SETUP
echo ============================================
call "%~dp0START_MONGODB.bat"
if errorlevel 1 exit /b 1

cd /d "%~dp0backend"
echo [1/4] Installing backend packages...
call npm install
if errorlevel 1 goto fail

echo [2/4] Seeding 23 catalog products...
call npm run seed
if errorlevel 1 goto fail

cd /d "%~dp0frontend"
echo [3/4] Installing frontend packages...
call npm install
if errorlevel 1 goto fail

echo [4/4] Aligning Expo SDK 57 dependencies...
call npx expo install --fix
if errorlevel 1 goto fail

cd /d "%~dp0"
echo.
echo ============================================
echo SETUP COMPLETE
echo ============================================
echo Next: use START_CAMPUSAIAPP.bat
pause
exit /b 0

:fail
echo.
echo SETUP FAILED. Read the error above.
pause
exit /b 1
