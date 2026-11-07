@echo off
chcp 65001 >nul
title LostCall - Carnet de Secours Format Carte
echo ====================================================
echo   LostCall - Generateur de Carnet d'Urgence
echo ====================================================
cd /d "%~dp0"
start http://localhost:8080
python serve.py
