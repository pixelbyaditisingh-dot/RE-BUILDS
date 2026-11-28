export type EpistemicStatus =
  | 'EVIDENCE'
  | 'INFERENCE'
  | 'ESTIMATE'
  | 'ASSUMPTION'
  | 'AI-PROPOSED'
  | 'PENDING VALIDATION';

export type EngineeringDiscipline =
  | 'Mechanical Engineering'
  | 'Electrical Engineering'
  | 'Electronics'
  | 'Civil Engineering'
  | 'Aerospace'
  | 'Energy'
  | 'Manufacturing';

export type ProjectAnalysisStatus =
  | 'Analyzed'
  | 'In Review'
  | 'Draft'
  | 'Pending Validation';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

export interface UploadedDocument {
  id: string;
  name: string;
  type: 'PDF' | 'TXT';
  sizeBytes: number;
  category: 'CAD & GD&T' | 'Material Certs' | 'Dyno Test Data' | 'Compliance / Safety' | 'Engineering Brief';
  pages?: number;
  sourceLab?: string;
  epistemicStatus: EpistemicStatus;
  analysisState: 'Uploaded (Not Analysed)' | 'Indexed' | 'Pending Extraction';
  uploadedAt: string;
  ocrConfidence?: number;
  excerpt?: string;
  rawFile?: File;
  governingFormula?: {
    label: string;
    equation: string;
    variablesNote: string;
  };
  extractedTable?: {
    title: string;
    columns: string[];
    rows: string[][];
  };
}

export interface RequirementItem {
  id: string;
  title: string;
  parameterBounds: string;
  epistemicStatus: EpistemicStatus;
  evidenceSource: string;
  confidencePct: number;
  verificationMethod: 'TEST' | 'ANALYSIS' | 'INSPECTION' | 'DEMONSTRATION';
  status: 'PASS' | 'REVIEW' | 'GAP';
  targetSpec: string;
  measuredOrSim: string;
}

export interface TechnicalGap {
  id: string;
  subsystem: string;
  severity: 'Tier 1 Severe' | 'Tier 2 High' | 'Tier 3 Moderate';
  title: string;
  description: string;
  targetSpec: string;
  rfiDrafted?: boolean;
  rfiNote?: string;
}

export interface ResearchFinding {
  id: string;
  title: string;
  summary: string;
  epistemicStatus: EpistemicStatus;
  citation: string;
  impactArea: string;
}

export interface SubsystemNode {
  id: string;
  code: string;
  name: string;
  category: 'Mech' | 'Elec' | 'Sens';
  epistemicStatus: EpistemicStatus;
  description: string;
  bottleneckNote?: string;
  partsCount: number;
  massKg: number;
  keyMetricLabel: string;
  keyMetricValue: string;
  standards: string[];
  pinRef?: number;
}

export interface SystemParameterSpec {
  id: string;
  subsystemCode: string;
  parameter: string;
  value: string;
  unit: string;
  tolerance: string;
  confidencePct: number;
  epistemicStatus: EpistemicStatus;
  evidenceSource: string;
}

export interface RedesignOption {
  id: string;
  code: string;
  title: string;
  benefitBadge: string;
  description: string;
  metricLabel: string;
  metricValue: string;
  applied?: boolean;
}

export interface ArchitectureBlock {
  id: string;
  stageLabel: string;
  iconName: 'bolt' | 'rotate' | 'sensors' | 'settings' | 'precision' | 'lock';
  title: string;
  subtitle: string;
  specLines: string[];
  nextFlowTop?: string;
  nextFlowBottom?: string;
}

export interface ArchitectureVariant {
  id: 'A' | 'B' | 'C';
  name: string;
  subtitle: string;
  dryMassKg: number;
  massDeltaNote: string;
  gravimetricPowerKwKg: number;
  powerDeltaNote: string;
  unitBomCost: number;
  costTargetNote: string;
  compositeRiskRpn: number;
  riskTierLabel: string;
  overallRatio: string;
  efficiencyPct: number;
  backlashArcmin: string;
  radarMetrics: {
    axis: string;
    score: number;
    baseline: number;
  }[];
  mermaidDiagram: string;
  blocks: ArchitectureBlock[];
}

export interface BomComponentItem {
  id: string;
  partNumber: string;
  name: string;
  subsystemGroup: string;
  category: string;
  functionDesc: string;
  material: string;
  alternateMaterial: string;
  yieldStressMpa: string;
  leadTimeWeeks: number;
  quantity: number;
  directMaterialCost: number;
  processCost: number;
  epistemicStatus: EpistemicStatus;
  sourceNote: string;
  supplyRisk: 'Low' | 'Moderate' | 'High Vol';
  selectionRationale: string;
}

