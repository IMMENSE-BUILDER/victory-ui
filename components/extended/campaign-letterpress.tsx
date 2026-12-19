"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Campaign letterpress";
const railColor = "bg-chart-2";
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
function BadgeList({ items, empty = "No items yet." }: { items:string[]; empty?:string }) {
  return items.length ? <ul className="flex min-w-0 flex-wrap gap-1.5">{items.map(item=><li key={item} className="max-w-full break-words rounded-md border border-separator-border px-2 py-1 text-caption-2-semibold">{item}</li>)}</ul> : <p className="text-caption-1-medium text-text-secondary">{empty}</p>;
}

export function CampaignLinkComposer() {
  const [base,B]=useState("https://example.com/launch"); const [source,S]=useState("newsletter");const [name,N]=useState("spring-studio"); let result="";try{const url=new URL(base);if(["https:","http:"].includes(url.protocol)&&name.trim()){url.searchParams.set("utm_campaign",name.trim());url.searchParams.set("utm_source",source);url.searchParams.set("utm_medium",source==="newsletter"?"email":"social");result=url.toString();}}catch{}
  return (
    <Frame title="Campaign Link Composer" number="01">
      <Textbox label="Landing URL" value={base} set={B}/><Textbox label="Campaign name" value={name} set={N}/><Choose label="Source" items={["newsletter","community","feed"]} value={source} onChange={S}/><Readout>{result?<bdi dir="ltr">{result}</bdi>:"Enter an HTTP(S) landing URL and campaign name."}</Readout>
    </Frame>
  );
}

export function WelcomeSequenceCadence() {
  const [gap,G]=useState(2);const [weekends,W]=useState(false);const offsets=[0,gap,2*gap].map(n=>weekends?n:Math.floor(n/5)*7+n%5);const labels=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  return (
    <Frame title="Welcome Sequence Cadence" number="02">
      <Dial label="Wait between emails" unit=" days" value={gap} max={7} min={1} onChange={G}/><Tick label="Count Saturday and Sunday" yes={weekends} change={W}/><ol className="grid gap-2">{["Welcome","First project","A next step"].map((x,i)=><li key={x} className="flex flex-wrap justify-between gap-2 border-b border-separator-border pb-1 text-body-2-medium"><span>{x}</span><span>{labels[offsets[i]%7]} · day {offsets[i]+1}</span></li>)}</ol><Readout>Example sequence starts Monday. No email is sent.</Readout>
    </Frame>
  );
}

export function SubjectLineProof() {
  const [line,L]=useState("Meet your new studio workspace");const [device,D]=useState("Compact inbox");const cap=device==="Compact inbox"?34:60; const chars=Array.from(line);
  return (
    <Frame title="Subject Line Proof" number="03">
      <Textbox label="Subject line" value={line} set={L}/><Choose label="Inbox measure" items={["Compact inbox","Full inbox"]} value={device} onChange={D}/><div className="rounded-xl border border-separator-border p-3"><p className="text-caption-2-semibold text-text-secondary">Studio Dispatch</p><p className="break-words text-body-2-semibold">{chars.length?chars.slice(0,cap).join("")+(chars.length>cap?"…":""):"(No subject)"}</p></div><Readout>{chars.length} characters · {chars.length>cap?chars.length-cap+" beyond this preview":cap-chars.length+" characters of preview space left"}.</Readout>
    </Frame>
  );
}

export function ChannelMixAllocator() {
  const [mail,M]=useState(35);const [social,S]=useState(25);const rest=100-mail-social;
  return (
    <Frame title="Channel Mix Allocator" number="04">
      <Dial label="Newsletter share" unit="%" value={mail} max={Math.min(95,100-social)} onChange={M}/><Dial label="Social share" unit="%" value={social} max={Math.min(95,100-mail)} onChange={S}/><div className="flex h-6 overflow-hidden rounded-lg" aria-hidden><span className="bg-chart-1" style={{width:mail+"%"}}/><span className="bg-chart-2" style={{width:social+"%"}}/><span className="bg-chart-3" style={{width:rest+"%"}}/></div><Readout>Newsletter {mail}% · Social {social}% · Community {rest}%. Always totals 100%.</Readout>
    </Frame>
  );
}

