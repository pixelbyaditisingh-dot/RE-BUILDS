import type {
  AnalyzeProjectRequest,
  AnalyzeProjectResponse,
  ArchitectureVariant,
  CopilotQueryRequest,
  CopilotQueryResponse,
  CurrencyCode,
  EngineeringDiscipline,
  EngineeringProject,
  UploadedDocument,
} from '../types/engineering';
import { INITIAL_PROJECTS } from '../mock/projectsData';

export interface ApiConfig {
  baseUrl: string;
  useMockData: boolean;
}

const API_CONFIG_STORAGE_KEY = 'rebuild_api_config_v1';

const metaEnv: Record<string, string | undefined> =
  typeof import.meta !== 'undefined' && (import.meta as { env?: Record<string, string | undefined> }).env
    ? (import.meta as { env: Record<string, string | undefined> }).env
    : {};

const DEFAULT_BASE_URL = metaEnv.VITE_API_BASE_URL || 'http://localhost:8000';
const DEFAULT_USE_MOCK = (metaEnv.VITE_USE_MOCK_DATA ?? 'true') !== 'false';

function loadStoredConfig(): ApiConfig {
  const fallback: ApiConfig = {
    baseUrl: DEFAULT_BASE_URL,
    useMockData: DEFAULT_USE_MOCK,
  };
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(API_CONFIG_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ApiConfig>;
    return {
      baseUrl: typeof parsed.baseUrl === 'string' && parsed.baseUrl.trim() ? parsed.baseUrl : fallback.baseUrl,
      useMockData: typeof parsed.useMockData === 'boolean' ? parsed.useMockData : fallback.useMockData,
    };
  } catch {
    return fallback;
  }
}

let runtimeConfig: ApiConfig = loadStoredConfig();

export function getApiConfig(): ApiConfig {
  return { ...runtimeConfig };
}

export function updateApiConfig(next: Partial<ApiConfig>): ApiConfig {
  runtimeConfig = {
    baseUrl: (next.baseUrl ?? runtimeConfig.baseUrl).trim() || DEFAULT_BASE_URL,
    useMockData: next.useMockData ?? runtimeConfig.useMockData,
  };
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    try {
      window.localStorage.setItem(API_CONFIG_STORAGE_KEY, JSON.stringify(runtimeConfig));
    } catch {
      // Ignore storage quota issues
    }
  }
  return { ...runtimeConfig };
}

