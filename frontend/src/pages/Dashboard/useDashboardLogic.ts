import { useState, useEffect, useMemo, useCallback } from "react";
import { useDatasetList, useDatasetPreview } from "../../hooks/useDatasets";
import { getDatasetStats, getDatasetSchema } from "../../services/datasetsService";
import type { DatasetStatsResponse } from "../../types/api";

const AGG_OPTIONS = ["count", "mean", "sum", "min", "max"];

const COLUMN_CATEGORIES = {
  academic: [
    "punt_global", "punt_matematicas", "punt_lectura_critica", 
    "punt_ingles", "punt_c_naturales", "punt_sociales_ciudadanas",
    "percentil_global", "percentil_matematicas", "percentil_lectura_critica"
  ],
  geographic: [
    "cole_depto_ubicacion", "cole_mcpio_ubicacion", "estu_depto_reside", 
    "estu_mcpio_reside", "estu_mcpio_presentacion", "estu_depto_presentacion"
  ],
  institutional: [
    "cole_naturaleza", "cole_area_ubicacion", "cole_jornada", "cole_bilingue",
    "cole_caracter", "cole_genero", "cole_nombre_establecimiento", "cole_sede_principal"
  ],
  socioeconomic: [
    "fami_estratovivienda", "estu_nse_individual", "estu_nse_establecimiento",
    "fami_educacionmadre", "fami_educacionpadre", "fami_tieneinternet", 
    "fami_tienecomputador", "fami_personashogar", "fami_situacioneconomica"
  ],
  personal: [
    "estu_genero", "estu_dedicacionlecturadiaria", "estu_horassemanatrabaja",
    "estu_tipodocumento", "estu_nacionalidad", "estu_estadocivil"
  ]
};

const SUGGESTED_PRESETS = [
  {
    id: "genero",
    name: "Brecha de Género (Mat vs Lect)",
    config: {
      group_by: "estu_genero",
      values: ["punt_matematicas", "punt_lectura_critica"],
      agg: "mean",
      sort_by: "estu_genero",
      sort_desc: false,
      limit: "all"
    }
  },
  {
    id: "top_deptos",
    name: "Top 10 Departamentos",
    config: {
      group_by: "cole_depto_ubicacion",
      values: ["punt_global"],
      agg: "mean",
      sort_by: "punt_global_mean",
      sort_desc: true,
      limit: 10
    }
  },
  {
    id: "nse",
    name: "Impacto NSE",
    config: {
      group_by: "estu_nse_individual",
      values: ["punt_global"],
      agg: "mean",
      sort_by: "estu_nse_individual",
      sort_desc: false,
      limit: "all"
    }
  },
  {
    id: "internet",
    name: "Acceso a Internet",
    config: {
      group_by: "fami_tieneinternet",
      values: ["punt_global"],
      agg: "mean",
      sort_by: "fami_tieneinternet",
      sort_desc: false,
      limit: "all"
    }
  },
  {
    id: "naturaleza",
    name: "Público vs Privado",
    config: {
      group_by: "cole_naturaleza",
      values: ["punt_global"],
      agg: "mean",
      sort_by: "cole_naturaleza",
      sort_desc: false,
      limit: "all"
    }
  }
];

