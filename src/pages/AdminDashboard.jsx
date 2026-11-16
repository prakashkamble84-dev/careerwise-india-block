import { useFetch } from '@/hooks/useFetch';
import { useProfile } from '@/hooks/useProfile';
import { getProfileMeta } from '@/services/userPermissions';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Page, Panel, State, Stats, ActionLink } from '@/components/careerwise/Surface';
import { metrics, countBucket, eq, and, gte, lte } from '@/components/careerwise/data';
export const route={path:'/admin',layout:'owner',access:"['Admin_c','SuperAdmin_c'].includes(profile)"};
export const nav={label:'Admin Dashboard',icon:'BarChart3',profiles:['Admin_c','SuperAdmin_c'],order:10};
export default function AdminDashboard(){
 const {profile}=useProfile();
 const {data,loading,error,run:refreshDashboard}=useFetch(async()=>{
  const dates=Array.from({length:7},(_,i)=>{const d=new Date();d.setUTCDate(d.getUTCDate()-6+i);return d.toISOString().slice(0,10);});
  const [students,assessments,scholarships,institutions,queue]=await Promise.all([
   metrics('studentProfiles_c',[countBucket('total'),...dates.map((d,i)=>countBucket(`day${i}`,and(gte('CreatedOn',`${d}T00:00:00Z`),lte('CreatedOn',`${d}T23:59:59Z`))))]),
   metrics('assessmentResults_c',[countBucket('total')]),
   metrics('scholarships_c',[countBucket('total'),countBucket('verified',eq('verificationStatus_c','Verified'))]),
   metrics('institutions_c',[countBucket('total'),countBucket('verified',eq('verificationStatus_c','Verified'))]),
   metrics('verificationQueue_c',[countBucket('pending',eq('verificationStatus_c','Pending')),countBucket('more',eq('verificationStatus_c','Needs More Info'))])
  ]);
  return {students,assessments,scholarships,institutions,queue,activity:dates.map((d,i)=>({date:d.slice(5),registrations:students[`day${i}`]}))};
 },[]);
 return <Page title="Platform overview" subtitle="Keep education information current, traceable and human-verified." action={<ActionLink to="/admin/verification">Review verification queue</ActionLink>}><State loading={loading} error={error} retry={refreshDashboard}><Stats items={[[ 'Student profiles',data?.students.total],['Assessment modules saved',data?.assessments.total],['Scholarships',data?.scholarships.total],['Institutions',data?.institutions.total]]}/><div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]"><Panel><h2 className="font-heading text-2xl">New profiles · last seven days</h2><p className="mt-2 text-sm text-muted-foreground">Aggregate activity only. No individual student responses appear here.</p><div className="mt-5 h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={data?.activity ?? []}><XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12}/><YAxis allowDecimals={false} stroke="var(--muted-foreground)" fontSize={12}/><Tooltip contentStyle={{background:'var(--popover)',borderColor:'var(--border)',color:'var(--foreground)'}}/><Line type="monotone" dataKey="registrations" stroke="var(--chart-1)" strokeWidth={3}/></LineChart></ResponsiveContainer></div></Panel><Panel className="border-l-4 border-l-ring"><h2 className="font-heading text-2xl">Data quality desk</h2><div className="mt-5 space-y-4">{[['Pending review',data?.queue.pending],['Needs more information',data?.queue.more],['Verified scholarships',data?.scholarships.verified],['Verified institutions',data?.institutions.verified]].map(([l,v])=><div key={l} className="flex justify-between border-b border-border pb-3 text-sm"><span>{l}</span><strong>{v ?? '—'}</strong></div>)}</div><div className="mt-5"><ActionLink to="/admin/verification" secondary>Open review desk</ActionLink></div></Panel></div>{getProfileMeta(profile)?.canManageTeam && <Panel className="mt-6"><h2 className="font-heading text-xl">Platform members</h2><p className="my-3 text-muted-foreground">Provision school accounts and invite qualified counsellors through the platform’s member tools.</p><ActionLink to="/settings?tab=team" secondary>Manage team and members</ActionLink></Panel>}</State></Page>;
}