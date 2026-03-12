#!/bin/sh
# Script de inicio para el contenedor unificado.
# Arranca el backend (Uvicorn) en background y Nginx en foreground.

set -e

echo "═══════════════════════════════════════════"
echo "  CSV Dashboard — Starting services..."
echo "═══════════════════════════════════════════"

# Iniciar backend (Uvicorn) en background
echo "[1/2] Starting backend (Uvicorn) on port 8000..."
cd /app/backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --log-level info &
UVICORN_PID=$!

# Esperar a que el backend esté listo
echo "[...] Waiting for backend to be ready..."
for i in $(seq 1 30); do
    if wget -q --spider http://127.0.0.1:8000/api/health 2>/dev/null; then
        echo "[OK] Backend is ready!"
        break
    fi
    sleep 1
done

# Iniciar Nginx en foreground
echo "[2/2] Starting Nginx on port 80..."
exec nginx -g 'daemon off;'
