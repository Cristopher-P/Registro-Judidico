@echo off
:: Cambiar al directorio donde está el script
cd /d "%~dp0"

:: Verificar si el puerto 3000 ya está en uso por node (opcional, para evitar múltiples consolas)
netstat -ano | findstr :3000 | findstr LISTENING >nul
IF %ERRORLEVEL% NEQ 0 (
    :: Iniciar el servidor de Node en el fondo
    start /b "" cmd /c "node backend/server.js"
    :: Esperar 2 segundos para que el servidor arranque
    timeout /t 2 /nobreak >nul
)

:: Abrir el navegador Chrome en la aplicación
start http://localhost:3000
