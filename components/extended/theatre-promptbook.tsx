"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Theatre promptbook";
const railColor = "bg-chart-5";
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
function Action({ children, run, disabled = false, secondary = false }: { children: ReactNode; run: () => void; disabled?: boolean; secondary?: boolean }) {
  return <Button variant={secondary ? "secondary" : "primary"} size="small" disabled={disabled} onClick={run}>{children}</Button>;
}
function Tick({ label, yes, change }: { label: string; yes: boolean; change: (b: boolean) => void }) {
  return <Checkbox size="sm" isSelected={yes} onChange={change}>{label}</Checkbox>;
}

export function StandbyAndGoDrill() {
  const cues=["LX 12 · Blue wash","SND 04 · Station bed","LX 13 · Reading pool"];const [i,I]=useState(0);const [armed,A]=useState(false);
  return (
    <Frame title="Standby and Go Drill" number="01">
      <p className="text-caption-2-semibold uppercase text-text-secondary">Rehearsal cue {Math.min(i+1,3)} / 3</p><p className="text-title-3-semibold">{cues[i]||"End of sequence"}</p><div className="flex flex-wrap gap-2">{i<3?<><Action secondary disabled={armed} run={()=>A(true)}>Stand by</Action><Action disabled={!armed} run={()=>{I(i+1);A(false)}}>Go</Action></>:<Action run={()=>{I(0);A(false)}}>Reset rehearsal</Action>}</div><Readout>{i===3?"Three cues called locally.":armed?"Standing by. Go is enabled.":"Not standing by. No cue can fire."} No equipment is connected.</Readout>
    </Frame>
  );
}

export function LineCoverRehearsal() {
  const sides=["Take the last lantern to the pier.","The tide will turn before dawn.","Keep my place in the ledger."];const [i,I]=useState(0);const [n,N]=useState(0);const words=sides[i].split(" ");
  return (
    <Frame title="Line Cover Rehearsal" number="02">
      <p className="text-caption-2-semibold text-text-secondary">FERRY KEEPER · SIDE {i+1}</p><blockquote aria-live="polite" className="min-h-14 rounded-xl bg-background-secondary-default p-3 text-body-medium">{n?words.slice(0,n).join(" "):"Line covered"}{n>0&&n<words.length?" …":""}</blockquote><div className="flex flex-wrap gap-2"><Action disabled={n===words.length} run={()=>N(n+1)}>Give one word</Action><Action secondary disabled={n===words.length} run={()=>N(words.length)}>Reveal line</Action><Action secondary run={()=>{I((i+1)%sides.length);N(0)}}>Next side</Action></div><Readout>{n} of {words.length} words revealed.</Readout>
    </Frame>
  );
}

export function QuickChangeMargin() {
  const [window,W]=useState(65);const [walk,T]=useState(12);const [costume,C]=useState("Coat and hat");const times:Record<string,number>={"Coat and hat":32,"Dress and shoes":55,"Apron":14};const slack=window-walk-times[costume];
  return (
    <Frame title="Quick Change Margin" number="03">
      <Choose label="Costume change" items={Object.keys(times)} value={costume} onChange={C}/><Dial label="Offstage window" min={20} max={120} unit=" s" value={window} onChange={W}/><Dial label="Travel to wardrobe" min={0} max={30} unit=" s" value={walk} onChange={T}/><Facts data={[["Change estimate",times[costume]+" s"],["Margin",slack+" s"]]}/><Readout>{slack<0?"Transition exceeds the window by "+(-slack)+" seconds.":slack===0?"Exact fit, no buffer.":"Rehearsal estimate leaves "+slack+" seconds spare."}</Readout>
    </Frame>
  );
}

export function SightlinePillarStudy() {
  const seatX:Record<string,number>={Left:23,Center:90,Right:157};const [seat,S]=useState("Left");const [mark,M]=useState("Right");const x1=seatX[seat],x2=seatX[mark];const ax=x2-x1,ay=-66;const t=Math.max(0,Math.min(1,((78-x1)*ax+(47-80)*ay)/(ax*ax+ay*ay)));const obstructed=Math.hypot(x1+t*ax-78,80+t*ay-47)<=9;
  return (
    <Frame title="Sightline Pillar Study" number="04">
      <svg viewBox="0 0 180 96" role="img" aria-label={obstructed?"Sightline intersects pillar":"Sightline clears pillar"} className="h-24 w-full rounded-xl bg-background-secondary-default"><path d="M10 14H170" className="stroke-text-tertiary"/><line x1={x1} y1="80" x2={x2} y2="14" className="stroke-chart-1-active" strokeWidth="2"/><circle cx="78" cy="47" r="9" className="fill-chart-3"/><circle cx={x1} cy="80" r="4" className="fill-text-primary"/><circle cx={x2} cy="14" r="4" className="fill-chart-2"/></svg><p className="text-caption-2-semibold">Audience seat</p><Choose label="Audience seat" items={Object.keys(seatX)} value={seat} onChange={S}/><p className="text-caption-2-semibold">Stage mark</p><Choose label="Stage mark" items={Object.keys(seatX)} value={mark} onChange={M}/><Readout>{obstructed?"Modeled sightline crosses the pillar.":"Pillar does not interrupt this sightline."} Top-down diagram, not venue certification.</Readout>
    </Frame>
  );
}

