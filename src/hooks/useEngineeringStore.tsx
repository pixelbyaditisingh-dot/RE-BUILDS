import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import type {
  ActivityEntry,
  CopilotMessage,
  EngineeringProject,
  RequirementItem,
  UploadedDocument,
} from '../types/engineering';
import { INITIAL_ACTIVITIES, INITIAL_PROJECTS } from '../mock/projectsData';
import { apiClient, getApiConfig } from '../services/apiClient';

interface EngineeringStoreContextValue {
  projects: EngineeringProject[];
  activeProject: EngineeringProject;
  activeProjectId: string;
  setActiveProjectId: (id: string) => void;
  addProject: (project: EngineeringProject) => void;
  addDocumentToProject: (projectId: string, doc: UploadedDocument) => void;
  removeDocumentFromProject: (projectId: string, docId: string) => void;
  addRequirementToProject: (projectId: string, req: RequirementItem) => void;
  draftRfiForGap: (projectId: string, gapId: string, note: string) => void;
  toggleRedesignOption: (projectId: string, optionId: string) => void;
  activities: ActivityEntry[];
  addActivity: (entry: Omit<ActivityEntry, 'id' | 'timestamp'>) => void;
  copilotOpen: boolean;
  setCopilotOpen: React.Dispatch<React.SetStateAction<boolean>>;
  copilotMessages: CopilotMessage[];
  sendCopilotPrompt: (prompt: string, sectionContext: string) => void;
  copilotLoading: boolean;
  searchModalOpen: boolean;
  setSearchModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  helpModalOpen: boolean;
  setHelpModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  notificationsOpen: boolean;
  setNotificationsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  exportToast: string | null;
  triggerExportBundle: (label?: string) => void;
}

const EngineeringStoreContext = createContext<EngineeringStoreContextValue | null>(null);

const PROJECTS_STORAGE_KEY = 'rebuild_projects_v1';

function loadInitialProjects(): EngineeringProject[] {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return INITIAL_PROJECTS;
  }
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return INITIAL_PROJECTS;
    const parsed = JSON.parse(raw) as EngineeringProject[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_PROJECTS;
  } catch {
    return INITIAL_PROJECTS;
  }
}

function persistProjects(next: EngineeringProject[]) {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return;
  try {
    const serializable = next.map((p) => ({
      ...p,
      documents: p.documents.map(({ rawFile: _ignored, ...rest }) => rest),
    }));
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(serializable));
  } catch {
    // Ignore storage quota issues
  }
}

const INITIAL_COPILOT_MESSAGES: CopilotMessage[] = [
  {
    id: 'msg-1',
    role: 'assistant',
    timestamp: '10:38 UTC',
    sectionContext: 'System Analysis',
    epistemicStatus: 'AI-PROPOSED',
    content:
      'Coupled electro-thermal and contact fatigue risks detected across [SUB-01] Stator & [SUB-02] Planetary under 100% duty. Continuous winding temp reaches 114°C, reducing oil viscosity and accelerating sun-pinion micro-pitting (ISO 6336 Stage II).',
    suggestedAction: 'Switch pinion to 18CrNiMo7-6 carburized steel & add direct endbell oil jets (+22°C thermal headroom).',
  },
];

