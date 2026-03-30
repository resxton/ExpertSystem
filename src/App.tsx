import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { RulesPage } from './pages/RulesPage';
import { FactsPage } from './pages/FactsPage';
import { QuestionsPage } from './pages/QuestionsPage';
import { ConsultationPage } from './pages/ConsultationPage';
import { ImportExportPage } from './pages/ImportExportPage';
import { VisualizationPage } from './pages/VisualizationPage';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/facts" element={<FactsPage />} />
          <Route path="/questions" element={<QuestionsPage />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/consultation" element={<ConsultationPage />} />
          <Route path="/import-export" element={<ImportExportPage />} />
          <Route path="/visualization" element={<VisualizationPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