export function PropPresetTurnaround() {
  const scenes:Record<string,string[]>={"Office":["Ledger","Pen tray","Chair"],"Landing":["Chair","Lantern","Rope coil"],"Studio":["Lantern","Easel","Ledger"]};const [a,A]=useState("Office");const [b,B]=useState("Landing");const old=scenes[a],next=scenes[b];
  return (
    <Frame title="Prop Preset Turnaround" number="05">
      <p className="text-caption-2-semibold">Current scene</p><Choose label="Current scene" items={Object.keys(scenes)} value={a} onChange={A}/><p className="text-caption-2-semibold">Incoming scene</p><Choose label="Incoming scene" items={Object.keys(scenes)} value={b} onChange={B}/><dl className="grid gap-2">{[["Strike",old.filter(x=>!next.includes(x))],["Carry",old.filter(x=>next.includes(x))],["Set",next.filter(x=>!old.includes(x))]].map(([k,list])=><div key={String(k)} className="grid grid-cols-4 gap-2"><dt className="text-caption-2-semibold">{String(k)}</dt><dd className="col-span-3 text-caption-1-medium">{(list as string[]).join(", ")||"None"}</dd></div>)}</dl><Readout>{a===b?"Same scene: all props carry.":"Changeover: "+a+" → "+b+"."}</Readout>
    </Frame>
  );
}

export function CastMicHandoffMatrix() {
  const roles=["Keeper","Visitor","Porter"];const packs=["Unassigned","A","B","C"];const [role,R]=useState("Visitor");const [map,M]=useState<Record<string,string>>({Keeper:"A",Visitor:"B",Porter:"Unassigned"});const clashes=packs.slice(1).filter(p=>Object.values(map).filter(x=>x===p).length>1);const spare=packs.slice(1).filter(p=>!Object.values(map).includes(p));
  return (
    <Frame title="Cast Mic Handoff Matrix" number="06">
      <Choose label="Cast role" items={roles} value={role} onChange={R}/><Choose label="Receiver pack" items={packs} value={map[role]} onChange={p=>M({...map,[role]:p})}/><Facts data={roles.map((r):[string,string]=>[r,map[r]])}/><Readout>{clashes.length?"Double-booked packs: "+clashes.join(", "):"No pack collisions."} Spare: {spare.join(", ")||"none"}.</Readout>
    </Frame>
  );
}

export function CurtainCallPairing() {
  const cast=["Ari","Jules","Mei","Noor","Tess"];const [lead,L]=useState("Mei");const [reverse,R]=useState(false);const rest=cast.filter(x=>x!==lead);if(reverse)rest.reverse();const lineup=[[rest[0],rest[3]],[rest[1],rest[2]],[lead]];
  return (
    <Frame title="Curtain Call Pairing" number="07">
      <Choose label="Final solo bow" items={cast} value={lead} onChange={L}/><Tick label="Swap wing assignments" yes={reverse} change={R}/><ol className="grid gap-2">{lineup.map((g,i)=><li key={i} className="grid grid-cols-3 gap-2 rounded-lg border border-separator-border p-2 text-caption-1-medium"><strong>Bow {i+1}</strong><span>{g[0]}</span><span>{g[1]||"Center"}</span></li>)}</ol><Readout>Two paired bows, followed by {lead} at center.</Readout>
    </Frame>
  );
}

export function RehearsalCallOverlap() {
  const casts:Record<string,string[]>={"Station":["Ari","Kiran"],"Night desk":["Mei","Ari"],"Ferry":["Noor","Mei"]};const [a,A]=useState("Station");const [b,B]=useState("Night desk");const [delay,D]=useState(15);const common=casts[a].filter(n=>casts[b].includes(n));
  return (
    <Frame title="Rehearsal Call Overlap" number="08">
      <Choose label="First call, thirty minutes" items={Object.keys(casts)} value={a} onChange={A}/><Choose label="Second call, thirty minutes" items={Object.keys(casts)} value={b} onChange={B}/><Dial label="Second call starts after first" min={0} max={60} step={5} unit=" min" value={delay} onChange={D}/><Facts data={[["Concurrent minutes",Math.max(0,30-delay)],["Shared performers",common.join(", ")||"None"]]}/><Readout>{delay<30&&common.length?"Conflict: "+common.join(", ")+" needed in both scenes.":"Both calls can run without a cast overlap."}</Readout>
    </Frame>
  );
}

