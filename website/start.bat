@echo off
chcp 65001 >nul
title 慢性疼痛自助站 v2.0
cd /d "%~dp0"
echo.
echo   ============================================
echo     慢性疼痛自助站 v2.0 - 启动中 (端口 8020)
echo   ============================================
echo.
if exist "D:\python\Anaconda3\envs\pain\python.exe" (
  "D:\python\Anaconda3\envs\pain\python.exe" server.py %*
) else (
  python server.py %*
)
echo.
echo   服务器已停止。
pause
