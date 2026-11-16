import { MODULES, ELIGIBILITY, scholarshipEligibility, money, date, days, idOf } from './model.js';

export const REPORT_SCHEMA_VERSION = 'decision-report/1';
export const REPORT_ALGORITHMS = {
  eligibility: 'known-criteria-eligibility/1',
  costTotals: 'stored-cost-plan-totals/1',
  readiness: 'decision-readiness/1',
};

const known = v => v !== null && v !== undefined && v !== '';

const parseExpenses = v => {
  try {
    const o = JSON.parse(v || '{}');
    return o && typeof o === 'object' ? o : {};
  } catch {
    return {};
  }
};

export function completedModules(assessments = []) {
  return MODULES.filter(m => assessments.some(a => a.assessmentType_c === m && known(a.completedOn_c)));
}

export function profileGaps(student) {
  if (!student) return ['Student profile'];
  const gaps = [];
  if (!known(student.currentClass_c)) gaps.push('current class');
  if (!known(student.board_c)) gaps.push('board');
  if (!known(student.state_c)) gaps.push('state');
  if (!known(student.academicStrengths_c) && !known(student.overallPercentage_c)) gaps.push('academic performance');
  if (!known(student.annualBudget_c) && !known(student.totalBudget_c)) gaps.push('family education budget');
  return gaps;
}

function pathwayFor(plan, instById, student) {
  const inst = instById.get(String(idOf(plan.institution_c)));
  const years = Number(plan.courseYears_c) || null;
  const total = known(plan.totalCost_c) ? Number(plan.totalCost_c) : null;
  const annual = known(plan.annualCost_c) ? Number(plan.annualCost_c) : null;
  const verification = inst?.verificationStatus_c ?? 'Not verified';
  const expenses = parseExpenses(plan.expenses_c);
  const unresolved = [];
  if (!inst) unresolved.push('Institution record not found; fees and entry requirements are unverified.');
  else if (verification !== 'Verified') unresolved.push(`Institution is marked "${verification}"; confirm fees, deadlines and entry requirements on its official source.`);
  if (!years) unresolved.push('Course duration not entered.');
  if (total === null) unresolved.push('Full-course total not recorded.');
  let accommodation = 'No hostel cost entered in this plan.';
  if (known(expenses.Hostel)) accommodation = `Hostel estimate entered: ${money(expenses.Hostel)} a year.`;
  else if (student?.hostelRequired_c) accommodation = 'Hostel needed per profile; no hostel cost entered in this plan.';
  return {
    id: plan.Id,
    name: plan.Name,
    institution: plan.institution_c?.Name ?? 'Institution not recorded',
    location: inst ? [inst.city_c, inst.state_c].filter(Boolean).join(', ') || 'Not recorded' : 'Not recorded',
    verification,
    lastVerified: date(inst?.lastVerifiedDate_c),
    years,
    annual,
    total,
    costSource: 'User-entered estimate (annual total × course years, as stored by the Cost Planner).',
    accommodation,
    confirmedFunding: null,
    fundingGap: total,
    unresolved,
  };
}

function schemeFor(s, student) {
  const ev = scholarshipEligibility(s, student);
  const deadlineKnown = known(s.applicationClosingDate_c);
  return {
    id: s.Id,
    name: s.Name,
    provider: s.provider_c ?? 'Provider not recorded',
    status: ev.status,
    verification: s.verificationStatus_c ?? 'Needs Verification',
    deadline: deadlineKnown ? date(s.applicationClosingDate_c) : 'Deadline unknown',
    deadlineKnown,
    deadlineCurrent: deadlineKnown && days(s.applicationClosingDate_c) >= 0,
    listedAmount: known(s.amountPerYear_c) ? `${money(s.amountPerYear_c)} a year (listed, not awarded)` : 'Amount not listed',
    missing: ev.missing,
    unmet: ev.unmet,
    unverified: ev.unverified,
    explanation: ev.explanation,
  };
}

function item(id, label, status, detail, action) {
  return { id, label, status, detail, action: status === 'incomplete' ? action : null };
}

