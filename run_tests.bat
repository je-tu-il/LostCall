@echo off
chcp 65001 >nul
echo [TESTS] Verification des fichiers statiques LostCall...
if exist "%~dp0index.html" (
    echo [OK] index.html present.
) else (
    echo [FAIL] index.html missing.
    exit /b 1
)
python -m py_compile "%~dp0serve.py"
exit /b 0
