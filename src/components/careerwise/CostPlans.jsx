import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel, State, control } from './Surface';
import { useRows, write } from './data';
import { money } from './model';
const parseExpenses = v => { try { const o = JSON.parse(v || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
function CompareRow({ label, values }) {
 return <tr className="border-b border-border"><th className="p-3 text-left font-medium">{label}</th>{values.map((v, i) => <td key={i} className="p-3 tabular-nums">{v}</td>)}</tr>;
}
export default function CostPlans({ expenses, duration, annual, initialInstitutionId }) {
 const [name, setName] = useState('');
 const [studentId, setStudentId] = useState('');
 const [institutionId, setInstitutionId] = useState(initialInstitutionId ?? '');
 const [selected, setSelected] = useState([]);
 const [saving, setSaving] = useState(false);
 const students = useRows('studentProfiles_c');
 const institutions = useRows('institutions_c');
 const plans = useRows('costPlans_c');
 const planRows = plans.data?.rows ?? [];
 const lines = Object.entries(expenses).filter(([, v]) => Number(v) > 0).map(([k, v]) => [k, Number(v)]);
 const compared = planRows.filter(p => selected.includes(p.Id));
 const keys = [...new Set(compared.flatMap(p => Object.keys(parseExpenses(p.expenses_c))))];
 const toggle = id => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : s.length >= 3 ? s : [...s, id]);
 const save = async () => {
  if (!name.trim() || !studentId || !institutionId || !lines.length) return;
  setSaving(true);
  const ok = await write('costPlans_c', 'create', {
   Name: name.trim(), student_c: studentId, institution_c: institutionId,
   courseYears_c: duration, expenses_c: JSON.stringify(Object.fromEntries(lines)),
   annualCost_c: annual, totalCost_c: annual * duration,
  }, () => plans.run());
  setSaving(false);
  if (ok) setName('');
 };
 return <>
  <Panel>
   <h2 className="font-heading text-2xl">Save this plan</h2>
   <p className="mt-2 text-sm text-muted-foreground">Saved plans store your own estimates. Scholarships are not deducted or assumed.</p>
   <div className="mt-5 grid gap-4 md:grid-cols-3">
    <label className="block text-sm font-semibold">Plan name<input aria-label="Plan name" className={`${control} mt-2`} value={name} onChange={e => setName(e.target.value)} /></label>
    <label className="block text-sm font-semibold">Student<select aria-label="Student" className={`${control} mt-2`} value={studentId} onChange={e => setStudentId(e.target.value)}><option value="">Select student</option>{(students.data?.rows ?? []).map(s => <option key={s.Id} value={s.Id}>{s.Name}</option>)}</select></label>
    <label className="block text-sm font-semibold">Institution<select aria-label="Institution" className={`${control} mt-2`} value={institutionId} onChange={e => setInstitutionId(e.target.value)}><option value="">Select institution</option>{(institutions.data?.rows ?? []).map(i => <option key={i.Id} value={i.Id}>{i.Name}</option>)}</select></label>
   </div>
   <Button className="mt-5 min-h-11" disabled={saving || !name.trim() || !studentId || !institutionId || !lines.length} onClick={save}>{saving ? 'Saving…' : 'Save plan'}</Button>
   {!lines.length && <p className="mt-3 text-sm text-muted-foreground">Enter at least one expense above to save a plan.</p>}
  </Panel>
  <Panel>
   <h2 className="font-heading text-2xl">Saved plans</h2>
   <State loading={plans.loading} error={plans.error} retry={plans.run} empty={!planRows.length && 'No saved plans yet. Save one above to compare alternatives.'}>
    <ul className="mt-5 divide-y divide-border">{planRows.map(p => <li key={p.Id} className="flex flex-wrap items-center justify-between gap-4 py-3">
     <label className="flex min-w-0 items-start gap-3 text-sm">
      <input type="checkbox" className="mt-1 h-5 w-5 accent-primary" aria-label={`Compare ${p.Name}`} checked={selected.includes(p.Id)} disabled={!selected.includes(p.Id) && selected.length >= 3} onChange={() => toggle(p.Id)} />
      <span className="min-w-0"><span className="block truncate font-semibold">{p.Name}</span><span className="block truncate text-muted-foreground">{p.student_c?.Name ?? '—'} · {p.institution_c?.Name ?? '—'}</span></span>
     </label>
     <div className="text-right text-sm"><p className="font-semibold tabular-nums">{money(p.totalCost_c)}</p><p className="text-xs text-muted-foreground">{p.courseYears_c ?? '—'} yrs · {money(p.annualCost_c)}/yr</p></div>
    </li>)}</ul>
   </State>
  </Panel>
  {selected.length === 1 && <p className="text-sm text-muted-foreground">Select one more plan to compare.</p>}
  {compared.length >= 2 && <Panel>
   <h2 className="font-heading text-2xl">Plan comparison</h2>
   <p className="mt-2 text-sm text-muted-foreground">Totals are your entered estimates. Scholarships, fee concessions and costs you have not entered are not included.</p>
   <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[520px] text-sm"><thead><tr className="border-b border-border text-left text-muted-foreground"><th className="p-3">Item</th>{compared.map(p => <th key={p.Id} className="p-3">{p.Name}</th>)}</tr></thead><tbody>
    <CompareRow label="Institution" values={compared.map(p => p.institution_c?.Name ?? '—')} />
    <CompareRow label="Course years" values={compared.map(p => p.courseYears_c ?? '—')} />
    <CompareRow label="Annual estimate" values={compared.map(p => money(p.annualCost_c))} />
    <CompareRow label="Full-course estimate" values={compared.map(p => money(p.totalCost_c))} />
    {keys.map(k => <CompareRow key={k} label={k} values={compared.map(p => { const v = parseExpenses(p.expenses_c)[k]; return v == null ? '—' : money(v); })} />)}
   </tbody></table></div>
  </Panel>}
 </>;
}