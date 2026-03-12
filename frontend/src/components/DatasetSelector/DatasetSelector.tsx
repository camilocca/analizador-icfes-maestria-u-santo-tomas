/* Selector de dataset */
import type { DatasetInfo } from "../../types/api";
import Tooltip from "../Tooltip/Tooltip";
import "./DatasetSelector.css";

interface DatasetSelectorProps {
  datasets: DatasetInfo[];
  value: string | null;
  onChange: (name: string) => void;
}

export default function DatasetSelector({
  datasets,
  value,
  onChange,
}: DatasetSelectorProps) {
  return (
    <div className="dataset-selector">
      <label className="dataset-selector__label" htmlFor="dataset-select">
        <Tooltip content="Selecciona un archivo CSV de la carpeta data del backend." position="right">
          📁 Dataset <span className="help-icon">?</span>
        </Tooltip>
      </label>
      <select
        id="dataset-select"
        className="dataset-selector__select"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="" disabled>
          Selecciona un dataset...
        </option>
        {datasets.map((ds) => (
          <option key={ds.name} value={ds.name}>
            {ds.name} ({ds.n_rows.toLocaleString()} filas, {ds.n_cols} cols)
          </option>
        ))}
      </select>
    </div>
  );
}
