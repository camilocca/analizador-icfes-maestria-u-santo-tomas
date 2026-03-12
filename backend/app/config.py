"""Configuración básica del backend."""

from pathlib import Path

# Ruta base del proyecto backend
BASE_DIR = Path(__file__).resolve().parent.parent

# Ruta a la carpeta de datos CSV
DATA_DIR = BASE_DIR / "data"

# Configuración de la aplicación
APP_TITLE = "CSV Dashboard API"
APP_DESCRIPTION = "API REST para explorar y analizar datasets CSV con Polars"
APP_VERSION = "0.1.0"

# CORS – orígenes permitidos
CORS_ORIGINS: list[str] = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]
