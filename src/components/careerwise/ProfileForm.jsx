import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useProfile } from '@/hooks/useProfile';
import { getFieldAccess, getTableAccess } from '@/services/userPermissions';
import PeoplePicker, { toPeopleWrite } from '@/components/PeoplePicker';
import { Button } from '@/components/ui/button';
import { TextField, SelectField, AreaField, Field, Panel } from './Surface';
import { STATES, LANGUAGES, CLASSES, BOARDS } from './model';
import { write, writable } from './data';
export default function ProfileForm({record,onSaved,budgetOnly=false}) {
 const user=useSelector(s=>s.user.user);const {profile}=useProfile();
 const [form,setForm]=useState(()=>record ? {...record}: {Name:user?.Name ?? '',hostelRequired_c:false,linkedParent_c:[],assignedCounsellor_c:[]});
 const [busy,setBusy]=useState(false);
 const access=getTableAccess(profile,'studentProfiles_c');
 const fields=budgetOnly?['annualBudget_c','totalBudget_c','hostelRequired_c']:['Name','dateOfBirth_c','gender_c','state_c','district_c','city_c','pincode_c','domicileState_c','preferredLanguage_c','currentClass_c','board_c','schoolName_c','overallPercentage_c','class10Percentage_c','class12Percentage_c','academicStrengths_c','academicDifficulties_c','annualBudget_c','totalBudget_c','hostelRequired_c','linkedParent_c','assignedCounsellor_c'];
 const numbers=['overallPercentage_c','class10Percentage_c','class12Percentage_c','annualBudget_c','totalBudget_c'];
 const options={gender_c:['Male','Female','Non-binary','Prefer not to say'],state_c:STATES,domicileState_c:STATES,preferredLanguage_c:LANGUAGES,currentClass_c:CLASSES,board_c:BOARDS};
 const label=k=>k==='Name'?'Student name':k.replace(/_c$/,'').replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase());
 const change=(k,v)=>setForm(f=>({...f,[k]:v}));
 async function save(e) {
  e.preventDefault();setBusy(true);
  const payload=Object.fromEntries(fields.filter(k=>form[k]!==undefined).map(k=>[k,numbers.includes(k)?(form[k]===''?null:Number(form[k])):['linkedParent_c','assignedCounsellor_c'].includes(k)?toPeopleWrite(form[k] ?? []):form[k]]));
  if(record)payload.Id=record.Id;
  await write('studentProfiles_c',record?'update':'create',writable(profile,'studentProfiles_c',payload),onSaved);
  setBusy(false);
 }
 return <Panel><form onSubmit={save} className="space-y-6"><div className="grid gap-5 md:grid-cols-2">{fields.map(k=>{
  const a=getFieldAccess(profile,'studentProfiles_c',k);if(a.hidden)return null;
  const disabled=a.readOnly || (record?!access.canUpdate:!access.canCreate) || (['linkedParent_c','assignedCounsellor_c'].includes(k) && !['Admin_c','SuperAdmin_c'].includes(profile));
  if(k==='hostelRequired_c')return <Field key={k} label="Accommodation"><label className="mt-2 flex min-h-11 items-center gap-3 font-normal"><input type="checkbox" checked={Boolean(form[k])} disabled={disabled} onChange={e=>change(k,e.target.checked)} className="h-5 w-5 accent-primary"/>Hostel required</label></Field>;
  if(['linkedParent_c','assignedCounsellor_c'].includes(k))return <Field key={k} label={label(k)}><div className="mt-2"><PeoplePicker value={form[k] ?? []} onChange={v=>change(k,v)} multiple={false} disabled={disabled}/></div></Field>;
  if(options[k])return <SelectField key={k} label={label(k)} value={form[k]} options={options[k]} onChange={v=>change(k,v)} disabled={disabled} required={['state_c','currentClass_c','board_c'].includes(k)}/>;
  if(k.includes('Strengths') || k.includes('Difficulties'))return <AreaField key={k} label={label(k)} value={form[k]} onChange={v=>change(k,v)} disabled={disabled}/>;
  return <TextField key={k} label={label(k)} value={form[k]} type={k==='dateOfBirth_c'?'date':numbers.includes(k)?'number':'text'} min={numbers.includes(k)?0:undefined} max={k.includes('Percentage')?100:undefined} onChange={v=>change(k,v)} disabled={disabled} required={['Name','dateOfBirth_c'].includes(k)}/>;
 })}</div><p className="text-sm text-muted-foreground">Marks are one input, not a career verdict. Parent and counsellor links are managed by your administrator to protect student privacy.</p>{(record?access.canUpdate:access.canCreate) && <Button disabled={busy} className="min-h-11 px-6">{busy?'Saving…':budgetOnly?'Save family budget':'Save profile'}</Button>}</form></Panel>;
}