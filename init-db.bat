@echo off
REM Script d'initialisation de la base de données EIM pour Windows
REM Ce script exécute schema.sql pour créer toutes les tables

echo.
echo Initialisation de la base de donnees EIM
echo =========================================="
echo.

set /p MYSQL_USER="Entrez le nom d'utilisateur MySQL (root par defaut) : " || set MYSQL_USER=root
set /p MYSQL_PASSWORD="Entrez le mot de passe MySQL : "

echo.
echo Execution du script SQL...
echo.

mysql -u %MYSQL_USER% -p%MYSQL_PASSWORD% < database/schema.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ^✓ Base de donnees initialisee avec succes!
    echo La base 'eim_projet' a ete creee avec toutes les tables.
) else (
    echo.
    echo ^✗ Erreur lors de l'initialisation de la base de donnees.
    pause
    exit /b 1
)

echo.
echo =========================================="
echo Initialisation terminee.
echo.
pause
