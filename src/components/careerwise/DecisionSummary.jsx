import { useFetch } from '@/hooks/useFetch';
import { useProfile } from '@/hooks/useProfile';
import { Panel, State, Pill, ActionLink } from './Surface';
import { useStudent, rows, eq } from './data';
import { money, date } from './model';
import { buildDecisionReport } from './reportModel';

const READINESS_LABEL = { complete: 'Complete', incomplete: 'Incomplete', na: 'Not applicable' };
const readinessTone = s => (s === 'complete' ? 'success' : s === 'incomplete' ? 'warning' : 'neutral');

export default function DecisionSummary() {
  const { profile } = useProfile();
  const { data: student, loading: sl, error: se } = useStudent();
  const { data: report, loading, error, run } = useFetch(async () => {
    if (!student) return null;
    const f = eq('student_c', student.Id);
    const [matches, notes, assessments, plans, applications, institutions, scholarships] = await Promise.all([
      rows('careerMatches_c', { filter: f, size: 50 }),
      rows('counsellingNotes_c', { filter: f, sort: 'sessionDate_c', size: 25 }),
      profile === 'Parent_c' ? Promise.resolve(null) : rows('assessmentResults_c', { filter: f, size: 50 }),
      rows('costPlans_c', { filter: f, size: 25 }),
      rows('scholarshipApplications_c', { filter: f, size: 50 }),
      rows('institutions_c', { size: 200 }),
      rows('scholarships_c', { size: 200 }),
    ]);
    return buildDecisionReport({
      student,
      assessments: assessments ? assessments.rows : null,
      matches: matches.rows,
      notes: notes.rows,
      plans: plans.rows,
      applications: applications.rows,
      institutions: institutions.rows,
      scholarships: scholarships.rows,
    });
  }, [student?.Id, profile]);

  return (
    <State
      loading={sl || loading}
      error={se || error}
      retry={run}
      empty={!student && 'No authorized student profile is available.'}
    >
      {report && <ReportBody report={report} />}
    </State>
  );
}

function ReportBody({ report }) {
  const { summary, readiness, careers, pathways, funding, warnings, nextActions, meta } = report;
  return (
    <div className="space-y-6">
      <Panel>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Executive summary</p>
        <ul className="mt-4 space-y-2 text-sm leading-relaxed">
          {summary.map(s => <li key={s}>{s}</li>)}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          Generated {date(meta.generatedOn)} · schema {meta.schemaVersion} · {Object.values(meta.algorithms).join(', ')}
        </p>
      </Panel>

      <Panel>
        <h2 className="font-heading text-xl">Decision readiness</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {readiness.done} of {readiness.total} items complete. This checklist measures how complete the information is. It is not a probability of admission or career success.
        </p>
        <ul className="mt-4 divide-y divide-border">
          {readiness.items.map(i => (
            <li key={i.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{i.label}</p>
                <p className="text-muted-foreground">{i.detail}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <Pill tone={readinessTone(i.status)}>{READINESS_LABEL[i.status]}</Pill>
                {i.action && <ActionLink to={i.action.to} secondary>{i.action.label}</ActionLink>}
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel>
        <h2 className="font-heading text-xl">Career options and evidence</h2>
        {careers.length ? (
          <ul className="mt-4 space-y-4">
            {careers.map(c => (
              <li key={c.id} className="border-t border-border pt-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{c.name}</h3>
                  <Pill tone={c.alignment === 'Strong Alignment' ? 'success' : 'warning'}>{c.alignment}</Pill>
                </div>
                <p className="mt-2 whitespace-pre-line text-muted-foreground">{c.evidence}</p>
                <p className="mt-2"><strong>Still to verify: </strong>{c.missing}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">No career recommendations on record yet. Complete the assessments to generate them.</p>
        )}
      </Panel>

      <Panel>
        <h2 className="font-heading text-xl">Pathway comparison</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Totals are your saved estimates. Confirmed funding is listed separately and is not deducted here. Scholarships that are only possible are never deducted.
        </p>
        {pathways.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="p-3">Pathway</th>
                  <th className="p-3">Duration</th>
                  <th className="p-3">Annual estimate</th>
                  <th className="p-3">Full-course estimate</th>
                  <th className="p-3">Gap before confirmed funding</th>
                  <th className="p-3">Location and accommodation</th>
                </tr>
              </thead>
              <tbody>
                {pathways.map(p => (
                  <tr key={p.id} className="border-b border-border align-top">
                    <th className="p-3 text-left font-medium">
                      <span className="block">{p.name}</span>
                      <span className="block text-xs font-normal text-muted-foreground">{p.institution} · {p.verification}</span>
                      <span className="block text-xs font-normal text-muted-foreground">Last verified: {p.lastVerified}</span>
                    </th>
                    <td className="p-3 tabular-nums">{p.years ? `${p.years} yrs` : 'Not entered'}</td>
                    <td className="p-3 tabular-nums">{money(p.annual)}</td>
                    <td className="p-3 tabular-nums">{money(p.total)}</td>
                    <td className="p-3 tabular-nums">{money(p.fundingGap)}</td>
                    <td className="p-3">
                      <span className="block">{p.location}</span>
                      <span className="block text-xs text-muted-foreground">{p.accommodation}</span>
                      {p.unresolved.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-warning">
                          {p.unresolved.map(u => <li key={u}>{u}</li>)}
                        </ul>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">No saved pathway yet. Save a cost plan to compare pathways.</p>
        )}
      </Panel>

      <Panel>
        <h2 className="font-heading text-xl">Funding</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="font-semibold">Confirmed funding</h3>
            {funding.confirmed.length ? (
              <ul className="mt-3 space-y-3 text-sm">
                {funding.confirmed.map(c => (
                  <li key={c.id}><p className="font-semibold">{c.name}</p><p className="text-muted-foreground">{c.note}</p></li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">No award recorded. Confirmed funding appears here once an application is marked Awarded.</p>
            )}
          </div>
          <div>
            <h3 className="font-semibold">Possible, not confirmed</h3>
            {funding.potential.length ? (
              <ul className="mt-3 space-y-3 text-sm">
                {funding.potential.map(s => (
                  <li key={s.id} className="border-t border-border pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">{s.name}</p>
                      <Pill>{s.status}</Pill>
                    </div>
                    <p className="text-muted-foreground">{s.provider} · {s.listedAmount}</p>
                    <p className="text-muted-foreground">Deadline: {s.deadline} · Verification: {s.verification}</p>
                    <p className="mt-1">{s.explanation}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">No scheme is possibly eligible on known criteria yet.</p>
            )}
          </div>
        </div>
      </Panel>

      <Panel>
        <h2 className="font-heading text-xl">Risks and verification warnings</h2>
        {warnings.length ? (
          <ul className="mt-4 space-y-2 text-sm">
            {warnings.map((w, i) => (
              <li key={`${w.scope}-${i}`}><span className="font-semibold">{w.scope}: </span>{w.text}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">No warnings from the saved records.</p>
        )}
      </Panel>

      <Panel>
        <h2 className="font-heading text-xl">Next steps</h2>
        {nextActions.length ? (
          <ol className="mt-4 space-y-3 text-sm">
            {nextActions.map(a => (
              <li key={a.priority} className="flex flex-wrap items-center justify-between gap-3">
                <span className="min-w-0 flex-1">{a.priority}. {a.text}</span>
                <ActionLink to={a.to} secondary>{a.label}</ActionLink>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">Every readiness item is complete. Keep reviewing the decision with your counsellor.</p>
        )}
      </Panel>
    </div>
  );
}