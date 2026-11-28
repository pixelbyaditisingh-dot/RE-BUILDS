import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  FileText,
  Archive,
  CheckCircle2,
} from 'lucide-react';
import { useEngineeringStore } from '../hooks/useEngineeringStore';
import { EpistemicBadge } from '../components/common/EpistemicBadge';
import { formatCurrency } from '../utils/formatting';

interface DeliverableItem {
  id: string;
  title: string;
  description: string;
  sizeLabel: string;
  checked: boolean;
}

const INITIAL_DELIVERABLES: DeliverableItem[] = [
  {
    id: 'deliv-pdf',
    title: 'Comprehensive Engineering Dossier (.JSON / Printable PDF)',
    description: 'Full structured report covering requirements, research, architecture, BOM, and roadmap',
    sizeLabel: '14.2 MB',
    checked: true,
  },
  {
    id: 'deliv-cad',
    title: 'Neutral 3D CAD Reference Package (.STEP AP242)',
    description: 'Subsystem assembly tree & dimensional tolerances (Requires CAD export server)',
    sizeLabel: '31.4 MB',
    checked: true,
  },
  {
    id: 'deliv-csv',
    title: 'Parametric Cost Model & BOM (.CSV)',
    description: 'Line-item material, process cost estimates, and volume scaling table',
    sizeLabel: '1.8 MB',
    checked: true,
  },
  {
    id: 'deliv-evid',
    title: 'Technical Evidence & Citation Appendix',
    description: 'Document provenance index, governing equations, and test logs',
    sizeLabel: '0.8 MB',
    checked: true,
  },
];

const SECTION_TITLES = [
  '1. Project Overview & Requirements',
  '2. Research Findings & Existing System',
  '3. Proposed Architecture & Components',
  '4. Cost Estimate & Feasibility',
  '5. Risks, Assumptions & Roadmap',
];

