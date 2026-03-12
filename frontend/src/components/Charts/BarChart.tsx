/* Gráfico de barras con Chart.js */
import "./Charts.css";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);
interface BarChartProps {
  labels: string[];
  values: number[];
  label: string;
  color?: string;
  height?: number | string;
  isFull?: boolean;
}

const COLORS = [
  "rgba(99, 102, 241, 0.8)",
  "rgba(16, 185, 129, 0.8)",
  "rgba(245, 158, 11, 0.8)",
  "rgba(239, 68, 68, 0.8)",
  "rgba(139, 92, 246, 0.8)",
  "rgba(6, 182, 212, 0.8)",
  "rgba(236, 72, 153, 0.8)",
  "rgba(34, 197, 94, 0.8)",
];

export default function BarChart({ labels, values, label, color, height, isFull }: BarChartProps) {
  const backgroundColors = color
    ? labels.map(() => color)
    : labels.map((_, i) => COLORS[i % COLORS.length]);

  const borderColors = backgroundColors.map((c) => c.replace("0.8", "1"));

  const data = {
    labels,
    datasets: [
      {
        label,
        data: values,
        backgroundColor: backgroundColors,
        borderColor: borderColors,
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: "#94a3b8", font: { size: 12 } },
      },
      title: { display: false },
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
    scales: {
      x: {
        ticks: { color: "#94a3b8", font: { size: 11 } },
        grid: { color: "rgba(148, 163, 184, 0.08)" },
      },
      y: {
        ticks: { color: "#94a3b8", font: { size: 11 } },
        grid: { color: "rgba(148, 163, 184, 0.08)" },
      },
    },
  };

  return (
    <div 
      className={`chart-container ${isFull ? "chart-container--full" : ""}`} 
      style={{ "--chart-height": height } as React.CSSProperties}
    >
      <Bar data={data} options={options} />
    </div>
  );
}
