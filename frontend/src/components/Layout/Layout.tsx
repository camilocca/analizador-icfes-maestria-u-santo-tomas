/* Layout principal del dashboard */
import type { ReactNode } from "react";
import "./Layout.css";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="layout">
      <header className="layout__header">
        <p className="layout__subtitle">Explorador interactivo de datos ICFES</p>
      </header>
      <main className="layout__main">{children}</main>
      <footer className="layout__footer">
        <p>CSV Dashboard &copy; 2026 &mdash; Powered by FastAPI + Polars + React</p>
      </footer>
    </div>
  );
}