export interface CostCurvePoint {
  volume: number;
  volumeLabel: string;
  unitBom: number;
  toolingAmortized: number;
}

export interface FmeaFailureMode {
  id: string;
  code: string;
  title: string;
  description: string;
  rpn: number;
  severity: number;
  occurrence: number;
  detection: number;
  epistemicStatus: EpistemicStatus;
  mitigation: string;
}

export interface RiskAssumptionItem {
  id: string;
  type: 'Risk' | 'Assumption';
  title: string;
  detail: string;
  epistemicStatus: EpistemicStatus;
  owner: string;
}

export interface RoadmapMilestone {
  id: string;
  phase: string;
  title: string;
  durationWeeks: number;
  deliverable: string;
  gateStatus: 'Complete' | 'Active' | 'Pending Validation';
}

export interface CopilotMessage {
  id: string;
  role: 'assistant' | 'user';
  timestamp: string;
  sectionContext: string;
  content: string;
  epistemicStatus?: EpistemicStatus;
  suggestedAction?: string;
}

export interface EngineeringProject {
  id: string;
  code: string;
  name: string;
  discipline: EngineeringDiscipline;
  facilityTag: string;
  lastModified: string;
  status: ProjectAnalysisStatus;
  brief: string;
  objective: string;
  existingSystemDescription: string;
  constraints: {
    budget: number;
    currency: CurrencyCode;
    operatingEnvironment: string;
    performanceConstraints: string;
    materialConstraints: string;
  };
  summaryStats: {
    evidenceDocsCount: number;
    totalPagesCount: number;
    extractedReqsCount: number;
    unresolvedGapsCount: number;
    targetUnitCeiling: number;
    toolingNreCost: number;
    estimatedUnitBom: number;
    trlLevel: string;
  };
  documents: UploadedDocument[];
  requirements: RequirementItem[];
  researchFindings: ResearchFinding[];
  technicalGaps: TechnicalGap[];
  subsystems: SubsystemNode[];
  systemParameters: SystemParameterSpec[];
  redesignOptions: RedesignOption[];
  variants: ArchitectureVariant[];
  bomComponents: BomComponentItem[];
  costCurve: CostCurvePoint[];
  fmeaModes: FmeaFailureMode[];
  risksAndAssumptions: RiskAssumptionItem[];
  developmentRoadmap: RoadmapMilestone[];
}

export interface ActivityEntry {
  id: string;
  projectCode: string;
  projectName: string;
  action: string;
  actor: string;
  timestamp: string;
  epistemicStatus: EpistemicStatus;
}

// Provisional FastAPI Integration Contract (Section 9)
export interface AnalyzeProjectRequest {
  project_name: string;
  engineering_brief: string;
  domain: string;
  objective?: string;
  existing_system_description?: string;
  constraints: {
    budget: number;
    currency: CurrencyCode;
    operating_environment: string;
    performance_constraints?: string;
    material_constraints?: string;
  };
  documents: {
    name: string;
    type: string;
    size_bytes: number;
    content_preview?: string;
  }[];
}

export interface AnalyzeProjectResponse {
  project_id: string;
  project_name: string;
  domain: string;
  requirements: RequirementItem[];
  research_findings: ResearchFinding[];
  existing_system: Record<string, unknown>;
  proposed_architecture: Record<string, unknown>;
  components: BomComponentItem[];
  cost_estimate: {
    unit_bom: number;
    tooling_nre: number;
    currency: CurrencyCode;
  };
  feasibility: {
    trl: string;
    summary: string;
  };
  risks: RiskAssumptionItem[];
  assumptions: RiskAssumptionItem[];
  development_roadmap: RoadmapMilestone[];
  hydrated_project?: EngineeringProject;
}

export interface CopilotQueryRequest {
  project_id: string;
  project_code: string;
  discipline: string;
  section_context: string;
  prompt: string;
  requirements_count: number;
  bom_count: number;
  estimated_unit_bom: number;
  target_unit_ceiling: number;
  currency: CurrencyCode;
  technical_gaps_count: number;
  fmea_count: number;
}

export interface CopilotQueryResponse {
  content: string;
  epistemic_status: EpistemicStatus;
  suggested_action?: string;
}
