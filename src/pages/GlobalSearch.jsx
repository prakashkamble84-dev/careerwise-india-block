import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '@/hooks/useFetch';
import { Input } from '@/components/ui/input';
import { Page, Panel, State, Pill, ActionLink } from '@/components/careerwise/Surface';
import { rows, contains } from '@/components/careerwise/data';
import { money } from '@/components/careerwise/model';
export const route={path:'/search',layout:'owner',access:'authenticated'};
export const nav={label:'Search',icon:'Search',profiles:null,order:70};
export default function GlobalSearch(){
 const [query,setQuery]=useState('');const [term,setTerm]=useState('');
 useEffect(()=>{const t=setTimeout(()=>setTerm(query),250);return()=>clearTimeout(t);},[query]);
 const {data,loading,error,run:refreshSearch}=useFetch(async()=>{
  if(!term.trim())return [];
  return Promise.all([['Careers','careers_c','/careers'],['Courses','courses_c','/careers'],['Institutions','institutions_c','/colleges'],['Scholarships','scholarships_c','/scholarships']].map(async([label,table,path])=>({label,path,...await rows(table,{filter:contains('Name',term),size:3})})));
 },[term]);
 return <Page title="Search CareerWise India" subtitle="Find careers, education routes, institutions and scholarships in one place."><Panel><label htmlFor="global-search" className="text-sm font-semibold">What would you like to explore?</label><Input id="global-search" className="mt-3 min-h-14 bg-background text-lg" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search careers, courses, colleges, scholarships…"/></Panel>{!term?<Panel><p className="mb-4 text-muted-foreground">Search the India-only catalogue, or start with a category.</p><div className="flex flex-wrap gap-3"><ActionLink to="/careers" secondary>Careers</ActionLink><ActionLink to="/colleges" secondary>Colleges</ActionLink><ActionLink to="/scholarships" secondary>Scholarships</ActionLink></div></Panel>:<State loading={loading} error={error} retry={refreshSearch} empty={data && data.every(g=>!g.rows.length)?`No results found for “${term}”. Try different keywords.`:false}><div className="space-y-6">{(data ?? []).filter(g=>g.rows.length).map(g=><Panel key={g.label}><div className="flex items-center justify-between gap-3"><h2 className="font-heading text-2xl">{g.label}</h2><Link to={`${g.path}?q=${encodeURIComponent(term)}`} className="min-h-11 py-3 text-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring">Show all {g.total} results →</Link></div>{g.rows.map(r=><Link key={r.Id} to={g.label==='Courses'?`/careers/${r.career_c?.Id}`:`${g.path}/${r.Id}`} className="mt-3 flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4 hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"><span className="font-semibold">{r.Name}</span><div className="flex flex-wrap gap-2"><Pill>{r.careerDomain_c ?? r.pathwayType_c ?? r.fundingType_c ?? r.providerType_c}</Pill>{(r.amountPerYear_c ?? r.annualFees_c ?? r.approximateFees_c)!==undefined && <span className="text-sm text-muted-foreground">{money(r.amountPerYear_c ?? r.annualFees_c ?? r.approximateFees_c)}</span>}</div></Link>)}</Panel>)}</div></State>}</Page>;
}