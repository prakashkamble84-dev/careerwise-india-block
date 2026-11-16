import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildDecisionReport, REPORT_SCHEMA_VERSION } from './reportModel.js';

const now = new Date('2026-11-16T00:00:00Z');

test('empty inputs produce an incomplete readiness checklist and no false confirmations', () => {
  const r = buildDecisionReport({ student: null, now });
  assert.equal(r.meta.schemaVersion, REPORT_SCHEMA_VERSION);
  assert.equal(r.funding.confirmed.length, 0);
  assert.equal(r.pathways.length, 0);
  assert.ok(r.readiness.done < r.readiness.total);
});

test('awarded scholarships are confirmed and excluded from possible funding', () => {
  const scholarship = { Id: 's1', Name: 'Scheme A', verificationStatus_c: 'Verified', lastVerifiedDate_c: '2026-10-01', applicationClosingDate_c: '2027-03-01' };
  const application = { Id: 'a1', Name: 'App', applicationStatus_c: 'Awarded', scholarship_c: { Id: 's1', Name: 'Scheme A' } };
  const r = buildDecisionReport({ student: {}, scholarships: [scholarship], applications: [application], now });
  assert.equal(r.funding.confirmed.length, 1);
  assert.equal(r.funding.potential.some(s => s.id === 's1'), false);
});

test('unverified pathways keep their totals as estimates and carry warnings', () => {
  const plan = { Id: 'p1', Name: 'Plan', institution_c: { Id: 'i1', Name: 'Inst' }, courseYears_c: 4, annualCost_c: 100000, totalCost_c: 400000, expenses_c: '{}' };
  const institution = { Id: 'i1', verificationStatus_c: 'Needs Verification' };
  const r = buildDecisionReport({ student: {}, plans: [plan], institutions: [institution], now });
  assert.equal(r.pathways[0].total, 400000);
  assert.ok(r.pathways[0].unresolved.some(t => t.includes('Needs Verification')));
  assert.ok(r.warnings.length > 0);
});

test('expired or unknown scheme deadlines are flagged, never treated as open', () => {
  const expired = { Id: 's2', Name: 'Old', verificationStatus_c: 'Verified', applicationClosingDate_c: '2020-01-01' };
  const unknown = { Id: 's3', Name: 'Unknown', verificationStatus_c: 'Verified' };
  const r = buildDecisionReport({ student: {}, scholarships: [expired, unknown], now });
  const unknownScheme = r.funding.potential.find(s => s.id === 's3');
  assert.equal(unknownScheme.deadlineKnown, false);
  assert.ok(r.warnings.some(w => w.text === 'Application deadline is unknown.'));
});