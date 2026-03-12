/* Tabla de datos con búsqueda, ordenamiento y paginación */
import { useState, useMemo } from "react";
import "./DataTable.css";

interface DataTableProps {
  rows: Record<string, unknown>[];
  pageSize?: number;
}

type SortConfig = {
  key: string;
  direction: "asc" | "desc";
} | null;

export default function DataTable({ rows, pageSize = 10 }: DataTableProps) {
  const [page, setPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);

  const headers = useMemo(() => {
    if (rows.length === 0) return [];
    return Object.keys(rows[0]);
  }, [rows]);

  // Manejar el ordenamiento
  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
    setPage(0); // Reiniciar a la primera página al ordenar
  };

  // Filtrar y ordenar los datos
  const processedRows = useMemo(() => {
    let result = [...rows];

    // Filtrar por término de búsqueda (en todas las columnas)
    if (searchTerm.trim() !== "") {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter((row) =>
        Object.values(row).some((val) =>
          String(val ?? "").toLowerCase().includes(lowerSearch)
        )
      );
    }

    // Ordenar
    if (sortConfig) {
      result.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];

        if (valA === valB) return 0;
        
        // Manejo de nulos
        if (valA == null) return 1;
        if (valB == null) return -1;

        // Comparación natural
        const comparison = valA < valB ? -1 : 1;
        return sortConfig.direction === "asc" ? comparison : -comparison;
      });
    }

    return result;
  }, [rows, searchTerm, sortConfig]);

  const totalPages = Math.ceil(processedRows.length / pageSize);
  const pagedRows = processedRows.slice(page * pageSize, (page + 1) * pageSize);

  const getSortIcon = (key: string) => {
    if (!sortConfig || sortConfig.key !== key) return "↕️";
    return sortConfig.direction === "asc" ? "🔼" : "🔽";
  };

  if (rows.length === 0) {
    return (
      <div className="data-table__empty">
        <p>No hay datos para mostrar</p>
      </div>
    );
  }

  return (
    <div className="data-table">
      <div className="data-table__header">
        <div className="data-table__search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar en la tabla..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(0); // Reiniciar a la primera página al buscar
            }}
            className="data-table__search-input"
          />
        </div>
      </div>

      <div className="data-table__scroll">
        <table className="data-table__table">
          <thead>
            <tr>
              {headers.map((h) => (
                <th 
                  key={h} 
                  onClick={() => handleSort(h)}
                  className="data-table__sortable-header"
                >
                  <div className="header-content">
                    {h}
                    <span className="sort-icon">{getSortIcon(h)}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagedRows.map((row, i) => (
              <tr key={i}>
                {headers.map((h) => (
                  <td key={h}>{String(row[h] ?? "")}</td>
                ))}
              </tr>
            ))}
            {pagedRows.length === 0 && (
              <tr>
                <td colSpan={headers.length} className="data-table__no-results">
                  No se encontraron coincidencias para "{searchTerm}"
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {totalPages > 0 && (
        <div className="data-table__pagination">
          <button
            className="data-table__btn"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Anterior
          </button>
          <span className="data-table__page-info">
            Página {page + 1} de {totalPages} &nbsp;·&nbsp; {processedRows.length} resultados
          </span>
          <button
            className="data-table__btn"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}
