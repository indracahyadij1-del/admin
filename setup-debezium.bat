@echo off
REM Debezium Connector Setup Script for Supabase

echo ========================================
echo Debezium CDC Setup untuk Supabase
echo ========================================
echo.

echo [1/4] Starting Docker containers...
docker-compose up -d
echo.

echo [2/4] Waiting for Kafka Connect to be ready...
timeout /t 30 /nobreak > nul

echo [3/4] Checking Kafka Connect status...
curl -s http://localhost:8083/ | findstr "version" >nul
if errorlevel 1 (
    echo [ERROR] Kafka Connect tidak ready. Coba lagi nanti.
    exit /b 1
)
echo [OK] Kafka Connect ready
echo.

echo [4/4] Registering Debezium connector...
echo.
echo IMPORTANT: Pastikan Anda sudah edit password di debezium-connector-supabase.json
echo.

set /p confirm="Lanjutkan register connector? (y/n): "
if /i "%confirm%"=="y" (
    curl -i -X POST -H "Accept:application/json" ^
      -H "Content-Type:application/json" ^
      http://localhost:8083/connectors/ ^
      -d @debezium-connector-supabase.json
)
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Akses Kafka UI: http://localhost:8080
echo Cek connector: curl http://localhost:8083/connectors/supabase-postgres-connector/status
echo.
pause