function buildSynthesizedProject(
  req: AnalyzeProjectRequest,
  uploadedDocs: UploadedDocument[]
): EngineeringProject {
  const numericId = Math.floor(100 + Math.random() * 899);
  const code = `PRJ-${numericId}`;
  const id = `project_${numericId}`;
  const budgetCap = req.constraints.budget || 1000;
  const currency = req.constraints.currency || 'USD';
  const estUnitBom = Number((budgetCap * 0.88).toFixed(2));
  const discipline = (req.domain as EngineeringDiscipline) || 'Mechanical Engineering';

  const indexedDocs: UploadedDocument[] = uploadedDocs.map((doc) => ({
    ...doc,
    rawFile: undefined,
    analysisState: 'Indexed',
    ocrConfidence: 97.4,
    excerpt:
      doc.excerpt ||
      `Preliminary technical extraction from ${doc.name} targeting ${req.constraints.operating_environment} constraints.`,
  }));

  return {
    id,
    code,
    name: req.project_name,
    discipline,
    facilityTag: `${req.project_name.slice(0, 14)} [${discipline.split(' ')[0]}]`,
    lastModified: 'Just now',
    status: 'Pending Validation',
    brief: req.engineering_brief,
    objective: req.objective || 'Synthesize system architecture and component cost estimate from brief.',
    existingSystemDescription:
      req.existing_system_description || 'No baseline legacy hardware description supplied; greenfield synthesis.',
    constraints: {
      budget: budgetCap,
      currency,
      operatingEnvironment: req.constraints.operating_environment,
      performanceConstraints: req.constraints.performance_constraints || 'Derived from brief',
      materialConstraints: req.constraints.material_constraints || 'Standard industrial alloys',
    },
    summaryStats: {
      evidenceDocsCount: indexedDocs.length,
      totalPagesCount: indexedDocs.reduce((acc, d) => acc + (d.pages ?? 8), 0),
      extractedReqsCount: 6 + indexedDocs.length * 3,
      unresolvedGapsCount: 2,
      targetUnitCeiling: budgetCap,
      toolingNreCost: Math.round(budgetCap * 24),
      estimatedUnitBom: estUnitBom,
      trlLevel: 'TRL 4',
    },
    documents: indexedDocs,
    requirements: [
      {
        id: 'REQ-001',
        title: 'Unit Cost Ceiling',
        parameterBounds: `<= ${budgetCap.toLocaleString()} ${currency} per unit`,
        epistemicStatus: 'EVIDENCE',
        evidenceSource: 'Project Brief Input',
        confidencePct: 100,
        verificationMethod: 'ANALYSIS',
        status: 'PASS',
        targetSpec: `<= ${budgetCap} ${currency}`,
        measuredOrSim: `${estUnitBom} ${currency}`,
      },
      {
        id: 'REQ-002',
        title: 'Environmental Envelope',
        parameterBounds: req.constraints.operating_environment,
        epistemicStatus: 'EVIDENCE',
        evidenceSource: 'Project Brief Input',
        confidencePct: 98,
        verificationMethod: 'TEST',
        status: 'REVIEW',
        targetSpec: req.constraints.operating_environment,
        measuredOrSim: 'Pending Bench Test',
      },
      {
        id: 'REQ-003',
        title: 'Primary Performance Envelope',
        parameterBounds: req.constraints.performance_constraints || 'Nominal continuous duty',
        epistemicStatus: 'INFERENCE',
        evidenceSource: 'Brief Synthesis',
        confidencePct: 86,
        verificationMethod: 'ANALYSIS',
        status: 'REVIEW',
        targetSpec: req.constraints.performance_constraints || 'Nominal',
        measuredOrSim: 'Preliminary Sizing',
      },
    ],
    researchFindings: [
      {
        id: 'RF-NEW-1',
        title: 'Brief & Constraint Decomposition Summary',
        summary: `Initial requirements parsed for ${req.project_name} under ${req.constraints.operating_environment}. Material constraint set: ${req.constraints.material_constraints || 'unrestricted'}.`,
        epistemicStatus: 'AI-PROPOSED',
        citation: indexedDocs[0]?.name || 'User Engineering Brief',
        impactArea: discipline,
      },
    ],
    technicalGaps: [
      {
        id: `GAP-${numericId}-01`,
        subsystem: 'VALIDATION',
        severity: 'Tier 2 High',
        title: 'Missing Experimental Duty-Cycle & Fatigue Curve',
        description:
          'No physical test log attached for worst-case load transients; safety factors are currently model assumptions.',
        targetSpec: 'Bench Test Protocol Required',
      },
    ],
    subsystems: [
      {
        id: 'sub-new-1',
        code: 'SUB-01',
        name: 'Primary Structural / Core Assembly',
        category: 'Mech',
        epistemicStatus: 'AI-PROPOSED',
        description: `Primary load-bearing and energy conversion subsystem for ${req.project_name}.`,
        partsCount: 12,
        massKg: 4.5,
        keyMetricLabel: 'STATUS',
        keyMetricValue: 'SIZED',
        standards: ['PRE-DECISIONAL'],
      },
      {
        id: 'sub-new-2',
        code: 'SUB-02',
        name: 'Control, Power & Sensing Module',
        category: 'Elec',
        epistemicStatus: 'ESTIMATE',
        description: 'Closed-loop feedback sensors and power conditioning stage.',
        partsCount: 24,
        massKg: 1.1,
        keyMetricLabel: 'MARGIN',
        keyMetricValue: '15%',
        standards: ['PENDING TEST'],
      },
    ],
    systemParameters: [
      {
        id: 'sp-new-1',
        subsystemCode: 'SUB-01',
        parameter: 'Estimated Unit BOM',
        value: estUnitBom.toFixed(2),
        unit: currency,
        tolerance: '±12%',
        confidencePct: 78,
        epistemicStatus: 'ESTIMATE',
        evidenceSource: 'Parametric Cost Model',
      },
    ],
    redesignOptions: [
      {
        id: 'opt-new-1',
        code: 'V-1',
        title: 'Design-for-Manufacturability Simplification',
        benefitBadge: '-14% UNIT COST',
        description: 'Consolidate multi-part bracketry into single CNC or cast sub-frame.',
        metricLabel: 'Target Saving',
        metricValue: `${Math.round(budgetCap * 0.08)} ${currency}`,
      },
    ],
    variants: [
      {
        id: 'A',
        name: 'Variant A (Balanced Baseline)',
        subtitle: `${discipline} Preliminary Configuration`,
        dryMassKg: 5.6,
        massDeltaNote: 'Baseline',
        gravimetricPowerKwKg: 2.1,
        powerDeltaNote: 'Estimated',
        unitBomCost: estUnitBom,
        costTargetNote: `Target <= ${budgetCap} ${currency}`,
        compositeRiskRpn: 32,
        riskTierLabel: 'Moderate (32.0)',
        overallRatio: 'Nominal',
        efficiencyPct: 88.5,
        backlashArcmin: 'TBD',
        radarMetrics: [
          { axis: 'Thermal', score: 78, baseline: 70 },
          { axis: 'Mfg Ease', score: 81, baseline: 70 },
          { axis: 'Cost Score', score: 84, baseline: 70 },
          { axis: 'Mass Eff.', score: 76, baseline: 70 },
          { axis: 'Supply Chain', score: 80, baseline: 70 },
        ],
        mermaidDiagram: `flowchart LR
  IN["Input Brief & Constraints"] --> SUB1["SUB-01: Primary Core"]
  SUB1 --> SUB2["SUB-02: Control & Sensing"]
  SUB2 --> OUT["Target Envelope"]`,
        blocks: [
          {
            id: 'nb1',
            stageLabel: 'Stage 01',
            iconName: 'bolt',
            title: 'Input Interface',
            subtitle: req.constraints.operating_environment.slice(0, 22),
            specLines: [`Cap: ${budgetCap} ${currency}`],
            nextFlowTop: 'Load',
            nextFlowBottom: 'Nominal',
          },
          {
            id: 'nb2',
            stageLabel: 'Stage 02',
            iconName: 'settings',
            title: 'Core Subsystem',
            subtitle: 'SUB-01 Primary',
            specLines: ['4.5 kg Est.', 'AI-Proposed'],
            nextFlowTop: 'Feedback',
            nextFlowBottom: 'Loop',
          },
          {
            id: 'nb3',
            stageLabel: 'Stage 03',
            iconName: 'sensors',
            title: 'Control & Telemetry',
            subtitle: 'SUB-02 Sensing',
            specLines: ['Pending Validation'],
          },
        ],
      },
    ],
    bomComponents: [
      {
        id: 'bom-new-1',
        partNumber: `${code}-001`,
        name: 'Primary Structural Housing / Frame',
        subsystemGroup: 'SUB-01: Primary Assembly',
        category: 'Machined / Cast',
        functionDesc: 'Structural containment and thermal dissipation.',
        material: req.constraints.material_constraints || 'Industrial Alloy',
        alternateMaterial: 'Stainless 316L',
        yieldStressMpa: 'TBD',
        leadTimeWeeks: 4,
        quantity: 1,
        directMaterialCost: Number((estUnitBom * 0.35).toFixed(2)),
        processCost: Number((estUnitBom * 0.25).toFixed(2)),
        epistemicStatus: 'ESTIMATE',
        sourceNote: 'Parametric Estimate',
        supplyRisk: 'Low',
        selectionRationale: 'Aligned with brief material constraints.',
      },
      {
        id: 'bom-new-2',
        partNumber: `${code}-002`,
        name: 'Actuation / Sensing Core Module',
        subsystemGroup: 'SUB-02: Control & Power',
        category: 'Electro-Mechanical',
        functionDesc: 'Primary energy conversion and closed-loop sensing.',
        material: 'Standard Industrial Grade',
        alternateMaterial: 'High-Temp Grade',
        yieldStressMpa: 'N/A',
        leadTimeWeeks: 5,
        quantity: 1,
        directMaterialCost: Number((estUnitBom * 0.28).toFixed(2)),
        processCost: Number((estUnitBom * 0.12).toFixed(2)),
        epistemicStatus: 'AI-PROPOSED',
        sourceNote: 'AI Sizing Estimate',
        supplyRisk: 'Moderate',
        selectionRationale: 'Preliminary sizing pending vendor RFQ.',
      },
    ],
    costCurve: [
      { volume: 100, volumeLabel: '100 u/yr', unitBom: Number((estUnitBom * 1.35).toFixed(2)), toolingAmortized: 120 },
      { volume: 500, volumeLabel: '500 u/yr', unitBom: Number((estUnitBom * 1.1).toFixed(2)), toolingAmortized: 32 },
      { volume: 1000, volumeLabel: '1,000 u/yr', unitBom: estUnitBom, toolingAmortized: 16 },
    ],
    fmeaModes: [
      {
        id: 'fmea-new-1',
        code: 'FMEA-01',
        title: 'Unverified Transient Thermal / Mechanical Margin',
        description: 'Requires physical prototype validation against worst-case duty cycle.',
        rpn: 64,
        severity: 8,
        occurrence: 2,
        detection: 4,
        epistemicStatus: 'PENDING VALIDATION',
        mitigation: 'Execute instrumented bench test during Phase 02.',
      },
    ],
    risksAndAssumptions: [
      {
        id: 'ra-new-1',
        type: 'Assumption',
        title: 'Parametric Cost & Mass Sizing',
        detail: 'Costs and mass derived from parametric brief model pending vendor quotations.',
        epistemicStatus: 'ASSUMPTION',
        owner: 'Systems Lead',
      },
    ],
    developmentRoadmap: [
      {
        id: 'rm-new-1',
        phase: 'Phase 01',
        title: 'Requirement Formalization & Vendor RFQs',
        durationWeeks: 2,
        deliverable: 'Locked specification sheet & supplier BOM quotes',
        gateStatus: 'Active',
      },
      {
        id: 'rm-new-2',
        phase: 'Phase 02',
        title: 'Prototype Build & Bench Validation',
        durationWeeks: 5,
        deliverable: 'Empirical test report replacing preliminary assumptions',
        gateStatus: 'Pending Validation',
      },
    ],
  };
}

