import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useProfile } from '@/hooks/useProfile';
import { useFetch } from '@/hooks/useFetch';
import { Button } from '@/components/ui/button';
import { toPeopleWrite } from '@/components/PeoplePicker';
import { getTableAccess } from '@/services/userPermissions';
import { Page, Panel, State, TabsBar, SelectField, AreaField, Notice, Evidence } from '@/components/careerwise/Surface';
import DecisionReport from '@/components/careerwise/DecisionReport';
import { LEVELS, RATINGS, CLARITY } from '@/components/careerwise/model';
import { useStudent, rows, eq, write, writable } from '@/components/careerwise/data';
export const route={path:'/counsellor/students/:id',layout:'owner',access:"profile === 'Counsellor_c'"};
const TABS=['Student Profile','Academic Analysis','Assessment Results','Career Matches','Counsellor Observations','Technical Test','Career Report'];
const ratingFields=[['communicationRating_c','Communication',LEVELS],['confidenceRating_c','Confidence',RATINGS],['motivationRating_c','Motivation',RATINGS],['careerClarityRating_c','Career clarity',CLARITY],['genuineInterestRating_c','Genuine interest',RATINGS],['parentInfluenceRating_c','Parent influence',RATINGS]];
export default function StudentCounsellorView(){
 const {id}=useParams();const user=useSelector(s=>s.user.user);const {profile}=useProfile();const [tab,setTab]=useState(TABS[0]);const [form,setForm]=useState({});const [busy,setBusy]=useState(false);
 const {data:student,loading:sl,error:se,run:refreshStudent}=useStudent(id);
 const {data,loading,error,run:refreshWorkspace}=useFetch(async()=>{const [a,m,n]=await Promise.all([rows('assessmentResults_c',{filter:eq('student_c',id),size:25}),rows('careerMatches_c',{filter:eq('student_c',id),size:25}),rows('counsellingNotes_c',{filter:eq('student_c',id),sort:'sessionDate_c',size:1})]);return {a:a.rows,m:m.rows,n:n.rows[0]};},[id]);
 useEffect(()=>setForm(data?.n?{...data.n}:{}),[data]);
 const allowed=getTableAccess(profile,'counsellingNotes_c');
 async function save(finalized=false){
  if(!student)return;setBusy(true);
  const p={Name:`${student.Name} review`,student_c:id,counsellor_c:toPeopleWrite([{User:{Id:user?.Id ?? user?.userId,Name:user?.Email ?? user?.emailAddress}}]),sessionDate_c:form.sessionDate_c ?? new Date().toISOString(),observations_c:form.observations_c ?? '',careerPathwaysRecommended_c:form.careerPathwaysRecommended_c ?? '',reportFinalized_c:finalized};
  ratingFields.forEach(([k])=>{if(form[k])p[k]=form[k];});if(data?.n)p.Id=data.n.Id;
  await write('counsellingNotes_c',data?.n?'update':'create',writable(profile,'counsellingNotes_c',p),refreshWorkspace);setBusy(false);
 }
 return <Page title={student?.Name ?? 'Student workspace'} subtitle={`${student?.currentClass_c ?? ''} · ${student?.board_c ?? ''} · ${data?.n?.reportFinalized_c?'Finalized review':'Draft review'}`} action={(allowed.canCreate || allowed.canUpdate) && <Button disabled={busy || !student} className="min-h-11" onClick={()=>save(true)}>Finalize report</Button>}><Link to="/counsellor" className="inline-flex min-h-11 items-center text-sm text-primary hover:underline">← My Students</Link><State loading={sl || loading} error={se || error} retry={()=>{refreshStudent();refreshWorkspace();}} empty={!student?'Student not found or not assigned to you.':false}><TabsBar tabs={TABS} value={tab} onChange={setTab}/>
 {tab===TABS[0] && <Panel><div className="grid gap-5 md:grid-cols-2">{[['Location',`${student?.city_c}, ${student?.state_c}`],['School',student?.schoolName_c],['Board',student?.board_c],['Class',student?.currentClass_c],['Academic strengths',student?.academicStrengths_c],['Development areas',student?.academicDifficulties_c]].map(([l,v])=><div key={l}><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{l}</p><p className="mt-2">{v || 'Not recorded'}</p></div>)}</div></Panel>}
 {tab===TABS[1] && <Panel><h2 className="font-heading text-xl">Academic evidence</h2><p className="mt-3">Reported overall percentage: {student?.overallPercentage_c ?? 'Not recorded'}</p><p className="mt-3">{student?.academicStrengths_c}</p><p className="mt-3 text-muted-foreground">{student?.academicDifficulties_c}</p><div className="mt-5"><Notice>Do not equate marks directly with career suitability. Subject-wise trend data is not available in this schema.</Notice></div></Panel>}
 {tab===TABS[2] && <div className="space-y-4">{(data?.a ?? []).map(a=><Panel key={a.Id}><h3 className="font-heading text-xl">{a.assessmentType_c}</h3><p className="mt-3 whitespace-pre-line text-muted-foreground">{a.rawResponses_c || a.workPreference_c || a.interestDomains_c || 'No written summary'}</p>{a.assessmentType_c==='Aptitude' && <div className="mt-4 grid gap-3 md:grid-cols-4">{[['Numerical','aptitudeNumerical_c'],['Logical','aptitudeLogical_c'],['Verbal','aptitudeVerbal_c'],['Spatial','aptitudeSpatial_c']].map(([l,k])=><div key={k} className="rounded-lg bg-muted p-3"><p className="text-sm">{l}</p><p className="mt-1 font-heading text-xl">{a[k] ?? 'Unavailable'}</p></div>)}</div>}</Panel>)}{!data?.a.length && <Panel>No assessment evidence is available.</Panel>}<Notice>Further assessment recommended where evidence differs. Counsellor communication ratings cannot be treated as numerical aptitude scores; no validated cross-dimension conflict model is connected.</Notice></div>}
 {tab===TABS[3] && <div className="space-y-4">{(data?.m ?? []).map(m=><Evidence key={m.Id} record={m}/>)}{!data?.m.length && <Panel>No career exploration cards recorded yet.</Panel>}<Panel><h3 className="font-heading text-xl">Discussion starters</h3><p className="mt-3 text-muted-foreground">What does the student enjoy? What does the parent hope for? Which evidence supports each preference? Which affordable alternatives should both explore? What small experiment would help?</p></Panel></div>}
 {tab===TABS[4] && <Panel className="space-y-5"><Notice>Observations are educational and work-related. Do not convert them into medical or psychological diagnoses.</Notice><div className="grid gap-5 md:grid-cols-2">{ratingFields.map(([k,l,o])=><SelectField key={k} label={l} value={form[k]} options={o} onChange={v=>setForm(f=>({...f,[k]:v}))}/>)}</div><AreaField label="Observations" value={form.observations_c} onChange={v=>setForm(f=>({...f,observations_c:v}))}/><AreaField label="Career pathways recommended for exploration" value={form.careerPathwaysRecommended_c} onChange={v=>setForm(f=>({...f,careerPathwaysRecommended_c:v}))}/><Button className="min-h-11" disabled={busy} onClick={()=>save(false)}>Save draft observations</Button></Panel>}
 {tab===TABS[5] && <Notice>Technical test assignment is unavailable: the supplied schema has no test bank, question or assignment tables. Use a qualified, validated assessment and record its educational implications in observations.</Notice>}
 {tab===TABS[6] && <DecisionReport studentId={id}/>}
 </State></Page>;
}