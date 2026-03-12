import { useState, useRef } from "react";
import axios from "axios";
import ProgressBar from "../ProgressBar/ProgressBar";
import "./FileUploader.css";

interface FileUploaderProps {
  onUploadSuccess: () => void;
}

export default function FileUploader({ onUploadSuccess }: FileUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);
    setProgress(0);

    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post("/api/datasets/upload", formData, {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || file.size)
          );
          setProgress(percentCompleted);
        },
      });
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onUploadSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Error al subir el archivo");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="file-uploader">
      <div className="file-uploader__input-group">
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          ref={fileInputRef}
          className="file-uploader__input"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="file-uploader__label">
          {file ? file.name : "Seleccionar archivo CSV"}
        </label>
        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="dashboard__btn-primary"
        >
          {uploading ? "Subiendo..." : "📤 Subir"}
        </button>
      </div>

      {uploading && (
        <ProgressBar progress={progress} label="Subiendo archivo..." />
      )}

      {error && <div className="dashboard__error">{error}</div>}
    </div>
  );
}
