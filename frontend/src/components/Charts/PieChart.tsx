/* Gráfico de torta / pie con Chart.js */
import "./Charts.css";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

interface PieChartProps {
  labels: string[];
  values: number[];
  height?: number | string;
  isFull?: boolean;
}

const COLORS = [
  "rgba(99, 102, 241, 0.85)",
  "rgba(16, 185, 129, 0.85)",
  "rgba(245, 158, 11, 0.85)",
  "rgba(239, 68, 68, 0.85)",
  "rgba(139, 92, 246, 0.85)",
  "rgba(6, 182, 212, 0.85)",
  "rgba(236, 72, 153, 0.85)",
  "rgba(34, 197, 94, 0.85)",
  "rgba(251, 146, 60, 0.85)",
  "rgba(56, 189, 248, 0.85)",
];

export default function PieChart({ labels, values, height, isFull }: PieChartProps) {
  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: labels.map((_, i) => COLORS[i % COLORS.length]),
        borderColor: "#0f172a",
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          color: "#94a3b8",
          font: { size: 12 },
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 12,
        },
      },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.95)",
        titleColor: "#e2e8f0",
        bodyColor: "#e2e8f0",
        borderColor: "rgba(99, 102, 241, 0.3)",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
      },
    },
  };

  return (
    <div 
      className={`chart-container ${isFull ? "chart-container--full" : ""}`} 
      style={{ "--chart-height": height } as React.CSSProperties}
    >
      <Pie data={data} options={options} />
    </div>
  );
}
