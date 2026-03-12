"""Servicio de carga de archivos CSV con Polars."""

from __future__ import annotations

from pathlib import Path

import polars as pl

import app.config as config
from app.models.dataset import ColumnInfo, DatasetInfo


def list_csv_files() -> list[Path]:
    """Retorna la lista de archivos .csv en la carpeta de datos."""
    if not config.DATA_DIR.exists():
        return []
    return sorted(config.DATA_DIR.glob("*.csv"))


def detect_separator(path: Path) -> str:
    """Detecta si el separador es ',' o ';' leyendo la primera línea."""
    try:
        with open(path, "r", encoding="utf-8") as f:
            first_line = f.readline()
            if ";" in first_line and "," not in first_line:
                return ";"
            if "," in first_line and ";" not in first_line:
                return ","
            # Si ambos están presentes, contar ocurrencias
            if first_line.count(";") > first_line.count(","):
                return ";"
        return ","
    except Exception:
        return ","


def list_datasets() -> list[DatasetInfo]:
    """Lista todos los datasets disponibles con sus metadatos."""
    datasets: list[DatasetInfo] = []
    for csv_path in list_csv_files():
        try:
            sep = detect_separator(csv_path)
            lf = pl.scan_csv(csv_path, separator=sep)
            info = get_dataset_info(lf, csv_path.stem, csv_path.name)
            datasets.append(info)
        except Exception:
            # Si un CSV no se puede leer, se omite de la lista
            continue
    return datasets


def load_dataset(name: str) -> pl.LazyFrame:
    """
    Carga un dataset CSV específico como polars LazyFrame.

    Args:
        name: Nombre lógico del dataset (sin extensión .csv).

    Returns:
        LazyFrame de Polars con los datos del CSV.

    Raises:
        FileNotFoundError: Si el archivo no existe.
    """
    path = config.DATA_DIR / f"{name}.csv"
    if not path.exists():
        raise FileNotFoundError(f"Dataset '{name}' no encontrado en {config.DATA_DIR}")

    sep = detect_separator(path)
    return pl.scan_csv(path, separator=sep)


def get_dataset_info(
    df: pl.DataFrame | pl.LazyFrame, name: str, filename: str
) -> DatasetInfo:
    """Construye un DatasetInfo a partir de un DataFrame o LazyFrame cargado."""
    if isinstance(df, pl.LazyFrame):
        columns = df.collect_schema().names()
        n_cols = len(columns)
        n_rows = df.select(pl.len()).collect().item()
    else:
        columns = df.columns
        n_cols = df.width
        n_rows = df.height

    return DatasetInfo(
        name=name,
        filename=filename,
        n_rows=n_rows,
        n_cols=n_cols,
        columns=columns,
    )


def get_column_info(df: pl.DataFrame | pl.LazyFrame) -> list[ColumnInfo]:
    """Retorna información de columnas y tipos de un DataFrame o LazyFrame."""
    if isinstance(df, pl.LazyFrame):
        schema = df.collect_schema()
        return [
            ColumnInfo(name=col, dtype=str(dtype))
            for col, dtype in zip(schema.names(), schema.dtypes())
        ]
    return [
        ColumnInfo(name=col, dtype=str(dtype))
        for col, dtype in zip(df.columns, df.dtypes)
    ]
