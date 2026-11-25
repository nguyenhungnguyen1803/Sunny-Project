@echo off
chcp 65001 > nul
title Sunny E-Commerce Launcher

echo ============================================================
echo           KHỞI CHẠY HỆ THỐNG SUNNY E-COMMERCE
echo ============================================================
echo.
echo [1/3] Khởi chạy Backend (Spring Boot)...
start "Sunny - Backend" cmd /k "cd /d "%~dp0." && title Sunny - Backend (Spring Boot) && mvnw.cmd spring-boot:run"

echo [2/3] Khởi chạy Frontend (Vue.js)...
start "Sunny - Frontend" cmd /k "cd /d "%~dp0frontend" && title Sunny - Frontend (Vue.js) && npm run dev"

echo [3/3] Khởi chạy AI Service (FastAPI)...
start "Sunny - AI Service" cmd /k "cd /d "%~dp0ai-service" && title Sunny - AI Service (FastAPI) && (if exist venv\Scripts\activate.bat call venv\Scripts\activate.bat) && python main.py"

echo.
echo ============================================================
echo  Tất cả các dịch vụ đã được mở trong 3 cửa sổ terminal riêng!
echo.
echo  - Backend:    http://localhost:8080
echo  - Frontend:   http://localhost:5173
echo  - AI Service:  http://localhost:8000 (Docs: http://localhost:8000/docs)
echo ============================================================
echo.
echo Cửa sổ này sẽ tự động đóng sau 5 giây...
timeout /t 5 > nul
