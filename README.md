# CSV Dashboard — Analizador ICFES

Dashboard interactivo para explorar y analizar datasets CSV con gráficos dinámicos.

**Stack:** FastAPI + Polars (backend) · React + Vite + Chart.js (frontend) · Nginx + Docker (infraestructura)

---

## 📁 Estructura del proyecto

```
├── backend/           # API REST con FastAPI + Polars
│   ├── app/           # Código fuente
│   ├── data/          # Archivos CSV
│   └── tests/         # Tests pytest
├── frontend/          # SPA React + Vite
│   └── src/           # Código fuente
├── docker/            # Configuración Docker
│   ├── Dockerfile     # Multi-stage build
│   ├── nginx.conf     # Proxy reverso
│   ├── start.sh       # Script de inicio
│   └── run-tests.sh   # Script de pruebas
├── docker-compose.yml
├── spec.md            # Spec general
├── spec-backend.md    # Spec backend
└── spec-frontend.md   # Spec frontend
```

---

## 🐳 Docker (Recomendado)

### Construir y ejecutar

```bash
# Construir imagen
docker compose build

# Ejecutar el dashboard
docker compose up -d

# Ver logs
docker compose logs -f
```

El dashboard estará disponible en:
- **Frontend:** http://localhost
- **API:** http://localhost/api/docs (Swagger UI)

### Ejecutar pruebas dentro del contenedor

```bash
# Ejecutar TODAS las pruebas (backend + frontend + integración)
docker compose --profile test run --rm tests
```

### Detener

```bash
docker compose down
```

---

## 💻 Desarrollo local (sin Docker)

### Backend

```bash
cd backend
pip install fastapi "uvicorn[standard]" polars pydantic pytest httpx
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

- Frontend en `http://localhost:5173`
- Vite proxy `/api` → `http://localhost:8000`

### Tests (local)

```bash
# Backend
cd backend
python -m pytest tests/ -v

# Frontend build
cd frontend
npm run build
```

---

## 📊 Agregar datasets

Coloca archivos `.csv` en la carpeta `backend/data/`:
- Codificación UTF-8
- Primera fila como encabezados
- Se detectan automáticamente al listar datasets

---

## 🔌 API Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/datasets` | Lista todos los datasets |
| GET | `/api/datasets/{name}/preview` | Preview de filas (query: `limit`) |
| GET | `/api/datasets/{name}/schema` | Esquema de columnas y tipos |
| POST | `/api/datasets/{name}/stats` | Estadísticas agregadas |

---

## 📐 Arquitectura del contenedor

```
┌──────────────────────────────────────────┐
│              Docker Container            │
│                                          │
│  ┌──────────┐     ┌──────────────────┐   │
│  │  Nginx   │────▶│    Uvicorn       │   │
│  │  :80     │/api │    :8000         │   │
│  │          │     │  FastAPI+Polars  │   │
│  │ SPA HTML │     │                  │   │
│  └──────────┘     └──────────────────┘   │
│       │                    │             │
│       ▼                    ▼             │
│  /usr/share/          /app/backend/      │
│  nginx/html           data/*.csv         │
└──────────────────────────────────────────┘
```
