"""Tests para los endpoints de datasets."""

import csv
import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import app.config as config
from app.main import app
from app.services.cache import clear_cache

client = TestClient(app)

# Datos de ejemplo para tests
SAMPLE_CSV_NAME = "_test_sample"


@pytest.fixture(autouse=True)
def setup_and_teardown(tmp_path):
    """
    Crea un CSV de prueba en un directorio temporal y
    redirige DATA_DIR para que el backend lo use.
    """
    # Redirigir DATA_DIR al directorio temporal
    original_data_dir = config.DATA_DIR
    config.DATA_DIR = tmp_path

    # Crear CSV de ejemplo
    csv_path = tmp_path / f"{SAMPLE_CSV_NAME}.csv"
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["category", "value", "score"])
        writer.writerow(["A", "10", "85.5"])
        writer.writerow(["B", "20", "90.0"])
        writer.writerow(["A", "30", "75.0"])
        writer.writerow(["C", "40", "95.5"])
        writer.writerow(["B", "50", "88.0"])

    yield

    # Restaurar y limpiar
    clear_cache()
    config.DATA_DIR = original_data_dir


def test_list_datasets():
    """GET /api/datasets debe retornar al menos el dataset de prueba."""
    response = client.get("/api/datasets")
    assert response.status_code == 200
    data = response.json()
    assert "datasets" in data
    names = [ds["name"] for ds in data["datasets"]]
    assert SAMPLE_CSV_NAME in names


def test_dataset_preview():
    """GET /api/datasets/{name}/preview debe retornar filas."""
    response = client.get(f"/api/datasets/{SAMPLE_CSV_NAME}/preview?limit=3")
    assert response.status_code == 200
    data = response.json()
    assert "info" in data
    assert "rows" in data
    assert len(data["rows"]) == 3
    assert data["info"]["name"] == SAMPLE_CSV_NAME


def test_dataset_preview_not_found():
    """GET /api/datasets/{name}/preview con un dataset inexistente debe retornar 404."""
    response = client.get("/api/datasets/nonexistent_dataset/preview")
    assert response.status_code == 404


def test_dataset_schema():
    """GET /api/datasets/{name}/schema debe retornar información de columnas."""
    response = client.get(f"/api/datasets/{SAMPLE_CSV_NAME}/schema")
    assert response.status_code == 200
    data = response.json()
    assert "schema" in data
    col_names = [c["name"] for c in data["schema"]]
    assert "category" in col_names
    assert "value" in col_names
    assert "score" in col_names


def test_dataset_stats():
    """POST /api/datasets/{name}/stats debe retornar agregaciones."""
    payload = {
        "columns": ["value"],
        "group_by": ["category"],
        "agg": ["sum", "mean"],
    }
    response = client.post(
        f"/api/datasets/{SAMPLE_CSV_NAME}/stats",
        json=payload,
    )
    assert response.status_code == 200
    data = response.json()
    assert "result" in data
    assert len(data["result"]) > 0
    # Verificar que las columnas esperadas estén en el resultado
    first_row = data["result"][0]
    assert "category" in first_row
    assert "value_sum" in first_row
    assert "value_mean" in first_row


def test_dataset_stats_invalid_agg():
    """POST /api/datasets/{name}/stats con agregación inválida debe retornar 400."""
    payload = {
        "columns": ["value"],
        "agg": ["invalid_agg"],
    }
    response = client.post(
        f"/api/datasets/{SAMPLE_CSV_NAME}/stats",
        json=payload,
    )
    assert response.status_code == 400
