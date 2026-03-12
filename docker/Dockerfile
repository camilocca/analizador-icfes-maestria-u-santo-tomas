# ═══════════════════════════════════════════════════════════
#  CSV Dashboard — Multi-stage Dockerfile
#  Contenedor único: Backend (Uvicorn) + Frontend (Nginx)
# ═══════════════════════════════════════════════════════════

# ───────────────────────────────────────────────
# Stage 1: Build frontend (Node.js)
# ───────────────────────────────────────────────
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

# Copiar archivos de dependencias primero (cache de Docker)
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install

# Copiar código fuente del frontend
COPY frontend/ ./

# Build de producción
RUN npm run build

# ───────────────────────────────────────────────
# Stage 2: Runtime (Python + Nginx)
# ───────────────────────────────────────────────
FROM python:3.11-slim AS runtime

# Instalar Nginx y wget (para health checks)
RUN apt-get update && \
    apt-get install -y --no-install-recommends nginx wget && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ── Instalar dependencias Python ──
COPY backend/pyproject.toml ./backend/
RUN pip install --no-cache-dir \
    fastapi \
    "uvicorn[standard]" \
    polars \
    pydantic \
    python-multipart \
    pytest \
    httpx

# ── Copiar código backend ──
COPY backend/ ./backend/

# ── Copiar frontend compilado ──
COPY --from=frontend-builder /app/frontend/dist/ /usr/share/nginx/html/

# ── Copiar fuentes frontend (para referencia/verificación) ──
COPY frontend/package.json ./frontend/

# ── Configuración Nginx ──
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
# Eliminar config default de Nginx si existe
RUN rm -f /etc/nginx/sites-enabled/default

# ── Copiar scripts ──
COPY docker/start.sh /app/start.sh
COPY docker/run-tests.sh /app/run-tests.sh
RUN chmod +x /app/start.sh /app/run-tests.sh

# ── Exponer puertos ──
EXPOSE 80 8000

# ── Health check ──
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD wget -q --spider http://localhost/api/health || exit 1

# ── Entrypoint: arrancar backend + Nginx ──
CMD ["/app/start.sh"]