function readinessItems({ gaps, assessmentsVisible, completed, careers, pathways, schemes, notes }) {
  const unverifiedPathways = pathways.filter(p => p.verification !== 'Verified');
  const incompletePathways = pathways.filter(p => !p.years || p.total === null);
  const schemesReady = schemes.length > 0 && schemes.every(s => s.verification === 'Verified' && s.deadlineKnown);
  const finalized = notes.some(n => n.reportFinalized_c);
  const missingModules = MODULES.filter(m => !completed.includes(m));
  return [
    item('profile', 'Completed student profile', gaps.length ? 'incomplete' : 'complete',
      gaps.length ? `Add to your profile: ${gaps.join(', ')}.` : 'Core profile fields are recorded.',
      { label: 'Update profile', to: '/profile' }),
    assessmentsVisible
      ? item('assessments', 'Completed assessments', completed.length === MODULES.length ? 'complete' : 'incomplete',
        completed.length === MODULES.length
          ? 'All assessment modules are completed.'
          : `Completed ${completed.length} of ${MODULES.length}. Still to complete: ${missingModules.join(', ')}.`,
        { label: 'Revisit assessments', to: '/assessment' })
      : item('assessments', 'Completed assessments', 'na', 'Not shown for this profile.', null),
    item('careers', 'Career recommendations reviewed', careers.length ? 'complete' : 'incomplete',
      careers.length ? `${careers.length} recommendation(s) on record. Review each explanation with your family.` : 'No career recommendations on record yet.',
      { label: 'Revisit assessments', to: '/assessment' }),
    item('pathways', 'Education pathways identified', pathways.length ? 'complete' : 'incomplete',
      pathways.length ? `${pathways.length} saved cost plan(s) describe a pathway.` : 'No saved pathway yet.',
      { label: 'Explore colleges', to: '/colleges' }),
    item('eligibility', 'Verified institution requirements', pathways.length && !unverifiedPathways.length ? 'complete' : 'incomplete',
      !pathways.length ? 'Identify a pathway first.' : unverifiedPathways.length ? `${unverifiedPathways.length} pathway institution(s) not verified. Check entry requirements on official sources.` : 'Institutions for saved pathways are verified.',
      { label: 'Explore colleges', to: '/colleges' }),
    item('costs', 'Full education costs reviewed', pathways.length && !incompletePathways.length ? 'complete' : 'incomplete',
      !pathways.length ? 'Save a cost plan first.' : incompletePathways.length ? 'Enter the course duration and full total for each saved plan.' : 'Every saved plan has a duration and full-course total.',
      { label: 'Open cost planner', to: '/cost-planner' }),
    item('scholarships', 'Scholarship requirements and deadlines checked', schemesReady ? 'complete' : 'incomplete',
      !schemes.length ? 'No scheme is possibly eligible on known criteria yet.' : schemesReady ? 'Possible schemes are verified and have known deadlines.' : 'Some possible schemes are unverified or have unknown deadlines.',
      { label: 'Review scholarships', to: '/scholarships' }),
    item('discussion', 'Budget and preferences discussed with family', finalized ? 'complete' : 'incomplete',
      finalized ? 'A finalized counsellor review is on record.' : 'The app does not record family discussions. Discuss budget and preferences, then note the outcome with your counsellor.',
      { label: 'Open cost checklist', to: '/cost-planner' }),
  ];
}

export function buildDecisionReport({
  student = null,
  assessments = null,
  matches = [],
  notes = [],
  plans = [],
  institutions = [],
  applications = [],
  scholarships = [],
  now = new Date(),
}) {
  const assessmentsVisible = assessments !== null;
  const completed = completedModules(assessments ?? []);
  const gaps = profileGaps(student);
  const instById = new Map(institutions.map(i => [String(i.Id), i]));
  const pathways = plans.map(p => pathwayFor(p, instById, student));
  const careers = matches.map(m => ({
    id: m.Id,
    name: m.career_c?.Name ?? m.Name,
    alignment: m.alignmentLevel_c ?? 'Not recorded',
    evidence: m.evidenceSummary_c || 'No assessment evidence summary recorded.',
    missing: m.missingInformation_c || 'None recorded.',
  }));
  const awarded = applications.filter(a => a.applicationStatus_c === 'Awarded');
  const awardedIds = new Set(awarded.map(a => String(idOf(a.scholarship_c))));
  const confirmed = awarded.map(a => ({
    id: a.Id,
    name: a.scholarship_c?.Name ?? a.Name,
    note: 'Awarded. The award amount is not recorded in this app, so no amount is deducted from costs.',
  }));
  const schemes = scholarships
    .filter(s => !awardedIds.has(String(s.Id)))
    .map(s => schemeFor(s, student))
    .filter(s => s.status !== ELIGIBILITY.notEligible);
  const readiness = readinessItems({ gaps, assessmentsVisible, completed, careers, pathways, schemes, notes });
  const countable = readiness.filter(i => i.status !== 'na');
  const done = countable.filter(i => i.status === 'complete').length;
  const nextActions = readiness
    .filter(i => i.status === 'incomplete')
    .map((i, n) => ({ priority: n + 1, text: i.detail, label: i.action.label, to: i.action.to }));
  const warnings = [
    ...pathways.flatMap(p => p.unresolved.map(text => ({ scope: p.name, text }))),
    ...schemes.filter(s => s.verification !== 'Verified').map(s => ({ scope: s.name, text: `Scheme is marked "${s.verification}"; confirm criteria and deadline with the provider.` })),
    ...schemes.filter(s => !s.deadlineKnown).map(s => ({ scope: s.name, text: 'Application deadline is unknown.' })),
  ];
  return {
    meta: { schemaVersion: REPORT_SCHEMA_VERSION, generatedOn: now.toISOString(), algorithms: REPORT_ALGORITHMS },
    summary: [
      assessmentsVisible ? `${completed.length} of ${MODULES.length} assessment modules completed.` : 'Assessment details are not shown for this profile.',
      `${careers.length} career recommendation(s) on record. Each is a suggestion to explore, not a guaranteed outcome.`,
      `${pathways.length} saved pathway(s). Totals are your own estimates; scholarships and fee concessions are not deducted.`,
      `Confirmed scholarship awards: ${confirmed.length}. Possible schemes to check: ${schemes.length}. Possible schemes are not deducted.`,
      `Decision readiness: ${done} of ${countable.length} checklist items complete. This measures information completeness, not chances of success or admission.`,
    ],
    readiness: { items: readiness, done, total: countable.length },
    careers,
    pathways,
    funding: { confirmed, potential: schemes },
    warnings,
    nextActions,
  };
}