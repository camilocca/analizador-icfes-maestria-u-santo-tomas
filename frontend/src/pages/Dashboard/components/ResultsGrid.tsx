import { lazy, Suspense, useState } from "react";
const BarChart = lazy(() => import("../../../components/Charts/BarChart"));
const TimeSeriesChart = lazy(() => import("../../../components/Charts/TimeSeriesChart"));
const PieChart = lazy(() => import("../../../components/Charts/PieChart"));
const DataTable = lazy(() => import("../../../components/DataTable/DataTable"));
const Modal = lazy(() => import("../../../components/Modal/Modal"));

import type { DatasetStatsResponse } from "../../../types/api";

interface ResultsGridProps {
  chartData: {
    labels: string[];
    datasets: { key: string; values: number[] }[];
    hasGroupBy: boolean;
  };
  selectedAgg: string;
  statsResult: DatasetStatsResponse | null;
}

export default function ResultsGrid({ chartData, selectedAgg, statsResult }: ResultsGridProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeChart, setActiveChart] = useState<{
    type: "bar" | "line" | "pie";
    title: string;
  } | null>(null);

  if (!chartData) return null;

  const openModal = (type: "bar" | "line" | "pie", title: string) => {
    setActiveChart({ type, title });
    setModalOpen(true);
  };

  const renderChart = (type: "bar" | "line" | "pie", isModal = false) => {
    switch (type) {
      case "bar":
        return (
          <BarChart
            labels={chartData.labels}
            values={chartData.datasets[0].values}
            label={`${selectedAgg} - ${chartData.datasets[0].key}`}
            height={isModal ? 650 : undefined}
            isFull={isModal}
          />
        );
      case "line":
        return (
          <TimeSeriesChart
            data={chartData.labels.map((label, i) => ({
              x: label,
              y: chartData.datasets[0].values[i],
            }))}
            label={`${selectedAgg} - ${chartData.datasets[0].key}`}
            height={isModal ? 650 : undefined}
            isFull={isModal}
          />
        );
      case "pie":
        return (
          <PieChart
            labels={chartData.labels}
            values={chartData.datasets[0].values}
            height={isModal ? 650 : undefined}
            isFull={isModal}
          />
        );
      default:
        return null;
    }
  };

  return (
    <section className="dashboard__section">
      <h2 className="dashboard__section-title">
        <span>📊</span> Resultados
      </h2>
      <div className="dashboard__charts-grid">
        {/* Gráfico de barras */}
        <div className="dashboard__chart-card">
          <header className="dashboard__chart-header">
            <h3 className="dashboard__chart-title">Gráfico de Barras</h3>
            <button 
              className="dashboard__btn-icon" 
              onClick={() => openModal("bar", "Vista detallada: Barras")}
              title="Agrandar gráfica"
            >
              ⛶
            </button>
          </header>
          <Suspense fallback={<div className="chart-loading">...</div>}>
            {renderChart("bar")}
          </Suspense>
        </div>

        {/* Gráfico de líneas */}
        <div className="dashboard__chart-card">
          <header className="dashboard__chart-header">
            <h3 className="dashboard__chart-title">Gráfico de Líneas</h3>
            <button 
              className="dashboard__btn-icon" 
              onClick={() => openModal("line", "Vista detallada: Líneas")}
              title="Agrandar gráfica"
            >
              ⛶
            </button>
          </header>
          <Suspense fallback={<div className="chart-loading">...</div>}>
            {renderChart("line")}
          </Suspense>
        </div>

        {/* Gráfico de torta - solo cuando hay group_by */}
        {chartData.hasGroupBy && (
          <div className="dashboard__chart-card">
            <header className="dashboard__chart-header">
              <h3 className="dashboard__chart-title">Distribución</h3>
              <button 
                className="dashboard__btn-icon" 
                onClick={() => openModal("pie", "Vista detallada: Distribución")}
                title="Agrandar gráfica"
              >
                ⛶
              </button>
            </header>
            <Suspense fallback={<div className="chart-loading">...</div>}>
              {renderChart("pie")}
            </Suspense>
          </div>
        )}
      </div>

      {/* Modal para vista detallada */}
      <Suspense fallback={null}>
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={activeChart?.title || "Detalle"}
        >
          {activeChart && renderChart(activeChart.type, true)}
        </Modal>
      </Suspense>

      {/* Tabla de resultados */}
      {statsResult && (
        <div className="dashboard__stats-table">
          <h3 className="dashboard__chart-title">Datos agregados</h3>
          <Suspense fallback={<div className="table-loading">...</div>}>
            <DataTable rows={statsResult.result} />
          </Suspense>
        </div>
      )}
    </section>
  );
}
