:: Telif Hakkı © 2025 Salih Çelebi
:: Ticari kullanım yasaktır.
:: Dosya: run_chrome.bat
:: Konum: C:\codes\bahis\yedek\bat\run_chrome.bat
@echo off
REM Bu .bat dosyası ps1\open_in_chrome.ps1 betiğini çağırır (PowerShell ile).
SET SCRIPT="%~dp0..\ps1\open_in_chrome.ps1"
powershell -NoProfile -ExecutionPolicy Bypass -Command "& %SCRIPT%"
PAUSE
