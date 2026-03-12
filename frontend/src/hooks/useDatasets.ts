/* Custom hooks para data fetching de datasets */

import { useState, useEffect, useCallback } from "react";
import type {
  DatasetListResponse,
  DatasetPreviewResponse,
  DatasetStatsRequest,
  DatasetStatsResponse,
} from "../types/api";
import {
  getDatasets,
  getDatasetPreview,
  getDatasetStats,
} from "../services/datasetsService";

interface UseQueryResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/* ─── Lista de datasets ─── */
export function useDatasetList(): UseQueryResult<DatasetListResponse> {
  const [data, setData] = useState<DatasetListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getDatasets();
      setData(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch_();
  }, [fetch_]);

  return { data, loading, error, refetch: fetch_ };
}

/* ─── Preview de un dataset ─── */
export function useDatasetPreview(
  name: string | null,
  limit: number = 100
): UseQueryResult<DatasetPreviewResponse> {
  const [data, setData] = useState<DatasetPreviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    if (!name) return;
    setLoading(true);
    setError(null);
    try {
      const result = await getDatasetPreview(name, limit);
      setData(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }, [name, limit]);

  useEffect(() => {
    fetch_();
  }, [fetch_]);

  return { data, loading, error, refetch: fetch_ };
}

/* ─── Stats de un dataset ─── */
export function useDatasetStats(
  name: string | null,
  options: DatasetStatsRequest | null
): UseQueryResult<DatasetStatsResponse> {
  const [data, setData] = useState<DatasetStatsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    if (!name || !options) return;
    setLoading(true);
    setError(null);
    try {
      const result = await getDatasetStats(name, options);
      setData(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }, [name, options]);

  useEffect(() => {
    fetch_();
  }, [fetch_]);

  return { data, loading, error, refetch: fetch_ };
}
