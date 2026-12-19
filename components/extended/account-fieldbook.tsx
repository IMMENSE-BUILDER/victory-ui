"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Account fieldbook";
const railColor = "bg-chart-1";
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
function Dial({ label, value, onChange, min = 0, max = 100, step = 1, unit = "" }: { label: string; value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number; unit?: string }) {
  return <Slider label={label + ": " + value + unit} thumbLabel={label} value={value} onChange={onChange} minValue={min} maxValue={max} step={step} showTooltip={false} />;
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

function BadgeList({items}:{items:string[]}) {
  return <ul className="flex flex-wrap gap-1.5">{items.map(x=><li key={x} className="rounded-md border border-separator-border px-2 py-1 text-caption-2-semibold">{x}</li>)}</ul>;
}

export function DiscoveryQuestionLadder() {
  const rows = [["Context","What is the team trying to change this quarter?"],["Friction","Where does the current process break down?"],["Evidence","How will you know the change worked?"]]; const [i,set]=useState(0); const [answers,setAnswers]=useState(["","",""]);
  return (
    <Frame title="Discovery Question Ladder" number="01">
      <p className="text-caption-2-semibold uppercase text-text-secondary">{rows[i][0]} · Prompt {i+1} of {rows.length}</p><blockquote className="border-s-2 border-accent-600 ps-3 text-body-medium">{rows[i][1]}</blockquote><Textbox label="Discovery note" value={answers[i]} set={v=>setAnswers(answers.map((x,n)=>n===i?v:x))} /><div className="flex flex-wrap gap-2"><Action secondary disabled={!i} run={()=>set(i-1)}>Previous</Action><Action disabled={i===rows.length-1 || !answers[i].trim()} run={()=>set(i+1)}>Next question</Action></div><Readout>{answers.filter(x=>x.trim()).length} of 3 notes captured locally.</Readout>
    </Frame>
  );
}

export function AccountContactCoverage() {
  const people:Record<string,string[]>={Sponsor:["Mina","Omar"],Evaluator:["Leena","Rohan"],Operator:["Alex","Tess"]}; const [role,R]=useState("Sponsor"); const [assigned,S]=useState<Record<string,string>>({Sponsor:"Mina"}); const gaps=Object.keys(people).filter(k=>!assigned[k]);
  return (
    <Frame title="Account Contact Coverage" number="02">
      <Choose label="Buying role" items={Object.keys(people)} value={role} onChange={R}/><p className="text-caption-1-semibold">Contact for {role.toLowerCase()}</p><Choose label="Contact assignment" items={["Unassigned",...people[role]]} value={assigned[role]||"Unassigned"} onChange={v=>S({...assigned,[role]:v==="Unassigned"?"":v})}/><Facts data={Object.keys(people).map((k):[string,string]=>[k,assigned[k]||"Open"])} /><Readout>{gaps.length ? "Uncovered: "+gaps.join(", ") : "All three roles are covered."}</Readout>
    </Frame>
  );
}

export function OpportunityStageGate() {
  const gates=[["Named problem","Known owner"],["Pilot scope","Success metric"],["Mutual decision date","Named approver"]]; const [i,I]=useState(0); const [checks,C]=useState<string[]>([]);
  return (
    <Frame title="Opportunity Stage Gate" number="03">
      {i<3 ? <><Choices title={["Qualification","Pilot","Decision"][i]} items={gates[i]} chosen={checks} change={C}/><Strip label={checks.length+" of 2 requirements"} n={50*checks.length}/><Action disabled={checks.length!==2} run={()=>{I(i+1);C([])}}>{i===2?"Complete review":"Advance stage"}</Action></> : <><Readout>All three gates passed. The account is ready for a handoff.</Readout><Action secondary run={()=>{I(0);C([])}}>Start another review</Action></>}
    </Frame>
  );
}

export function DealProbabilityNotebook() {
  const values:Record<string,number>={"Pilot":12000,"Studio":38000,"Network":72000}; const [deal,D]=useState("Studio"); const [probs,P]=useState<Record<string,number>>({Pilot:25,Studio:50,Network:15}); const sum=Object.keys(values).reduce((s,k)=>s+values[k]*probs[k]/100,0); const usd=(n:number)=>"$"+Math.round(n).toLocaleString("en-US");
  return (
    <Frame title="Deal Probability Notebook" number="04">
      <Choose label="Opportunity" items={Object.keys(values)} value={deal} onChange={D}/><Dial label="Working probability" min={0} max={100} step={5} unit="%" value={probs[deal]} onChange={v=>P({...probs,[deal]:v})}/><Facts data={[["Deal face value",usd(values[deal])],["Weighted value",usd(values[deal]*probs[deal]/100)]]}/><Readout>Weighted pipeline for all three deals: {usd(sum)}.</Readout>
    </Frame>
  );
}

export function SalesObjectionRehearsal() {
  const deck=[["Implementation effort","Which integration takes the most time today?"],["Switching cost","Which part would you keep unchanged in a pilot?"],["Team adoption","Who would need to try this before rollout?"]]; const [i,I]=useState(0); const [show,S]=useState(false); const [used,U]=useState<number[]>([]);
  return (
    <Frame title="Sales Objection Rehearsal" number="05">
      <p className="text-caption-2-semibold uppercase text-text-secondary">Buyer concern · {i+1}/3</p><p className="text-title-2-medium">{deck[i][0]}</p>{show&&<Readout>{deck[i][1]}</Readout>}<div className="flex flex-wrap gap-2"><Action run={()=>S(!show)}>{show?"Hide follow-up":"Reveal follow-up"}</Action><Action secondary disabled={!show} run={()=>{U([...new Set([...used,i])]);I((i+1)%3);S(false)}}>Rehearsed · Next</Action></div><Strip label={used.length+" of 3 distinct concerns rehearsed"} n={used.length*100/3}/>
    </Frame>
  );
}

export function PilotExitCriteria() {
  const [target,T]=useState(70);const [actual,A]=useState(52); const delta=actual-target;
  return (
    <Frame title="Pilot Exit Criteria" number="06">
      <Dial label="Target adoption" unit="%" value={target} min={10} step={5} onChange={T}/><Dial label="Observed adoption" unit="%" value={actual} onChange={A}/><Strip label={"Observed: "+actual+"%"} n={actual}/><Readout>{delta>=0?"Pilot target met by "+delta+" percentage points.":"Extend the pilot: "+(-delta)+" percentage points short."}</Readout>
    </Frame>
  );
}

export function TerritoryRotationDesk() {
  const names=["Adi","Bo","Cam"];const [online,O]=useState<string[]>(["Adi","Bo"]);const [cursor,C]=useState(0);const [log,L]=useState<string[]>([]);const order=names.map((_,n)=>(cursor+n)%names.length);const next=order.find(i=>online.includes(names[i]));
  return (
    <Frame title="Territory Rotation Desk" number="07">
      <Choices title="Available partners" items={names} chosen={online} change={O}/><Readout>{next===undefined?"No available partner. Enable someone to route a request.":"Next request → "+names[next]}</Readout><Action disabled={next===undefined} run={()=>{if(next!==undefined){L([...log,names[next]].slice(-4));C((next+1)%names.length)}}}>Assign demo request</Action><p className="text-caption-2-semibold text-text-secondary">Recent handoffs: {log.length?log.join(" → "):"None yet"}</p>
    </Frame>
  );
}

export function TerritoryOverlapResolver() {
  const claims:Record<string,string[]> = {"Linden Books":["Retail desk","North region"],"Aster Press":["Publishing desk","North region"],"Orbit Bindery":["North region"]};
  const [account,A]=useState("Linden Books");
  const [owner,O]=useState<Record<string,string>>({});
  const candidates=claims[account];
  const resolved=Object.keys(claims).filter(k=>claims[k].length===1||owner[k]);
  return <Frame title="Territory Overlap Resolver" number="08">
    <Choose label="Account with territory claims" items={Object.keys(claims)} value={account} onChange={A}/>
    <p className="text-caption-1-semibold">{candidates.length===1?"Single territory claim":"Competing territory claims"}</p>
    {candidates.length===1?<BadgeList items={candidates}/>:<Choose label="Desk that owns the account" items={candidates} value={owner[account]||""} onChange={v=>O({...owner,[account]:v})}/>}
    <Facts data={[["Resolved accounts",resolved.length+"/3"],["Current owner",owner[account]||(candidates.length===1?candidates[0]:"Needs decision")]]}/>
    <Readout>{resolved.length===3?"No overlapping claims remain.":"Unresolved: "+Object.keys(claims).filter(k=>!resolved.includes(k)).join(", ")}</Readout>
  </Frame>;
}

export function AccountPromiseTransfer() {
  const promises=["Confirm rollout pilot","Arrange admin training","Share adoption playbook"];
  const [owners,O]=useState(["Sales","Sales","Success"]);
  const [selected,S]=useState<string[]>([]);
  const eligible=promises.filter((_,i)=>owners[i]==="Sales");
  const [undo,U]=useState<string[]|null>(null);
  return <Frame title="Account Promise Transfer" number="09">
    {eligible.length?<Choices title="Select commitments still owned by Sales" items={eligible} chosen={selected} change={S}/>:<p className="text-body-2-medium">Sales has no outstanding commitments.</p>}
    <div className="flex flex-wrap gap-2"><Action disabled={!selected.length} run={()=>{U([...owners]);O(owners.map((old,i)=>selected.includes(promises[i])?"Success":old));S([])}}>Transfer to Success</Action><Action secondary disabled={!undo} run={()=>{if(undo){O(undo);S([]);U(null)}}}>Undo transfer</Action></div>
    <p className="text-caption-2-semibold uppercase text-text-secondary">Success now owns</p><BadgeList items={promises.filter((_,i)=>owners[i]==="Success")}/><Readout>{eligible.length} of 3 commitments still assigned to Sales.</Readout>
  </Frame>;
}

export const ACCOUNT_FIELDBOOK_SECTION: ExtendedSection = {
  id: "account-fieldbook",
  title: "Account Fieldbook",
  blurb: "Nine working pages for discovery, deal planning, and handoffs.",
  file: "account-fieldbook.tsx",
  entries: [
    { name: "Discovery Question Ladder", description: "Pull the next open discovery question from a three-stage conversation.", Demo: DiscoveryQuestionLadder },
    { name: "Account Contact Coverage", description: "Map identified stakeholders to three required buying roles and reveal coverage gaps.", Demo: AccountContactCoverage },
    { name: "Opportunity Stage Gate", description: "Advance a deal only after the two discovery requirements are recorded.", Demo: OpportunityStageGate },
    { name: "Deal Probability Notebook", description: "Adjust an opportunity's probability and compare weighted pipeline against its face value.", Demo: DealProbabilityNotebook },
    { name: "Sales Objection Rehearsal", description: "Draw a buyer concern, reveal a targeted follow-up and track rehearsed prompts.", Demo: SalesObjectionRehearsal },
    { name: "Pilot Exit Criteria", description: "Define a pilot target, enter observed adoption and judge whether to extend the evaluation.", Demo: PilotExitCriteria },
    { name: "Territory Rotation Desk", description: "Assign the next demo request by round robin while skipping unavailable account partners.", Demo: TerritoryRotationDesk },
    { name: "Territory Overlap Resolver", description: "Resolve overlapping account ownership claims and surface only the accounts still disputed.", Demo: TerritoryOverlapResolver },
    { name: "Account Promise Transfer", description: "Move selected customer commitments from Sales to Success and undo an accidental transfer.", Demo: AccountPromiseTransfer },
  ],
};
