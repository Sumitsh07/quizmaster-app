@echo off
title QuizMaster - Internet Access
color 0A
cls
echo.
echo  ============================================
echo   QuizMaster - Anywhere Internet Access
echo  ============================================
echo.

cd /d "C:\Users\SUMIT KUMAR\.gemini\antigravity\scratch\quiz-app"

:: Kill old processes
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im ngrok.exe >nul 2>&1
timeout /t 1 /nobreak >nul

:: Start Node server in background
echo  [1/2] Server start ho raha hai...
start /min "QuizMaster Server" cmd /c "node server.js"
timeout /t 2 /nobreak >nul
echo  [1/2] Server ready! http://localhost:3000

:: Start ngrok tunnel
echo.
echo  [2/2] Internet tunnel bana raha hai...
echo       (Peeli URL copy karo aur share karo)
echo.
echo  ============================================
echo   Neeche dikhi URL ko COPY karo
echo   Example: https://abc123.ngrok-free.app
echo  ============================================
echo.

"C:\Users\SUMIT KUMAR\ngrok-folder\ngrok.exe" http 3000

pause
