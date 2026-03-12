"""Definición de endpoints de la API REST."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query, UploadFile, File
import shutil
from pathlib import Path
import app.config as config

from app.models.responses import (
    DatasetListResponse,
    DatasetPreviewResponse,
    DatasetSchemaResponse,
    DatasetStatsRequest,
    DatasetStatsResponse,
)
from app.services import analytics, loader

router = APIRouter(prefix="/api", tags=["datasets"])


@router.api_route("/health", methods=["GET", "HEAD"])
async def health_check() -> dict[str, str]:
    """Health check endpoint."""
    return {"status": "ok"}


@router.get("/datasets", response_model=DatasetListResponse)
async def list_datasets() -> DatasetListResponse:
    """Lista todos los datasets CSV disponibles."""
    datasets = loader.list_datasets()
    return DatasetListResponse(datasets=datasets)


@router.get("/datasets/{name}/preview", response_model=DatasetPreviewResponse)
async def get_dataset_preview(
    name: str,
    limit: int = Query(default=100, ge=1, le=10000, description="Número de filas"),
) -> DatasetPreviewResponse:
    """Retorna las primeras N filas de un dataset."""
    try:
        return analytics.preview_dataset(name, limit)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Dataset not found")


@router.get("/datasets/{name}/schema", response_model=DatasetSchemaResponse)
async def get_dataset_schema(name: str) -> DatasetSchemaResponse:
    """Retorna el esquema (columnas y tipos) de un dataset."""
    try:
        from app.services.cache import get_or_load_dataset

        df = get_or_load_dataset(name)
        info = loader.get_dataset_info(df, name, f"{name}.csv")
        columns_info = loader.get_column_info(df)
        return DatasetSchemaResponse(
            info=info,
            schema=[{"name": c.name, "dtype": c.dtype} for c in columns_info],
        )
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Dataset not found")


@router.post("/datasets/{name}/stats", response_model=DatasetStatsResponse)
async def get_dataset_stats(
    name: str,
    body: DatasetStatsRequest,
) -> DatasetStatsResponse:
    """Calcula estadísticas agregadas sobre un dataset."""
    try:
        return analytics.compute_stats(
            name=name,
            columns=body.columns,
            group_by=body.group_by,
            agg=body.agg,
            sort_by=body.sort_by,
            sort_descending=body.sort_descending,
            limit=body.limit,
        )
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Dataset not found")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/datasets/upload")
async def upload_dataset(file: UploadFile = File(...)) -> dict[str, str]:
    """Sube un archivo CSV a la carpeta de datos."""
    filename = file.filename
    if not filename or not filename.endswith(".csv"):
        raise HTTPException(
            status_code=400, detail="Solo se permiten archivos .csv válidos"
        )

    try:
        dest_path = config.DATA_DIR / filename
        with dest_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return {"status": "success", "filename": filename}
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error al guardar el archivo: {str(e)}"
        )
