@echo off
title LostCall - Carnet de Secours Papier
echo ========================================================
echo   LostCall - Mini Carnet de Secours Imprimable
echo ========================================================
echo.
echo Ouverture de LostCall dans votre navigateur...
echo.

where python >nul 2>nul
if %errorlevel% equ 0 (
    python serve.py
) else (
    start index.html
)
pause
