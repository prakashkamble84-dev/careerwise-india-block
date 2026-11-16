import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { useFetch } from '@/hooks/useFetch';
import TagInput from '@/components/TagInput';
import { Button } from '@/components/ui/button';
import ProfileForm from '@/components/careerwise/ProfileForm';
import { Page, Panel, State, SelectField, TextField, AreaField, Field, TabsBar, Notice, ActionLink } from '@/components/careerwise/Surface';
import { MODULES, INTERESTS, LEVELS, MOTIVATIONS, toArray, alignmentFor } from '@/components/careerwise/model';
import { useStudent, rows, eq, write, writable } from '@/components/careerwise/data';
export const route={path:'/assessment',layout:'owner',access:"profile === 'Student_c'"};
export const nav={label:'My Assessment',icon:'ClipboardList',profiles:['Student_c'],order:20};
export default function AssessmentHub() {
 const {profile}=useProfile();const navigate=useNavigate();
 const {data:student,loading:sl,error:se,run:refreshStudent}=useStudent();
 const {data:results,loading:rl,error:re,run:refreshResults}=useFetch(()=>student?rows('assessmentResults_c',{filter:eq('student_c',student.Id),size:25}):Promise.resolve({rows:[]}),[student?.Id]);
 const [step,setStep]=useState(0);const [form,setForm]=useState({});const [busy,setBusy]=useState(false);const [initialized,setInitialized]=useState(false);
 const module=MODULES[step];
 useEffect(()=>{
  if(!results || initialized)return;
  const n=MODULES.findIndex(m=>!results.rows.some(r=>r.assessmentType_c===m && r.completedOn_c));
  setStep(n<0?0:n);setInitialized(true);
 },[results,initialized]);
 useEffect(()=>{
  const r=results?.rows.find(x=>x.assessmentType_c===module);
  setForm(r?{...r}:{rawResponses_c:'',interestDomains_c:'',parentInfluenceFlag_c:false});
 },[module,results]);
 const change=(k,v)=>setForm(f=>({...f,[k]:v}));
 async function finish(exit=false) {
  if(!student)return;setBusy(true);
  const existing=results?.rows.find(r=>r.assessmentType_c===module);
  const allowed=['rawResponses_c','interestDomains_c','skillCommunication_c','skillDigitalLiteracy_c','skillCoding_c','workPreference_c','careerMotivation_c','parentInfluenceFlag_c'];
  const payload={Name:`${module} reflection`,student_c:student.Id,assessmentType_c:module,completedOn_c:new Date().toISOString()};
  allowed.forEach(k=>{if(form[k]!==undefined)payload[k]=form[k];});
  if(existing)payload.Id=existing.Id;
  const ok=await write('assessmentResults_c',existing?'update':'create',writable(profile,'assessmentResults_c',payload),refreshResults);
  if(ok){if(exit)navigate('/');else if(step<4)setStep(step+1);else navigate('/careers');}
  setBusy(false);
 }
 async function createExplorations() {
  if(!student)return;setBusy(true);
  try {
   const [catalogue,matches]=await Promise.all([rows('careers_c',{size:50}),rows('careerMatches_c',{filter:eq('student_c',student.Id),size:50})]);
   const interests=toArray(results?.rows.find(r=>r.assessmentType_c===MODULES[2])?.interestDomains_c);
   const candidates=catalogue.rows.filter(c=>interests.includes(c.careerDomain_c) && !matches.rows.some(m=>String(m.career_c?.Id)===String(c.Id)));
   if(candidates.length) await write('careerMatches_c','create',candidates.map(c=>{const {level,completed,missing}=alignmentFor(c.careerDomain_c,results?.rows ?? []);return {Name:`Explore ${c.Name}`,student_c:student.Id,career_c:c.Id,alignmentLevel_c:level,evidenceSummary_c:`Interest: you selected ${c.careerDomain_c}. Completed modules: ${completed.join(', ') || 'none yet'}. This is an exploration suggestion, not an AI suitability verdict.`,missingInformation_c:missing.length?`Complete: ${missing.join(', ')}. Validated aptitude, practical experience and counsellor review are still needed.`:'Validated aptitude, practical experience and counsellor review are still needed.',exploredExperiment_c:false,savedOn_c:new Date().toISOString()};}),()=>navigate('/careers'));
   else navigate('/careers');
  }catch(e){const {toast}=await import('sonner');toast.error(e.message);console.error(`career exploration failed: ${e.message}`);}
  setBusy(false);
 }
 return <Page title="Your assessment" subtitle={`Step ${step+1} of 5 · ${module}`} action={<Button variant="outline" className="min-h-11" disabled={busy || !student} onClick={()=>finish(true)}>Save & exit</Button>}>
 <State loading={sl || rl} error={se || re} retry={()=>{refreshStudent();refreshResults();}} empty={!student?'Begin with your academic profile.':false} action={<ActionLink to="/profile">Create profile</ActionLink>}>
 <TabsBar tabs={MODULES} value={module} onChange={v=>setStep(MODULES.indexOf(v))}/>
 <Panel className="mt-6 border-l-4 border-l-ring"><h2 className="font-heading text-2xl">{module}</h2><p className="mt-2 text-muted-foreground">This builds evidence for a conversation, not a single career score. Save each module and return when you are ready.</p></Panel>
 <div className="mt-6 space-y-6">
 {step===0 && <ProfileForm key={student?.Id} record={student} onSaved={refreshStudent}/>}
 {step===0 && <Panel><AreaField label="Which subjects do you enjoy, and where would you like support?" value={form.rawResponses_c} onChange={v=>change('rawResponses_c',v)}/></Panel>}
 {step===1 && <Panel className="space-y-5"><Notice>Demo question only. A validated, age-appropriate aptitude question engine is not connected. This response does not produce an aptitude score.</Notice><div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Numerical reasoning · introductory</p><h3 className="mt-3 font-heading text-xl">A notebook costs ₹40. What is the cost of three notebooks?</h3></div><SelectField label="Choose your answer" value={form.rawResponses_c} onChange={v=>change('rawResponses_c',v)} options={['₹80','₹100','₹120','₹160']}/><details className="rounded-lg bg-muted p-4"><summary className="cursor-pointer font-semibold focus-visible:ring-2 focus-visible:ring-ring">Check the reasoning</summary><p className="mt-3">Multiply 40 by 3. The cost is ₹120. A single question cannot establish career suitability.</p></details></Panel>}
 {step===2 && <Panel className="space-y-5"><Field label="Which domains would you like to explore?"><div className="mt-2"><TagInput value={form.interestDomains_c ?? ''} onChange={v=>change('interestDomains_c',v)} availableTags={INTERESTS}/></div></Field><SelectField label="What most motivates this interest?" value={form.careerMotivation_c} onChange={v=>change('careerMotivation_c',v)} options={MOTIVATIONS}/><AreaField label="What does someone in this field do? Which challenges would you like to understand? Have you tried a small project, and did you enjoy it?" value={form.rawResponses_c} onChange={v=>change('rawResponses_c',v)}/><label className="flex min-h-11 items-center gap-3"><input className="h-5 w-5 accent-primary" type="checkbox" checked={Boolean(form.parentInfluenceFlag_c)} onChange={e=>change('parentInfluenceFlag_c',e.target.checked)}/>Family expectations influenced my interest</label></Panel>}
 {step===3 && <Panel className="space-y-5"><div className="grid gap-5 md:grid-cols-3">{[['skillCommunication_c','Communication'],['skillDigitalLiteracy_c','Digital literacy'],['skillCoding_c','Coding']].map(([k,l])=><SelectField key={k} label={l} value={form[k]} options={LEVELS} onChange={v=>change(k,v)}/>)}</div><AreaField label="Evidence: describe a project, conversation or task you completed. What needs more practice?" value={form.rawResponses_c} onChange={v=>change('rawResponses_c',v)}/><p className="text-sm text-muted-foreground">You can describe other skills here too: writing, languages, teamwork, leadership, creativity and time management.</p></Panel>}
 {step===4 && <Panel className="space-y-5"><AreaField label="How do you prefer to work?" value={form.workPreference_c} onChange={v=>change('workPreference_c',v)}/><p className="text-sm leading-relaxed text-muted-foreground">Consider individual or team work; structured or flexible tasks; practical or theoretical learning; people or data; creative or analytical work; indoor or outdoor settings; routine or variety; independence or supervision; competition or collaboration; leadership and risk preferences. These are preferences, not diagnoses.</p><AreaField label="What would you like to try before choosing a pathway?" value={form.rawResponses_c} onChange={v=>change('rawResponses_c',v)}/></Panel>}
 <div className="flex flex-wrap justify-between gap-3"><Button variant="outline" className="min-h-11" disabled={step===0 || busy} onClick={()=>setStep(step-1)}>Back</Button><div className="flex gap-3"><Button variant="ghost" className="min-h-11" disabled={busy} onClick={()=>step<4?setStep(step+1):navigate('/careers')}>Skip for now</Button><Button className="min-h-11 px-6" disabled={busy} onClick={()=>finish()}>{busy?'Saving…':'Save & continue'}</Button></div></div>
 <Panel><h3 className="font-heading text-xl">Turn interests into exploration</h3><p className="my-3 text-sm text-muted-foreground">Create transparent, interest-based exploration cards from your saved responses. No live AI analysis is connected, and suggestions are not suitability guarantees.</p><Button variant="outline" className="min-h-11" disabled={busy} onClick={createExplorations}>Find pathways to explore</Button></Panel>
 </div></State></Page>;
}