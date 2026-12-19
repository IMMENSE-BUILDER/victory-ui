"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Customer desk";
const railColor = "bg-chart-3";
function Frame({ title, number, children }: { title: string; number: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid w-full min-w-0 max-w-sm gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-text-primary shadow-card">
      <header className="grid gap-1 border-b border-separator-border pb-2">
        <div className="flex items-center justify-between gap-2 text-caption-2-semibold uppercase tracking-wider text-text-secondary">
          <span className="inline-flex items-center gap-2"><span aria-hidden className={cx("h-2 w-2 rounded-sm", railColor)} />{mark}</span><span className="tabular-nums">{number}</span>
        </div>
        <h3 className="text-title-3-semibold">{title}</h3>
      </header>
      {children}
    </section>
  );
}
function Choose({ label, items, value, onChange }: { label: string; items: string[]; value: string; onChange: (value: string) => void }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
    {items.map(item => <Button key={item} size="xs" variant="secondary" aria-pressed={item === value} onClick={() => onChange(item)} className={cx(item === value && "ring-1 ring-border-focus-ring")}>{item}</Button>)}
  </div>;
}
function Readout({ children }: { children: ReactNode }) {
  return <div role="status" className="min-w-0 break-words rounded-xl bg-background-secondary-default px-3 py-2 text-caption-1-medium text-text-secondary">{children}</div>;
}
function Facts({ data }: { data: [string,string | number][] }) {
  return <dl className="grid min-w-0 grid-cols-2 gap-2">{data.map(([label,value]) => <div key={label} className="grid min-w-0 gap-1 rounded-xl border border-separator-border p-2"><dt className="text-caption-2-semibold text-text-secondary">{label}</dt><dd className="break-words text-body-2-semibold tabular-nums">{value}</dd></div>)}</dl>;
}
function Strip({ label, n, color = railColor }: { label: string; n: number; color?: string }) {
  return <div className="grid gap-1"><span className="text-caption-2-semibold text-text-secondary">{label}</span><div aria-hidden className="h-2 overflow-hidden rounded-full bg-background-tertiary-default"><div className={cx("h-full rounded-full",color)} style={{width: Math.min(100,Math.max(0,n)) + "%"}} /></div></div>;
}
function Action({ children, run, disabled = false, secondary = false }: { children: ReactNode; run: () => void; disabled?: boolean; secondary?: boolean }) {
  return <Button variant={secondary ? "secondary" : "primary"} size="small" disabled={disabled} onClick={run}>{children}</Button>;
}
function Tick({ label, yes, change }: { label: string; yes: boolean; change: (b: boolean) => void }) {
  return <Checkbox size="sm" isSelected={yes} onChange={change}>{label}</Checkbox>;
}
function Choices({ title, items, chosen, change }: { title: string; items: string[]; chosen: string[]; change: (items:string[])=>void }) {
  return <fieldset className="grid min-w-0 gap-2"><legend className="mb-2 text-caption-1-semibold">{title}</legend>{items.map(item => <Tick key={item} label={item} yes={chosen.includes(item)} change={yes=>change(yes?[...chosen,item]:chosen.filter(x=>x!==item))} />)}</fieldset>;
}
function Textbox({ label, value, set, hint }: { label: string; value: string; set:(s:string)=>void; hint?:string }) {
  return <Input label={label} value={value} onChange={set} hint={hint} />;
}
function BadgeList({ items, empty = "No items yet." }: { items:string[]; empty?:string }) {
  return items.length ? <ul className="flex min-w-0 flex-wrap gap-1.5">{items.map(item=><li key={item} className="max-w-full break-words rounded-md border border-separator-border px-2 py-1 text-caption-2-semibold">{item}</li>)}</ul> : <p className="text-caption-1-medium text-text-secondary">{empty}</p>;
}
function NumberLine({ values, unit = "", selected = -1 }: { values:number[]; unit?:string; selected?:number }) {
  const top=Math.max(...values,1);
  return <div aria-label={"Series: " + values.map(v=>v+unit).join(", ")} role="img" className="flex h-16 items-end gap-1 rounded-lg bg-background-secondary-default p-2">
    {values.map((value,i)=><span key={i} className={cx("min-w-0 flex-1 rounded-t-sm",i===selected ? "bg-chart-2" : railColor)} style={{height: Math.max(2,100*value/top)+"%"}} />)}
  </div>;
}

