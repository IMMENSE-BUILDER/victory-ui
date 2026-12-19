"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Textile loft";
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

export function WarpEndCounter() {
  const [inch,I]=useState(12);const [epi,E]=useState(18);const [edge,G]=useState(true);const body=inch*epi;
  return (
    <Frame title="Warp End Counter" number="01">
      <Dial label="Width in reed" min={4} max={36} unit=" in" value={inch} onChange={I}/><Dial label="Ends per inch" min={4} max={36} value={epi} onChange={E}/><Tick label="Add two floating selvedges" yes={edge} change={G}/><Facts data={[["Body ends",body],["Total ends",body+(edge?2:0)]]}/><Readout>{inch} in × {epi} EPI{edge?" + 2 selvedges":""}.</Readout>
    </Frame>
  );
}

export function WeaveDrawdownDraft() {
  const [lift,L]=useState([true,false,false,true]);
  return (
    <Frame title="Weave Drawdown Draft" number="02">
      <div role="group" aria-label="Draft tie-up" className="grid grid-cols-2 gap-1">{lift.map((v,i)=><Button key={i} size="xs" variant="secondary" aria-label={"Pick "+(Math.floor(i/2)+1)+", end "+(i%2+1)} aria-pressed={v} onClick={()=>L(lift.map((p,j)=>i===j?!p:p))}>{Math.floor(i/2)+1}.{i%2+1} · {v?"warp":"weft"}</Button>)}</div><svg viewBox="0 0 96 64" role="img" aria-label="Weave drawdown: six horizontal and four vertical repeats" className="h-20 w-full rounded-lg bg-background-secondary-default">{Array.from({length:96},(_,i)=>{const x=i%12,y=Math.floor(i/12),up=lift[(y%2)*2+x%2];return <rect key={i} x={8*x+(up?2:0)} y={8*y+(up?0:2)} width={up?4:8} height={up?8:4} className={up?"fill-chart-1-active":"fill-chart-3"}/>})}</svg><Readout>{lift.filter(Boolean).length} of four intersections carry warp on top.</Readout>
    </Frame>
  );
}

export function LoomShuttleAlternator() {
  const pattern=["Indigo","Indigo","Flax","Flax","Flax"];const [logged,L]=useState<string[]>([]);const next=pattern[logged.length%5];
  return (
    <Frame title="Loom Shuttle Alternator" number="03">
      <p className="text-caption-2-semibold text-text-secondary">REPEAT · 2 INDIGO / 3 FLAX</p><div role="img" aria-label={"Next pick: "+next} className="flex gap-1">{pattern.map((x,i)=><span key={i} className={cx("h-6 flex-1 rounded-sm",x==="Flax"?"bg-chart-3":"bg-chart-1",i===logged.length%5&&"ring-2 ring-border-focus-ring")}/>)}</div><div className="flex flex-wrap gap-2"><Action run={()=>L([...logged,next])}>Log {next} pick</Action><Action secondary disabled={!logged.length} run={()=>L(logged.slice(0,-1))}>Unpick last</Action></div><Readout>{logged.length} picks · {Math.floor(logged.length/5)} full repeats · next shuttle {next}.</Readout>
    </Frame>
  );
}

export function SymmetricStripeDraft() {
  const [center,C]=useState("Single center");const [reverse,R]=useState(false);const seed=reverse?["Ink","Ochre","Linen"]:["Linen","Ochre","Ink"];const order=[...seed,...(center==="Single center"?seed.slice(0,-1):seed).reverse()];const tones:Record<string,string>={Linen:"bg-chart-3",Ochre:"bg-chart-4",Ink:"bg-chart-1-active"};
  return (
    <Frame title="Symmetric Stripe Draft" number="04">
      <Choose label="Mirroring" items={["Single center","Doubled center"]} value={center} onChange={C}/><Tick label="Reverse the source order" yes={reverse} change={R}/><div aria-label={order.join(", ")} role="img" className="flex h-12 overflow-hidden rounded-xl">{order.map((x,i)=><span key={i} className={cx("flex-1",tones[x])}/>)}</div><Readout>{order.join(" / ")} · {order.length} stripe units.</Readout>
    </Frame>
  );
}

