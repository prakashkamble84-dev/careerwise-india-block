import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comparableFee, withinBudget, rankByFunding, matchReasons } from './discovery.js';

test('missing fees are not comparable and never count as zero', () => {
  assert.equal(comparableFee(null), null);
  assert.equal(comparableFee(''), null);
  assert.equal(comparableFee(0), 0);
  assert.equal(withinBudget({ annualFees_c: null }, 50000), 'unknown');
  assert.equal(withinBudget({ annualFees_c: 0 }, 50000), 'within');
});

test('budget cap is inclusive and ignored when unset', () => {
  assert.equal(withinBudget({ annualFees_c: 50000 }, 50000), 'within');
  assert.equal(withinBudget({ annualFees_c: 50001 }, 50000), 'above');
  assert.equal(withinBudget({ annualFees_c: 90000 }, null), null);
});

test('government funding ranks first, then by name', () => {
  const ranked = rankByFunding([
    { Name: 'B Private', fundingType_c: 'Other Private' },
    { Name: 'Z State', fundingType_c: 'Government' },
    { Name: 'A Aided', fundingType_c: 'Government-Aided' },
    { Name: 'A Central', fundingType_c: 'Government' },
  ]);
  assert.deepEqual(ranked.map(r => r.Name), ['A Central', 'Z State', 'A Aided', 'B Private']);
});

test('match reasons describe only active filters', () => {
  const record = { fundingType_c: 'Government', state_c: 'Kerala', institutionType_c: 'Engineering College', annualFees_c: null };
  assert.deepEqual(matchReasons(record, { funding: 'Government' }), ['Funding: Government']);
  assert.deepEqual(matchReasons(record, { budget: 50000 }), ['Fee not recorded, so not compared']);
});