export function EngineeringStoreProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<EngineeringProject[]>(loadInitialProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(() => loadInitialProjects()[0].id);
  const [activities, setActivities] = useState<ActivityEntry[]>(INITIAL_ACTIVITIES);
  const [copilotOpen, setCopilotOpen] = useState<boolean>(false);
  const [copilotMessages, setCopilotMessages] = useState<CopilotMessage[]>(INITIAL_COPILOT_MESSAGES);
  const [copilotLoading, setCopilotLoading] = useState<boolean>(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [helpModalOpen, setHelpModalOpen] = useState<boolean>(false);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [exportToast, setExportToast] = useState<string | null>(null);

  useEffect(() => {
    persistProjects(projects);
  }, [projects]);

  useEffect(() => {
    const cfg = getApiConfig();
    if (!cfg.useMockData) {
      apiClient
        .fetchProjects()
        .then((remote) => {
          if (Array.isArray(remote) && remote.length > 0) {
            setProjects(remote);
            setActiveProjectId(remote[0].id);
          }
        })
        .catch(() => {
          // Keep locally cached projects if backend is not yet reachable
        });
    }
  }, []);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const addActivity = useCallback((entry: Omit<ActivityEntry, 'id' | 'timestamp'>) => {
    setActivities((prev) => [
      {
        ...entry,
        id: `act-${Date.now()}`,
        timestamp: 'Just now',
      },
      ...prev,
    ]);
  }, []);

  const addProject = useCallback(
    (project: EngineeringProject) => {
      setProjects((prev) => [project, ...prev]);
      setActiveProjectId(project.id);
      addActivity({
        projectCode: project.code,
        projectName: project.name,
        action: `Initialized project and ran preliminary synthesis (${project.documents.length} docs attached)`,
        actor: 'Dr. K. Vance',
        epistemicStatus: 'AI-PROPOSED',
      });
    },
    [addActivity]
  );

  const addDocumentToProject = useCallback(
    (projectId: string, doc: UploadedDocument) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const nextDocs = [doc, ...p.documents];
          return {
            ...p,
            lastModified: 'Just now',
            documents: nextDocs,
            summaryStats: {
              ...p.summaryStats,
              evidenceDocsCount: nextDocs.length,
            },
          };
        })
      );
      const target = projects.find((p) => p.id === projectId);
      if (target) {
        addActivity({
          projectCode: target.code,
          projectName: target.name,
          action: `Uploaded document ${doc.name} (Pending Analysis)`,
          actor: 'Dr. K. Vance',
          epistemicStatus: 'EVIDENCE',
        });
      }
    },
    [addActivity, projects]
  );

  const removeDocumentFromProject = useCallback((projectId: string, docId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const nextDocs = p.documents.filter((d) => d.id !== docId);
        return {
          ...p,
          documents: nextDocs,
          summaryStats: {
            ...p.summaryStats,
            evidenceDocsCount: nextDocs.length,
          },
        };
      })
    );
  }, []);

  const addRequirementToProject = useCallback(
    (projectId: string, req: RequirementItem) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            requirements: [req, ...p.requirements],
            summaryStats: {
              ...p.summaryStats,
              extractedReqsCount: p.summaryStats.extractedReqsCount + 1,
            },
          };
        })
      );
    },
    []
  );

  const draftRfiForGap = useCallback((projectId: string, gapId: string, note: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          technicalGaps: p.technicalGaps.map((g) =>
            g.id === gapId ? { ...g, rfiDrafted: true, rfiNote: note } : g
          ),
        };
      })
    );
  }, []);

  const toggleRedesignOption = useCallback((projectId: string, optionId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          redesignOptions: p.redesignOptions.map((o) =>
            o.id === optionId ? { ...o, applied: !o.applied } : o
          ),
        };
      })
    );
  }, []);

  const sendCopilotPrompt = useCallback(
    (prompt: string, sectionContext: string) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;

      const userMsg: CopilotMessage = {
        id: `msg-${Date.now()}`,
        role: 'user',
        timestamp: 'Now',
        sectionContext,
        content: trimmed,
      };
      setCopilotMessages((prev) => [...prev, userMsg]);
      setCopilotLoading(true);

      apiClient
        .queryCopilot({
          project_id: activeProject.id,
          project_code: activeProject.code,
          discipline: activeProject.discipline,
          section_context: sectionContext,
          prompt: trimmed,
          requirements_count: activeProject.requirements.length,
          bom_count: activeProject.bomComponents.length,
          estimated_unit_bom: activeProject.summaryStats.estimatedUnitBom,
          target_unit_ceiling: activeProject.summaryStats.targetUnitCeiling,
          currency: activeProject.constraints.currency,
          technical_gaps_count: activeProject.technicalGaps.length,
          fmea_count: activeProject.fmeaModes.length,
        })
        .then((res) => {
          const assistantMsg: CopilotMessage = {
            id: `msg-${Date.now() + 1}`,
            role: 'assistant',
            timestamp: 'Now',
            sectionContext,
            epistemicStatus: res.epistemic_status,
            content: res.content,
            suggestedAction: res.suggested_action,
          };
          setCopilotMessages((prev) => [...prev, assistantMsg]);
        })
        .catch((err) => {
          const errorMsg: CopilotMessage = {
            id: `msg-${Date.now() + 1}`,
            role: 'assistant',
            timestamp: 'Now',
            sectionContext,
            epistemicStatus: 'ASSUMPTION',
            content:
              err instanceof Error
                ? `Backend Copilot unavailable: ${err.message}`
                : 'Unable to reach Copilot service.',
            suggestedAction: 'Check Settings or enable Local Mock Adapter.',
          };
          setCopilotMessages((prev) => [...prev, errorMsg]);
        })
        .finally(() => {
          setCopilotLoading(false);
        });
    },
    [activeProject]
  );

  const triggerExportBundle = useCallback((label = 'Engineering Bundle (.PDF + .CSV + .STEP)') => {
    setExportToast(`Prepared ${label} for ${activeProject.code}`);
    setTimeout(() => {
      setExportToast(null);
    }, 3200);
  }, [activeProject.code]);

  const value: EngineeringStoreContextValue = {
    projects,
    activeProject,
    activeProjectId,
    setActiveProjectId,
    addProject,
    addDocumentToProject,
    removeDocumentFromProject,
    addRequirementToProject,
    draftRfiForGap,
    toggleRedesignOption,
    activities,
    addActivity,
    copilotOpen,
    setCopilotOpen,
    copilotMessages,
    sendCopilotPrompt,
    copilotLoading,
    searchModalOpen,
    setSearchModalOpen,
    helpModalOpen,
    setHelpModalOpen,
    notificationsOpen,
    setNotificationsOpen,
    exportToast,
    triggerExportBundle,
  };

  return (
    <EngineeringStoreContext.Provider value={value}>
      {children}
    </EngineeringStoreContext.Provider>
  );
}

export function useEngineeringStore(): EngineeringStoreContextValue {
  const ctx = useContext(EngineeringStoreContext);
  if (!ctx) {
    throw new Error('useEngineeringStore must be used inside EngineeringStoreProvider');
  }
  return ctx;
}
