@echo off
echo ========================================
echo    Sports Event Manager - Arret
echo ========================================
echo.

echo Fermeture des applications...

:: Tuer les processus Node.js
taskkill /f /im node.exe > nul 2>&1
echo [OK] Backend arrete.

:: Les processus Flutter/Chrome doivent etre fermes manuellement
echo [!] Fermez Chrome manuellement si necessaire.

echo.
echo Application arretee.
pause
