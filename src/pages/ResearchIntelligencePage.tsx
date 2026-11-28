import React, { useMemo, useState } from 'react';
import {
  FileText,
  Filter,
  ZoomIn,
  ZoomOut,
  Plus,
  AlertTriangle,
  Link2,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Bot,
} from 'lucide-react';
import { useEngineeringStore } from '../hooks/useEngineeringStore';
import { EpistemicBadge } from '../components/common/EpistemicBadge';
import type { EpistemicStatus, UploadedDocument } from '../types/engineering';

const CATEGORIES: ('All' | UploadedDocument['category'])[] = [
  'All',
  'CAD & GD&T',
  'Material Certs',
  'Dyno Test Data',
  'Compliance / Safety',
];

export function ResearchIntelligencePage() {
  const { activeProject, addRequirementToProject, draftRfiForGap, triggerExportBundle } =
    useEngineeringStore();

  const [categoryFilter, setCategoryFilter] = useState<'All' | UploadedDocument['category']>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string>(activeProject.documents[0]?.id ?? '');
  const [viewerZoom, setViewerZoom] = useState<number>(100);
  const [newReqOpen, setNewReqOpen] = useState(false);
  const [reqTitle, setReqTitle] = useState('');
  const [reqBounds, setReqBounds] = useState('');
  const [reqStatus, setReqStatus] = useState<EpistemicStatus>('EVIDENCE');
  const [activeRfiGapId, setActiveRfiGapId] = useState<string | null>(null);
  const [rfiDraftText, setRfiDraftText] = useState('');
  const [copilotBannerDismissed, setCopilotBannerDismissed] = useState(false);

  const filteredDocs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return activeProject.documents.filter((d) => {
      const catMatch = categoryFilter === 'All' || d.category === categoryFilter;
      const textMatch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        (d.excerpt ?? '').toLowerCase().includes(q) ||
        (d.sourceLab ?? '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [activeProject.documents, categoryFilter, searchTerm]);

  const selectedDoc =
    filteredDocs.find((d) => d.id === selectedDocId) ??
    filteredDocs[0] ??
    activeProject.documents[0];

  const handleAddReq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTitle.trim() || !reqBounds.trim()) return;
    addRequirementToProject(activeProject.id, {
      id: `REQ-U-${Math.floor(100 + Math.random() * 899)}`,
      title: reqTitle.trim(),
      parameterBounds: reqBounds.trim(),
      epistemicStatus: reqStatus,
      evidenceSource: selectedDoc ? selectedDoc.name.slice(0, 22) : 'Engineer Input',
      confidencePct: reqStatus === 'EVIDENCE' ? 100 : 85,
      verificationMethod: 'ANALYSIS',
      status: 'REVIEW',
      targetSpec: reqBounds.trim(),
      measuredOrSim: 'Pending Check',
    });
    setReqTitle('');
    setReqBounds('');
    setNewReqOpen(false);
  };

  const handleSubmitRfi = (gapId: string) => {
    if (!rfiDraftText.trim()) return;
    draftRfiForGap(activeProject.id, gapId, rfiDraftText.trim());
    setActiveRfiGapId(null);
    setRfiDraftText('');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Pre-Decisional Notice Strip */}
      <div className="bg-[#0b0e12] border-b border-[#2A333D] px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[10px]">
          <span className="text-[#72d5e2] font-semibold uppercase tracking-wider">
            PRE-DECISIONAL R&amp;D — TECHNICAL EVIDENCE TRACING
          </span>
          <span className="px-1.5 py-0.5 rounded-[2px] bg-[#161B21] border border-[#2A333D] text-[#9BA8B5]">
            ENGINEERING REVIEW REQUIRED
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px]">
          <EpistemicBadge status="EVIDENCE" compact />
          <span className="text-[#9BA8B5]">vs</span>
          <EpistemicBadge status="AI-PROPOSED" compact />
        </div>
      </div>

      {/* Header & Metrics Bar (Stitch Screen D) */}
      <section className="bg-[#161B21] border-b border-[#2A333D] px-4 py-3 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] text-[#9acbff] uppercase tracking-wider font-semibold">
              Research Intelligence &amp; Technical Evidence Extraction
            </div>
            <h1 className="text-[18px] font-semibold text-[#E6EBF0] tracking-tight mt-0.5">
              {activeProject.code}: {activeProject.name}
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-[#1C232B] border border-[#2A333D] rounded-[4px] px-3 py-1.5">
              <div className="font-mono text-[9px] text-[#9BA8B5] uppercase">Evidence Indexed</div>
              <div className="font-mono text-[14px] font-bold text-[#9acbff] tabular-nums">
                {activeProject.documents.length} Docs ({activeProject.summaryStats.totalPagesCount} pp)
              </div>
            </div>
            <div className="bg-[#1C232B] border border-[#2A333D] rounded-[4px] px-3 py-1.5">
              <div className="font-mono text-[9px] text-[#9BA8B5] uppercase">Extracted Reqs</div>
              <div className="font-mono text-[14px] font-bold text-[#34D399] tabular-nums">
                {activeProject.summaryStats.extractedReqsCount} Formalized
              </div>
            </div>
            <div className="bg-[#1C232B] border border-[#2A333D] rounded-[4px] px-3 py-1.5">
              <div className="font-mono text-[9px] text-[#9BA8B5] uppercase">Technical Gaps</div>
              <div className="font-mono text-[14px] font-bold text-[#F87171] tabular-nums">
                {activeProject.technicalGaps.length} Unresolved
              </div>
            </div>
            <div className="bg-[#1C232B] border border-[#2A333D] rounded-[4px] px-3 py-1.5">
              <div className="font-mono text-[9px] text-[#9BA8B5] uppercase">Analysis Gate</div>
              <div className="font-mono text-[14px] font-bold text-[#E6EBF0]">
                {activeProject.status}
              </div>
            </div>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2">
          <div className="flex-1 flex items-center bg-[#101317] border border-[#2A333D] rounded-[4px] px-2.5 h-8">
            <Filter className="w-3.5 h-3.5 text-[#687786] mr-2 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search technical citations, DIN/ISO standards, material codes..."
              aria-label="Filter evidence documents"
              className="w-full bg-transparent font-mono text-[11px] text-[#E6EBF0] placeholder:text-[#687786] focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="font-mono text-[10px] text-[#9BA8B5] hover:text-[#E6EBF0] px-1.5"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-[4px] font-mono text-[10px] uppercase whitespace-nowrap transition-colors border ${
                  categoryFilter === cat
                    ? 'bg-[#4B8DCA] text-[#101317] border-[#4B8DCA] font-semibold'
                    : 'bg-[#101317] text-[#9BA8B5] border-[#2A333D] hover:text-[#E6EBF0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Dual-Pane Workspace (5 cols Left / 7 cols Right) */}
      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT PANE: Ingested Evidence Corpus + Document Viewport */}
        <div className="lg:col-span-5 space-y-4">
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E6EBF0]">
                Ingested Evidence Corpus ({filteredDocs.length})
              </h2>
              <span className="font-mono text-[10px] text-[#34D399]">OCR Verified</span>
            </div>

            <div className="space-y-1.5">
              {filteredDocs.length === 0 ? (
                <div className="p-4 text-center text-[12px] text-[#9BA8B5] bg-[#101317] rounded border border-[#2A333D]">
                  No documents match the selected category or search query.
                </div>
              ) : (
                filteredDocs.map((doc) => {
                  const isActive = selectedDoc?.id === doc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setSelectedDocId(doc.id)}
                      className={`w-full text-left p-2.5 rounded-[4px] border transition-colors flex items-start justify-between gap-2 ${
                        isActive
                          ? 'bg-[#1C232B] border-[#4B8DCA]'
                          : 'bg-[#101317] border-[#2A333D] hover:bg-[#1C232B]/60'
                      }`}
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <FileText
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            isActive ? 'text-[#9acbff]' : 'text-[#687786]'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="font-mono text-[11px] font-semibold text-[#E6EBF0] truncate">
                            {doc.name}
                          </div>
                          <div className="text-[11px] text-[#9BA8B5]">
                            {doc.pages ?? '—'} pages · {doc.sourceLab ?? doc.type} · {doc.analysisState}
                          </div>
                        </div>
                      </div>
                      <EpistemicBadge status={doc.epistemicStatus} compact />
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Document Viewport */}
          {selectedDoc && (
            <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[11px] font-semibold uppercase text-[#E6EBF0]">
                    Document Viewport
                  </span>
                  <span className="font-mono text-[10px] text-[#9BA8B5] bg-[#101317] px-1.5 py-0.5 rounded border border-[#2A333D]">
                    {viewerZoom}%
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Zoom in document"
                    onClick={() => setViewerZoom((z) => Math.min(130, z + 10))}
                    className="p-1 rounded bg-[#101317] border border-[#2A333D] text-[#9BA8B5] hover:text-[#E6EBF0]"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Zoom out document"
                    onClick={() => setViewerZoom((z) => Math.max(80, z - 10))}
                    className="p-1 rounded bg-[#101317] border border-[#2A333D] text-[#9BA8B5] hover:text-[#E6EBF0]"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div
                className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-3 space-y-3"
                style={{ fontSize: `${Math.round((12 * viewerZoom) / 100)}px` }}
              >
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-[#9acbff] truncate">{selectedDoc.name}</span>
                  <EpistemicBadge status={selectedDoc.epistemicStatus} compact />
                </div>

                <p className="text-[#E6EBF0] leading-relaxed">{selectedDoc.excerpt}</p>

                {selectedDoc.governingFormula && (
                  <div className="p-2.5 rounded bg-[#161B21] border border-[#2A333D] space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#72d5e2] uppercase">
                        {selectedDoc.governingFormula.label}
                      </span>
                      <EpistemicBadge status="AI-PROPOSED" compact />
                    </div>
                    <div className="font-mono text-[12px] font-bold text-[#9acbff] bg-[#101317] p-2 rounded border border-[#2A333D]">
                      {selectedDoc.governingFormula.equation}
                    </div>
                    <p className="font-mono text-[10px] text-[#9BA8B5]">
                      {selectedDoc.governingFormula.variablesNote}
                    </p>
                  </div>
                )}

                {selectedDoc.extractedTable && (
                  <div className="rounded border border-[#2A333D] overflow-hidden">
                    <div className="bg-[#1C232B] px-2.5 py-1.5 flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono text-[10px] font-semibold text-[#E6EBF0] uppercase">
                        {selectedDoc.extractedTable.title}
                      </span>
                      <span className="font-mono text-[10px] text-[#34D399] shrink-0 whitespace-nowrap">
                        Normalized Evidence
                      </span>
                    </div>
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead className="bg-[#101317] text-[#9BA8B5] border-b border-[#2A333D]">
                        <tr>
                          {selectedDoc.extractedTable.columns.map((col) => (
                            <th key={col} className="py-1.5 px-2.5">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2A333D]">
                        {selectedDoc.extractedTable.rows.map((row, idx) => (
                          <tr key={idx} className="bg-[#161B21]">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="py-1.5 px-2.5 text-[#E6EBF0] tabular-nums">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        {/* RIGHT PANE: Requirements Matrix, Gaps & RFIs, Traceability Graph */}
        <div className="lg:col-span-7 space-y-4">
          {/* Formalized Requirement Matrix */}
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                Formalized Requirement Matrix ({activeProject.requirements.length})
              </h2>
              <button
                type="button"
                onClick={() => setNewReqOpen((v) => !v)}
                className="h-7 px-2.5 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-mono text-[11px] font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add REQ</span>
              </button>
            </div>

            {newReqOpen && (
              <form
                onSubmit={handleAddReq}
                className="p-3 rounded bg-[#101317] border border-[#4B8DCA]/40 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end"
              >
                <div>
                  <label className="block font-mono text-[10px] text-[#9BA8B5] mb-1">Parameter Name</label>
                  <input
                    type="text"
                    value={reqTitle}
                    onChange={(e) => setReqTitle(e.target.value)}
                    placeholder="e.g., Seal Leakage"
                    className="w-full h-8 px-2 rounded bg-[#161B21] border border-[#2A333D] text-[12px] text-[#E6EBF0]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#9BA8B5] mb-1">Bounds / Spec</label>
                  <input
                    type="text"
                    value={reqBounds}
                    onChange={(e) => setReqBounds(e.target.value)}
                    placeholder="e.g., <= 0.1 mL/hr"
                    className="w-full h-8 px-2 rounded bg-[#161B21] border border-[#2A333D] text-[12px] text-[#E6EBF0]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#9BA8B5] mb-1">Provenance</label>
                  <select
                    value={reqStatus}
                    onChange={(e) => setReqStatus(e.target.value as EpistemicStatus)}
                    className="w-full h-8 px-2 rounded bg-[#161B21] border border-[#2A333D] text-[12px] text-[#E6EBF0]"
                  >
                    <option value="EVIDENCE">EVIDENCE</option>
                    <option value="INFERENCE">INFERENCE</option>
                    <option value="ESTIMATE">ESTIMATE</option>
                    <option value="ASSUMPTION">ASSUMPTION</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="h-8 px-3 rounded bg-[#34D399] text-[#101317] font-semibold text-[12px]"
                >
                  Save Requirement
                </button>
              </form>
            )}

            <div className="overflow-x-auto bg-[#101317] border border-[#2A333D] rounded-[4px]">
              <table className="w-full text-left text-[12px]">
                <thead className="bg-[#1C232B] font-mono text-[10px] uppercase text-[#9BA8B5] border-b border-[#2A333D]">
                  <tr>
                    <th className="py-2 px-3">REQ ID</th>
                    <th className="py-2 px-2.5">Provenance</th>
                    <th className="py-2 px-3">Parameter &amp; Bounds</th>
                    <th className="py-2 px-2.5">Evidence Source</th>
                    <th className="py-2 px-2.5 text-center">Conf</th>
                    <th className="py-2 px-3 text-right">Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A333D]">
                  {activeProject.requirements.map((req) => (
                    <tr key={req.id} className="hover:bg-[#1C232B]/60 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-[#9acbff] whitespace-nowrap">
                        {req.id}
                      </td>
                      <td className="py-2.5 px-2.5">
                        <EpistemicBadge status={req.epistemicStatus} compact />
                      </td>
                      <td className="py-2.5 px-3 text-[#E6EBF0]">
                        <span className="font-semibold">{req.title}:</span> {req.parameterBounds}
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-[11px] text-[#9acbff]">
                        <span className="inline-flex items-center gap-1">
                          <Link2 className="w-3 h-3" />
                          <span>{req.evidenceSource}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-center font-mono font-bold text-[#34D399] tabular-nums">
                        {req.confidencePct}%
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className="px-2 py-0.5 rounded-[2px] bg-[#1C232B] border border-[#2A333D] font-mono text-[10px] text-[#9BA8B5]">
                          {req.verificationMethod}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* AI Copilot Synthesis Notice */}
          {!copilotBannerDismissed && activeProject.technicalGaps.length > 0 && (
            <section className="bg-[#161B21] border border-[#52B8C5]/40 rounded-[4px] p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Bot className="w-5 h-5 text-[#72d5e2] shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-[#E6EBF0]">
                      {activeProject.technicalGaps.length} Critical Engineering Ambiguity Flagged
                    </span>
                    <EpistemicBadge status="AI-PROPOSED" compact />
                  </div>
                  <p className="text-[12px] text-[#9BA8B5] mt-0.5">
                    Missing physical boundary specifications require vendor RFI clarification before tooling release.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCopilotBannerDismissed(true)}
                className="px-2.5 py-1 rounded-[4px] bg-[#1C232B] border border-[#2A333D] font-mono text-[11px] text-[#9BA8B5] hover:text-[#E6EBF0] shrink-0"
              >
                Dismiss
              </button>
            </section>
          )}

          {/* Identified Technical Gaps & Clarification Request Interface */}
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#F87171]" />
                <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                  Identified Technical Gaps &amp; Clarification Requests
                </h2>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-[2px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 font-semibold">
                {activeProject.technicalGaps.length} Active Gaps
              </span>
            </div>

            {activeProject.technicalGaps.length === 0 ? (
              <div className="p-4 text-[12px] text-[#9BA8B5] bg-[#101317] rounded border border-[#2A333D]">
                No unresolved technical gaps flagged for this project.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeProject.technicalGaps.map((gap) => (
                  <div
                    key={gap.id}
                    className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-3 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                        <span className="text-[#F87171] font-bold">
                          {gap.id} · {gap.subsystem}
                        </span>
                        <span className="text-[#FBBF24]">{gap.severity}</span>
                      </div>
                      <h3 className="text-[13px] font-semibold text-[#E6EBF0]">{gap.title}</h3>
                      <p className="text-[12px] text-[#9BA8B5] leading-relaxed">{gap.description}</p>
                      {gap.rfiDrafted && (
                        <div className="p-2 rounded bg-[#10B981]/10 border border-[#10B981]/30 text-[11px] text-[#34D399] flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>RFI Queued: {gap.rfiNote}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#2A333D] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-[#9BA8B5]">
                          Target: <strong className="text-[#E6EBF0]">{gap.targetSpec}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveRfiGapId(activeRfiGapId === gap.id ? null : gap.id);
                            setRfiDraftText(
                              `Request certified empirical curves per ${gap.targetSpec} for ${gap.title}.`
                            );
                          }}
                          className="px-2.5 py-1 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] font-mono text-[11px] text-[#9acbff] flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{gap.rfiDrafted ? 'Update RFI' : 'Draft RFI Clarification'}</span>
                        </button>
                      </div>

                      {activeRfiGapId === gap.id && (
                        <div className="space-y-1.5">
                          <textarea
                            rows={2}
                            value={rfiDraftText}
                            onChange={(e) => setRfiDraftText(e.target.value)}
                            className="w-full p-2 rounded bg-[#161B21] border border-[#4B8DCA] text-[11px] text-[#E6EBF0] focus:outline-none"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setActiveRfiGapId(null)}
                              className="px-2 py-1 text-[11px] text-[#9BA8B5]"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSubmitRfi(gap.id)}
                              className="px-2.5 py-1 rounded bg-[#4B8DCA] text-[#101317] font-semibold text-[11px]"
                            >
                              Queue Clarification RFI
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Evidence Traceability Graph */}
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-3 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                Evidence Citations &amp; System Traceability Chain
              </h2>
              <EpistemicBadge status="EVIDENCE" compact />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 items-stretch">
              <div className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-2.5 space-y-1">
                <div className="font-mono text-[10px] text-[#687786] uppercase">1. Customer Intent</div>
                <div className="text-[12px] font-semibold text-[#E6EBF0]">Brief §Primary Duty</div>
                <div className="text-[11px] text-[#9BA8B5] truncate">{activeProject.objective}</div>
              </div>

              <div className="bg-[#101317] border border-[#4B8DCA]/40 rounded-[4px] p-2.5 space-y-1">
                <div className="font-mono text-[10px] text-[#9acbff] uppercase flex items-center justify-between">
                  <span>2. Formal REQ</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
                <div className="text-[12px] font-semibold text-[#9acbff]">
                  {activeProject.requirements[0]?.id ?? 'REQ-001'}
                </div>
                <div className="font-mono text-[11px] text-[#E6EBF0] truncate">
                  {activeProject.requirements[0]?.parameterBounds ?? 'Nominal target'}
                </div>
              </div>

              <div className="bg-[#101317] border border-[#52B8C5]/40 rounded-[4px] p-2.5 space-y-1">
                <div className="font-mono text-[10px] text-[#72d5e2] uppercase flex items-center justify-between">
                  <span>3. Evidence Source</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
                <div className="text-[12px] font-semibold text-[#72d5e2] truncate">
                  {selectedDoc?.name ?? 'Brief Input'}
                </div>
                <div className="font-mono text-[11px] text-[#E6EBF0]">
                  {selectedDoc?.sourceLab ?? 'Verified Record'}
                </div>
              </div>

              <div className="bg-[#101317] border border-[#10B981]/40 rounded-[4px] p-2.5 space-y-1">
                <div className="font-mono text-[10px] text-[#34D399] uppercase">4. Target Subsystem</div>
                <div className="text-[12px] font-semibold text-[#34D399]">
                  [{activeProject.subsystems[0]?.code ?? 'SUB-01'}]{' '}
                  {activeProject.subsystems[0]?.name ?? 'Primary Core'}
                </div>
                <div className="text-[11px] text-[#9BA8B5] truncate">
                  {activeProject.subsystems[0]?.standards.join(', ') ?? 'Standards Linked'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-[#9BA8B5]">
              <span>Traceability Chain Active · {activeProject.code}</span>
              <button
                type="button"
                onClick={() => triggerExportBundle('SysML / Traceability XML')}
                className="text-[#9acbff] hover:underline"
              >
                Export Traceability XML
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