export function PatternNotchRegister() {
  const points=["Shoulder dot","Armhole single","Side double"];const [a,A]=useState<string[]>([points[0],points[1]]);const [b,B]=useState<string[]>([points[0]]);const missing=points.filter(p=>a.includes(p)!==b.includes(p));const unseen=points.filter(p=>!a.includes(p)&&!b.includes(p));
  return (
    <Frame title="Pattern Notch Register" number="05">
      <Choices title="Front piece marked" items={points} chosen={a} change={A}/><Choices title="Back piece marked" items={points} chosen={b} change={B}/><Readout>Unpaired: {missing.join(", ")||"none"}. Still unmarked on both: {unseen.join(", ")||"none"}.</Readout>
    </Frame>
  );
}

export function EmbroideryRouteSampler() {
  const [points,P]=useState<number[]>([0,4]);const xy=(i:number)=>[(i%3)*26+10,Math.floor(i/3)*26+10];const name=(i:number)=>String.fromCharCode(65+i%3)+(Math.floor(i/3)+1);
  return (
    <Frame title="Embroidery Route Sampler" number="06">
      <svg viewBox="0 0 72 72" role="img" aria-label={"Stitch path: "+(points.map(name).join(" to ")||"empty")} className="mx-auto h-24 w-24 rounded-xl bg-background-secondary-default"><polyline points={points.map(i=>xy(i).join(",")).join(" ")} fill="none" className="stroke-chart-2-active" strokeWidth="3"/>{Array.from({length:9},(_,i)=><circle key={i} cx={xy(i)[0]} cy={xy(i)[1]} r="2" className="fill-text-primary"/>)}</svg><div role="group" aria-label="Add stitch point" className="grid grid-cols-3 gap-1">{Array.from({length:9},(_,i)=><Button key={i} variant="secondary" size="xs" disabled={points[points.length-1]===i||points.length>=24} onClick={()=>P([...points,i])}>{name(i)}</Button>)}</div><Action secondary disabled={!points.length} run={()=>P(points.slice(0,-1))}>Undo last point</Action><Readout>{Math.max(0,points.length-1)} stitch segments · 24-point sample maximum.</Readout>
    </Frame>
  );
}

export function FabricRollCuttingLedger() {
  const [remaining,R]=useState(240);const [cuts,C]=useState<number[]>([]);const [n,N]=useState(50);
  return (
    <Frame title="Fabric Roll Cutting Ledger" number="07">
      <Dial label="Requested cut" min={10} max={140} step={5} unit=" cm" value={n} onChange={N}/><Strip label={remaining+" cm of 240 cm left"} n={remaining/2.4}/><div className="flex flex-wrap gap-2"><Action disabled={n>remaining} run={()=>{R(remaining-n);C([...cuts,n])}}>Cut length</Action><Action secondary disabled={!cuts.length} run={()=>{R(remaining+cuts[cuts.length-1]);C(cuts.slice(0,-1))}}>Undo cut</Action></div><Readout>{n>remaining?"Not enough cloth for this cut. ":""}Cut slips: {cuts.length?cuts.map(v=>v+" cm").join(" / "):"none"}.</Readout>
    </Frame>
  );
}

export function DarningCoverageMap() {
  const damaged=[0,1,4,7,8];const passes:Record<string,number[]>={"Top row":[0,1,2],"Middle column":[1,4,7],"Bottom row":[6,7,8]};const [on,O]=useState<string[]>(["Middle column"]);const covered=new Set(on.flatMap(s=>passes[s]));const left=damaged.filter(i=>!covered.has(i));
  return (
    <Frame title="Darning Coverage Map" number="08">
      <div role="img" aria-label={left.length+" damaged cells still exposed"} className="mx-auto grid w-20 grid-cols-3 gap-1">{Array.from({length:9},(_,i)=><span key={i} className={cx("aspect-square rounded-sm border border-separator-border",covered.has(i)?"bg-chart-1":damaged.includes(i)?"bg-chart-3":"bg-background-secondary-default")}/>)}</div><Choices title="Repair passes" items={Object.keys(passes)} chosen={on} change={O}/><Readout>{left.length?left.length+" of five damaged cells uncovered.":"All five damaged cells have a supporting pass."} Amber = exposed · teal = covered.</Readout>
    </Frame>
  );
}

