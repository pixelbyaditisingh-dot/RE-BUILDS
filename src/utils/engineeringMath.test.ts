import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBomTotals, computeBoundaryRefinement } from './engineeringMath';
import type { BomComponentItem } from '../types/engineering';

test('computeBoundaryRefinement returns nominal baseline at nominal inputs', () => {
  const res = computeBoundaryRefinement({
    targetRpm: 334,
    ambientTempC: 65,
    dutyCyclePct: 25,
    baseTorqueNm: 120,
    baseEfficiencyPct: 91.8,
  });

  assert.equal(res.thermalHeadroomScore, 88);
  assert.equal(res.manufacturingScore, 74);
  assert.equal(res.costComplianceScore, 91);
  assert.equal(res.safetyFactorSh, 1.42);
  assert.equal(res.estimatedLifeHours, 14800);
  assert.equal(res.converged, true);
});

test('computeBoundaryRefinement degrades thermal headroom and safety factor at high ambient temp and duty cycle', () => {
  const stressed = computeBoundaryRefinement({
    targetRpm: 420,
    ambientTempC: 100,
    dutyCyclePct: 90,
    baseTorqueNm: 120,
    baseEfficiencyPct: 91.8,
  });

  assert.ok(stressed.estimatedWindingTempC > 110);
  assert.ok(stressed.thermalHeadroomScore < 60);
  assert.ok(stressed.safetyFactorSh < 1.3);
  assert.ok(stressed.estimatedLifeHours < 14800);
});

test('calculateBomTotals accurately sums direct materials, process costs, and high-risk items', () => {
  const sampleItems: BomComponentItem[] = [
    {
      id: '1',
      partNumber: 'P-1',
      name: 'Shaft',
      subsystemGroup: 'SUB-01',
      category: 'Machined',
      functionDesc: 'Torque transfer',
      material: '17-4 PH',
      alternateMaterial: '4140',
      yieldStressMpa: '850 MPa',
      leadTimeWeeks: 4,
      quantity: 1,
      directMaterialCost: 22.4,
      processCost: 34.1,
      epistemicStatus: 'EVIDENCE',
      sourceNote: 'Quote Q4',
      supplyRisk: 'Low',
      selectionRationale: 'Fatigue strength',
    },
    {
      id: '2',
      partNumber: 'P-2',
      name: 'Magnets',
      subsystemGroup: 'SUB-02',
      category: 'Sintered',
      functionDesc: 'Flux generation',
      material: 'N48SH',
      alternateMaterial: 'N45SH',
      yieldStressMpa: 'N/A',
      leadTimeWeeks: 8,
      quantity: 16,
      directMaterialCost: 64.2,
      processCost: 14.5,
      epistemicStatus: 'AI-PROPOSED',
      sourceNote: 'Secondary quote',
      supplyRisk: 'High Vol',
      selectionRationale: 'High coercivity',
    },
  ];

  const totals = calculateBomTotals(sampleItems);
  assert.equal(totals.directMaterialTotal, 86.6);
  assert.equal(totals.processCostTotal, 48.6);
  assert.equal(totals.unitBomTotal, 135.2);
  assert.equal(totals.totalLineItems, 2);
  assert.equal(totals.highRiskCount, 1);
});
