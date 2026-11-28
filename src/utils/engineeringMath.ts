import type { BomComponentItem } from '../types/engineering';

export interface BoundaryRefinementInput {
  targetRpm: number;
  ambientTempC: number;
  dutyCyclePct: number;
  baseTorqueNm: number;
  baseEfficiencyPct: number;
}

export interface BoundaryRefinementResult {
  thermalHeadroomScore: number;
  manufacturingScore: number;
  costComplianceScore: number;
  estimatedWindingTempC: number;
  estimatedLifeHours: number;
  peakCurrentAmps: number;
  safetyFactorSh: number;
  converged: boolean;
}

export function computeBoundaryRefinement(input: BoundaryRefinementInput): BoundaryRefinementResult {
  const rpmRatio = input.targetRpm / 334;
  const dutyFactor = input.dutyCyclePct / 25;
  const ambientDelta = input.ambientTempC - 65;

  // Deterministic electro-thermal & fatigue approximation for design boundary exploration
  const estimatedWindingTempC = Number(
    (78.4 + ambientDelta * 0.85 + (dutyFactor - 1) * 9.5 + (rpmRatio - 1) * 4.2).toFixed(1)
  );

  const thermalHeadroomScore = Math.max(
    15,
    Math.min(99, Math.round(88 - ambientDelta * 0.7 - (dutyFactor - 1) * 6))
  );

  const manufacturingScore = Math.max(
    40,
    Math.min(96, Math.round(74 - Math.abs(rpmRatio - 1) * 10))
  );

  const costComplianceScore = Math.max(
    45,
    Math.min(98, Math.round(91 - Math.max(0, dutyFactor - 1.5) * 4))
  );

  const safetyFactorSh = Number(
    Math.max(0.85, Math.min(2.1, 1.42 - (dutyFactor - 1) * 0.09 - (rpmRatio - 1) * 0.08)).toFixed(2)
  );

  const estimatedLifeHours = Math.max(
    2400,
    Math.round(14800 * Math.pow(Math.max(0.6, safetyFactorSh / 1.42), 2.2))
  );

  const peakCurrentAmps = Math.round(142 * (0.85 + 0.15 * rpmRatio) * (0.9 + 0.1 * dutyFactor));

  return {
    thermalHeadroomScore,
    manufacturingScore,
    costComplianceScore,
    estimatedWindingTempC,
    estimatedLifeHours,
    peakCurrentAmps,
    safetyFactorSh,
    converged: safetyFactorSh >= 1.0 && estimatedWindingTempC < 155,
  };
}

export interface BomTotals {
  directMaterialTotal: number;
  processCostTotal: number;
  unitBomTotal: number;
  totalLineItems: number;
  highRiskCount: number;
}

export function calculateBomTotals(items: BomComponentItem[]): BomTotals {
  let directMaterialTotal = 0;
  let processCostTotal = 0;
  let highRiskCount = 0;

  for (const item of items) {
    directMaterialTotal += item.directMaterialCost;
    processCostTotal += item.processCost;
    if (item.supplyRisk === 'High Vol') {
      highRiskCount += 1;
    }
  }

  const directRounded = Number(directMaterialTotal.toFixed(2));
  const processRounded = Number(processCostTotal.toFixed(2));

  return {
    directMaterialTotal: directRounded,
    processCostTotal: processRounded,
    unitBomTotal: Number((directRounded + processRounded).toFixed(2)),
    totalLineItems: items.length,
    highRiskCount,
  };
}
