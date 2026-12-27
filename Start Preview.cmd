@echo off
cd /d "%~dp0"
node dev.cjs --open
if errorlevel 1 pause
