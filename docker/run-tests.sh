#!/bin/sh
# Script para ejecutar TODAS las pruebas dentro del contenedor.
# Ejecuta tests del backend (pytest) y verificaciones del frontend (build).

set -e

echo "═══════════════════════════════════════════"
echo "  CSV Dashboard — Running ALL tests"
echo "═══════════════════════════════════════════"
echo ""

# ── Backend tests ──
echo "┌─────────────────────────────────────────┐"
echo "│  Backend Tests (pytest)                 │"
echo "└─────────────────────────────────────────┘"
cd /app/backend
python -m pytest tests/ -v --tb=short
echo ""

# ── Frontend build verification ──
echo "┌─────────────────────────────────────────┐"
echo "│  Frontend Build Verification            │"
echo "└─────────────────────────────────────────┘"
cd /app/frontend

# Verificar que los archivos compilados existen
if [ -d "/usr/share/nginx/html" ] && [ -f "/usr/share/nginx/html/index.html" ]; then
    echo "[OK] Frontend build artifacts exist"
    FILE_COUNT=$(find /usr/share/nginx/html -type f | wc -l)
    echo "[OK] Total files in dist: $FILE_COUNT"
else
    echo "[FAIL] Frontend build artifacts NOT found!"
    exit 1
fi
echo ""

# ── Integration smoke test ──
echo "┌─────────────────────────────────────────┐"
echo "│  Integration Smoke Tests                │"
echo "└─────────────────────────────────────────┘"

# Arrancar backend temporalmente para integration tests
cd /app/backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --log-level warning &
UVICORN_PID=$!

# Esperar a que arranque
sleep 3

# Health check
echo -n "  GET /api/health ... "
STATUS=$(wget -q -O - http://127.0.0.1:8000/api/health 2>/dev/null || echo "FAIL")
if echo "$STATUS" | grep -q '"ok"'; then
    echo "✅ PASS"
else
    echo "❌ FAIL (got: $STATUS)"
    kill $UVICORN_PID 2>/dev/null || true
    exit 1
fi

# Datasets list
echo -n "  GET /api/datasets ... "
STATUS=$(wget -q -O - http://127.0.0.1:8000/api/datasets 2>/dev/null || echo "FAIL")
if echo "$STATUS" | grep -q '"datasets"'; then
    echo "✅ PASS"
else
    echo "❌ FAIL (got: $STATUS)"
    kill $UVICORN_PID 2>/dev/null || true
    exit 1
fi

# Detener backend temporal
kill $UVICORN_PID 2>/dev/null || true

echo ""
echo "═══════════════════════════════════════════"
echo "  ✅ ALL TESTS PASSED"
echo "═══════════════════════════════════════════"
