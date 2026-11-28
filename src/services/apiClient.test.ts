import test from 'node:test';
import assert from 'node:assert/strict';
import { apiClient, getApiConfig, normalizeAnalyzeResponse, updateApiConfig } from './apiClient';
import type { AnalyzeProjectRequest, AnalyzeProjectResponse } from '../types/engineering';

const SAMPLE_REQUEST: AnalyzeProjectRequest = {
  project_name: 'High-Head Dredge Pump',
  engineering_brief: 'Centrifugal slurry pump rated at 60 m3/hr with hardened wear liner.',
  domain: 'Mechanical Engineering',
  objective: 'Improve wear life by 30% under budget.',
  constraints: {
    budget: 45000,
    currency: 'INR',
    operating_environment: 'Mineral Processing Wet Pit',
    performance_constraints: '60 m3/hr @ 32m head',
    material_constraints: 'ASTM A532 White Iron',
  },
  documents: [],
};

test('normalizeAnalyzeResponse hydrates flat FastAPI responses without hydrated_project', () => {
  const flatResponse: AnalyzeProjectResponse = {
    project_id: 'project_512',
    project_name: 'High-Head Dredge Pump',
    domain: 'Mechanical Engineering',
    requirements: [
      {
        id: 'REQ-API-1',
        title: 'Flow Capacity',
        parameterBounds: '60 m3/hr',
        epistemicStatus: 'EVIDENCE',
        evidenceSource: 'Backend Parser',
        confidencePct: 95,
        verificationMethod: 'TEST',
        status: 'PASS',
        targetSpec: '60 m3/hr',
        measuredOrSim: '61.2 m3/hr',
      },
    ],
    research_findings: [],
    existing_system: { description: 'Legacy grey iron pump' },
    proposed_architecture: {},
    components: [],
    cost_estimate: {
      unit_bom: 39800,
      tooling_nre: 420000,
      currency: 'INR',
    },
    feasibility: {
      trl: 'TRL 5',
      summary: 'Feasible within target budget.',
    },
    risks: [],
    assumptions: [],
    development_roadmap: [],
  };

  const hydrated = normalizeAnalyzeResponse(SAMPLE_REQUEST, flatResponse);
  assert.equal(hydrated.id, 'project_512');
  assert.equal(hydrated.code, 'PRJ-512');
  assert.equal(hydrated.summaryStats.estimatedUnitBom, 39800);
  assert.equal(hydrated.summaryStats.trlLevel, 'TRL 5');
  assert.equal(hydrated.requirements[0].id, 'REQ-API-1');
  assert.equal(hydrated.existingSystemDescription, 'Legacy grey iron pump');
  assert.ok(hydrated.variants.length >= 1);
});

test('apiClient.analyzeProject and queryCopilot work cleanly in mock adapter mode', async () => {
  updateApiConfig({ useMockData: true, baseUrl: 'http://localhost:8000' });
  const cfg = getApiConfig();
  assert.equal(cfg.useMockData, true);

  const analysis = await apiClient.analyzeProject(SAMPLE_REQUEST, []);
  assert.ok(analysis.project_id.startsWith('project_'));
  assert.ok(analysis.hydrated_project);

  const copilotReply = await apiClient.queryCopilot({
    project_id: analysis.project_id,
    project_code: analysis.hydrated_project.code,
    discipline: 'Mechanical Engineering',
    section_context: 'Components & Cost',
    prompt: 'Summarize BOM cost drivers',
    requirements_count: 3,
    bom_count: 2,
    estimated_unit_bom: 39600,
    target_unit_ceiling: 45000,
    currency: 'INR',
    technical_gaps_count: 1,
    fmea_count: 1,
  });

  assert.equal(copilotReply.epistemic_status, 'AI-PROPOSED');
  assert.ok(copilotReply.content.includes('BOM'));
});
