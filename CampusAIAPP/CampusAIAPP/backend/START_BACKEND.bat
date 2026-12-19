@echo off
setlocal
cd /d "%~dp0"
echo Starting CampusAIAPP backend...
call npm start
pause
