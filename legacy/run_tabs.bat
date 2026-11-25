@echo off
chcp 65001 > nul
title Sunny Windows Terminal Launcher

wt -w 0 nt --title "Backend (Spring Boot)" -d "%~dp0." cmd /k "mvnw.cmd spring-boot:run" ; nt --title "Frontend (Vue.js)" -d "%~dp0frontend" cmd /k "npm run dev" ; nt --title "AI Service (FastAPI)" -d "%~dp0ai-service" cmd /k "(if exist venv\Scripts\activate.bat call venv\Scripts\activate.bat) && python main.py"
