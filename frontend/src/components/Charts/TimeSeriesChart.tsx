/* Gráfico de líneas / series de tiempo con Chart.js */
import "./Charts.css";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface TimeSeriesChartProps {
  data: { x: string | number; y: number }[];
  label: string;
  color?: string;
  height?: number | string;
  isFull?: boolean;
}

export default function TimeSeriesChart({
  data: chartData,
  label,
  color = "rgba(99, 102, 241, 1)",
  height,
  isFull,
}: TimeSeriesChartProps) {
  const labels = chartData.map((d) => String(d.x));
  const values = chartData.map((d) => d.y);

  const data = {
    labels,
    datasets: [
      {
        label,
        data: values,
        borderColor: color,
        backgroundColor: color.replace("1)", "0.1)"),
        borderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 7,
        pointBackgroundColor: color,
        pointBorderColor: "#0f172a",
        pointBorderWidth: 2,
        fill: true,
        tension: 0.35,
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
      <Line data={data} options={options} />
    </div>
  );
}
