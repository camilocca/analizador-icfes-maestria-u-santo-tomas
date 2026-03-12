import type { DatasetInfo } from "../../../types/api";

interface InfoCardsProps {
  selectedInfo: DatasetInfo | undefined;
  numericColsCount: number;
}

export default function InfoCards({ selectedInfo, numericColsCount }: InfoCardsProps) {
  if (!selectedInfo) return null;

  return (
    <section className="dashboard__cards">
      <div className="dashboard__card">
        <span className="dashboard__card-icon">📄</span>
        <div>
          <div className="dashboard__card-value">{selectedInfo.filename}</div>
          <div className="dashboard__card-label">Archivo</div>
        </div>
      </div>
      <div className="dashboard__card">
        <span className="dashboard__card-icon">📊</span>
        <div>
          <div className="dashboard__card-value">
            {selectedInfo.n_rows.toLocaleString()}
          </div>
          <div className="dashboard__card-label">Filas</div>
        </div>
      </div>
      <div className="dashboard__card">
        <span className="dashboard__card-icon">📐</span>
        <div>
          <div className="dashboard__card-value">{selectedInfo.n_cols}</div>
          <div className="dashboard__card-label">Columnas</div>
        </div>
      </div>
      <div className="dashboard__card">
        <span className="dashboard__card-icon">🔢</span>
        <div>
          <div className="dashboard__card-value">{numericColsCount}</div>
          <div className="dashboard__card-label">Cols. numéricas</div>
        </div>
      </div>
    </section>
  );
}
