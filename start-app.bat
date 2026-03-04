@echo off
echo ========================================
echo    Sports Event Manager - Launcher
echo ========================================
echo.

:: Verifier que MongoDB est demarre
echo [1/3] Verification de MongoDB...
sc query MongoDB | find "RUNNING" > nul
if errorlevel 1 (
    echo [!] MongoDB n'est pas demarre.
    echo     Tentative de demarrage...
    net start MongoDB > nul 2>&1
    if errorlevel 1 (
        echo [ERREUR] Impossible de demarrer MongoDB.
        echo          Veuillez demarrer MongoDB manuellement.
        pause
        exit /b 1
    )
    echo [OK] MongoDB demarre.
) else (
    echo [OK] MongoDB est en cours d'execution.
)
echo.

:: Lancer le backend
echo [2/3] Demarrage du Backend (Node.js)...
cd /d "%~dp0backend"
start "Backend - Sports Event Manager" cmd /k "npm run dev"
echo [OK] Backend demarre sur http://localhost:3000
echo.

:: Attendre que le backend soit pret
timeout /t 3 /nobreak > nul

:: Lancer le frontend Flutter
echo [3/3] Demarrage du Frontend (Flutter)...
cd /d "%~dp0flutter_app"
start "Frontend - Sports Event Manager" cmd /k "flutter run -d chrome"
echo [OK] Frontend en cours de demarrage...
echo.

echo ========================================
echo    Application demarree avec succes!
echo ========================================
echo.
echo Backend:  http://localhost:3000
echo Frontend: Ouverture dans Chrome...
echo.
echo Appuyez sur une touche pour fermer cette fenetre...
pause > nul
