/* Funciones de alto nivel para consumir la API de datasets */

import { get, post } from "./apiClient";
import type {
  DatasetListResponse,
  DatasetPreviewResponse,
  DatasetSchemaResponse,
  DatasetStatsRequest,
  DatasetStatsResponse,
} from "../types/api";

export function getDatasets(): Promise<DatasetListResponse> {
  return get<DatasetListResponse>("/datasets");
}

export function getDatasetPreview(
  name: string,
  limit: number = 100
): Promise<DatasetPreviewResponse> {
  return get<DatasetPreviewResponse>(`/datasets/${name}/preview`, { limit });
}

export function getDatasetSchema(name: string): Promise<DatasetSchemaResponse> {
  return get<DatasetSchemaResponse>(`/datasets/${name}/schema`);
}

export function getDatasetStats(
  name: string,
  payload: DatasetStatsRequest
): Promise<DatasetStatsResponse> {
  return post<DatasetStatsResponse>(`/datasets/${name}/stats`, payload);
}
