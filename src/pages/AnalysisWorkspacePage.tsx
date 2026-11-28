import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  BookOpen,
  Cpu,
  Network,
  Package,
  DollarSign,
  ShieldAlert,
  CalendarClock,
  FileCheck,
  Layers,
} from 'lucide-react';
import { useEngineeringStore } from '../hooks/useEngineeringStore';
import { EpistemicBadge } from '../components/common/EpistemicBadge';
import { MermaidDiagram } from '../components/common/MermaidDiagram';
import { VolumeCostChart } from '../components/charts/VolumeCostChart';
import { formatCurrency } from '../utils/formatting';

type AnalysisTabId =
  | 'overview'
  | 'research'
  | 'existing'
  | 'requirements'
  | 'architecture'
  | 'components'
  | 'cost'
  | 'feasibility'
  | 'roadmap';

const TABS: { id: AnalysisTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: Layers },
  { id: 'research', label: 'Research Intelligence', icon: BookOpen },
  { id: 'existing', label: 'Existing System', icon: Cpu },
  { id: 'requirements', label: 'Requirements', icon: FileCheck },
  { id: 'architecture', label: 'Architecture', icon: Network },
  { id: 'components', label: 'Components', icon: Package },
  { id: 'cost', label: 'Cost Analysis', icon: DollarSign },
  { id: 'feasibility', label: 'Feasibility & Risks', icon: ShieldAlert },
  { id: 'roadmap', label: 'Development Plan', icon: CalendarClock },
];

