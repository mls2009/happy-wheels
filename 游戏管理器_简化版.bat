@echo off
REM Get script directory
set SCRIPT_DIR=%~dp0
REM Change to script directory  
cd /d "%SCRIPT_DIR%"
REM Run Python script
python game_manager.py
REM Pause to see output
pause