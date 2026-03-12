/* Tipos alineados 1:1 con los modelos del backend */

export interface DatasetInfo {
  name: string;
  filename: string;
  n_rows: number;
  n_cols: number;
  columns: string[];
}

export interface DatasetListResponse {
  datasets: DatasetInfo[];
}

export interface DatasetPreviewResponse {
  info: DatasetInfo;
  rows: Record<string, unknown>[];
}

export interface DatasetStatsRequest {
  columns?: string[];
  group_by?: string[];
  agg: string[];
  sort_by?: string;
  sort_descending?: boolean;
  limit?: number;
}

export interface DatasetStatsResponse {
  info: DatasetInfo;
  result: Record<string, unknown>[];
}

export interface DatasetSchemaResponse {
  info: DatasetInfo;
  schema: { name: string; dtype: string }[];
}
