/* Página principal del Dashboard */
import { lazy, Suspense } from "react";
import DatasetSelector from "../../components/DatasetSelector/DatasetSelector";
import { useDashboardLogic } from "./useDashboardLogic";
import InfoCards from "./components/InfoCards";
import AnalysisControls from "./components/AnalysisControls";

const DataTable = lazy(() => import("../../components/DataTable/DataTable"));
const ResultsGrid = lazy(() => import("./components/ResultsGrid"));

import "./DashboardPage.css";

export default function DashboardPage() {
  const { state, actions } = useDashboardLogic();

  return (
    <div className="dashboard">
      {/* ── Selector de dataset ── */}
      <section className="dashboard__section dashboard__selector">
        {state.listLoading ? (
          <div className="dashboard__loading">Cargando datasets...</div>
        ) : (
          state.datasetList && (
            <DatasetSelector
              datasets={state.datasetList.datasets}
              value={state.selectedDataset}
              onChange={actions.setSelectedDataset}
            />
          )
        )}
      </section>

      {/* ── Info cards ── */}
      <InfoCards 
        selectedInfo={state.selectedInfo} 
        numericColsCount={state.numericCols.length} 
      />

      {/* ── Preview de datos ── */}
      <section className="dashboard__section">
        <h2 className="dashboard__section-title">
          <span>📋</span> Preview de datos
        </h2>
        {state.previewLoading ? (
          <div className="table-loading" />
        ) : state.preview ? (
          <Suspense fallback={<div className="table-loading" />}>
            <DataTable rows={state.preview.rows} />
          </Suspense>
        ) : (
          <div className="dashboard__loading">Selecciona un dataset para ver la preview</div>
        )}
      </section>

      {/* ── Controles de análisis ── */}
      <AnalysisControls
        numericCols={state.numericCols}
        selectedValueCols={state.selectedValueCols}
        toggleValueCol={actions.toggleValueCol}
        selectedGroupBy={state.selectedGroupBy}
        setSelectedGroupBy={actions.setSelectedGroupBy}
        groupByOptions={state.groupByOptions}
        selectedAgg={state.selectedAgg}
        setSelectedAgg={actions.setSelectedAgg}
        aggOptions={state.aggOptions}
        // Nuevos controles avanzados
        selectedSortBy={state.selectedSortBy}
        setSelectedSortBy={actions.setSelectedSortBy}
        sortDescending={state.sortDescending}
        setSortDescending={actions.setSortDescending}
        topN={state.topN}
        setTopN={actions.setTopN}
        sortOptions={state.sortOptions}
        handleComputeStats={actions.handleComputeStats}
        statsLoading={state.statsLoading}
        statsError={state.statsError}
        // Sugerencias
        columnCategories={state.columnCategories}
        suggestedPresets={state.suggestedPresets}
        applyPreset={actions.applyPreset}
      />

      {/* ── Gráficos y Resultados ── */}
      {state.statsLoading ? (
        <section className="dashboard__section">
          <div className="dashboard__charts-grid">
            <div className="chart-loading" />
            <div className="chart-loading" />
          </div>
        </section>
      ) : (
        state.chartData && (
          <Suspense fallback={<div className="dashboard__loading">Preparando visualización...</div>}>
            <ResultsGrid
              chartData={state.chartData}
              selectedAgg={state.selectedAgg}
              statsResult={state.statsResult}
            />
          </Suspense>
        )
      )}
    </div>
  );
}
