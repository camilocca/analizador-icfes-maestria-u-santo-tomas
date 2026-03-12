"""Modelos Pydantic para las respuestas y requests de la API."""

from __future__ import annotations

from pydantic import BaseModel, Field

from app.models.dataset import DatasetInfo, Row


class DatasetListResponse(BaseModel):
    """Respuesta con la lista de todos los datasets disponibles."""

    datasets: list[DatasetInfo]


class DatasetPreviewResponse(BaseModel):
    """Respuesta con preview de un dataset (primeras N filas)."""

    info: DatasetInfo
    rows: list[Row]


class DatasetStatsRequest(BaseModel):
    """Request body para solicitar estadísticas de un dataset."""

    columns: list[str] | None = Field(
        default=None,
        description="Columnas numéricas a considerar para las agregaciones",
    )
    group_by: list[str] | None = Field(
        default=None,
        description="Columnas por las cuales agrupar",
    )
    agg: list[str] = Field(
        ...,
        description='Lista de agregaciones: "count", "mean", "sum", "min", "max"',
    )
    sort_by: str | None = Field(
        default=None,
        description="Columna por la cual ordenar el resultado",
    )
    sort_descending: bool = Field(
        default=True,
        description="Dirección del ordenamiento (True = descendente, False = ascendente)",
    )
    limit: int | None = Field(
        default=None,
        description="Limitar a las primeras N filas del resultado",
    )


class DatasetStatsResponse(BaseModel):
    """Respuesta con el resultado de las agregaciones."""

    info: DatasetInfo
    result: list[Row]


class DatasetSchemaResponse(BaseModel):
    """Respuesta con el esquema (columnas y tipos) de un dataset."""

    info: DatasetInfo
    schema_: list[dict[str, str]] = Field(
        ...,
        alias="schema",
        description="Lista de columnas con nombre y tipo de dato",
    )

    model_config = {"populate_by_name": True}