/**
 * Converts either a pre-hydrated response or a flat FastAPI AnalyzeProjectResponse
 * into a complete EngineeringProject compatible with all RE:BUILD workspace views.
 */
export function normalizeAnalyzeResponse(
  payload: AnalyzeProjectRequest,
  response: AnalyzeProjectResponse,
  uploadedDocs: UploadedDocument[] = []
): EngineeringProject {
  if (response.hydrated_project) {
    return response.hydrated_project;
  }

  const base = buildSynthesizedProject(payload, uploadedDocs);
  const projectId = response.project_id || base.id;
  const numericSuffix = projectId.replace(/\D/g, '').slice(-3) || base.code.replace(/\D/g, '');
  const code = `PRJ-${numericSuffix}`;
  const existingDesc =
    typeof response.existing_system?.description === 'string'
      ? response.existing_system.description
      : base.existingSystemDescription;

  const variants = Array.isArray(response.proposed_architecture?.variants) &&
    response.proposed_architecture.variants.length > 0
      ? (response.proposed_architecture.variants as ArchitectureVariant[])
      : base.variants;

  const unitBom = response.cost_estimate?.unit_bom ?? base.summaryStats.estimatedUnitBom;
  const toolingNre = response.cost_estimate?.tooling_nre ?? base.summaryStats.toolingNreCost;
  const requirements = response.requirements?.length ? response.requirements : base.requirements;
  const researchFindings = response.research_findings?.length
    ? response.research_findings
    : base.researchFindings;
  const bomComponents = response.components?.length ? response.components : base.bomComponents;
  const combinedRisks = [...(response.risks ?? []), ...(response.assumptions ?? [])];

  return {
    ...base,
    id: projectId,
    code,
    name: response.project_name || payload.project_name,
    discipline: (response.domain as EngineeringDiscipline) || base.discipline,
    existingSystemDescription: existingDesc,
    constraints: {
      ...base.constraints,
      currency: response.cost_estimate?.currency || base.constraints.currency,
    },
    summaryStats: {
      ...base.summaryStats,
      extractedReqsCount: requirements.length,
      estimatedUnitBom: unitBom,
      toolingNreCost: toolingNre,
      trlLevel: response.feasibility?.trl || base.summaryStats.trlLevel,
    },
    requirements,
    researchFindings,
    variants,
    bomComponents,
    risksAndAssumptions: combinedRisks.length > 0 ? combinedRisks : base.risksAndAssumptions,
    developmentRoadmap: response.development_roadmap?.length
      ? response.development_roadmap
      : base.developmentRoadmap,
  };
}

