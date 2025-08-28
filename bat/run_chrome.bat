@echo off
REM Bu .bat dosyası ps1\open_in_chrome.ps1 betiğini çağırır (PowerShell ile).
SET SCRIPT="%~dp0..\ps1\open_in_chrome.ps1"
powershell -NoProfile -ExecutionPolicy Bypass -Command "& %SCRIPT%"
PAUSE
