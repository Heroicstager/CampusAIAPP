@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0frontend"
for /f "tokens=2 delims=:" %%A in ('ipconfig ^| findstr /R /C:"IPv4 Address"') do (
  set "IP=%%A"
  set "IP=!IP: =!"
  goto :gotip
)
:gotip
if not defined IP set "IP=127.0.0.1"
set "EXPO_PUBLIC_API_URL=http://!IP!:5000/api"
echo ============================================
echo CampusAIAPP - PHONE START
echo API: !EXPO_PUBLIC_API_URL!
echo ============================================
call npx expo start --lan --clear
pause