export function ReportsExportPage() {
  const { activeProject, triggerExportBundle } = useEngineeringStore();
  const [sectionIdx, setSectionIdx] = useState(0);
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>(INITIAL_DELIVERABLES);
  const [downloadedNow, setDownloadedNow] = useState(false);

  const currency = activeProject.constraints.currency;
  const decimals = currency === 'INR' ? 0 : 2;
  const primaryVariant = activeProject.variants[0];

  const toggleDeliverable = (id: string) => {
    setDeliverables((prev) =>
      prev.map((d) => (d.id === id ? { ...d, checked: !d.checked } : d))
    );
  };

  const handleDownloadDossier = () => {
    const selectedManifest = deliverables.filter((d) => d.checked).map((d) => d.title);
    const exportPayload = {
      generatedAt: new Date().toISOString(),
      classification: 'PRE-DECISIONAL R&D INTELLIGENCE — REQUIRES ENGINEERING REVIEW',
      project: activeProject,
      manifestIncluded: selectedManifest,
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.code}_Engineering_Dossier.json`;
    a.click();
    URL.revokeObjectURL(url);

    setDownloadedNow(true);
    triggerExportBundle(`${activeProject.code} Dossier Package`);
    setTimeout(() => setDownloadedNow(false), 3000);
  };

  return (
    <div className="p-4 space-y-4 max-w-[1600px] w-full mx-auto">
      {/* Top Dossier Control Banner */}
      <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 no-print">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] text-[#9acbff] font-bold">
            <FileText className="w-3.5 h-3.5" />
            <span>DOCUMENT CONTROL: REBUILD-{activeProject.code}-DOSSIER</span>
            <EpistemicBadge status="PENDING VALIDATION" compact />
          </div>
          <h1 className="text-[18px] font-semibold text-[#E6EBF0]">
            Engineering Decision Dossier &amp; Report Preview
          </h1>
          <p className="text-[12px] text-[#9BA8B5]">
            {activeProject.name} · {activeProject.discipline} · Pre-decisional R&amp;D synthesis awaiting PE sign-off
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => window.print()}
            className="h-9 px-3 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] font-mono text-[11px] text-[#E6EBF0] flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadDossier}
            className="h-9 px-4 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-semibold text-[12px] flex items-center gap-1.5"
          >
            {downloadedNow ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            <span>{downloadedNow ? 'Dossier Downloaded' : 'Download Dossier (.JSON / Print PDF)'}</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT (8 cols): Interactive Paginated Engineering Report Sheet */}
        <section className="xl:col-span-8 bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
          {/* Navigation & Section Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#2A333D] no-print">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous report section"
                disabled={sectionIdx === 0}
                onClick={() => setSectionIdx((i) => Math.max(0, i - 1))}
                className="w-7 h-7 rounded bg-[#101317] border border-[#2A333D] flex items-center justify-center text-[#9BA8B5] hover:text-[#E6EBF0] disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-[11px] text-[#E6EBF0] px-2">
                Section {sectionIdx + 1} of {SECTION_TITLES.length}
              </span>
              <button
                type="button"
                aria-label="Next report section"
                disabled={sectionIdx === SECTION_TITLES.length - 1}
                onClick={() => setSectionIdx((i) => Math.min(SECTION_TITLES.length - 1, i + 1))}
                className="w-7 h-7 rounded bg-[#101317] border border-[#2A333D] flex items-center justify-center text-[#9BA8B5] hover:text-[#E6EBF0] disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              {SECTION_TITLES.map((title, idx) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => setSectionIdx(idx)}
                  className={`px-2 py-1 rounded-[3px] font-mono text-[10px] transition-colors ${
                    idx === sectionIdx
                      ? 'bg-[#4B8DCA] text-[#101317] font-bold'
                      : 'bg-[#101317] text-[#9BA8B5] hover:text-[#E6EBF0] border border-[#2A333D]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Rendered Report Document Sheet */}
          <article className="bg-[#101317] border border-[#2A333D] rounded-[4px] p-5 min-h-[520px] flex flex-col justify-between space-y-6">
            {sectionIdx === 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <div>
                    <div className="font-mono text-[10px] text-[#9acbff] font-bold uppercase">
                      SECTION 1.0 · PROJECT OVERVIEW &amp; REQUIREMENTS
                    </div>
                    <h2 className="text-[16px] font-bold text-[#E6EBF0]">
                      {activeProject.name} ({activeProject.code})
                    </h2>
                  </div>
                  <EpistemicBadge status="EVIDENCE" compact />
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] uppercase text-[#72d5e2]">Project Overview</h3>
                  <p className="text-[13px] text-[#E6EBF0] leading-relaxed">{activeProject.brief}</p>
                  <p className="text-[12px] text-[#9BA8B5]">
                    <strong className="text-[#E6EBF0]">Primary Objective:</strong> {activeProject.objective}
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] uppercase text-[#72d5e2]">
                    Requirements Compliance Matrix
                  </h3>
                  <table className="w-full text-left font-mono text-[11px] border border-[#2A333D]">
                    <thead className="bg-[#161B21] text-[#9BA8B5] border-b border-[#2A333D]">
                      <tr>
                        <th className="p-2">ID</th>
                        <th className="p-2">Parameter</th>
                        <th className="p-2">Target Spec</th>
                        <th className="p-2">Measured / Sim</th>
                        <th className="p-2">Provenance</th>
                        <th className="p-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A333D]">
                      {activeProject.requirements.map((r) => (
                        <tr key={r.id}>
                          <td className="p-2 text-[#9acbff] font-bold">{r.id}</td>
                          <td className="p-2 font-sans text-[#E6EBF0]">{r.title}</td>
                          <td className="p-2 text-[#9BA8B5]">{r.targetSpec}</td>
                          <td className="p-2 text-[#E6EBF0] font-semibold">{r.measuredOrSim}</td>
                          <td className="p-2"><EpistemicBadge status={r.epistemicStatus} compact /></td>
                          <td className="p-2 text-right text-[#34D399] font-bold">{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {sectionIdx === 1 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <div>
                    <div className="font-mono text-[10px] text-[#9acbff] font-bold uppercase">
                      SECTION 2.0 · RESEARCH FINDINGS &amp; EXISTING SYSTEM ANALYSIS
                    </div>
                    <h2 className="text-[16px] font-bold text-[#E6EBF0]">
                      Evidence Synthesis &amp; Legacy Baseline
                    </h2>
                  </div>
                  <EpistemicBadge status="INFERENCE" compact />
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] uppercase text-[#72d5e2]">Existing-System Analysis</h3>
                  <p className="text-[13px] text-[#E6EBF0] leading-relaxed">
                    {activeProject.existingSystemDescription}
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] uppercase text-[#72d5e2]">Research Findings</h3>
                  <div className="space-y-2">
                    {activeProject.researchFindings.map((rf) => (
                      <div key={rf.id} className="p-3 rounded bg-[#161B21] border border-[#2A333D] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[13px] font-semibold text-[#E6EBF0]">{rf.title}</span>
                          <EpistemicBadge status={rf.epistemicStatus} compact />
                        </div>
                        <p className="text-[12px] text-[#9BA8B5]">{rf.summary}</p>
                        <div className="font-mono text-[10px] text-[#687786]">Citation: {rf.citation}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {sectionIdx === 2 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <div>
                    <div className="font-mono text-[10px] text-[#9acbff] font-bold uppercase">
                      SECTION 3.0 · PROPOSED ARCHITECTURE &amp; COMPONENT LIST
                    </div>
                    <h2 className="text-[16px] font-bold text-[#E6EBF0]">
                      {primaryVariant?.name ?? 'Baseline Architecture'}
                    </h2>
                  </div>
                  <EpistemicBadge status="AI-PROPOSED" compact />
                </div>

                {primaryVariant && (
                  <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
                    <div className="p-2 rounded bg-[#161B21] border border-[#2A333D]">
                      <div className="text-[#687786] text-[9px]">DRY MASS</div>
                      <div className="text-[#E6EBF0] font-bold">{primaryVariant.dryMassKg.toFixed(2)} kg</div>
                    </div>
                    <div className="p-2 rounded bg-[#161B21] border border-[#2A333D]">
                      <div className="text-[#687786] text-[9px]">EFFICIENCY</div>
                      <div className="text-[#34D399] font-bold">{primaryVariant.efficiencyPct}%</div>
                    </div>
                    <div className="p-2 rounded bg-[#161B21] border border-[#2A333D]">
                      <div className="text-[#687786] text-[9px]">OVERALL RATIO</div>
                      <div className="text-[#9acbff] font-bold">{primaryVariant.overallRatio}</div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] uppercase text-[#72d5e2]">Component List</h3>
                  <table className="w-full text-left font-mono text-[11px] border border-[#2A333D]">
                    <thead className="bg-[#161B21] text-[#9BA8B5] border-b border-[#2A333D]">
                      <tr>
                        <th className="p-2">P/N</th>
                        <th className="p-2">Component</th>
                        <th className="p-2">Material</th>
                        <th className="p-2 text-right">Qty</th>
                        <th className="p-2 text-right">Est. Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A333D]">
                      {activeProject.bomComponents.map((c) => (
                        <tr key={c.id}>
                          <td className="p-2 text-[#9acbff]">{c.partNumber}</td>
                          <td className="p-2 font-sans text-[#E6EBF0]">{c.name}</td>
                          <td className="p-2 text-[#9BA8B5]">{c.material}</td>
                          <td className="p-2 text-right tabular-nums">{c.quantity}</td>
                          <td className="p-2 text-right tabular-nums text-[#E6EBF0]">
                            {formatCurrency(c.directMaterialCost + c.processCost, currency, decimals)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {sectionIdx === 3 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <div>
                    <div className="font-mono text-[10px] text-[#9acbff] font-bold uppercase">
                      SECTION 4.0 · COST ESTIMATE &amp; MANUFACTURING FEASIBILITY
                    </div>
                    <h2 className="text-[16px] font-bold text-[#E6EBF0]">
                      Parametric Cost Model &amp; Readiness Assessment
                    </h2>
                  </div>
                  <EpistemicBadge status="ESTIMATE" compact />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono">
                  <div className="p-3 rounded bg-[#161B21] border border-[#2A333D]">
                    <div className="text-[10px] text-[#687786]">ESTIMATED UNIT BOM</div>
                    <div className="text-[18px] font-bold text-[#9acbff] mt-1">
                      {formatCurrency(activeProject.summaryStats.estimatedUnitBom, currency, decimals)}
                    </div>
                  </div>
                  <div className="p-3 rounded bg-[#161B21] border border-[#2A333D]">
                    <div className="text-[10px] text-[#687786]">TOOLING &amp; NRE CAPEX</div>
                    <div className="text-[18px] font-bold text-[#E6EBF0] mt-1">
                      {formatCurrency(activeProject.summaryStats.toolingNreCost, currency, 0)}
                    </div>
                  </div>
                  <div className="p-3 rounded bg-[#161B21] border border-[#2A333D]">
                    <div className="text-[10px] text-[#687786]">READINESS LEVEL</div>
                    <div className="text-[18px] font-bold text-[#34D399] mt-1">
                      {activeProject.summaryStats.trlLevel}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded bg-[#161B21] border border-[#2A333D] space-y-1.5">
                  <h3 className="font-mono text-[11px] uppercase text-[#72d5e2]">Feasibility Summary</h3>
                  <p className="text-[12px] text-[#E6EBF0] leading-relaxed">
                    Preliminary Design for Manufacturing and Assembly (DFMA) assessment indicates standard CNC, stamping, and SMT assembly processes meet target unit budget ceiling ({formatCurrency(activeProject.summaryStats.targetUnitCeiling, currency, decimals)}), subject to formal supplier RFQ confirmation.
                  </p>
                </div>
              </div>
            )}

            {sectionIdx === 4 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
                  <div>
                    <div className="font-mono text-[10px] text-[#9acbff] font-bold uppercase">
                      SECTION 5.0 · RISKS, ASSUMPTIONS &amp; DEVELOPMENT ROADMAP
                    </div>
                    <h2 className="text-[16px] font-bold text-[#E6EBF0]">
                      Verification Plan &amp; Pre-Decisional Sign-Off
                    </h2>
                  </div>
                  <EpistemicBadge status="PENDING VALIDATION" compact />
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] uppercase text-[#F87171]">Risks &amp; Assumptions</h3>
                  {activeProject.risksAndAssumptions.map((ra) => (
                    <div key={ra.id} className="p-2.5 rounded bg-[#161B21] border border-[#2A333D] flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[12px] font-semibold text-[#E6EBF0]">
                          [{ra.type}] {ra.title}
                        </div>
                        <p className="text-[11px] text-[#9BA8B5]">{ra.detail}</p>
                      </div>
                      <EpistemicBadge status={ra.epistemicStatus} compact />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] uppercase text-[#34D399]">Development Roadmap</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {activeProject.developmentRoadmap.map((rm) => (
                      <div key={rm.id} className="p-2.5 rounded bg-[#161B21] border border-[#2A333D] space-y-1">
                        <div className="font-mono text-[10px] text-[#9acbff] font-bold">
                          {rm.phase} ({rm.durationWeeks} wks)
                        </div>
                        <div className="text-[12px] font-semibold text-[#E6EBF0]">{rm.title}</div>
                        <div className="text-[11px] text-[#9BA8B5]">{rm.deliverable}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Sign-off Footer */}
            <div className="pt-3 border-t border-[#2A333D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-[11px] text-[#9BA8B5]">
                <span className="font-mono text-[10px] uppercase text-[#F87171] font-bold block">
                  Pre-Decisional R&amp;D Intelligence · Not Certified PE Stamp
                </span>
                All AI-proposed configurations and parametric estimates require formal engineering review.
              </div>
              <span className="font-mono text-[10px] text-[#687786]">
                Author: Dr. K. Vance (RE:BUILD)
              </span>
            </div>
          </article>
        </section>

        {/* RIGHT (4 cols): Export Manifest & Metadata */}
        <div className="xl:col-span-4 space-y-4 no-print">
          <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#2A333D]">
              <div className="flex items-center gap-2">
                <Archive className="w-4 h-4 text-[#9acbff]" />
                <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
                  Export Deliverable Manifest
                </h2>
              </div>
              <span className="font-mono text-[10px] text-[#9BA8B5]">
                {deliverables.filter((d) => d.checked).length} Selected
              </span>
            </div>

            <div className="space-y-2">
              {deliverables.map((item) => (
                <label
                  key={item.id}
                  className="flex items-start justify-between gap-2 p-2.5 rounded-[4px] bg-[#101317] hover:bg-[#1C232B] border border-[#2A333D] cursor-pointer transition-colors"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleDeliverable(item.id)}
                      className="mt-0.5 accent-[#4B8DCA]"
                    />
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium text-[#E6EBF0]">{item.title}</div>
                      <div className="text-[11px] text-[#9BA8B5]">{item.description}</div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[#687786] shrink-0">
                    {item.sizeLabel}
                  </span>
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={handleDownloadDossier}
              className="w-full h-9 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-semibold text-[12px] flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Compile &amp; Download Selected Bundle</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
