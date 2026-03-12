import Tooltip from "../../../components/Tooltip/Tooltip";

interface AnalysisControlsProps {
  numericCols: string[];
  selectedValueCols: string[];
  toggleValueCol: (col: string) => void;
  selectedGroupBy: string;
  setSelectedGroupBy: (val: string) => void;
  groupByOptions: string[];
  selectedAgg: string;
  setSelectedAgg: (val: string) => void;
  aggOptions: string[];
  // Filtros avanzados
  selectedSortBy: string;
  setSelectedSortBy: (val: string) => void;
  sortDescending: boolean;
  setSortDescending: (val: boolean) => void;
  topN: number | "all";
  setTopN: (val: number | "all") => void;
  sortOptions: { label: string; value: string }[];
  handleComputeStats: () => void;
  statsLoading: boolean;
  statsError: string | null;
  columnCategories: { [key: string]: string[] };
  suggestedPresets: { id: string; name: string }[];
  applyPreset: (id: string) => void;
  activePresetId: string;
}

export default function AnalysisControls({
  numericCols,
  selectedValueCols,
  toggleValueCol,
  selectedGroupBy,
  setSelectedGroupBy,
  groupByOptions,
  selectedAgg,
  setSelectedAgg,
  aggOptions,
  selectedSortBy,
  setSelectedSortBy,
  sortDescending,
  setSortDescending,
  topN,
  setTopN,
  sortOptions,
  handleComputeStats,
  statsLoading,
  statsError,
  columnCategories,
  suggestedPresets,
  applyPreset,
  activePresetId,
}: AnalysisControlsProps) {
  // Función helper para obtener la categoría de una columna
  const getColCategory = (col: string) => {
    for (const [cat, cols] of Object.entries(columnCategories)) {
      if (cols.includes(col)) return cat;
    }
    return "other";
  };

  const categoryLabels: { [key: string]: string } = {
    academic: "Académicas",
    geographic: "Geográficas",
    institutional: "Institucionales",
    socioeconomic: "Socioeconómicas",
    personal: "Personales",
    other: "Otras",
  };

  // Agrupar columnas numéricas por categoría
  const groupedNumeric = numericCols.reduce((acc, col) => {
    const cat = getColCategory(col);
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(col);
    return acc;
  }, {} as { [key: string]: string[] });

  // Agrupar opciones de group by por categoría
  const groupedGroupBy = groupByOptions.reduce((acc, col) => {
    const cat = getColCategory(col);
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(col);
    return acc;
  }, {} as { [key: string]: string[] });
  return (
    <section className="dashboard__section">
      <h2 className="dashboard__section-title">
        <span>⚙️</span> Configuración de análisis
      </h2>
      <div className="dashboard__controls">
        {/* Sugerencias / Presets */}
        <div className="dashboard__control-group dashboard__control-group--full">
          <label className="dashboard__control-label" htmlFor="preset-select">
            <Tooltip content="Configuraciones predefinidas basadas en el análisis del ICFES." position="top">
              💡 Análisis sugeridos <span className="help-icon">?</span>
            </Tooltip>
          </label>
          <select
            id="preset-select"
            className="dashboard__select dashboard__select--preset"
            onChange={(e) => {
              if (e.target.value) applyPreset(e.target.value);
            }}
            value={activePresetId}
          >
            <option value="" disabled>Selecciona una sugerencia...</option>
            {suggestedPresets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="dashboard__controls-divider" />

        {/* Columnas numéricas categorizadas */}
        <div className="dashboard__control-group dashboard__control-group--full">
          <label className="dashboard__control-label">
            <Tooltip content="Métricas numéricas que quieres calcular. Puedes seleccionar varias." position="top">
              Columnas de valor (Métricas) <span className="help-icon">?</span>
            </Tooltip>
          </label>
          <div className="dashboard__categorized-chips">
            {Object.entries(groupedNumeric).map(([cat, cols]) => (
              <div key={cat} className="dashboard__category-section">
                <span className="dashboard__category-tag">{categoryLabels[cat]}</span>
                <div className="dashboard__chip-list">
                  {cols.map((col) => (
                    <button
                      key={col}
                      className={`dashboard__chip ${
                        selectedValueCols.includes(col) ? "dashboard__chip--active" : ""
                      }`}
                      onClick={() => toggleValueCol(col)}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Group by */}
        <div className="dashboard__control-group">
          <label className="dashboard__control-label" htmlFor="group-by-select">
            <Tooltip content="Columna categórica para clasificar o segmentar los datos." position="top">
              Agrupar por <span className="help-icon">?</span>
            </Tooltip>
          </label>
          <select
            id="group-by-select"
            className="dashboard__select"
            value={selectedGroupBy}
            onChange={(e) => setSelectedGroupBy(e.target.value)}
          >
            <option value="">Sin agrupación</option>
            {Object.entries(groupedGroupBy).map(([cat, cols]) => (
              <optgroup key={cat} label={categoryLabels[cat]}>
                {cols.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Agregación */}
        <div className="dashboard__control-group">
          <label className="dashboard__control-label" htmlFor="agg-select">
            <Tooltip
              content="Operación matemática (Suma, Promedio, Máximo, etc) a aplicar a los valores."
              position="top"
            >
              Agregación <span className="help-icon">?</span>
            </Tooltip>
          </label>
          <select
            id="agg-select"
            className="dashboard__select"
            value={selectedAgg}
            onChange={(e) => setSelectedAgg(e.target.value)}
          >
            {aggOptions.map((agg) => (
              <option key={agg} value={agg}>
                {agg}
              </option>
            ))}
          </select>
        </div>

        {/* --- Filtros avanzados --- */}
        <div className="dashboard__controls-divider" />

        {/* Ordenar por */}
        <div className="dashboard__control-group">
          <label className="dashboard__control-label" htmlFor="sort-select">
            <Tooltip content="Indica si quieres ordenar por las etiquetas o por el valor calculado." position="top">
              Ordenar por <span className="help-icon">?</span>
            </Tooltip>
          </label>
          <select
            id="sort-select"
            className="dashboard__select"
            value={selectedSortBy}
            onChange={(e) => setSelectedSortBy(e.target.value)}
          >
            <option value="">(Defecto)</option>
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sentido del orden */}
        <div className="dashboard__control-group">
          <label className="dashboard__control-label" htmlFor="order-select">
            Sentido <span className="help-icon">?</span>
          </label>
          <select
            id="order-select"
            className="dashboard__select"
            value={sortDescending ? "desc" : "asc"}
            onChange={(e) => setSortDescending(e.target.value === "desc")}
          >
            <option value="desc">Descendente (Mayor primero)</option>
            <option value="asc">Ascendente (Menor / A-Z)</option>
          </select>
        </div>

        {/* Límite / Top N */}
        <div className="dashboard__control-group">
          <label className="dashboard__control-label" htmlFor="limit-select">
            <Tooltip content="Muestra solo los primeros N resultados (ej: Top 10)." position="top">
              Límite / Top N <span className="help-icon">?</span>
            </Tooltip>
          </label>
          <select
            id="limit-select"
            className="dashboard__select"
            value={topN}
            onChange={(e) => setTopN(e.target.value === "all" ? "all" : Number(e.target.value))}
          >
            <option value="all">Todos</option>
            <option value="5">Top 5</option>
            <option value="10">Top 10</option>
            <option value="20">Top 20</option>
            <option value="50">Top 50</option>
          </select>
        </div>

        <button
          className="dashboard__btn-primary"
          onClick={handleComputeStats}
          disabled={statsLoading || selectedValueCols.length === 0}
        >
          {statsLoading ? "Calculando..." : "📈 Calcular"}
        </button>
      </div>

      {statsError && <div className="dashboard__error">❌ {statsError}</div>}
    </section>
  );
}
