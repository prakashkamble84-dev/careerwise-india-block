import { Link } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { useProfile } from '@/hooks/useProfile';
import ApperIcon from '@/components/ApperIcon';
import { Page, Panel, State, Stats, Ring, ActionLink, Pill, Caveat } from '@/components/careerwise/Surface';
import { useStudent, useCompletion, metrics, countBucket, eq, and, gte, lte, rows } from '@/components/careerwise/data';
import { MODULES, days, date } from '@/components/careerwise/model';
export const route={path:'/',layout:'owner',access:'authenticated'};
export const nav={label:'My Dashboard',icon:'LayoutDashboard',profiles:['Student_c'],order:10};
export default function StudentDashboard() {
 const {profile}=useProfile();
 const {data:student,loading:studentLoading,error:studentError,run:refreshStudent}=useStudent();
 const {data:completed,loading:completionLoading,error:completionError,run:refreshCompletion}=useCompletion(student?.Id);
 const {data:summary,error:summaryError,run:refreshSummary}=useFetch(async()=>{
  if(!student)return {};
  return metrics('careerMatches_c',[countBucket('matches',eq('student_c',student.Id))]);
 },[student?.Id]);
 const now=new Date().toISOString().slice(0,10);
 const end=new Date(Date.now()+14*86400000).toISOString().slice(0,10);
 const {data:deadlineData,error:deadlineError,run:refreshDeadlines}=useFetch(async()=>{
  const [s,a]=await Promise.all([rows('scholarships_c',{filter:and(gte('applicationClosingDate_c',now),lte('applicationClosingDate_c',end)),sort:'applicationClosingDate_c',desc:false,size:2}),student?rows('admissionTrackers_c',{filter:and(eq('student_c',student.Id),gte('applicationDeadline_c',now),lte('applicationDeadline_c',end)),sort:'applicationDeadline_c',desc:false,size:2}):Promise.resolve({rows:[],total:0})]);
  return {items:[...s.rows.map(r=>({Id:r.Id,Name:r.Name,date:r.applicationClosingDate_c,to:`/scholarships/${r.Id}`})),...a.rows.map(r=>({Id:r.Id,Name:r.institution_c?.Name ?? r.Name,date:r.applicationDeadline_c,to:'/admissions'}))].sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,2),total:s.total+a.total};
 },[student?.Id,now,end]);
 const {data:notes,error:notesError,run:refreshNotes}=useFetch(()=>student?rows('counsellingNotes_c',{filter:eq('student_c',student.Id),sort:'sessionDate_c',size:1}):Promise.resolve({rows:[]}),[student?.Id]);
 const count=(completed ?? []).filter(Boolean).length;const percent=count*20;
 const next=MODULES.find((_,i)=>!completed?.[i]);
 const tiles=[['My Assessment','ClipboardList','/assessment',`${count} of 5 modules`],['Career Explorer','Compass','/careers',`${summary?.matches ?? '—'} matches to explore`],['Scholarships','Award','/scholarships','Check potential eligibility'],['Colleges','Building2','/colleges','Government options first'],['Cost Planner','Calculator','/cost-planner','Understand the full cost'],['Admission Tracker','CalendarDays','/admissions',`${deadlineData?.total ?? '—'} upcoming deadlines`]];
 const err=studentError || completionError || summaryError || deadlineError || notesError;
 return <Page title={student?`${student.Name.split(' ')[0]}, take your next step.`:'Your future starts with understanding you.'} subtitle="Know yourself. Explore your options. Spend only after you have compared.">
 <State loading={studentLoading || completionLoading} error={err} retry={()=>{refreshStudent();refreshCompletion();refreshSummary();refreshDeadlines();refreshNotes();}}>
 <Stats items={[['Assessments',profile==='Parent_c'?'Private':`${percent}%`],['Career matches',summary?.matches],['Counsellor',student?.assignedCounsellor_c?.[0]?.User?.Name ? 'Assigned':'Not assigned'],['Next deadline',deadlineData?.items[0]?`${days(deadlineData.items[0].date)} days`:'None upcoming']]}/>
 <Panel className="mt-6 border-l-4 border-l-ring md:p-8"><div className="flex flex-col gap-6 md:flex-row md:items-center">{count>=3?<Ring percent={percent}/>:<ApperIcon name="Route" className="h-20 w-20 text-primary"/>}<div className="flex-1"><Pill tone="success">Your decision, supported by evidence</Pill><h2 className="mt-4 font-heading text-2xl md:text-3xl">{student?(count>=3?'You are building a clearer picture.':'Know yourself before you decide.'):'Begin your journey.'}</h2><p className="mt-3 max-w-xl text-muted-foreground">{next?`Next: ${next}. Complete at your own pace; you can save and return.`:'Your five modules are saved. Explore multiple pathways and discuss the evidence with your counsellor.'}</p><div className="mt-5"><ActionLink to={student?(next?'/assessment':'/careers'):'/profile'}>{student?(next?'Continue assessment':'Explore career pathways'):'Start with your academic profile'}</ActionLink></div></div></div>{count<3 && <div className="mt-6 grid gap-2 md:grid-cols-5">{MODULES.map((m,i)=><div key={m} className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm"><ApperIcon name={completed?.[i]?'CircleCheck':'Circle'} className="h-4 w-4 shrink-0 text-primary"/>{m}</div>)}</div>}</Panel>
 <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">{tiles.map(([label,icon,to,detail])=><Link key={to} to={to} className="group rounded-xl border border-border bg-card p-5 shadow-xs transition-colors duration-[var(--transition-fast)] hover:border-ring hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"><div className="mb-5 flex items-center justify-between"><ApperIcon name={icon} className="h-6 w-6 text-primary"/><ApperIcon name="ArrowUpRight" className="h-4 w-4 text-muted-foreground"/></div><h3 className="font-semibold">{label}</h3><p className="mt-1 text-sm text-muted-foreground">{detail}</p></Link>)}</div>
 {notes?.rows[0] && <Panel className="mt-6"><h2 className="font-heading text-xl">Your counsellor’s next steps</h2><p className="mt-3 text-muted-foreground">{notes.rows[0].observations_c}</p><div className="mt-4"><ActionLink to="/report" secondary>View decision report</ActionLink></div></Panel>}
 <div className="mt-6"><Caveat/></div>
 </State>
 {(deadlineData?.items ?? []).length>0 && <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] mt-6 flex overflow-x-auto rounded-xl border border-warning-border bg-warning-muted p-3 shadow-sm md:bottom-4"><span className="mr-4 flex shrink-0 items-center gap-2 text-sm font-semibold text-warning"><ApperIcon name="CalendarClock" className="h-4 w-4"/>Coming up</span>{deadlineData.items.map(d=><Link key={d.Id} to={d.to} className="mr-3 flex min-h-11 shrink-0 items-center gap-3 rounded-lg border border-warning-border px-3 text-sm hover:bg-card focus-visible:ring-2 focus-visible:ring-ring">{d.Name}<Pill tone="warning">{days(d.date)} days · {date(d.date)}</Pill></Link>)}</div>}
 </Page>;
}