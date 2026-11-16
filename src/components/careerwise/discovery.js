import { FUNDING } from './model.js';

export const BUDGET_OPTIONS = {
  'Up to ₹50,000 / year': 50000,
  'Up to ₹1,00,000 / year': 100000,
  'Up to ₹2,00,000 / year': 200000,
  'Up to ₹3,00,000 / year': 300000,
};

export const comparableFee = v => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export const withinBudget = (record, budget) => {
  if (!budget) return null;
  const fee = comparableFee(record.annualFees_c);
  if (fee === null) return 'unknown';
  return fee <= budget ? 'within' : 'above';
};

const fundingTier = v => {
  const i = FUNDING.indexOf(v);
  return i < 0 ? FUNDING.length : i;
};

export const rankByFunding = rows => [...rows].sort((a, b) =>
  fundingTier(a.fundingType_c) - fundingTier(b.fundingType_c) || String(a.Name).localeCompare(String(b.Name)));

export const matchReasons = (record, { funding, state, institutionType, budget }) => {
  const reasons = [];
  if (funding) reasons.push(`Funding: ${record.fundingType_c ?? 'not recorded'}`);
  if (state) reasons.push(`In ${record.state_c ?? 'state not recorded'}`);
  if (institutionType) reasons.push(`Type: ${record.institutionType_c ?? 'not recorded'}`);
  if (budget) {
    const status = withinBudget(record, budget);
    reasons.push(status === 'within' ? 'Recorded fee within budget'
      : status === 'above' ? 'Recorded fee above budget'
      : 'Fee not recorded, so not compared');
  }
  return reasons;
};