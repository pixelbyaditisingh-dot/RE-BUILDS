import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { EngineeringStoreProvider } from './hooks/useEngineeringStore';
import { AppShell } from './components/layout/AppShell';
import { EngineeringWorkspacePage } from './pages/EngineeringWorkspacePage';
import { ProjectInitializationPage } from './pages/ProjectInitializationPage';
import { AnalysisWorkspacePage } from './pages/AnalysisWorkspacePage';
import { ResearchIntelligencePage } from './pages/ResearchIntelligencePage';
import { SystemAnalysisPage } from './pages/SystemAnalysisPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { ComponentsCostPage } from './pages/ComponentsCostPage';
import { DesignRefinementPage } from './pages/DesignRefinementPage';
import { ReportsExportPage } from './pages/ReportsExportPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <EngineeringStoreProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <AppShell sectionTitle="Overview">
                <EngineeringWorkspacePage />
              </AppShell>
            }
          />
          <Route
            path="/projects"
            element={
              <AppShell sectionTitle="Projects">
                <EngineeringWorkspacePage />
              </AppShell>
            }
          />
          <Route
            path="/projects/new"
            element={
              <AppShell sectionTitle="Project Initialization">
                <ProjectInitializationPage />
              </AppShell>
            }
          />
          <Route
            path="/analysis"
            element={
              <AppShell sectionTitle="Analysis Workspace">
                <AnalysisWorkspacePage />
              </AppShell>
            }
          />
          <Route
            path="/analysis/:projectId"
            element={
              <AppShell sectionTitle="Analysis Workspace">
                <AnalysisWorkspacePage />
              </AppShell>
            }
          />
          <Route
            path="/research-intelligence"
            element={
              <AppShell sectionTitle="Research Intelligence">
                <ResearchIntelligencePage />
              </AppShell>
            }
          />
          <Route
            path="/system-analysis"
            element={
              <AppShell sectionTitle="System Analysis">
                <SystemAnalysisPage />
              </AppShell>
            }
          />
          <Route
            path="/engineering-architecture"
            element={
              <AppShell sectionTitle="Architecture">
                <ArchitecturePage />
              </AppShell>
            }
          />
          <Route
            path="/components-and-cost"
            element={
              <AppShell sectionTitle="Components & Cost">
                <ComponentsCostPage />
              </AppShell>
            }
          />
          <Route
            path="/design-refinement"
            element={
              <AppShell sectionTitle="Design Refinement">
                <DesignRefinementPage />
              </AppShell>
            }
          />
          <Route
            path="/reports-and-export"
            element={
              <AppShell sectionTitle="Reports & Export">
                <ReportsExportPage />
              </AppShell>
            }
          />
          <Route
            path="/settings"
            element={
              <AppShell sectionTitle="Settings">
                <SettingsPage />
              </AppShell>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </EngineeringStoreProvider>
  );
}