export function AnalysisWorkspacePage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects, activeProject, setActiveProjectId } = useEngineeringStore();
  const [activeTab, setActiveTab] = useState<AnalysisTabId>('overview');

  useEffect(() => {
    if (projectId && projects.some((p) => p.id === projectId)) {
      setActiveProjectId(projectId);
    }
  }, [projectId, projects, setActiveProjectId]);

  const currency = activeProject.constraints.currency;
  const decimals = currency === 'INR' ? 0 : 2;
  const primaryVariant = activeProject.variants[0];

  return (
    <div className="flex flex-col w-full">
      {/* Header & Project Context */}
      <section className="bg-[#161B21] border-b border-[#2A333D] px-4 pt-3 pb-0 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] text-[#9BA8B5]">
              <span className="text-[#9acbff] font-semibold">{activeProject.code}</span>
              <span>·</span>
              <span>{activeProject.discipline}</span>
              <span>·</span>
              <span>{activeProject.summaryStats.trlLevel}</span>
            </div>
            <h1 className="text-[18px] font-semibold text-[#E6EBF0] tracking-tight mt-0.5">
              {activeProject.name}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <EpistemicBadge status="PENDING VALIDATION" />
            <button
              type="button"
              onClick={() => navigate('/')}
              className="h-8 px-3 rounded-[4px] bg-[#101317] hover:bg-[#1C232B] border border-[#2A333D] font-mono text-[11px] text-[#9acbff]"
            >
              Open Engineering Workspace
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports-and-export')}
              className="h-8 px-3 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] font-mono text-[11px] text-[#E6EBF0]"
            >
              Open Dossier Preview
            </button>
          </div>
        </div>

        {/* 9 Project Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Engineering Analysis Sections"
          className="flex items-center gap-1 overflow-x-auto pb-0"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-[12px] font-medium flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#4B8DCA] text-[#9acbff] bg-[#1C232B]/60'
                    : 'border-transparent text-[#9BA8B5] hover:text-[#E6EBF0] hover:bg-[#1C232B]/30'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tab Content */}
      <div className="p-4 space-y-4">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* 1. Project Summary */}
            <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#9acbff] font-semibold">
                    1. Project Summary &amp; Brief
                  </h2>
                  <EpistemicBadge status="EVIDENCE" compact />
                </div>
                <p className="text-[13px] text-[#E6EBF0] leading-relaxed">{activeProject.brief}</p>
                <p className="text-[12px] text-[#9BA8B5]">
                  <strong className="text-[#E6EBF0]">Objective:</strong> {activeProject.objective}
                </p>
              </div>
              <div className="lg:col-span-4 bg-[#101317] border border-[#2A333D] rounded-[4px] p-3 space-y-2 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#687786]">Operating Env</span>
                  <span className="text-[#E6EBF0] text-right max-w-[200px] truncate">
                    {activeProject.constraints.operatingEnvironment}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#687786]">Target Ceiling</span>
                  <span className="text-[#34D399] tabular-nums">
                    {formatCurrency(activeProject.summaryStats.targetUnitCeiling, currency, decimals)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#687786]">Est. Unit BOM</span>
                  <span className="text-[#9acbff] font-bold tabular-nums">
                    {formatCurrency(activeProject.summaryStats.estimatedUnitBom, currency, decimals)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#687786]">Indexed Evidence</span>
                  <span className="text-[#E6EBF0] tabular-nums">
                    {activeProject.documents.length} Docs
                  </span>
                </div>
              </div>
            </section>

            {/* 2. Extracted Requirements & 3. Research Findings */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <section className="xl:col-span-7 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#9BA8B5] font-semibold">
                    2. Extracted Requirements
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('requirements')}
                    className="font-mono text-[10px] text-[#9acbff] hover:underline"
                  >
                    View Matrix ({activeProject.requirements.length})
                  </button>
                </div>
                <div className="overflow-x-auto bg-[#101317] border border-[#2A333D] rounded-[4px]">
                  <table className="w-full text-left text-[12px]">
                    <thead className="bg-[#1C232B] font-mono text-[10px] uppercase text-[#9BA8B5] border-b border-[#2A333D]">
                      <tr>
                        <th className="py-2 px-2.5">ID</th>
                        <th className="py-2 px-2.5">Requirement</th>
                        <th className="py-2 px-2.5">Provenance</th>
                        <th className="py-2 px-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A333D]">
                      {activeProject.requirements.map((req) => (
                        <tr key={req.id}>
                          <td className="py-2 px-2.5 font-mono text-[11px] text-[#9acbff] font-semibold">
                            {req.id}
                          </td>
                          <td className="py-2 px-2.5 text-[#E6EBF0]">
                            <span className="font-medium">{req.title}:</span>{' '}
                            <span className="text-[#9BA8B5]">{req.parameterBounds}</span>
                          </td>
                          <td className="py-2 px-2.5">
                            <EpistemicBadge status={req.epistemicStatus} compact />
                          </td>
                          <td className="py-2 px-2.5 text-right font-mono text-[11px] font-bold text-[#34D399]">
                            {req.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="xl:col-span-5 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#9BA8B5] font-semibold">
                    3. Research Findings
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('/research-intelligence')}
                    className="font-mono text-[10px] text-[#9acbff] hover:underline"
                  >
                    Open Research Intel
                  </button>
                </div>
                <div className="space-y-2">
                  {activeProject.researchFindings.length === 0 ? (
                    <p className="text-[12px] text-[#9BA8B5]">No research findings synthesized yet.</p>
                  ) : (
                    activeProject.researchFindings.map((rf) => (
                      <div
                        key={rf.id}
                        className="p-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-semibold text-[#E6EBF0]">{rf.title}</span>
                          <EpistemicBadge status={rf.epistemicStatus} compact />
                        </div>
                        <p className="text-[11px] text-[#9BA8B5] leading-snug">{rf.summary}</p>
                        <div className="font-mono text-[10px] text-[#687786]">Source: {rf.citation}</div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            {/* 4. Existing-System Summary & 5. Proposed Architecture */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <section className="xl:col-span-5 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#9BA8B5] font-semibold">
                    4. Existing-System Summary
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('/system-analysis')}
                    className="font-mono text-[10px] text-[#9acbff] hover:underline"
                  >
                    System Analysis
                  </button>
                </div>
                <p className="text-[12px] text-[#E6EBF0] leading-relaxed">
                  {activeProject.existingSystemDescription}
                </p>
                <div className="space-y-1.5">
                  {activeProject.subsystems.slice(0, 3).map((sub) => (
                    <div
                      key={sub.id}
                      className="p-2 rounded-[4px] bg-[#101317] border border-[#2A333D] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] text-[#9acbff] font-semibold">
                          [{sub.code}] {sub.name}
                        </div>
                        <div className="text-[11px] text-[#9BA8B5] truncate">{sub.description}</div>
                      </div>
                      <EpistemicBadge status={sub.epistemicStatus} compact />
                    </div>
                  ))}
                </div>
              </section>

              <section className="xl:col-span-7 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#9BA8B5] font-semibold">
                    5. Proposed Architecture ({primaryVariant?.name ?? 'Baseline'})
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('/engineering-architecture')}
                    className="font-mono text-[10px] text-[#9acbff] hover:underline"
                  >
                    Explore Variants
                  </button>
                </div>
                {primaryVariant && <MermaidDiagram definition={primaryVariant.mermaidDiagram} />}
              </section>
            </div>

            {/* 6. Component Breakdown, 7. Cost Overview, 8. Risks & Assumptions */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <section className="xl:col-span-5 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#9BA8B5] font-semibold">
                    6. Component Breakdown
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('/components-and-cost')}
                    className="font-mono text-[10px] text-[#9acbff] hover:underline"
                  >
                    Full BOM ({activeProject.bomComponents.length})
                  </button>
                </div>
                <div className="overflow-x-auto bg-[#101317] border border-[#2A333D] rounded-[4px]">
                  <table className="w-full text-left text-[12px]">
                    <thead className="bg-[#1C232B] font-mono text-[10px] uppercase text-[#9BA8B5] border-b border-[#2A333D]">
                      <tr>
                        <th className="py-1.5 px-2.5">Component</th>
                        <th className="py-1.5 px-2.5 text-right">Qty</th>
                        <th className="py-1.5 px-2.5 text-right">Est. Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A333D]">
                      {activeProject.bomComponents.slice(0, 5).map((item) => (
                        <tr key={item.id}>
                          <td className="py-1.5 px-2.5">
                            <div className="text-[#E6EBF0] font-medium">{item.name}</div>
                            <div className="font-mono text-[10px] text-[#687786]">{item.material}</div>
                          </td>
                          <td className="py-1.5 px-2.5 text-right font-mono tabular-nums">
                            {item.quantity}
                          </td>
                          <td className="py-1.5 px-2.5 text-right font-mono tabular-nums text-[#9acbff]">
                            {formatCurrency(item.directMaterialCost + item.processCost, currency, decimals)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="xl:col-span-4 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#9BA8B5] font-semibold">
                    7. Cost Overview
                  </h2>
                  <EpistemicBadge status="ESTIMATE" compact />
                </div>
                <VolumeCostChart
                  data={activeProject.costCurve}
                  targetCeiling={activeProject.summaryStats.targetUnitCeiling}
                  currency={currency}
                />
              </section>

              <section className="xl:col-span-3 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#9BA8B5] font-semibold">
                    8. Risks &amp; Assumptions
                  </h2>
                </div>
                <div className="space-y-2">
                  {activeProject.risksAndAssumptions.map((ra) => (
                    <div
                      key={ra.id}
                      className="p-2 rounded-[4px] bg-[#101317] border border-[#2A333D] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] font-bold text-[#FBBF24]">
                          {ra.type.toUpperCase()}
                        </span>
                        <EpistemicBadge status={ra.epistemicStatus} compact />
                      </div>
                      <div className="text-[12px] font-medium text-[#E6EBF0]">{ra.title}</div>
                      <p className="text-[11px] text-[#9BA8B5] leading-snug">{ra.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'research' && (
          <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#E6EBF0]">
                Research Intelligence Summary
              </h2>
              <button
                type="button"
                onClick={() => navigate('/research-intelligence')}
                className="h-8 px-3 rounded-[4px] bg-[#4B8DCA] text-[#101317] font-semibold text-[12px]"
              >
                Open Full Research Intelligence Workbench
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeProject.documents.map((doc) => (
                <div key={doc.id} className="p-3 rounded bg-[#101317] border border-[#2A333D] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] text-[#9acbff] truncate">{doc.name}</span>
                    <EpistemicBadge status={doc.epistemicStatus} compact />
                  </div>
                  <p className="text-[12px] text-[#9BA8B5]">{doc.excerpt}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'existing' && (
          <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#E6EBF0]">Existing System Decomposition</h2>
              <button
                type="button"
                onClick={() => navigate('/system-analysis')}
                className="h-8 px-3 rounded-[4px] bg-[#4B8DCA] text-[#101317] font-semibold text-[12px]"
              >
                Open Full System Analysis
              </button>
            </div>
            <p className="text-[13px] text-[#E6EBF0]">{activeProject.existingSystemDescription}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeProject.subsystems.map((sub) => (
                <div key={sub.id} className="p-3 rounded bg-[#101317] border border-[#2A333D] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] font-bold text-[#9acbff]">
                      [{sub.code}] {sub.name}
                    </span>
                    <EpistemicBadge status={sub.epistemicStatus} compact />
                  </div>
                  <p className="text-[12px] text-[#9BA8B5]">{sub.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'requirements' && (
          <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <h2 className="text-[15px] font-semibold text-[#E6EBF0]">Formalized Requirements</h2>
            <div className="overflow-x-auto bg-[#101317] border border-[#2A333D] rounded-[4px]">
              <table className="w-full text-left text-[12px]">
                <thead className="bg-[#1C232B] font-mono text-[10px] uppercase text-[#9BA8B5] border-b border-[#2A333D]">
                  <tr>
                    <th className="py-2 px-3">REQ ID</th>
                    <th className="py-2 px-3">Epistemic Class</th>
                    <th className="py-2 px-3">Parameter &amp; Bounds</th>
                    <th className="py-2 px-3">Evidence Source</th>
                    <th className="py-2 px-3 text-right">Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A333D]">
                  {activeProject.requirements.map((req) => (
                    <tr key={req.id}>
                      <td className="py-2.5 px-3 font-mono text-[#9acbff] font-bold">{req.id}</td>
                      <td className="py-2.5 px-3"><EpistemicBadge status={req.epistemicStatus} compact /></td>
                      <td className="py-2.5 px-3 text-[#E6EBF0]">
                        <strong>{req.title}:</strong> {req.parameterBounds}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#9BA8B5]">{req.evidenceSource}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-[11px]">{req.verificationMethod}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'architecture' && (
          <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#E6EBF0]">Architecture Topology</h2>
              <button
                type="button"
                onClick={() => navigate('/engineering-architecture')}
                className="h-8 px-3 rounded-[4px] bg-[#4B8DCA] text-[#101317] font-semibold text-[12px]"
              >
                Open Full Architecture &amp; Trade-Offs
              </button>
            </div>
            {primaryVariant && <MermaidDiagram definition={primaryVariant.mermaidDiagram} />}
          </div>
        )}

        {activeTab === 'components' && (
          <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#E6EBF0]">BOM Component Breakdown</h2>
              <button
                type="button"
                onClick={() => navigate('/components-and-cost')}
                className="h-8 px-3 rounded-[4px] bg-[#4B8DCA] text-[#101317] font-semibold text-[12px]"
              >
                Open Full Components &amp; Cost
              </button>
            </div>
            <div className="overflow-x-auto bg-[#101317] border border-[#2A333D] rounded-[4px]">
              <table className="w-full text-left text-[12px]">
                <thead className="bg-[#1C232B] font-mono text-[10px] uppercase text-[#9BA8B5] border-b border-[#2A333D]">
                  <tr>
                    <th className="py-2 px-3">Part</th>
                    <th className="py-2 px-3">Material</th>
                    <th className="py-2 px-3">Function</th>
                    <th className="py-2 px-3 text-right">Qty</th>
                    <th className="py-2 px-3 text-right">Total Est.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A333D]">
                  {activeProject.bomComponents.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 px-3 font-medium text-[#E6EBF0]">{c.name}</td>
                      <td className="py-2 px-3 font-mono text-[11px] text-[#9acbff]">{c.material}</td>
                      <td className="py-2 px-3 text-[#9BA8B5]">{c.functionDesc}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">{c.quantity}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-[#E6EBF0]">
                        {formatCurrency(c.directMaterialCost + c.processCost, currency, decimals)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'cost' && (
          <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#E6EBF0]">Cost Scaling &amp; Tooling Amortization</h2>
              <EpistemicBadge status="ESTIMATE" />
            </div>
            <VolumeCostChart
              data={activeProject.costCurve}
              targetCeiling={activeProject.summaryStats.targetUnitCeiling}
              currency={currency}
            />
          </div>
        )}

        {activeTab === 'feasibility' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-2.5">
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">FMEA Failure Modes</h2>
              {activeProject.fmeaModes.map((fm) => (
                <div key={fm.id} className="p-3 rounded bg-[#101317] border border-[#2A333D] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] font-bold text-[#F87171]">
                      [{fm.code}] {fm.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#E6EBF0]">RPN: {fm.rpn}</span>
                  </div>
                  <p className="text-[12px] text-[#9BA8B5]">{fm.description}</p>
                  <p className="text-[11px] text-[#34D399]">Mitigation: {fm.mitigation}</p>
                </div>
              ))}
            </div>
            <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-2.5">
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">Risks &amp; Assumptions</h2>
              {activeProject.risksAndAssumptions.map((ra) => (
                <div key={ra.id} className="p-3 rounded bg-[#101317] border border-[#2A333D] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#E6EBF0]">{ra.title}</span>
                    <EpistemicBadge status={ra.epistemicStatus} compact />
                  </div>
                  <p className="text-[12px] text-[#9BA8B5]">{ra.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'roadmap' && (
          <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <h2 className="text-[15px] font-semibold text-[#E6EBF0]">Development Roadmap</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeProject.developmentRoadmap.map((rm) => (
                <div key={rm.id} className="p-3 rounded bg-[#101317] border border-[#2A333D] space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#9acbff] font-bold">{rm.phase}</span>
                    <span className="text-[#72d5e2]">{rm.durationWeeks} weeks</span>
                  </div>
                  <div className="text-[13px] font-semibold text-[#E6EBF0]">{rm.title}</div>
                  <p className="text-[12px] text-[#9BA8B5]">{rm.deliverable}</p>
                  <div className="pt-1 font-mono text-[10px] text-[#34D399]">{rm.gateStatus}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
