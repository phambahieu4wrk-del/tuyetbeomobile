@echo off
cd /d "%~dp0"

:: Tắt server cũ nếu có
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8080"') do taskkill /f /pid %%a >nul 2>&1

:: Chạy server nền (cửa sổ tự đóng)
start /B python -m http.server 8080

:: Đợi server khởi động
timeout /t 1 /nobreak >nul

:: Mở trình duyệt
start "" "http://localhost:8080"
