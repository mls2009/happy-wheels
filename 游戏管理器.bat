@echo off
chcp 65001 >nul
echo.
echo ============================================
echo   🎮 Stickman Warriors 游戏管理器启动脚本
echo ============================================
echo.

REM 获取脚本所在目录
set SCRIPT_DIR=%~dp0
echo 📁 脚本位置: %SCRIPT_DIR%

REM 切换到脚本所在目录
cd /d "%SCRIPT_DIR%"
echo 📂 工作目录: %CD%

REM 检查Python是否安装
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python未安装或未添加到PATH环境变量
    echo 请先安装Python 3.7或更高版本
    pause
    exit /b 1
)

echo ✅ Python环境检测通过

REM 检查依赖库
echo.
echo 📦 检查Python依赖库...

python -c "import tkinter" >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ tkinter库缺失
    pause
    exit /b 1
)

python -c "import requests" >nul 2>&1
if %errorlevel% neq 0 (
    echo 📥 正在安装requests库...
    pip install requests
)

python -c "import openai" >nul 2>&1
if %errorlevel% neq 0 (
    echo 📥 正在安装openai库...
    pip install openai
)

echo ✅ 依赖库检查完成

REM 启动程序
echo.
echo 🚀 启动游戏管理器...
echo.
python "%SCRIPT_DIR%game_manager.py"

if %errorlevel% neq 0 (
    echo.
    echo ❌ 程序运行出错
    pause
)