export const apiClient = {
  async fetchProjects(): Promise<EngineeringProject[]> {
    if (runtimeConfig.useMockData) {
      await new Promise((r) => setTimeout(r, 120));
      return INITIAL_PROJECTS;
    }

    const res = await fetch(`${runtimeConfig.baseUrl}/api/v1/projects`);
    if (!res.ok) {
      throw new Error(`Failed to load projects (${res.status} ${res.statusText})`);
    }
    return (await res.json()) as EngineeringProject[];
  },

  async analyzeProject(
    payload: AnalyzeProjectRequest,
    uploadedDocs: UploadedDocument[]
  ): Promise<AnalyzeProjectResponse> {
    if (runtimeConfig.useMockData) {
      await new Promise((r) => setTimeout(r, 450));
      const hydrated = buildSynthesizedProject(payload, uploadedDocs);
      return {
        project_id: hydrated.id,
        project_name: hydrated.name,
        domain: hydrated.discipline,
        requirements: hydrated.requirements,
        research_findings: hydrated.researchFindings,
        existing_system: { description: hydrated.existingSystemDescription },
        proposed_architecture: { variants: hydrated.variants },
        components: hydrated.bomComponents,
        cost_estimate: {
          unit_bom: hydrated.summaryStats.estimatedUnitBom,
          tooling_nre: hydrated.summaryStats.toolingNreCost,
          currency: hydrated.constraints.currency as CurrencyCode,
        },
        feasibility: {
          trl: hydrated.summaryStats.trlLevel,
          summary: 'Preliminary parametric sizing complete; pending engineering validation.',
        },
        risks: hydrated.risksAndAssumptions.filter((r) => r.type === 'Risk'),
        assumptions: hydrated.risksAndAssumptions.filter((r) => r.type === 'Assumption'),
        development_roadmap: hydrated.developmentRoadmap,
        hydrated_project: hydrated,
      };
    }

    const res = await fetch(`${runtimeConfig.baseUrl}/api/v1/projects/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => res.statusText);
      throw new Error(`Analysis endpoint error (${res.status}): ${errorText}`);
    }

    const raw = (await res.json()) as AnalyzeProjectResponse;

    // If raw files were staged and live backend supports multipart document upload, send them cleanly
    const filesToUpload = uploadedDocs.filter((d) => d.rawFile instanceof File);
    if (filesToUpload.length > 0 && typeof FormData !== 'undefined') {
      const formData = new FormData();
      for (const doc of filesToUpload) {
        if (doc.rawFile) {
          formData.append('files', doc.rawFile, doc.name);
        }
      }
      await fetch(`${runtimeConfig.baseUrl}/api/v1/projects/${encodeURIComponent(raw.project_id)}/documents`, {
        method: 'POST',
        body: formData,
      }).catch(() => undefined);
    }

    return raw;
  },

  async queryCopilot(req: CopilotQueryRequest): Promise<CopilotQueryResponse> {
    if (runtimeConfig.useMockData) {
      await new Promise((r) => setTimeout(r, 250));
      const lower = req.prompt.toLowerCase();
      let content = `Based on ${req.project_code} (${req.discipline}) data in ${req.section_context}, ${req.requirements_count} formalized requirements and ${req.bom_count} BOM components are currently indexed. All AI-proposed deltas require formal engineering review before CAD freeze.`;
      let suggestedAction = 'Compare Variant A against baseline constraints or verify unresolved technical gaps.';

      if (lower.includes('thermal') || lower.includes('temp') || lower.includes('heat')) {
        content = `Thermal equilibrium model for ${req.project_code} indicates winding/core hotspots approach thermal limits under 100% continuous duty. Adding localized oil-jet or jacket cooling recovers ~22°C headroom based on FEA boundary estimates.`;
        suggestedAction = 'Simulate endbell cooling channel option V-2 in Design Boundary Refinement.';
      } else if (lower.includes('cost') || lower.includes('bom') || lower.includes('price')) {
        content = `Current estimated unit BOM is ${req.estimated_unit_bom.toLocaleString()} ${req.currency} against a target ceiling of ${req.target_unit_ceiling.toLocaleString()} ${req.currency}. Direct materials represent the largest share; tooling amortization drops sharply above 1,000 units/yr.`;
        suggestedAction = 'Inspect volume breakeven curve in Components & Cost.';
      } else if (lower.includes('gap') || lower.includes('risk') || lower.includes('fmea')) {
        content = `${req.technical_gaps_count} technical gap(s) and ${req.fmea_count} FMEA mode(s) are flagged for ${req.project_code}. Priority action is closing missing test evidence prior to PE sign-off.`;
        suggestedAction = 'Draft RFI clarification in Research Intelligence.';
      }

      return {
        content,
        epistemic_status: 'AI-PROPOSED',
        suggested_action: suggestedAction,
      };
    }

    const res = await fetch(`${runtimeConfig.baseUrl}/api/v1/copilot/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) {
      const errorText = await res.text().catch(() => res.statusText);
      throw new Error(`Copilot endpoint error (${res.status}): ${errorText}`);
    }
    return (await res.json()) as CopilotQueryResponse;
  },
};

