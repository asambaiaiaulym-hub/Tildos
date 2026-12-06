@echo off
chcp 65001 >nul
title TilDos
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto nonode

if not exist ".env" goto makeenv
goto run

:makeenv
copy ".env.example" ".env" >nul
echo.
echo  .env файлы жасалды. Блокнотта ашылады:
echo  CLAUDE_API_KEY= жолына кілтіңізді жазып, сақтаңыз.
echo.
start "" notepad ".env"

:run
echo  TilDos іске қосылып жатыр...
start "" cmd /c "timeout /t 2 >nul & start http://localhost:3000"
node server\server.js
pause
exit /b 0

:nonode
echo.
echo  Node.js табылмады.
echo  https://nodejs.org сайтынан LTS нұсқасын орнатып, қайта іске қосыңыз.
echo.
pause
exit /b 1
