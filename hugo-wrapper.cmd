@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0hugo-wrapper.ps1" %*
exit /b %ERRORLEVEL%