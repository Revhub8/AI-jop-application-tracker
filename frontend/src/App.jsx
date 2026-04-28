import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import AnalyzeJDPage from "./pages/AnalyzeJDPage";
import DashboardPage from "./pages/DashboardPage";
import ResumePage from "./pages/ResumePage";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/analyze-jd" element={<AnalyzeJDPage />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
