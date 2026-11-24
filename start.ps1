Write-Host "========================================================" -ForegroundColor Cyan
Write-Host " Starting SmartPay Guard Full-Stack Platform" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

$baseDir = $PSScriptRoot

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$baseDir\backend'; & '$baseDir\backend\.venv\Scripts\python.exe' run_server.py"
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$baseDir\frontend'; cmd /c 'npm.cmd run dev'"

Write-Host "`nBackend API:     http://127.0.0.1:8000" -ForegroundColor Green
Write-Host "Frontend Portal: http://localhost:5173`n" -ForegroundColor Green
