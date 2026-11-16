import { useFetch } from '@/hooks/useFetch';
import { Panel, State } from './Surface';
import { rows, eq } from './data';
import { money } from './model';

export default function BeforeYouSpend({ studentId }) {
  const { data, loading, error, run } = useFetch(async () => {
    if (!studentId) return [];
    const res = await rows('costPlans_c', { filter: eq('student_c', studentId), size: 25 });
    return res.rows;
  }, [studentId]);
  const plans = data ?? [];
  return (
    <Panel>
      <h3 className="font-heading text-xl">Before you spend</h3>
      <p className="mt-2 text-sm text-muted-foreground">Saved cost estimates for this student. Scholarships, fee concessions and costs not entered are not deducted.</p>
      <State loading={loading} error={error} retry={run} empty={!plans.length && 'No saved cost plans yet. Save a plan in the Cost Planner to include it here.'}>
        <ul className="mt-4 divide-y divide-border">
          {plans.map(p => (
            <li key={p.Id} className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm">
              <span className="min-w-0">
                <span className="block truncate font-semibold">{p.Name}</span>
                <span className="block truncate text-muted-foreground">{p.institution_c?.Name ?? '—'}</span>
              </span>
              <span className="text-right tabular-nums">
                <span className="block font-semibold">{money(p.totalCost_c)}</span>
                <span className="block text-xs text-muted-foreground">{p.courseYears_c ?? '—'} yrs · {money(p.annualCost_c)}/yr</span>
              </span>
            </li>
          ))}
        </ul>
      </State>
    </Panel>
  );
}