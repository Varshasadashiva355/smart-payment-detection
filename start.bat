@echo off
echo ========================================================
echo  Starting SmartPay Guard Full-Stack Platform
echo ========================================================

start "SmartPay Backend (FastAPI)" cmd /k "cd /d %~dp0backend && .venv\Scripts\python.exe run_server.py"
timeout /t 3 /nobreak >nul
start "SmartPay Frontend (React Vite)" cmd /k "cd /d %~dp0frontend && npm.cmd run dev"

echo.
echo Backend running at:  http://127.0.0.1:8000
echo Frontend running at: http://localhost:5173
echo.
echo Press any key to exit this launcher window (services keep running)...
pause >nul
