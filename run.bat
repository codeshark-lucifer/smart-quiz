@echo off
echo ================================
echo Starting Quiz Auth Application
echo ================================
echo.
echo Starting Backend on port 3001...
start "Backend" cmd /k "cd backend && npm install && npm start"
echo.
echo Waiting 3 seconds before starting Frontend...
timeout /t 3 /nobreak
pause