export function ActivationCohortLens() {
  const cohorts:Record<string,number[]>={"Week 14":[40,32,18],"Week 15":[52,39,26],"Week 16":[36,21,15]};const [week,W]=useState("Week 14");const data=cohorts[week];
  return (
    <Frame title="Activation Cohort Lens" number="01">
      <Choose label="Signup cohort" items={Object.keys(cohorts)} value={week} onChange={W}/>{["Joined","First project","Invited a teammate"].map((x,i)=><Strip key={x} label={x+" · "+data[i]+"/"+data[0]} n={100*data[i]/data[0]}/>)}<Readout>{Math.round(100*data[2]/data[0])}% reached the shared-work milestone.</Readout>
    </Frame>
  );
}

export function SuccessPlanCheckpoint() {
  const items=["Agree on success metric","Run a pilot workspace","Review results together"];const [done,D]=useState<string[]>([items[0]]);const left=items.filter(n=>!done.includes(n));
  return (
    <Frame title="Success Plan Checkpoint" number="02">
      <Choices title="North Studio · adoption plan" items={items} chosen={done} change={D}/><Strip label={done.length+" of 3 complete"} n={100*done.length/3}/><Readout>{left.length?"Next unfinished milestone: "+left[0]:"Plan complete. Reopen any milestone to revisit it."}</Readout>
    </Frame>
  );
}

export function AccountPulseDelta() {
  const series:Record<string,[number,number]>={"Active members":[18,24],"Shared projects":[12,10],"Weekly visits":[96,144]};const [m,M]=useState("Active members");const [a,b]=series[m];const diff=b-a;
  return (
    <Frame title="Account Pulse Delta" number="03">
      <Choose label="Activity metric" items={Object.keys(series)} value={m} onChange={M}/><NumberLine values={[a,b]} selected={1}/><Facts data={[["Previous month",a],["Current month",b]]}/><Readout>{diff>0?"+":""}{diff} {m.toLowerCase()} · {Math.abs(Math.round(diff*100/a))}% {diff>=0?"increase":"decrease"}.</Readout>
    </Frame>
  );
}

export function ReviewCallTopicBallot() {
  const topics=["Training","Reporting","Integrations"];const [v,V]=useState([1,0,0]);const used=v.reduce((a,b)=>a+b,0);const top=Math.max(...v);
  return (
    <Frame title="Review Call Topic Ballot" number="04">
      <div className="grid gap-2">{topics.map((t,i)=><div key={t} className="flex flex-wrap items-center justify-between gap-1 border-b border-separator-border pb-1"><span className="text-body-2-medium">{t} · {v[i]}</span><div className="flex gap-1"><Button size="xs" variant="secondary" aria-label={"Remove vote for "+t} disabled={!v[i]} onClick={()=>V(v.map((n,j)=>j===i?n-1:n))}>−</Button><Button size="xs" variant="secondary" aria-label={"Add vote for "+t} disabled={used>=3} onClick={()=>V(v.map((n,j)=>j===i?n+1:n))}>+</Button></div></div>)}</div><Readout>{3-used} votes left · {top?"Leading: "+topics.filter((_,i)=>v[i]===top).join(" / "):"No votes cast"}</Readout>
    </Frame>
  );
}

export function TrainingSeatRoster() {
  const [seats,S]=useState(["Mei","Ari"]);const [wait,W]=useState<string[]>([]);const [name,N]=useState("");const taken=[...seats,...wait].some(s=>s.toLowerCase()===name.trim().toLowerCase());
  return (
    <Frame title="Training Seat Roster" number="05">
      <Textbox label="Learner name" value={name} set={N}/><Action disabled={!name.trim()||taken} run={()=>{if(seats.length<3)S([...seats,name.trim()]);else W([...wait,name.trim()]);N("")}}>{seats.length<3?"Reserve a seat":"Join waitlist"}</Action><ul className="grid gap-1">{seats.map(s=><li key={s} className="flex flex-wrap items-center justify-between gap-1"><span className="text-body-2-medium">{s}</span><Button size="xs" variant="ghost" aria-label={"Release seat for "+s} onClick={()=>{S([...seats.filter(x=>x!==s),...wait.slice(0,1)]);W(wait.slice(1))}}>Release</Button></li>)}</ul><Readout>{taken?"Already on the roster.":seats.length+"/3 seated"} · {wait.length?"Waiting: "+wait.join(", "):"No waitlist"}</Readout>
    </Frame>
  );
}

