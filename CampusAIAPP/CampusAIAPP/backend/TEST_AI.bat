@echo off
setlocal
cd /d "%~dp0"
echo Testing CampusAIAPP chat endpoint...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$body=@{message='How should I use Vitamin C serum?';conversationHistory=@()}|ConvertTo-Json; try { $r=Invoke-RestMethod -Uri 'http://localhost:5000/api/chat' -Method Post -ContentType 'application/json' -Body $body; $r | ConvertTo-Json -Depth 6 } catch { Write-Host $_ -ForegroundColor Red; exit 1 }"
echo.
pause
