@echo off
setlocal

echo ============================================
echo CampusAIAPP - MongoDB Check
echo ============================================
sc query MongoDB >nul 2>&1
if %errorlevel%==0 goto found
sc query "MongoDB Server" >nul 2>&1
if %errorlevel%==0 goto found

echo MongoDB Windows service was not found.
echo Install MongoDB Community Server and select "Install MongoD as a Service".
pause
exit /b 1

:found
for /f "tokens=3 delims=: " %%A in ('sc query MongoDB ^| findstr "STATE"') do set "STATE=%%A"
if /I "%STATE%"=="RUNNING" goto running
for /f "tokens=3 delims=: " %%A in ('sc query "MongoDB Server" ^| findstr "STATE"') do set "STATE2=%%A"
if /I "%STATE2%"=="RUNNING" goto running

echo MongoDB service is installed but not running.
echo Open Services (services.msc) and start MongoDB, then run this script again.
pause
exit /b 1

:running
echo MongoDB service is RUNNING.
echo Local URI: mongodb://127.0.0.1:27017/campusaiapp
exit /b 0
