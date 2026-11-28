@echo off
title QuizMaster - Local Server
color 09
cls
echo.
echo  ========================================
echo   QuizMaster - Local Network Mode
echo  ========================================
echo.

cd /d "C:\Users\SUMIT KUMAR\.gemini\antigravity\scratch\quiz-app"

:: Kill old node
taskkill /f /im node.exe >nul 2>&1
timeout /t 1 /nobreak >nul

:: Get IP
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
  set IP=%%a
  goto :found
)
:found
set IP=%IP: =%

echo  Server start ho raha hai...
echo.
echo  ========================================
echo   Local: http://localhost:3000
echo   WiFi:  http://%IP%:3000
echo  ========================================
echo.
echo  Ctrl+C se band karo
echo.

node server.js
pause
