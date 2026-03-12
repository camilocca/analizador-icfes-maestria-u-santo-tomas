import "./ProgressBar.css";

interface ProgressBarProps {
  progress: number; // 0 to 100
  label?: string;
  color?: string;
}

export default function ProgressBar({ progress, label, color }: ProgressBarProps) {
  return (
    <div className="progress-bar-container">
      {label && <div className="progress-bar-label">{label} ({Math.round(progress)}%)</div>}
      <div className="progress-bar-track">
        <div 
          className="progress-bar-fill" 
          style={{ 
            "--progress-width": `${progress}%`,
            "--progress-color": color || "var(--accent-primary)"
          } as React.CSSProperties}
        />
      </div>
    </div>
  );
}
