"""Servicio de analítica: preview, filtros y agregaciones sobre datasets."""

from __future__ import annotations

import polars as pl

from app.models.dataset import DatasetInfo, Row
from app.models.responses import DatasetPreviewResponse, DatasetStatsResponse
from app.services.cache import get_or_load_dataset
from app.services.loader import get_column_info, get_dataset_info

# Agregaciones soportadas
SUPPORTED_AGGS = {"count", "mean", "sum", "min", "max"}


def preview_dataset(name: str, limit: int = 100) -> DatasetPreviewResponse:
    """
    Retorna las primeras `limit` filas de un dataset.

    Args:
        name: Nombre lógico del dataset.
        limit: Número máximo de filas a retornar.

    Returns:
        DatasetPreviewResponse con info y filas.
    """
    df = get_or_load_dataset(name)
    info = get_dataset_info(df, name, f"{name}.csv")
    rows: list[Row] = df.head(limit).collect().to_dicts()
    return DatasetPreviewResponse(info=info, rows=rows)


def compute_stats(
    name: str,
    columns: list[str] | None,
    group_by: list[str] | None,
    agg: list[str],
    sort_by: str | None = None,
    sort_descending: bool = True,
    limit: int | None = None,
) -> DatasetStatsResponse:
    """
    Calcula estadísticas agregadas sobre un dataset con opciones de ordenamiento y límite.

    Args:
        name: Nombre lógico del dataset.
        columns: Columnas numéricas sobre las cuales agregar (None = todas las numéricas).
        group_by: Columnas por las cuales agrupar (None = sin agrupación).
        agg: Lista de funciones de agregación a aplicar.
        sort_by: Columna por la cual ordenar el resultado.
        sort_descending: Si el orden es descendente (por defecto True).
        limit: Número máximo de filas a retornar.

    Returns:
        DatasetStatsResponse con info y resultado.

    Raises:
        ValueError: Si se solicita una agregación no soportada o columnas inválidas.
    """
    # Validar agregaciones
    invalid_aggs = set(agg) - SUPPORTED_AGGS
    if invalid_aggs:
        raise ValueError(
            f"Agregaciones no soportadas: {invalid_aggs}. "
            f"Soportadas: {SUPPORTED_AGGS}"
        )

    df = get_or_load_dataset(name)
    info = get_dataset_info(df, name, f"{name}.csv")

    schema = df.collect_schema()
    df_columns = schema.names()
    df_dtypes = schema.dtypes()

    # Determinar columnas numéricas
    numeric_types = (
        pl.Int8,
        pl.Int16,
        pl.Int32,
        pl.Int64,
        pl.UInt8,
        pl.UInt16,
        pl.UInt32,
        pl.UInt64,
        pl.Float32,
        pl.Float64,
    )

    if columns:
        # Validar que las columnas existan
        missing = set(columns) - set(df_columns)
        if missing:
            raise ValueError(f"Columnas no encontradas: {missing}")
        target_cols = columns
    else:
        # Usar todas las columnas numéricas
        target_cols = [
            col
            for col, dtype in zip(df_columns, df_dtypes)
            if isinstance(dtype, numeric_types)
        ]

    if not target_cols:
        return DatasetStatsResponse(info=info, result=[])

    # Validar columnas de agrupación
    if group_by:
        missing_gb = set(group_by) - set(df_columns)
        if missing_gb:
            raise ValueError(f"Columnas de agrupación no encontradas: {missing_gb}")

    # Construir expresiones de agregación
    agg_exprs: list[pl.Expr] = []
    for col_name in target_cols:
        for agg_fn in agg:
            if agg_fn == "count":
                agg_exprs.append(pl.col(col_name).count().alias(f"{col_name}_count"))
            elif agg_fn == "mean":
                agg_exprs.append(pl.col(col_name).mean().alias(f"{col_name}_mean"))
            elif agg_fn == "sum":
                agg_exprs.append(pl.col(col_name).sum().alias(f"{col_name}_sum"))
            elif agg_fn == "min":
                agg_exprs.append(pl.col(col_name).min().alias(f"{col_name}_min"))
            elif agg_fn == "max":
                agg_exprs.append(pl.col(col_name).max().alias(f"{col_name}_max"))

    # Aplicar con o sin group_by
    if group_by:
        result_df = df.group_by(group_by).agg(agg_exprs)
    else:
        result_df = df.select(agg_exprs)

    # Ordenamiento
    if sort_by:
        # Validar que la columna de ordenamiento exista en el resultado
        # El resultado tiene las columnas de group_by + las agregadas (ej: col_mean)
        result_schema = result_df.collect_schema()
        if sort_by not in result_schema.names():
            raise ValueError(
                f"La columna de ordenamiento '{sort_by}' no existe en el resultado"
            )

        result_df = result_df.sort(sort_by, descending=sort_descending)
    elif group_by:
        # Por defecto ordenar por las columnas de agrupación si no se especifica
        result_df = result_df.sort(group_by)

    # Límite (Top N)
    if limit and limit > 0:
        result_df = result_df.head(limit)

    result: list[Row] = result_df.collect().to_dicts()
    return DatasetStatsResponse(info=info, result=result)
