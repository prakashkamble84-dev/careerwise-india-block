import { sdk } from '@/services/sdk';
import { useFetch } from '@/hooks/useFetch';
import { useProfile } from '@/hooks/useProfile';
import { FIELDS, MODULES } from './model';
import { getFieldAccess } from '@/services/userPermissions';
import { toast } from 'sonner';
export const { eq, ne, contains, and, or, isIn, hasValue, gte, lte, relativeMatch } = window.ApperSDK.CoreSDK;
export async function rows(table,{filter,page=1,size=25,sort='CreatedOn',desc=true,fields=FIELDS[table]}={}) {
 let q=sdk.table(table).select(fields);
 if(filter) q=q.where(filter);
 q=desc?q.orderByDesc(sort):q.orderBy(sort);
 const r=await q.page(page,size).fetch();
 if(!r.success) throw new Error(r.message || 'Unable to load records');
 return {rows:r.data ?? [],total:r.total ?? 0,hasMore:r.hasMore};
}
export function useStudent(id) {
 return useFetch(async()=> {
  if(id) {const r=await sdk.table('studentProfiles_c').select(FIELDS.studentProfiles_c).get(id); return r.data ?? null;}
  return (await rows('studentProfiles_c',{size:1})).rows[0] ?? null;
 },[id]);
}
export function useRows(table,filter,deps=[],options={}) {
 return useFetch(()=>rows(table,{...options,filter}),[table,...deps]);
}
export async function metrics(table,buckets) {
 const r=await sdk.table(table).select([{field:'Id'}]).aggregate(buckets).limit(1).fetch();
 if(!r.success) throw new Error(r.message || 'Unable to load summary');
 return Object.fromEntries(buckets.map(({id})=>{
  const b=r.aggregators?.find(x=>x.id===id);
  return [id,b?.data?.count ?? b?.count ?? b?.value ?? 0];
 }));
}
export const countBucket=(id,where)=>({id,fields:[{field:'Id',fn:'Count',alias:'count'}],...(where?{where}:{})});
export const sumBucket=(id,field,where,fn='Sum')=>({id,fields:[{field,fn,alias:'count'}],...(where?{where}:{})});
export async function write(table,method,payload,onCommitted) {
 try {
  const r=await sdk.table(table)[method](payload);
  if(r.messages.length) {toast.error(r.messages[0]);console.error(`${table} ${method} failed: ${r.messages.join('; ')}`);}
  if(r.partial) toast.warning('Some changes saved. Review the failed items before retrying.');
  if(r.data.length) {if(!r.messages.length) toast.success('Changes saved');await onCommitted?.(r.data);}
  return r.data.length > 0 && !r.messages.length;
 } catch(e) {toast.error(e.message || 'Unable to save changes');console.error(`${table} ${method} failed: ${e.message || 'Unknown error'}`);return false;}
}
export function writable(profile,table,payload) {
 return Object.fromEntries(Object.entries(payload).filter(([k])=>k==='Id' || (!getFieldAccess(profile,table,k).hidden && !getFieldAccess(profile,table,k).readOnly)));
}
export function useCompletion(studentId) {
 const { profile }=useProfile();
 return useFetch(async()=>{
  if(!studentId || profile==='Parent_c') return null;
  const values=await metrics('assessmentResults_c',MODULES.map((m,i)=>countBucket(`m${i}`,and(eq('student_c',studentId),eq('assessmentType_c',m),hasValue('completedOn_c')))));
  return MODULES.map((_,i)=>values[`m${i}`]>0);
 },[studentId,profile]);
}
export function downloadJson(name,value) {
 const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);
}