export function ExpansionSignalSorter() {
  const rows=[{n:"Design studio",b:8,i:52},{n:"Atlas team",b:4,i:86},{n:"Field group",b:11,i:37}];const [mode,M]=useState("Teams active");const metric=(r:typeof rows[number])=>mode==="Teams active"?r.b:r.i;const sorted=[...rows].sort((a,b)=>metric(b)-metric(a));
  return (
    <Frame title="Expansion Signal Sorter" number="06">
      <Choose label="Rank accounts by" items={["Teams active","Seats used %"]} value={mode} onChange={M}/><ol className="grid gap-2">{sorted.map((r,i)=><li key={r.n} className="flex flex-wrap justify-between gap-2 rounded-xl bg-background-secondary-default p-2 text-body-2-medium"><span>{i+1}. {r.n}</span><span>{metric(r)}{mode==="Teams active"?" teams":"%"}</span></li>)}</ol><Readout>Sorted by {mode.toLowerCase()}. No account is contacted.</Readout>
    </Frame>
  );
}

export function ReferenceConsentLedger() {
  const channels=["Public quote","Reference call","Logo in slide deck"];const [allowed,A]=useState<string[]>([]);const [confirmed,C]=useState<string[]>([]);const change=allowed.slice().sort().join("|")!==confirmed.slice().sort().join("|");
  return (
    <Frame title="Reference Consent Ledger" number="07">
      <Choices title="Morrow Studio · allowed uses" items={channels} chosen={allowed} change={A}/><Action disabled={!change} run={()=>C([...allowed])}>Record permissions</Action><p className="text-caption-2-semibold uppercase text-text-secondary">Recorded locally</p><BadgeList items={confirmed} empty="No reference use recorded."/><Readout>{change?"Unrecorded edits.":"Draft matches the ledger."}</Readout>
    </Frame>
  );
}

export function OfficeHoursSlotBoard() {
  const slots=["10:00","10:30","11:00","11:30"];const [booked,B]=useState<string|null>(null);const [pick,P]=useState("10:30");const reserved="11:00";
  return (
    <Frame title="Office Hours Slot Board" number="08">
      <Choose label="Office-hours time, UTC" items={slots} value={pick} onChange={P}/><Facts data={[["Selected · UTC",pick],["Availability",pick===reserved?"Other booking":pick===booked?"Yours":"Open"]]}/><Action disabled={pick===reserved} run={()=>B(booked===pick?null:pick)}>{pick===booked?"Release my slot":booked?"Move my booking here":"Book this slot"}</Action><Readout>{booked?"Your current slot is "+booked+" UTC.":"You have no office-hours booking."}</Readout>
    </Frame>
  );
}

export const CUSTOMER_MILESTONES_SECTION: ExtendedSection = {
  id: "customer-milestones",
  title: "Customer Milestones",
  blurb: "Small, usable tools for adoption, check-ins, and customer advocacy.",
  file: "customer-milestones.tsx",
  entries: [
    { name: "Activation Cohort Lens", description: "Filter a cohort by signup week and inspect each onboarding milestone's completion.", Demo: ActivationCohortLens },
    { name: "Success Plan Checkpoint", description: "Track an account's milestones and reopen completed work without losing the other milestones.", Demo: SuccessPlanCheckpoint },
    { name: "Account Pulse Delta", description: "Compare this month's account activity with a previous window and switch the quantity being compared.", Demo: AccountPulseDelta },
    { name: "Review Call Topic Ballot", description: "Spend three votes on the next customer-review agenda, reclaim them and resolve ties visibly.", Demo: ReviewCallTopicBallot },
    { name: "Training Seat Roster", description: "Fill a three-seat customer training session, move names to a waitlist and promote the next learner.", Demo: TrainingSeatRoster },
    { name: "Expansion Signal Sorter", description: "Rank account-growth observations by breadth or intensity rather than an opaque aggregate score.", Demo: ExpansionSignalSorter },
    { name: "Reference Consent Ledger", description: "Set explicit customer reference permissions, and withdraw a named channel without affecting the others.", Demo: ReferenceConsentLedger },
    { name: "Office Hours Slot Board", description: "Claim an available office-hours slot or release your own without disturbing another booking.", Demo: OfficeHoursSlotBoard },
  ],
};
