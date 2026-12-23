@echo off
cd /d "%~dp0"
node --test tests/core.test.js
