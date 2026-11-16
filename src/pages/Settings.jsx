import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useProfile } from '@/hooks/useProfile';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { toast } from 'sonner';
import ThemeToggle from '@/components/ThemeToggle';
import { getProfileMeta } from '@/services/userPermissions';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import TeamMembers from '@/components/careerwise/TeamMembers';
import { Page, Panel, State, TabsBar, SelectField, Notice } from '@/components/careerwise/Surface';
import { LANGUAGES } from '@/components/careerwise/model';
import { useStudent, rows, eq, downloadJson } from '@/components/careerwise/data';
export const route={path:'/settings',layout:'owner',access:'authenticated'};
const PREFS=['preferredTheme_c','defaultLanguage_c','emailNotifications_c','scholarshipAlerts_c','admissionAlerts_c','assessmentReminders_c'];
const STUDENT_CHILD_TABLES=['assessmentResults_c','careerMatches_c','costPlans_c','scholarshipApplications_c','admissionTrackers_c'];
const NOTIFICATIONS=[['emailNotifications_c','Email notifications'],['scholarshipAlerts_c','Scholarship deadline alerts'],['admissionAlerts_c','Admission deadline alerts'],['assessmentReminders_c','Assessment reminders']];
export default function Settings(){
 const user=useSelector(s=>s.user.user);const {profile}=useProfile();const manager=getProfileMeta(profile)?.canManageTeam;const [params]=useSearchParams();
 const [tab,setTab]=useState(params.get('tab')==='team' && manager?'Team and Members':'Account');const [form,setForm]=useState({});const [busy,setBusy]=useState(false);
 const uid=user?.userId ?? user?.Id;
 const navigate=useNavigate();
 const {data:student}=useStudent();
 const {data,loading,error,run:refreshPreferences}=useFetch(async()=>{
  const r=await sdk.admin.fetch('user',{pagingInfo:{limit:1,offset:0},fields:PREFS.map(Name=>({field:{Name}})),where:[{FieldName:'Id',Operator:'EqualTo',Values:[uid],Include:true}]});
  if(r.success===false)throw new Error(r.message || 'Unable to load preferences');
  return r.data?.[0] ?? {};
 },[uid]);
 useEffect(()=>setForm(data ?? {}),[data]);
 async function save(payload){
  setBusy(true);
  try{
   const r=await sdk.admin.update('user',{Id:uid,...payload});
   if(r.messages?.length){toast.error(r.messages[0]);console.error(`User preferences update failed: ${r.messages.join('; ')}`);}
   else if(r.success===false){toast.error(r.message || 'Unable to save preferences');console.error(`User preferences update failed: ${r.message || 'Unknown error'}`);}
   else {toast.success('Preferences saved');await refreshPreferences();}
  }catch(e){toast.error(e.message);console.error(`User preferences update failed: ${e.message}`);}
  setBusy(false);
 }
 async function exportData(){
  if(!student || profile!=='Student_c')return;
  try{const result=await rows('assessmentResults_c',{filter:eq('student_c',student.Id),size:200});downloadJson('my-careerwise-data.json',{profile:student,assessments:result.rows});toast.success('Data exported');}catch(e){toast.error(e.message);console.error(`Data export failed: ${e.message}`);}
 }
 async function deleteStudentData(){
  if(!student?.Id || profile!=='Student_c')return;
  setBusy(true);
  try{
   for(const table of STUDENT_CHILD_TABLES){
    const ids=(await rows(table,{filter:eq('student_c',student.Id),size:200,fields:['Id']})).rows.map(r=>r.Id);
    if(ids.length){const r=await sdk.table(table).remove(ids);if(r.messages?.length)throw new Error(r.messages[0]);}
   }
   const removed=await sdk.table('studentProfiles_c').remove(student.Id);
   if(removed.messages?.length)throw new Error(removed.messages[0]);
   toast.success('Your saved student data was deleted');
   navigate('/profile');
  }catch(e){toast.error(e.message || 'Unable to delete saved data');console.error(`Student data deletion failed: ${e.message || 'Unknown error'}`);}
  setBusy(false);
 }
const tabs=['Account','Notifications','Privacy and Data',...(manager?['Team and Members']:[]),'About'];
 return <Page title="Settings" subtitle="Control your preferences and understand how your information is used."><TabsBar tabs={tabs} value={tab} onChange={setTab}/><State loading={loading} error={error} retry={refreshPreferences}>
 {tab==='Account' && <Panel className="max-w-3xl"><h2 className="font-heading text-2xl">Account preferences</h2><div className="my-5 rounded-lg bg-muted p-4"><p className="font-semibold">{user?.Name ?? `${user?.FirstName ?? ''} ${user?.LastName ?? ''}`}</p><p className="text-sm text-muted-foreground">{user?.Email ?? user?.emailAddress}</p></div><div className="space-y-5"><SelectField label="Preferred language" value={form.defaultLanguage_c} options={LANGUAGES} onChange={v=>setForm(f=>({...f,defaultLanguage_c:v}))}/><SelectField label="Saved theme preference" value={form.preferredTheme_c} options={['Light','Dark','System']} onChange={v=>setForm(f=>({...f,preferredTheme_c:v}))}/><div className="space-y-2"><p className="text-sm font-semibold">Current appearance</p><ThemeToggle/></div><p className="text-sm text-muted-foreground">Language preference is saved; this release’s interface is in English. Use the appearance control to change the current theme.</p><Button className="min-h-11" disabled={busy} onClick={()=>save({defaultLanguage_c:form.defaultLanguage_c || 'English',preferredTheme_c:form.preferredTheme_c || 'System'})}>Save changes</Button></div></Panel>}
 {tab==='Notifications' && <Panel className="max-w-3xl"><h2 className="font-heading text-2xl">Notification preferences</h2><p className="mt-3 text-sm text-muted-foreground">Preferences are saved. External email, SMS and WhatsApp delivery are not connected.</p>{NOTIFICATIONS.map(([k,l])=><label key={k} className="mt-4 flex min-h-14 items-center justify-between gap-4 border-b border-border pb-4"><span>{l}</span><input type="checkbox" className="h-6 w-6 accent-primary" disabled={busy} checked={Boolean(form[k])} onChange={e=>{const v=e.target.checked;setForm(f=>({...f,[k]:v}));save({[k]:v});}}/></label>)}</Panel>}
 {tab==='Privacy and Data' && <Panel className="max-w-3xl"><h2 className="font-heading text-2xl">Your information, your choice</h2><p className="mt-4 leading-relaxed text-muted-foreground">Assessment answers are private to the student and authorized counsellor. Linked parents see shared planning information and finalized reports, not raw student answers. School accounts cannot access individual profiles without a defined school relationship.</p>{profile==='Student_c' && <Button variant="outline" className="mt-5 min-h-11" disabled={!student} onClick={exportData}>Export my profile and assessments</Button>}{profile==='Student_c' && <div className="mt-6 space-y-3"><p className="text-sm text-muted-foreground">Deleting removes your student profile, assessment results, career matches, cost plans, scholarship applications and admission trackers. Counsellor notes are kept by the counselling record and are not deleted here.</p><AlertDialog><AlertDialogTrigger asChild><Button variant="destructive" className="min-h-11" disabled={!student || busy}>Delete my saved student data</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete saved student data?</AlertDialogTitle><AlertDialogDescription>This permanently removes your saved student data listed above. It cannot be undone. Export a copy first if you need one.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={deleteStudentData}>Delete permanently</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div>}<div className="mt-6"><Notice>Account closure and consent history are not available in this app. Contact your platform administrator to close your account.</Notice></div></Panel>}
 {tab==='Team and Members' && manager && <TeamMembers/>}
 {tab==='About' && <Panel className="max-w-3xl"><h2 className="font-heading text-2xl">CareerWiseIndiaAI · MVP</h2><p className="mt-4 text-muted-foreground">Decide First. Then Spend. This release provides saved profiles, assessments, exploration, counselling, education planning and human review. No live AI or government-data connection is claimed.</p><div className="mt-5 space-y-3">{[['National Scholarship Portal','https://scholarships.gov.in/'],['UGC','https://www.ugc.gov.in/'],['AICTE','https://www.aicte-india.org/'],['Skill India Digital','https://www.skillindiadigital.gov.in/']].map(([l,url])=><a key={url} href={url} target="_blank" rel="noreferrer" className="block min-h-11 rounded-lg border border-border p-3 text-primary hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring">{l} ↗</a>)}</div><p className="mt-5 text-sm text-muted-foreground">Final eligibility, admission and scholarship decisions belong to the relevant institutions and providers. Do not share government-portal passwords here.</p></Panel>}
 </State></Page>;
}