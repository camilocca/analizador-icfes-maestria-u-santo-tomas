"""Cache in-memory para DataFrames de Polars."""

from __future__ import annotations

import polars as pl

from app.services.loader import load_dataset

# Cache simple: dict que mapea nombre de dataset → LazyFrame
_cache: dict[str, pl.LazyFrame] = {}


def get_or_load_dataset(name: str) -> pl.LazyFrame:
    """
    Obtiene un dataset del cache o lo carga desde disco.

    Args:
        name: Nombre lógico del dataset (sin .csv).

    Returns:
        LazyFrame de Polars.

    Raises:
        FileNotFoundError: Si el dataset no existe.
    """
    if name not in _cache:
        _cache[name] = load_dataset(name)
    return _cache[name]


def clear_cache() -> None:
    """Limpia todo el cache de DataFrames."""
    _cache.clear()


def remove_from_cache(name: str) -> None:
    """Elimina un dataset específico del cache."""
    _cache.pop(name, None)
