import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  UploadCloud,
  Search,
  FolderOpen,
  FileText,
  Clock,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import { useEngineeringStore } from '../hooks/useEngineeringStore';
import { EpistemicBadge } from '../components/common/EpistemicBadge';
import { FileUploadZone } from '../components/documents/FileUploadZone';
import { formatCurrency, formatFileSize } from '../utils/formatting';
import type { EngineeringDiscipline, UploadedDocument } from '../types/engineering';

const DISCIPLINES: ('All' | EngineeringDiscipline)[] = [
  'All',
  'Aerospace',
  'Mechanical Engineering',
  'Energy',
  'Electrical Engineering',
  'Electronics',
  'Civil Engineering',
  'Manufacturing',
];

export function EngineeringWorkspacePage() {
  const {
    projects,
    activeProject,
    setActiveProjectId,
    activities,
    addDocumentToProject,
    removeDocumentFromProject,
  } = useEngineeringStore();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [disciplineFilter, setDisciplineFilter] = useState<'All' | EngineeringDiscipline>('All');
  const [importModalOpen, setImportModalOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesDiscipline = disciplineFilter === 'All' || p.discipline === disciplineFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.discipline.toLowerCase().includes(q);
      return matchesDiscipline && matchesSearch;
    });
  }, [projects, searchQuery, disciplineFilter]);

  const totalDocs = useMemo(
    () => projects.reduce((sum, p) => sum + p.documents.length, 0),
    [projects]
  );
  const totalReqs = useMemo(
    () => projects.reduce((sum, p) => sum + p.summaryStats.extractedReqsCount, 0),
    [projects]
  );
  const pendingReviewCount = useMemo(
    () => projects.filter((p) => p.status !== 'Analyzed').length,
    [projects]
  );

  const recentDocuments = useMemo(() => {
    const all: { doc: UploadedDocument; projectCode: string; projectId: string }[] = [];
    for (const p of projects) {
      for (const doc of p.documents) {
        all.push({ doc, projectCode: p.code, projectId: p.id });
      }
    }
    return all.slice(0, 6);
  }, [projects]);

  return (
    <div className="p-4 space-y-4 max-w-[1600px] w-full mx-auto">
      {/* Workspace Header */}
      <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] text-[#9BA8B5] uppercase tracking-wider">
            <span className="text-[#9acbff] font-semibold">CORE WORKSPACE</span>
            <span>·</span>
            <span>MULTI-DISCIPLINE R&amp;D REGISTRY</span>
          </div>
          <h1 className="text-[20px] font-semibold text-[#E6EBF0] tracking-tight">
            Engineering Workspace &amp; Project Registry
          </h1>
          <p className="text-[13px] text-[#9BA8B5]">
            Manage active R&amp;D programs, inspect ingested technical evidence, and launch system decomposition workflows.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="h-9 px-3.5 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] text-[12px] font-medium text-[#E6EBF0] flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <UploadCloud className="w-4 h-4 text-[#72d5e2]" />
            <span>Import Documents</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/projects/new')}
            className="h-9 px-4 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] text-[12px] font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </button>
        </div>
      </section>

      {/* Meaningful Project Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3">
          <div className="font-mono text-[10px] text-[#9BA8B5] uppercase tracking-wider">
            Registered Programs
          </div>
          <div className="mt-1 flex items-baseline justify-between flex-wrap gap-1">
            <span className="font-mono text-[22px] font-bold text-[#E6EBF0] tabular-nums">
              {projects.length}
            </span>
            <span className="font-mono text-[11px] text-[#9acbff]">Cross-Industry</span>
          </div>
        </div>

        <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3">
          <div className="font-mono text-[10px] text-[#9BA8B5] uppercase tracking-wider">
            Evidence Documents
          </div>
          <div className="mt-1 flex items-baseline justify-between flex-wrap gap-1">
            <span className="font-mono text-[22px] font-bold text-[#34D399] tabular-nums">
              {totalDocs}
            </span>
            <span className="font-mono text-[11px] text-[#9BA8B5]">PDF / TXT Corpus</span>
          </div>
        </div>

        <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3">
          <div className="font-mono text-[10px] text-[#9BA8B5] uppercase tracking-wider">
            Formalized Requirements
          </div>
          <div className="mt-1 flex items-baseline justify-between flex-wrap gap-1">
            <span className="font-mono text-[22px] font-bold text-[#72d5e2] tabular-nums">
              {totalReqs}
            </span>
            <span className="font-mono text-[11px] text-[#9BA8B5]">Traceable Specs</span>
          </div>
        </div>

        <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3">
          <div className="font-mono text-[10px] text-[#9BA8B5] uppercase tracking-wider">
            Programs Awaiting Review
          </div>
          <div className="mt-1 flex items-baseline justify-between flex-wrap gap-1">
            <span className="font-mono text-[22px] font-bold text-[#FBBF24] tabular-nums">
              {pendingReviewCount}
            </span>
            <span className="font-mono text-[11px] text-[#FBBF24]">Pending PE Sign-off</span>
          </div>
        </div>
      </section>

      {/* Main Grid: Project Registry (8 cols) + Activity & Docs (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Project Registry */}
        <section className="xl:col-span-8 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#2A333D]">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#4B8DCA]" />
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">Project Registry</h2>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 bg-[#101317] border border-[#2A333D] rounded-[4px] px-2.5 h-8 w-full sm:w-auto">
                <Search className="w-3.5 h-3.5 text-[#687786] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by code, name, or discipline..."
                  aria-label="Filter projects"
                  className="bg-transparent text-[12px] text-[#E6EBF0] placeholder:text-[#687786] focus:outline-none w-full sm:w-52"
                />
              </div>

              <select
                value={disciplineFilter}
                onChange={(e) => setDisciplineFilter(e.target.value as 'All' | EngineeringDiscipline)}
                aria-label="Filter by discipline"
                className="h-8 px-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] text-[12px] text-[#E6EBF0] focus:border-[#4B8DCA] focus:outline-none"
              >
                {DISCIPLINES.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Disciplines' : d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto bg-[#101317] border border-[#2A333D] rounded-[4px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#1C232B] border-b border-[#2A333D] font-mono text-[10px] uppercase text-[#9BA8B5]">
                  <th className="py-2.5 px-3">Project</th>
                  <th className="py-2.5 px-3">Discipline</th>
                  <th className="py-2.5 px-3 text-right">Est. Unit BOM</th>
                  <th className="py-2.5 px-3">Last Modified</th>
                  <th className="py-2.5 px-3">Analysis Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A333D] text-[12px]">
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#9BA8B5]">
                      No projects match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((project) => {
                    const isSelected = project.id === activeProject.id;
                    return (
                      <tr
                        key={project.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#1C232B]' : 'hover:bg-[#1C232B]/60'
                        }`}
                      >
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-[#9acbff]">
                              {project.code}
                            </span>
                            {isSelected && (
                              <span className="font-mono text-[9px] px-1 py-0.5 rounded-[2px] bg-[#4B8DCA]/20 text-[#9acbff]">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <div className="font-medium text-[#E6EBF0] mt-0.5">{project.name}</div>
                        </td>
                        <td className="py-2.5 px-3 text-[#9BA8B5]">{project.discipline}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#E6EBF0]">
                          {formatCurrency(
                            project.summaryStats.estimatedUnitBom,
                            project.constraints.currency,
                            project.constraints.currency === 'INR' ? 0 : 2
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-[#9BA8B5] whitespace-nowrap">
                          {project.lastModified}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] border font-semibold whitespace-nowrap ${
                              project.status === 'Analyzed'
                                ? 'bg-[#10B981]/10 text-[#34D399] border-[#10B981]/30'
                                : project.status === 'In Review'
                                ? 'bg-[#52B8C5]/15 text-[#72d5e2] border-[#52B8C5]/35'
                                : 'bg-[#F59E0B]/10 text-[#FBBF24] border-[#F59E0B]/35'
                            }`}
                          >
                            {project.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveProjectId(project.id);
                              navigate(`/analysis/${project.id}`);
                            }}
                            className="px-2.5 py-1 rounded-[4px] bg-[#1C232B] hover:bg-[#4B8DCA] hover:text-[#101317] border border-[#2A333D] font-mono text-[11px] text-[#E6EBF0] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>Open</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Column: Recent Activity & Recently Imported Documents */}
        <div className="xl:col-span-4 space-y-4">
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#72d5e2]" />
                <h2 className="text-[13px] font-semibold text-[#E6EBF0]">Recent Engineering Activity</h2>
              </div>
              <span className="font-mono text-[10px] text-[#687786]">{activities.length} Events</span>
            </div>

            <div className="space-y-2">
              {activities.slice(0, 4).map((act) => (
                <div
                  key={act.id}
                  className="p-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#9acbff]">
                      {act.projectCode} · {act.actor}
                    </span>
                    <EpistemicBadge status={act.epistemicStatus} compact />
                  </div>
                  <p className="text-[12px] text-[#E6EBF0] leading-snug">{act.action}</p>
                  <span className="font-mono text-[10px] text-[#687786] block">{act.timestamp}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#4B8DCA]" />
                <h2 className="text-[13px] font-semibold text-[#E6EBF0]">Recently Imported Documents</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/research-intelligence')}
                className="font-mono text-[10px] text-[#9acbff] hover:underline flex items-center gap-0.5"
              >
                <span>Corpus</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-1.5">
              {recentDocuments.map(({ doc, projectCode, projectId }) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => {
                    setActiveProjectId(projectId);
                    navigate('/research-intelligence');
                  }}
                  className="w-full p-2 rounded-[4px] bg-[#101317] hover:bg-[#1C232B] border border-[#2A333D] text-left flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-[#E6EBF0] truncate">{doc.name}</div>
                    <div className="font-mono text-[10px] text-[#687786]">
                      {projectCode} · {formatFileSize(doc.sizeBytes)} · {doc.analysisState}
                    </div>
                  </div>
                  <EpistemicBadge status={doc.epistemicStatus} compact />
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Import Documents Modal */}
      {importModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Import Documents to Active Project"
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={() => setImportModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#1C232B] border border-[#2A333D] rounded-[4px] p-4 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#2A333D] pb-2">
              <div>
                <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                  Import Technical Documents — {activeProject.code}
                </h2>
                <p className="text-[11px] text-[#9BA8B5]">
                  Files are validated locally and queued for engineering review before analysis.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="font-mono text-[11px] text-[#9BA8B5] hover:text-[#E6EBF0]"
              >
                Close
              </button>
            </div>

            <FileUploadZone
              documents={activeProject.documents}
              onAddDocuments={(docs) => docs.forEach((d) => addDocumentToProject(activeProject.id, d))}
              onRemoveDocument={(docId) => removeDocumentFromProject(activeProject.id, docId)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