export function DyeLotBundleCheck() {
  const lots:Record<string,string>={"Skein 07":"F24A","Skein 08":"F24A","Skein 11":"F25B","Skein 13":"F24A"};const [bundle,B]=useState(["Skein 07","Skein 08"]);const records=[...new Set(bundle.map(k=>lots[k]))];
  return (
    <Frame title="Dye Lot Bundle Check" number="09">
      <Choices title="Skeins to wind together" items={Object.keys(lots)} chosen={bundle} change={B}/><Facts data={bundle.map((k):[string,string]=>[k,lots[k]])}/><Readout>{!bundle.length?"Bundle is empty.":records.length===1?"Consistent lot: "+records[0]+".":"Mixed lots: "+records.join(" / ")+". Separate bundles or plan a transition."}</Readout>
    </Frame>
  );
}

export function PatternRepeatMatchOffset() {
  const [repeat,R]=useState(24);const [phase,P]=useState(7);const normalized=phase%repeat;const slide=(repeat-normalized)%repeat;
  return (
    <Frame title="Pattern Repeat Match Offset" number="10">
      <Dial label="Printed repeat" min={4} max={36} unit=" cm" value={repeat} onChange={R}/><Dial label="Second-panel phase" min={0} max={40} unit=" cm" value={phase} onChange={P}/><Facts data={[["Phase in repeat",normalized+" cm"],["Forward correction",slide+" cm"]]}/><Readout>{slide?"Advance the second panel "+slide+" cm to the next matching motif.":"Motifs already align. No extra cloth needed."}</Readout>
    </Frame>
  );
}

export const TEXTILE_LOFT_SECTION: ExtendedSection = {
  id: "textile-loft",
  title: "Textile Loft",
  blurb: "Working tools for weave drafts, cloth rolls, motif matching, and sample records.",
  file: "textile-loft.tsx",
  entries: [
    { name: "Warp End Counter", description: "Specify the finished fabric width, sett and selvedge allowance to calculate the number of warp ends.", Demo: WarpEndCounter },
    { name: "Weave Drawdown Draft", description: "Toggle warp-over-weft intersections in a two-by-two draft and inspect its tiled cloth drawdown.", Demo: WeaveDrawdownDraft },
    { name: "Loom Shuttle Alternator", description: "Log two-shuttle picks against a defined pattern and undo the most recent pick without losing the sequence.", Demo: LoomShuttleAlternator },
    { name: "Symmetric Stripe Draft", description: "Plan a mirrored stripe order and choose whether the center stripe appears once or twice.", Demo: SymmetricStripeDraft },
    { name: "Pattern Notch Register", description: "Mark matched seam notches from two garment pieces and find unpaired reference points.", Demo: PatternNotchRegister },
    { name: "Embroidery Route Sampler", description: "Build a stitch path on a small coordinate grid and undo or clear without touching the original pattern.", Demo: EmbroideryRouteSampler },
    { name: "Fabric Roll Cutting Ledger", description: "Cut selected lengths from a measured roll, prohibit oversize requests, and reverse the latest cut.", Demo: FabricRollCuttingLedger },
    { name: "Darning Coverage Map", description: "Lay short repair passes over a three-by-three damaged area and track the holes still unsupported.", Demo: DarningCoverageMap },
    { name: "Dye Lot Bundle Check", description: "Group labeled skeins for a single-color panel and identify lot mismatches before winding.", Demo: DyeLotBundleCheck },
    { name: "Pattern Repeat Match Offset", description: "Calculate how far to slide a second fabric panel before cutting so its printed repeat meets the first.", Demo: PatternRepeatMatchOffset },
  ],
};
