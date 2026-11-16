import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel, Pill, State, control } from './Surface';
import { useRows, write } from './data';
import { date, days, idOf } from './model';
const APPLICATION_STATUS = ['Not Started','In Progress','Submitted','Awarded','Not Awarded','Withdrawn'];
const ACTIVE = ['Not Started','In Progress','Submitted','Awarded'];
const parseChecklist = v => { try { const o = JSON.parse(v || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const docsOf = s => String(s?.documents_c ?? '').split('\n').map(d => d.trim()).filter(Boolean);
const todayIso = () => new Date().toISOString().slice(0, 10);
const keyOf = v => String(idOf(v));
function stackingWarnings(app, apps, byId) {
 if (!ACTIVE.includes(app.applicationStatus_c)) return [];
 const mine = byId.get(keyOf(app.scholarship_c));
 if (!mine) return [];
 const warnings = apps
  .filter(o => keyOf(o.Id) !== keyOf(app.Id) && keyOf(o.student_c) === keyOf(app.student_c) && ACTIVE.includes(o.applicationStatus_c) && keyOf(o.scholarship_c) !== keyOf(app.scholarship_c))
  .map(o => byId.get(keyOf(o.scholarship_c)))
  .filter(Boolean)
  .map(theirs => `${mine.provider_c} and ${theirs.provider_c} both have active applications for this student. Combined support may be limited, so confirm each provider's stacking and other-benefit rules before accepting either award.`);
 if (warnings.length && mine.renewalRules_c) warnings.push(`${mine.provider_c} rule on file: ${mine.renewalRules_c}`);
 return warnings;
}
export default function ScholarshipApplications() {
 const [studentId, setStudentId] = useState('');
 const [scholarshipId, setScholarshipId] = useState('');
 const [status, setStatus] = useState('Not Started');
 const [reminder, setReminder] = useState('');
 const [checked, setChecked] = useState({});
 const [saving, setSaving] = useState(false);
 const students = useRows('studentProfiles_c');
 const scholarships = useRows('scholarships_c');
 const applications = useRows('scholarshipApplications_c');
 const scholarshipRows = scholarships.data?.rows ?? [];
 const byId = new Map(scholarshipRows.map(s => [keyOf(s.Id), s]));
 const apps = applications.data?.rows ?? [];
 const selected = byId.get(scholarshipId);
 const selectedDocs = docsOf(selected);
 const closed = Boolean(selected?.applicationClosingDate_c) && days(selected.applicationClosingDate_c) < 0;
 const save = async () => {
  if (!studentId || !selected) return;
  setSaving(true);
  const ok = await write('scholarshipApplications_c', 'create', {
   Name: selected.Name, student_c: studentId, scholarship_c: scholarshipId, applicationStatus_c: status,
   documentChecklist_c: JSON.stringify(Object.fromEntries(selectedDocs.map(d => [d, Boolean(checked[d])]))),
   ...(reminder ? { reminderDate_c: reminder } : {}),
   ...(status === 'Submitted' ? { submittedOn_c: todayIso() } : {}),
  }, () => applications.run());
  setSaving(false);
  if (ok) { setScholarshipId(''); setChecked({}); setReminder(''); setStatus('Not Started'); }
 };
 const update = (app, patch) => write('scholarshipApplications_c', 'update', { Id: app.Id, ...patch }, () => applications.run());
 const changeStatus = (app, value) => update(app, { applicationStatus_c: value, ...(value === 'Submitted' && !app.submittedOn_c ? { submittedOn_c: todayIso() } : {}) });
 const toggleDoc = (app, doc) => { const c = parseChecklist(app.documentChecklist_c); return update(app, { documentChecklist_c: JSON.stringify({ ...c, [doc]: !c[doc] }) }); };
 return <>
  <Panel>
   <h2 className="font-heading text-2xl">Track a scholarship application</h2>
   <p className="mt-2 text-sm text-muted-foreground">Tracking an application does not mean you qualify. Confirm eligibility on the official provider portal.</p>
   <div className="mt-5 grid gap-4 md:grid-cols-2">
    <label className="block text-sm font-semibold">Student<select aria-label="Student" className={`${control} mt-2`} value={studentId} onChange={e => setStudentId(e.target.value)}><option value="">Select student</option>{(students.data?.rows ?? []).map(s => <option key={s.Id} value={s.Id}>{s.Name}</option>)}</select></label>
    <label className="block text-sm font-semibold">Scholarship<select aria-label="Scholarship" className={`${control} mt-2`} value={scholarshipId} onChange={e => { setScholarshipId(e.target.value); setChecked({}); }}><option value="">Select scholarship</option>{scholarshipRows.map(s => <option key={s.Id} value={s.Id}>{s.Name}</option>)}</select></label>
    <label className="block text-sm font-semibold">Application status<select aria-label="Application status" className={`${control} mt-2`} value={status} onChange={e => setStatus(e.target.value)}>{APPLICATION_STATUS.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
    <label className="block text-sm font-semibold">Reminder date<input type="date" aria-label="Reminder date" className={`${control} mt-2`} value={reminder} onChange={e => setReminder(e.target.value)} /></label>
   </div>
   {selected && <div className="mt-5 space-y-3">
    <p className="text-sm font-semibold">Required documents</p>
    {selectedDocs.length ? <ul className="grid gap-2 md:grid-cols-2">{selectedDocs.map(d => <li key={d}><label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-primary" checked={Boolean(checked[d])} onChange={e => setChecked(c => ({ ...c, [d]: e.target.checked }))} />{d}</label></li>)}</ul> : <p className="text-sm text-muted-foreground">No document list is on file. Verify required documents with the provider.</p>}
    {closed && <p className="text-sm text-warning">The closing date for this scholarship has passed. Check the provider for a later cycle.</p>}
   </div>}
   <Button className="mt-5 min-h-11" disabled={saving || !studentId || !selected} onClick={save}>{saving ? 'Saving…' : 'Save application'}</Button>
  </Panel>
  <Panel>
   <h2 className="font-heading text-2xl">Your applications</h2>
   <State loading={applications.loading} error={applications.error} retry={applications.run} empty={!apps.length && 'No scholarship applications tracked yet. Save one above to track documents and reminders.'}>
    <ul className="mt-5 divide-y divide-border">{apps.map(app => {
     const scholarship = byId.get(keyOf(app.scholarship_c));
     const docs = docsOf(scholarship);
     const checklist = parseChecklist(app.documentChecklist_c);
     const done = docs.filter(d => checklist[d]).length;
     const left = days(app.reminderDate_c);
     const reminderText = !app.reminderDate_c ? 'No reminder set' : left < 0 ? `${date(app.reminderDate_c)} · passed` : left <= 7 ? `${date(app.reminderDate_c)} · due in ${left} day${left === 1 ? '' : 's'}` : date(app.reminderDate_c);
     const warnings = stackingWarnings(app, apps, byId);
     return <li key={app.Id} className="space-y-4 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
       <div className="min-w-0"><p className="truncate font-semibold">{scholarship?.Name ?? app.Name}</p><p className="truncate text-sm text-muted-foreground">{scholarship?.provider_c ?? '—'} · {app.student_c?.Name ?? '—'}</p></div>
       <Pill tone={app.applicationStatus_c === 'Awarded' ? 'success' : 'neutral'}>{app.applicationStatus_c ?? 'Not Started'}</Pill>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
       <label className="block text-sm font-semibold">Status<select aria-label={`Status for ${app.Name}`} className={`${control} mt-2`} value={app.applicationStatus_c ?? ''} onChange={e => changeStatus(app, e.target.value)}>{APPLICATION_STATUS.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
       <div className="text-sm"><p className="font-semibold">Reminder</p><p className="mt-2 text-muted-foreground">{reminderText}</p>{app.submittedOn_c && <p className="text-muted-foreground">Submitted {date(app.submittedOn_c)}</p>}</div>
      </div>
      <div className="space-y-2">
       <p className="text-sm font-semibold">Documents <span className="font-normal tabular-nums text-muted-foreground">{done} of {docs.length} complete</span></p>
       {docs.length ? <ul className="grid gap-2 md:grid-cols-2">{docs.map(d => <li key={d}><label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-primary" checked={Boolean(checklist[d])} onChange={() => toggleDoc(app, d)} />{d}</label></li>)}</ul> : <p className="text-sm text-muted-foreground">No document list on file.</p>}
      </div>
      {warnings.length > 0 && <div role="status" className="space-y-2 rounded-lg border border-warning-border bg-warning-muted p-3 text-sm text-warning">{warnings.map((w, i) => <p key={i}>{w}</p>)}</div>}
      <p className="text-xs text-muted-foreground">This record does not guarantee eligibility or an award. Confirm with {scholarship?.provider_c ?? 'the provider'} before relying on any support.</p>
     </li>;
    })}</ul>
   </State>
  </Panel>
 </>;
}