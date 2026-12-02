@echo off
setlocal
cd /d "%~dp0"
echo Installing screenshot evidence dependencies...
python -m pip install -r requirements-evidence.txt
if errorlevel 1 goto :error
python -m playwright install chromium
if errorlevel 1 goto :error
echo Capturing all Section 5 responsive screenshots...
python capture_responsive.py
if errorlevel 1 echo Some responsive checks need review. See D4_Responsive_Test_Report.md.
pause
exit /b 0
:error
echo Setup or capture failed. Check Python installation and the error above.
pause
exit /b 1