export function useDashboardLogic() {
  /* ── Estado principal ── */
  const { data: datasetList, loading: listLoading } = useDatasetList();
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const { data: preview, loading: previewLoading } = useDatasetPreview(selectedDataset);

  /* ── Esquema y tipos ── */
  const [numericCols, setNumericCols] = useState<string[]>([]);
  const [allCols, setAllCols] = useState<string[]>([]);

  /* ── Controles de stats ── */
  const [selectedValueCols, setSelectedValueCols] = useState<string[]>([]);
  const [selectedGroupBy, setSelectedGroupBy] = useState<string>("");
  const [selectedAgg, setSelectedAgg] = useState<string>("mean");

  /* ── Controles avanzados ── */
  const [selectedSortBy, setSelectedSortBy] = useState<string>("");
  const [sortDescending, setSortDescending] = useState<boolean>(true);
  const [topN, setTopN] = useState<number | "all">("all");

  /* ── Preset Activo ── */
  const [activePresetId, setActivePresetId] = useState<string>("");

  /* ── Resultado de stats ── */
  const [statsResult, setStatsResult] = useState<DatasetStatsResponse | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [computationProgress, setComputationProgress] = useState(0);

  /* ── Seleccionar primer dataset al cargar ── */
  useEffect(() => {
    if (datasetList && datasetList.datasets.length > 0 && !selectedDataset) {
      setSelectedDataset(datasetList.datasets[0].name);
    }
  }, [datasetList, selectedDataset]);

  /* ── Cargar esquema al cambiar dataset ── */
  useEffect(() => {
    if (!selectedDataset) return;
    getDatasetSchema(selectedDataset).then((schema) => {
      const numeric = schema.schema
        .filter((c) =>
          [
            "Int64", "Int32", "Int16", "Int8", 
            "UInt64", "UInt32", "UInt16", "UInt8", 
            "Float64", "Float32"
          ].includes(c.dtype)
        )
        .map((c) => c.name);
      setNumericCols(numeric);
      setAllCols(schema.schema.map((c) => c.name));
      setSelectedValueCols(numeric.length > 0 ? [numeric[0]] : []);
      // Default group_by: primera columna no numérica
      const nonNumeric = schema.schema.filter((c) => !numeric.includes(c.name));
      setSelectedGroupBy(nonNumeric.length > 0 ? nonNumeric[0].name : "");
      
      // Reset avanzados
      setSelectedSortBy("");
      setSortDescending(true);
      setTopN("all");
      setStatsResult(null);
      setActivePresetId("");
    });
  }, [selectedDataset]);

  /* ── Calcular stats ── */
  const handleComputeStats = useCallback(async () => {
    if (!selectedDataset || selectedValueCols.length === 0) return;
    setStatsLoading(true);
    setStatsError(null);
    setComputationProgress(0);

    // Simular progreso
    const progressInterval = setInterval(() => {
      setComputationProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    try {
      const result = await getDatasetStats(selectedDataset, {
        columns: selectedValueCols,
        group_by: selectedGroupBy ? [selectedGroupBy] : undefined,
        agg: [selectedAgg],
        sort_by: selectedSortBy || undefined,
        sort_descending: sortDescending,
        limit: topN === "all" ? undefined : topN,
      });
      setComputationProgress(100);
      setStatsResult(result);
    } catch (err: unknown) {
      setStatsError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      clearInterval(progressInterval);
      setStatsLoading(false);
      // Reset progreso después de un momento
      setTimeout(() => setComputationProgress(0), 1000);
    }
  }, [selectedDataset, selectedValueCols, selectedGroupBy, selectedAgg, selectedSortBy, sortDescending, topN]);

  /* ── Transformar resultado para gráficos ── */
  const chartData = useMemo(() => {
    if (!statsResult || statsResult.result.length === 0) return null;

    const rows = statsResult.result;
    const firstRow = rows[0];
    const resultKeys = Object.keys(firstRow).filter((k) => k !== selectedGroupBy);

    if (selectedGroupBy) {
      const labels = rows.map((r) => String(r[selectedGroupBy] ?? ""));
      // Para cada columna de resultado, extraer valores
      const datasets = resultKeys.map((key) => ({
        key,
        values: rows.map((r) => Number(r[key] ?? 0)),
      }));
      return { labels, datasets, hasGroupBy: true };
    } else {
      // Sin group_by: una sola fila con todos los resultados
      const labels = resultKeys;
      const values = resultKeys.map((k) => Number(firstRow[k] ?? 0));
      return { labels, datasets: [{ key: "value", values }], hasGroupBy: false };
    }
  }, [statsResult, selectedGroupBy]);

  /* ── Opciones de ordenamiento ── */
  const sortOptions = useMemo(() => {
    const options = [];
    if (selectedGroupBy) {
      options.push({ label: `Alfabético (${selectedGroupBy})`, value: selectedGroupBy });
    }
    selectedValueCols.forEach(col => {
      options.push({ label: `Valor de ${col} (${selectedAgg})`, value: `${col}_${selectedAgg}` });
    });
    return options;
  }, [selectedGroupBy, selectedValueCols, selectedAgg]);

  /* ── Info del dataset seleccionado ── */
  const selectedInfo = useMemo(
    () => datasetList?.datasets.find((d) => d.name === selectedDataset),
    [datasetList, selectedDataset]
  );

  const toggleValueCol = (col: string) => {
    setActivePresetId("");
    setSelectedValueCols((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  /* ── Columnas no numéricas para group_by ── */
  const groupByOptions = useMemo(
    () => allCols.filter((c) => !numericCols.includes(c)),
    [allCols, numericCols]
  );

  /* ── Aplicar Preset ── */
  const applyPreset = useCallback((presetId: string) => {
    const preset = SUGGESTED_PRESETS.find(p => p.id === presetId);
    if (!preset) return;

    const { config } = preset;
    setSelectedGroupBy(config.group_by);
    setSelectedValueCols(config.values);
    setSelectedAgg(config.agg);
    setSelectedSortBy(config.sort_by);
    setSortDescending(config.sort_desc);
    setTopN(config.limit as number | "all");
    setActivePresetId(presetId);
  }, []);

  // Auto-calcular cuando el preset cambia y es válido
  useEffect(() => {
    if (activePresetId && selectedDataset) {
      handleComputeStats();
    }
  }, [activePresetId, selectedDataset, handleComputeStats]);

  // Wrappers para detectar cambios manuales y limpiar preset
  const setGroupByManual = (val: string) => {
    setSelectedGroupBy(val);
    setActivePresetId("");
  };
  const setAggManual = (val: string) => {
    setSelectedAgg(val);
    setActivePresetId("");
  };
  const setSortByManual = (val: string) => {
    setSelectedSortBy(val);
    setActivePresetId("");
  };
  const setSortDescManual = (val: boolean) => {
    setSortDescending(val);
    setActivePresetId("");
  };
  const setTopNManual = (val: number | "all") => {
    setTopN(val);
    setActivePresetId("");
  };

  return {
    state: {
      datasetList,
      listLoading,
      selectedDataset,
      preview,
      previewLoading,
      numericCols,
      allCols,
      selectedValueCols,
      selectedGroupBy,
      selectedAgg,
      selectedSortBy,
      sortDescending,
      topN,
      statsResult,
      statsLoading,
      statsError,
      chartData,
      selectedInfo,
      groupByOptions,
      sortOptions,
      aggOptions: AGG_OPTIONS,
      columnCategories: COLUMN_CATEGORIES,
      suggestedPresets: SUGGESTED_PRESETS,
      activePresetId,
      computationProgress,
    },
    actions: {
      setSelectedDataset,
      setSelectedGroupBy: setGroupByManual,
      setSelectedAgg: setAggManual,
      setSelectedSortBy: setSortByManual,
      setSortDescending: setSortDescManual,
      setTopN: setTopNManual,
      toggleValueCol,
      handleComputeStats,
      applyPreset,
      refreshDatasets: () => {
        // Esto triggerea el hook de useDatasetList indirectamente si cambia la data o simplemente recargamos
        window.location.reload(); // Simple por ahora, o podríamos resetear el estado si useDatasetList tuviera un refetch
      }
    },
  };
}