export function ScenicFlatTruckFit() {
  const flat:Record<string,[number,number]>={"Window flat":[95,170],"Door flat":[82,195],"Canvas panel":[140,75]};const [pick,P]=useState("Window flat");const [turn,T]=useState(false);const dims=flat[pick];const w=turn?dims[1]:dims[0],h=turn?dims[0]:dims[1];const fits=w<=150&&h<=183;
  return (
    <Frame title="Scenic Flat Truck Fit" number="09">
      <Choose label="Scenic unit" items={Object.keys(flat)} value={pick} onChange={P}/><Tick label="Quarter-turn flat" yes={turn} change={T}/><svg viewBox="0 0 220 216" role="img" aria-label={"Opening 150 by 183 cm; flat "+w+" by "+h+" cm"} className="h-24 w-full"><rect x="13" y="13" width="150" height="183" className="fill-background-secondary-default stroke-text-tertiary"/><rect x="13" y="13" width={w} height={h} fill="none" className="stroke-chart-2-active" strokeWidth="4"/></svg><Readout>{w} × {h} cm against a 150 × 183 cm opening: {fits?"fits in a straight-on orientation.":"does not fit in this orientation."}</Readout>
    </Frame>
  );
}

export function StageDirectionTranslator() {
  const [side,S]=useState("Stage left");const [depth,D]=useState("Downstage");const [view,V]=useState("Audience");const actorX=side==="Stage left"?24:side==="Stage right"?156:90;const actorY=depth==="Downstage"?20:depth==="Upstage"?78:49;const x=view==="Actor"?actorX:180-actorX,y=view==="Actor"?actorY:98-actorY;
  return (
    <Frame title="Stage Direction Translator" number="10">
      <Choose label="Stage horizontal" items={["Stage left","Center","Stage right"]} value={side} onChange={S}/><Choose label="Stage depth" items={["Upstage","Midstage","Downstage"]} value={depth} onChange={D}/><svg viewBox="0 0 180 98" role="img" aria-label={side+", "+depth+", viewed from "+view} className="h-24 w-full rounded-xl bg-background-secondary-default"><path d="M60 0V98M120 0V98M0 33H180M0 65H180" className="stroke-separator-border" fill="none"/><circle cx={x} cy={y} r="6" className="fill-chart-2-active"/></svg><Choose label="View from" items={["Audience","Actor"]} value={view} onChange={V}/><Readout>Blocking note: {depth.toLowerCase()}, {side.toLowerCase()}. View changes do not rewrite the note.</Readout>
    </Frame>
  );
}

export const THEATRE_PROMPTBOOK_SECTION: ExtendedSection = {
  id: "theatre-promptbook",
  title: "Theatre Promptbook",
  blurb: "Local rehearsal tools for cues, backstage handoffs, casting, and stage geometry.",
  file: "theatre-promptbook.tsx",
  entries: [
    { name: "Standby and Go Drill", description: "Stand by a named cue, fire it in rehearsal order, and prevent accidental double calls.", Demo: StandbyAndGoDrill },
    { name: "Line Cover Rehearsal", description: "Reveal a line word by word as a prompt, uncover the whole line, or practice a different passage.", Demo: LineCoverRehearsal },
    { name: "Quick Change Margin", description: "Test a wardrobe transition against actor travel and change time, and read the exact spare seconds.", Demo: QuickChangeMargin },
    { name: "Sightline Pillar Study", description: "Choose an audience seat and a stage mark to see whether the modeled pillar intersects the sightline.", Demo: SightlinePillarStudy },
    { name: "Prop Preset Turnaround", description: "Compare adjacent scene prop presets and split a scene change into strike, carry and set actions.", Demo: PropPresetTurnaround },
    { name: "Cast Mic Handoff Matrix", description: "Assign a receiver to each stage role and surface collisions and spare packs in the scene.", Demo: CastMicHandoffMatrix },
    { name: "Curtain Call Pairing", description: "Pair ensemble members from opposite wings and reserve one final center bow for a chosen lead.", Demo: CurtainCallPairing },
    { name: "Rehearsal Call Overlap", description: "Choose two scenes and test whether cast members are double-booked at an adjustable call offset.", Demo: RehearsalCallOverlap },
    { name: "Scenic Flat Truck Fit", description: "Quarter-turn a scenic flat and test its width and height independently against a truck opening.", Demo: ScenicFlatTruckFit },
    { name: "Stage Direction Translator", description: "Place a mark from an actor's perspective and flip the diagram to the audience view without changing the blocking note.", Demo: StageDirectionTranslator },
  ],
};
