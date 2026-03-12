import { lazy, Suspense } from "react";
import Layout from "./components/Layout/Layout";

const DashboardPage = lazy(() => import("./pages/Dashboard/DashboardPage"));

export default function App() {
  return (
    <Layout>
      <Suspense fallback={<div className="loading-page">Cargando aplicación...</div>}>
        <DashboardPage />
      </Suspense>
    </Layout>
  );
}
