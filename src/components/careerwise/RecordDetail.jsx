import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { useProfile } from '@/hooks/useProfile';
import { sdk } from '@/services/sdk';
import { getTableAccess } from '@/services/userPermissions';
import { Button } from '@/components/ui/button';
import { Page, Panel, State, Pill, Source, TabsBar, Notice, ActionLink, Caveat } from './Surface';
import { FIELDS, money, date, ALIGNMENT, ADMISSION, scholarshipMatch } from './model';
import { rows, useStudent, eq, and, isIn, write, writable } from './data';
import CourseLinks from './CourseLinks';
const CONFIG={
 careers:{table:'careers_c',label:'Career Explorer',tabs:['Overview','Education Pathways','Government Options','Scholarships','Cost Comparison','Career Experiment']},
 colleges:{table:'institutions_c',label:'Colleges',tabs:['Overview','Courses Offered','Scholarships','Admission Guide','Cost Breakdown']},
 scholarships:{table:'scholarships_c',label:'Scholarships',tabs:['Eligibility','Documents','Application timeline']}
};
export default function RecordDetail({kind}) {
 const {id}=useParams();const cfg=CONFIG[kind];const {profile}=useProfile();
 const [tab,setTab]=useState(cfg.tabs[0]);const [busy,setBusy]=useState(false);const [checked,setChecked]=useState({});
 const {data:student}=useStudent();
 const {data:record,loading,error,run:refreshRecord}=useFetch(async()=>{const r=await sdk.table(cfg.table).select(FIELDS[cfg.table]).get(id);return r.data ?? null;},[kind,id]);
 const {data:courses,loading:courseLoading,error:courseError,run:refreshCourses}=useFetch(()=>kind==='careers'?rows('courses_c',{filter:eq('career_c',id),size:25}):Promise.resolve({rows:[]}),[kind,id]);
 const {data:linkData,loading:linkLoading,error:linkError,run:refreshLinks}=useFetch(async()=>{
 if(kind==='colleges') return {links:(await rows('institutionCourses_c',{filter:eq('institution_c',id),size:100,fields:FIELDS.institutionCourses_c})).rows,institutions:[]};
 if(kind==='careers') {
  if(!courses?.rows.length) return {links:[],institutions:[]};
  const [l,i]=await Promise.all([rows('institutionCourses_c',{filter:isIn('course_c',courses.rows.map(c=>c.Id)),size:100,fields:FIELDS.institutionCourses_c}),rows('institutions_c',{size:100,fields:FIELDS.institutions_c})]);
  return {links:l.rows,institutions:i.rows};
 }
 return {links:[],institutions:[]};
},[kind,id,courses]);
const courseLinks=linkData?.links ?? [];
const governmentFunding=['Government','Government-Aided','Public University'];
const fundingById=Object.fromEntries((linkData?.institutions ?? []).map(i=>[i.Id,i.fundingType_c]));
const governmentLinks=courseLinks.filter(l=>governmentFunding.includes(fundingById[l.institution_c?.Id ?? l.institution_c]));
const {data:matches,run:refreshMatches}=useFetch(()=>student && kind==='careers'?rows('careerMatches_c',{filter:and(eq('student_c',student.Id),eq('career_c',id)),size:1}):Promise.resolve({rows:[]}),[student?.Id,kind,id]);
 async function save() {
  if(!student)return;setBusy(true);
  if(kind==='careers') {
   const m=matches?.rows[0];
   await write('careerMatches_c',m?'update':'create',writable(profile,'careerMatches_c',m?{Id:m.Id,savedOn_c:new Date().toISOString()}:{Name:`Explore ${record.Name}`,student_c:student.Id,career_c:id,alignmentLevel_c:ALIGNMENT[2],evidenceSummary_c:'Saved for exploration by the student. No automated suitability analysis is claimed.',missingInformation_c:'Review academic, aptitude, interest and skill evidence with your counsellor.',exploredExperiment_c:false,savedOn_c:new Date().toISOString()}),refreshMatches);
  } else {
   const existing=await rows('admissionTrackers_c',{filter:and(eq('student_c',student.Id),eq('institution_c',id)),size:1}).catch(e=>{throw e;});
   if(existing.rows.length){const {toast}=await import('sonner');toast.info('Already in your admission tracker');}
   else await write('admissionTrackers_c','create',writable(profile,'admissionTrackers_c',{Name:`Plan ${record.Name}`,student_c:student.Id,institution_c:id,admissionStatus_c:ADMISSION[0],documentsChecklist_c:'[ ] Verify required documents with the institution',notes_c:'Confirm official admission dates and eligibility before applying.'}),refreshRecord);
  }
  setBusy(false);
 }
 const saveSafely=async()=>{try{await save();}catch(e){const {toast}=await import('sonner');toast.error(e.message);console.error(`detail save failed: ${e.message}`);setBusy(false);}};
 const canSave=profile==='Student_c' && getTableAccess(profile,kind==='careers'?'careerMatches_c':'admissionTrackers_c').canCreate;
 const missing='Information unavailable — verify from official institution source.';
 const dataText=(label,value)=><div key={label} className="border-b border-border py-4 last:border-0"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p><p className="mt-2 whitespace-pre-line leading-relaxed">{value || missing}</p></div>;
 return <Page title={record?.Name ?? 'Explore this pathway'} subtitle="Look at the evidence, the alternatives and the information still to verify." action={kind!=='scholarships' && canSave && <Button className="min-h-11" disabled={busy || !student || !record} onClick={saveSafely}>{busy?'Saving…':kind==='careers'?'Save to my shortlist':'Add to admission tracker'}</Button>}>
 <Link to={`/${kind}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring">← Back to {cfg.label}</Link>
 <State loading={loading} error={error} retry={refreshRecord} empty={!record?'This record is unavailable or you do not have access.':false}>
 {record && <><div className="flex flex-wrap gap-2"><Pill>{record.careerDomain_c ?? record.fundingType_c ?? record.providerType_c}</Pill>{kind==='scholarships' && <Pill tone="warning">{scholarshipMatch(record,student)}</Pill>}</div><Source record={record}/>{record.verificationStatus_c!=='Verified' && <Notice>Current information has not been verified. These are demonstration records; do not use them to make a payment or application.</Notice>}<TabsBar tabs={cfg.tabs} value={tab} onChange={setTab}/>
 {kind==='careers' && <>
 {tab==='Overview' && <div className="grid gap-6 lg:grid-cols-[2fr_1fr]"><Panel>{dataText('What the work involves',record.description_c)}{dataText('Required skills',record.requiredSkills_c)}{dataText('Useful subjects',record.usefulSubjects_c)}{dataText('Entrance examinations',record.entranceExams_c)}</Panel><Panel>{dataText('Work environment',record.workEnvironment_c)}{dataText('Alternatives worth exploring',record.alternativeCareers_c)}<h3 className="mt-5 font-heading text-xl">Ask your counsellor</h3><ul className="mt-3 list-disc space-y-3 pl-5 text-sm text-muted-foreground"><li>Which evidence supports this pathway for me?</li><li>What evidence is still missing?</li><li>Which lower-cost routes lead to similar work?</li><li>Which admission requirements should I verify?</li><li>What small project can I try before committing?</li></ul></Panel></div>}
 {tab==='Education Pathways' && <State loading={courseLoading} error={courseError} retry={refreshCourses} empty={!courses?.rows.length?'No linked course information is available. Verify directly with institutions.':false}><div className="space-y-4">{(courses?.rows ?? []).map(c=><Panel key={c.Id}><details><summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-3 font-semibold focus-visible:ring-2 focus-visible:ring-ring">{c.Name}<Pill>{c.pathwayType_c} · {c.duration_c}</Pill></summary>{dataText('Eligibility',c.eligibility_c)}{dataText('Subjects',c.subjectsRequired_c)}{dataText('Entrance route',c.entranceExam_c)}{dataText('Illustrative annual fees',money(c.approximateFees_c))}{dataText('Further study',c.furtherEducation_c)}<Source record={c}/></details></Panel>)}</div></State>}
 {tab==='Government Options' && <State loading={linkLoading || courseLoading} error={linkError} retry={refreshLinks} empty={!governmentLinks.length?'No government institution is linked to this career’s courses yet. Browse government institutions and verify course availability on each official website.':false}><CourseLinks links={governmentLinks}/><div className="mt-5"><ActionLink to="/colleges">Find government institutions</ActionLink></div></State>}
 {tab==='Scholarships' && <Panel><h3 className="font-heading text-xl">Check support for your education route</h3><p className="my-4 text-muted-foreground">Scholarships are not linked to career domains in the current database. Compare domicile, income, course and institution rules before applying.</p><ActionLink to="/scholarships">Find scholarships</ActionLink></Panel>}
 {tab==='Cost Comparison' && <Panel><p className="mb-4 text-muted-foreground">Compare illustrative annual fees and add your own living, travel and equipment estimates. No award or savings are guaranteed.</p><ActionLink to="/cost-planner">Open education cost planner</ActionLink></Panel>}
 {tab==='Career Experiment' && <Panel className="space-y-4"><h3 className="font-heading text-xl">Try the work before paying for the route</h3><p className="text-muted-foreground">Choose a small project related to {record.Name}. Explain the problem, attempt a solution, test it and discuss what you found difficult.</p><p className="text-sm">Ask yourself: Did I enjoy it? What was interesting? Was it difficult? Would I like to learn more? Did my interest change?</p><Notice>A domain-specific scenario question bank is not connected. You can record your project reflection in the Interest assessment.</Notice><ActionLink to="/assessment">Record your reflection</ActionLink></Panel>}
 </>}
 {kind==='colleges' && <>
 {tab==='Overview' && <div className="grid gap-6 md:grid-cols-2"><Panel>{dataText('Location',`${record.city_c ?? ''}, ${record.state_c ?? ''}`)}{dataText('Address',record.address_c)}{dataText('Institution type',record.institutionType_c)}{dataText('Accreditation',record.accreditation_c)}</Panel><Panel>{dataText('Hostel',record.hostelAvailable_c?'Listed as available — verify facilities and costs':'Not listed as available')}{dataText('Contact',record.contactInfo_c)}{dataText('Illustrative annual tuition',money(record.annualFees_c))}{record.website_c && /^https?:\/\//.test(record.website_c) && <a href={record.website_c} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-primary underline">View institution website ↗</a>}</Panel></div>}
 {tab==='Courses Offered' && <><State loading={linkLoading} error={linkError} retry={refreshLinks} empty={!courseLinks.length?'No institution-course link is recorded yet. Confirm availability, duration and eligibility directly with the institution.':false}><CourseLinks links={courseLinks}/></State><Panel>{dataText('Listed course information (unverified)',record.courses_c)}</Panel></>}
 {tab==='Scholarships' && <Panel><p className="mb-4 text-muted-foreground">Institution-specific schemes are not linked in the current database. Check the provider’s institution eligibility rules.</p><ActionLink to="/scholarships">Explore scholarship requirements</ActionLink></Panel>}
 {tab==='Admission Guide' && <Panel>{dataText('Admission process',record.admissionProcess_c)}<div className="mt-5 grid gap-3 md:grid-cols-3">{['Application opens','Entrance examination','Result','Counselling','Admission','Fee payment'].map((s,i)=><div key={s} className="rounded-lg border border-border p-4"><p className="text-xs text-primary">Stage {i+1}</p><p className="mt-1 font-semibold">{s}</p><p className="mt-2 text-xs text-muted-foreground">Dates unavailable — verify official notice</p></div>)}</div><div className="mt-5"><ActionLink to="/admissions" secondary>Open admission tracker</ActionLink></div></Panel>}
 {tab==='Cost Breakdown' && <Panel>{dataText('Estimated yearly tuition',money(record.annualFees_c))}{dataText('Hostel, food, transport and equipment',null)}<div className="mt-4"><ActionLink to="/cost-planner">Add family cost estimates</ActionLink></div></Panel>}
 </>}
 {kind==='scholarships' && <div className="grid gap-6 lg:grid-cols-[3fr_7fr]"><Panel className="self-start"><Pill>{record.providerType_c}</Pill><p className="mt-5 font-heading text-3xl">{money(record.amountPerYear_c)}</p><p className="text-xs text-muted-foreground">Illustrative annual benefit — not guaranteed</p>{dataText('Provider',record.provider_c)}{dataText('State',record.state_c)}{dataText('Renewal',record.renewalRules_c)}{dataText('Gender requirement',record.genderRequirement_c)}{record.officialPortal_c && /^https?:\/\//.test(record.officialPortal_c) && <a href={record.officialPortal_c} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring">Visit official portal ↗</a>}</Panel><Panel>{tab==='Eligibility' && <>{dataText('Eligibility summary',record.eligibilitySummary_c)}{dataText('Academic requirements',record.academicRequirement_c)}{dataText('Income ceiling — verify',money(record.incomeRequirement_c))}{dataText('Course requirement',record.courseRequirement_c)}<Notice>{scholarshipMatch(record,student)}. Domicile and gender checks are only a starting point. Family income, recognised institution, course, category and current provider rules still require verification.</Notice></>}{tab==='Documents' && <><h3 className="font-heading text-xl">Documents to check</h3><p className="my-3 text-sm text-muted-foreground">Session-only preparation list. No documents are uploaded or stored here.</p>{String(record.documents_c ?? '').split('\n').filter(Boolean).map((d,i)=><label key={`${d}-${i}`} className="flex min-h-14 items-center gap-3 border-b border-border"><input className="h-5 w-5 accent-primary" type="checkbox" checked={Boolean(checked[i])} onChange={e=>setChecked(c=>({...c,[i]:e.target.checked}))}/>{d}</label>)}</>}{tab==='Application timeline' && <>{dataText('Application opens',date(record.applicationStartDate_c))}{dataText('Application closes',date(record.applicationClosingDate_c))}{dataText('Application method',record.applicationMethod_c)}<Notice>Dates are demonstration data, not a live application calendar.</Notice></>}</Panel></div>}
 <Caveat/></>}
 </State></Page>;
}