export function AudienceSuppressionSheet() {
  const lists:Record<string,string[]>={Readers:["Aya","Ben","Chen"],Attendees:["Ben","Devi","Eli"],Trialists:["Chen","Faye"]}; const [on,S]=useState(["Readers","Attendees"]);const [exclude,E]=useState(true);const recent=["Ben","Eli"];const hits=on.flatMap(k=>lists[k]);const distinct=[...new Set(hits)];const final=distinct.filter(n=>!exclude||!recent.includes(n));
  return (
    <Frame title="Audience Suppression Sheet" number="05">
      <Choices title="Include audiences" items={Object.keys(lists)} chosen={on} change={S}/><Tick label="Suppress contacts reached this week" yes={exclude} change={E}/><BadgeList items={final} empty="No eligible contacts in this selection."/><Readout>{hits.length-distinct.length} overlaps removed · {distinct.length-final.length} suppressed · {final.length} eligible.</Readout>
    </Frame>
  );
}

export function AttributionSplitDesk() {
  const path=["Newsletter","Editorial","Referral"];const [model,M]=useState("Linear");const weights=model==="Linear"?[1/3,1/3,1/3]:model==="First touch"?[1,0,0]:[0,0,1];
  return (
    <Frame title="Attribution Split Desk" number="06">
      <Choose label="Attribution method" items={["First touch","Linear","Last touch"]} value={model} onChange={M}/><ol className="grid gap-2">{path.map((p,i)=><li key={p}><Strip label={p+" · "+(weights[i]===1/3?"⅓":String(weights[i]))+" conversion"} n={weights[i]*100}/></li>)}</ol><Readout>One conversion, {model.toLowerCase()} credit. Changing the model never changes the conversion count.</Readout>
    </Frame>
  );
}

export function LaunchHoldbackPlanner() {
  const [audience,A]=useState("1,200"); const [pct,P]=useState(10);const size=Number(audience.replace(",",""));const hold=Math.round(size*pct/100);
  return (
    <Frame title="Launch Holdback Planner" number="07">
      <Choose label="Audience size" items={["600","1,200","2,500"]} value={audience} onChange={A}/><Dial label="Holdback group" unit="%" min={5} max={30} step={5} value={pct} onChange={P}/><Facts data={[["Campaign group",(size-hold).toLocaleString("en-US")],["Control group",hold.toLocaleString("en-US")]]}/><Readout>{pct}% held back for comparison. No audience is contacted.</Readout>
    </Frame>
  );
}

export function EditorialCampaignWindow() {
  const days=["Mon","Tue","Wed","Thu","Fri"]; const [d,D]=useState("Tue");const [slots,S]=useState<Record<string,string>>({Tue:"Quarterly digest",Thu:"Studio migration guide"}); const [name,N]=useState("Summer field notes");const [mine,M]=useState<string[]>([]);
  return (
    <Frame title="Editorial Campaign Window" number="08">
      <Choose label="Release day" items={days} value={d} onChange={D}/><Textbox label="Working title" value={name} set={N}/><Readout>{slots[d]?d+" is occupied: "+slots[d]:d+" has an open release slot."}</Readout><div className="flex flex-wrap gap-2"><Action disabled={!!slots[d]||!name.trim()} run={()=>{S({...slots,[d]:name.trim()});M([...mine,d])}}>Reserve slot</Action><Action secondary disabled={!mine.includes(d)} run={()=>{const next={...slots};delete next[d];S(next);M(mine.filter(x=>x!==d))}}>Release mine</Action></div>
    </Frame>
  );
}

export const CAMPAIGN_LETTERPRESS_SECTION: ExtendedSection = {
  id: "campaign-letterpress",
  title: "Campaign Letterpress",
  blurb: "Campaign decisions, from tagged links to suppression and attribution.",
  file: "campaign-letterpress.tsx",
  entries: [
    { name: "Campaign Link Composer", description: "Validate a landing-page URL and preview source, medium and campaign query parameters.", Demo: CampaignLinkComposer },
    { name: "Welcome Sequence Cadence", description: "Change the wait between onboarding messages and see the send days recalculate.", Demo: WelcomeSequenceCadence },
    { name: "Subject Line Proof", description: "Write and compare an email subject against compact and full-width inbox budgets.", Demo: SubjectLineProof },
    { name: "Channel Mix Allocator", description: "Set two campaign channel allocations and reserve the unassigned percentage for community.", Demo: ChannelMixAllocator },
    { name: "Audience Suppression Sheet", description: "Exclude contacts already reached through joined lists and deduplicate the resulting audience.", Demo: AudienceSuppressionSheet },
    { name: "Attribution Split Desk", description: "Allocate a single conversion across touchpoints using first, last or linear credit.", Demo: AttributionSplitDesk },
    { name: "Launch Holdback Planner", description: "Size a control group with an exact participant count before releasing a campaign.", Demo: LaunchHoldbackPlanner },
    { name: "Editorial Campaign Window", description: "Choose a release slot and surface overlapping launches before reserving it in the demo.", Demo: EditorialCampaignWindow },
  ],
};
