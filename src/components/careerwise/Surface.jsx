import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import ApperIcon from '@/components/ApperIcon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { caveat, sampleNotice, date } from './model';
export const control = 'min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-[border-color] duration-[var(--transition-fast)]';
export function Page({title,subtitle,action,children}) {
 return <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 md:px-8 md:py-8"><header className="flex flex-wrap items-start justify-between gap-4"><div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">CareerWise India · Decide first</p><h1 className="font-heading text-3xl font-medium tracking-tight md:text-4xl">{title}</h1>{subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>}</div>{action}</header><Notice>{sampleNotice}</Notice>{children}</div>;
}
export function Panel({children,className}) {return <section className={cn('rounded-xl border border-border bg-card p-5 shadow-xs md:p-6',className)}>{children}</section>;}
export function Notice({children}) {return <div className="flex gap-3 rounded-lg border border-warning-border bg-warning-muted px-4 py-3 text-sm text-warning"><ApperIcon name="Info" className="mt-0.5 h-4 w-4 shrink-0"/><p>{children}</p></div>;}
export function Pill({children,tone='neutral'}) {return <span className={cn('inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold',tone==='success'?'border-success-border bg-success-muted text-success':tone==='warning'?'border-warning-border bg-warning-muted text-warning':'border-border bg-muted text-muted-foreground')}>{children}</span>;}
export function Field({label,children}) {return <div className="space-y-2"><label className="block text-sm font-semibold">{label}{children}</label></div>;}
export function SelectField({label,value,onChange,options,disabled,placeholder='Select an option',required=false}) {
 return <Field label={label}><select aria-label={label} required={required} disabled={disabled} className={cn(control,'mt-2')} value={value ?? ''} onChange={e=>onChange(e.target.value)}><option value="">{placeholder}</option>{options.map(o=><option key={o} value={o}>{o}</option>)}</select></Field>;
}
export function TextField({label,value,onChange,type='text',disabled,required,min,max}) {
 return <Field label={label}><Input aria-label={label} className="mt-2 min-h-11 bg-card text-base" type={type} value={value ?? ''} onChange={e=>onChange(e.target.value)} disabled={disabled} required={required} min={min} max={max}/></Field>;
}
export function AreaField({label,value,onChange,disabled}) {return <Field label={label}><textarea aria-label={label} className={cn(control,'mt-2 min-h-28')} value={value ?? ''} onChange={e=>onChange(e.target.value)} disabled={disabled}/></Field>;}
export function ActionLink({to,children,secondary=false}) {return <Link to={to} className={cn('inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',secondary?'border border-border bg-card hover:bg-muted':'bg-primary text-primary-foreground hover:bg-primary/90')}>{children}<ApperIcon name="ArrowRight" className="h-4 w-4"/></Link>;}
export function State({loading,error,empty,retry,children,action}) {
 if(loading) return <div className="grid gap-4 md:grid-cols-2">{[0,1,2,3].map(x=><Skeleton key={x} className="h-44 rounded-xl bg-muted"/>)}</div>;
 if(error) return <Panel><div className="flex items-center gap-3 text-destructive"><ApperIcon name="CircleAlert"/><p>{error.message}</p></div><Button variant="outline" className="mt-4 min-h-11" onClick={retry}>Try again</Button></Panel>;
 if(empty) return <Panel className="py-12 text-center"><ApperIcon name="Compass" className="mx-auto mb-4 h-10 w-10 text-primary"/><p className="mb-5 text-muted-foreground">{empty}</p>{action}</Panel>;
 return children;
}
export function Stats({items}) {return <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{items.map(([label,value])=><div key={label} className="rounded-lg border border-border bg-card px-4 py-4"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p><p className="mt-2 font-heading text-2xl">{value ?? '—'}</p></div>)}</div>;}
export function Ring({percent=0}) {
 const p=Math.min(100,Math.max(0,percent));
 return <div className="relative h-24 w-24 shrink-0 md:h-40 md:w-40"><svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={`${p}% assessment completion`}><circle cx="60" cy="60" r="50" fill="none" stroke="var(--muted)" strokeWidth="8"/><circle cx="60" cy="60" r="50" fill="none" stroke="var(--chart-2)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${p*3.14159} 314.159`}/></svg><span className="absolute inset-0 flex items-center justify-center font-heading text-2xl md:text-4xl">{p}%</span></div>;
}
export function Evidence({record,title,action}) {
 const [open,setOpen]=useState(false); const reduced=useReducedMotion();
 return <Panel className="border-l-4 border-l-ring"><div className="flex flex-wrap items-start justify-between gap-3"><h3 className="font-heading text-xl">{title ?? record.career_c?.Name ?? record.Name}</h3>{record.alignmentLevel_c && <Pill tone={record.alignmentLevel_c==='Strong Alignment'?'success':'warning'}>{record.alignmentLevel_c}</Pill>}</div><p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{open?record.evidenceSummary_c:String(record.evidenceSummary_c ?? '').split('\n')[0]}</p><div className="mt-4 flex flex-wrap gap-3"><Button variant="outline" className="min-h-11 bg-card" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Hide evidence':'Show evidence'}<ApperIcon name={open?'ChevronUp':'ChevronDown'} className="ml-2 h-4 w-4"/></Button>{action}</div>{open && <div className="mt-5 border-t border-border pt-4"><div className="flex flex-wrap gap-2">{['Academic','Aptitude','Interest','Skill'].map((s,i)=><motion.span key={s} initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:0.18,delay:reduced?0:i*0.06}} className="rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">{s} · review evidence</motion.span>)}</div><p className="mt-4 text-sm"><strong>Still to verify: </strong>{record.missingInformation_c || 'Discuss suitability, eligibility and costs with your counsellor.'}</p></div>}</Panel>;
}
export function Caveat() {return <p className="text-sm leading-relaxed text-muted-foreground">{caveat}</p>;}
export function Source({record}) {
 const url=record.officialSource_c || record.officialWebsite_c;
 return <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-3 text-xs text-muted-foreground"><span>Last verified: {date(record.lastVerifiedDate_c)}</span><Pill tone={record.verificationStatus_c==='Verified'?'success':'warning'}>{record.verificationStatus_c ?? 'Needs Verification'}</Pill>{/^https?:\/\//.test(url ?? '') && <a href={url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Check source portal ↗</a>}</div>;
}
export function TabsBar({tabs,value,onChange}) {return <div className="flex overflow-x-auto rounded-lg border border-border bg-card p-1">{tabs.map(t=><button type="button" key={t} aria-pressed={value===t} onClick={()=>onChange(t)} className={cn('min-h-11 shrink-0 rounded-md px-4 text-sm transition-colors duration-[var(--transition-fast)] focus-visible:ring-2 focus-visible:ring-ring',value===t?'bg-secondary font-bold text-secondary-foreground':'text-muted-foreground hover:bg-muted')}>{t}</button>)}</div>;}