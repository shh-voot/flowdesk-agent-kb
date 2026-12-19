@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "APP_URL=http://127.0.0.1:4176/#knowledge"
set "HEALTH_URL=http://127.0.0.1:4176/api/health"

where node >nul 2>&1
if errorlevel 1 goto :node_missing

call :is_running
if not errorlevel 1 goto :already_running

echo Starting FlowDesk...
start "FlowDesk Knowledge Base" /D "%~dp0" cmd.exe /d /k node server.js

for /L %%I in (1,1,30) do (
  call :is_running
  if not errorlevel 1 goto :open_browser
  timeout /t 1 /nobreak >nul
)

echo FlowDesk did not become ready. Check the server window.
pause
exit /b 1

:already_running
echo FlowDesk is already running.
goto :open_browser

:node_missing
echo Node.js was not found. Install Node.js 20 or later, then try again.
pause
exit /b 1

:open_browser
echo Opening %APP_URL%
start "" "%APP_URL%"
exit /b 0

:is_running
node -e "fetch('%HEALTH_URL%').then(r=>r.json()).then(x=>process.exit(x.service==='flowdesk'?0:1)).catch(()=>process.exit(1))" >nul 2>&1
exit /b %errorlevel%
