import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEngineeringFile, validateProjectInitForm } from './validation';

test('validateEngineeringFile accepts valid PDF and TXT files within size limit', () => {
  const pdf = validateEngineeringFile({ name: 'pump_spec.pdf', size: 1024 * 500, type: 'application/pdf' });
  assert.equal(pdf.valid, true);
  assert.equal(pdf.fileType, 'PDF');

  const txt = validateEngineeringFile({ name: 'bom_notes.txt', size: 2048, type: 'text/plain' });
  assert.equal(txt.valid, true);
  assert.equal(txt.fileType, 'TXT');
});

test('validateEngineeringFile rejects unsupported formats and oversized or empty files', () => {
  const badExt = validateEngineeringFile({ name: 'assembly.exe', size: 4096 });
  assert.equal(badExt.valid, false);
  assert.match(badExt.error ?? '', /Only PDF and TXT/);

  const emptyFile = validateEngineeringFile({ name: 'empty.pdf', size: 0 });
  assert.equal(emptyFile.valid, false);

  const hugeFile = validateEngineeringFile({ name: 'huge.pdf', size: 30 * 1024 * 1024 });
  assert.equal(hugeFile.valid, false);
});

test('validateProjectInitForm catches missing required engineering fields', () => {
  const errs = validateProjectInitForm({
    projectName: 'AB',
    discipline: 'Mechanical Engineering',
    engineeringBrief: 'Too short',
    objective: 'Short',
    existingSystemDescription: '',
    budget: '-50',
    currency: 'INR',
    operatingEnvironment: '',
    performanceConstraints: '',
    materialConstraints: '',
  });

  assert.ok(errs.projectName);
  assert.ok(errs.engineeringBrief);
  assert.ok(errs.objective);
  assert.ok(errs.budget);
  assert.ok(errs.operatingEnvironment);
});

test('validateProjectInitForm passes when all required inputs are valid', () => {
  const errs = validateProjectInitForm({
    projectName: 'Industrial Pump Redesign',
    discipline: 'Mechanical Engineering',
    engineeringBrief: 'Develop an improved industrial centrifugal slurry pump with higher impeller cavitation margin.',
    objective: 'Increase pump hydraulic efficiency by 12% while reducing seal wear.',
    existingSystemDescription: 'Single-stage cast iron centrifugal pump rated at 45 m3/hr.',
    budget: '50000',
    currency: 'INR',
    operatingEnvironment: 'Industrial',
    performanceConstraints: 'Max 2900 RPM, NPSHa >= 3.2m',
    materialConstraints: '316L Stainless or Duplex 2205',
  });

  assert.deepEqual(errs, {});
});
