"""Modelos Pydantic para datasets y metadatos."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


# Tipo genérico para representar una fila como dict
Row = dict[str, Any]


class DatasetInfo(BaseModel):
    """Metadatos de un dataset CSV."""

    name: str = Field(..., description="Nombre lógico del dataset (sin .csv)")
    filename: str = Field(..., description="Nombre del archivo CSV")
    n_rows: int = Field(..., description="Número de filas")
    n_cols: int = Field(..., description="Número de columnas")
    columns: list[str] = Field(..., description="Lista de nombres de columnas")


class ColumnInfo(BaseModel):
    """Información detallada de una columna."""

    name: str = Field(..., description="Nombre de la columna")
    dtype: str = Field(
        ...,
        description="Tipo de dato según Polars (Int64, Utf8, Float64, Datetime, etc.)",
    )
