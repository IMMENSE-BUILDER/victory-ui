"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Motion drafting";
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
function Action({ children, run, disabled = false, secondary = false }: { children: ReactNode; run: () => void; disabled?: boolean; secondary?: boolean }) {
  return <Button variant={secondary ? "secondary" : "primary"} size="small" disabled={disabled} onClick={run}>{children}</Button>;
}
function Tick({ label, yes, change }: { label: string; yes: boolean; change: (b: boolean) => void }) {
  return <Checkbox size="sm" isSelected={yes} onChange={change}>{label}</Checkbox>;
}
function Choices({ title, items, chosen, change }: { title: string; items: string[]; chosen: string[]; change: (items:string[])=>void }) {
  return <fieldset className="grid min-w-0 gap-2"><legend className="mb-2 text-caption-1-semibold">{title}</legend>{items.map(item => <Tick key={item} label={item} yes={chosen.includes(item)} change={yes=>change(yes?[...chosen,item]:chosen.filter(x=>x!==item))} />)}</fieldset>;
}
function Plot({ label, paths, dots = [] }: { label: string; paths: string[]; dots?: [number,number][] }) {
  return <svg role="img" aria-label={label} viewBox="0 0 240 76" className="h-24 w-full rounded-xl border border-separator-border bg-background-secondary-default">
    {[12,38,64].map(y=><path key={y} d={"M0 "+y+"H240"} className="stroke-separator-border" strokeWidth="1" fill="none"/>)}
    {paths.map((d,i)=><path key={i} d={d} className={i%2 ? "stroke-chart-2-active":"stroke-chart-1-active"} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>)}
    {dots.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.2" className="fill-chart-3"/>)}
  </svg>;
}
function trace(sample:(t:number)=>number, steps=72) {
  return Array.from({length:steps+1},(_,i)=>(i?"L":"M")+(4+232*i/steps).toFixed(2)+","+(68-60*sample(i/steps)).toFixed(2)).join(" ");
}

export function EasingCurveScrubber() {
  const [law,L]=useState("Ease in-out");const [time,T]=useState(35);const f=(t:number)=>law==="Linear"?t:law==="Ease in"?t*t:t*t*(3-2*t);const space=f(time/100);
  return (
    <Frame title="Easing Curve Scrubber" number="01">
      <Choose label="Easing" items={["Linear","Ease in","Ease in-out"]} value={law} onChange={L}/><Plot label="Time-to-position curve and scrubbed sample" paths={[trace(f)]} dots={[[4+2.32*time,68-60*space]]}/><Dial label="Elapsed time" unit="%" value={time} onChange={T}/><Readout>{time}% elapsed · {(100*space).toFixed(1)}% of the travel distance.</Readout>
    </Frame>
  );
}

export function KeyframeHoldSheet() {
  const pos=[12,72,30];const [hold,H]=useState<string[]>(["Key 1"]);const [f,F]=useState(8);const seg=f<12?0:1;const frac=(f-seg*12)/12;const x=f===24?pos[2]:hold.includes("Key "+(seg+1))?pos[seg]:pos[seg]+(pos[seg+1]-pos[seg])*frac;
  return (
    <Frame title="Keyframe Hold Sheet" number="02">
      <Choices title="Hold this key until the next" items={["Key 1","Key 2"]} chosen={hold} change={H}/><div className="relative h-8 rounded-xl bg-background-secondary-default" aria-label={"Sprite at "+Math.round(x)+" percent"}><span aria-hidden className="absolute top-1 h-6 w-4 rounded bg-chart-2" style={{left:x+"%"}}/></div><Dial label="Frame" max={24} value={f} onChange={F}/><Readout>Keys at 0, 12, 24 · output x = {x.toFixed(1)}%.</Readout>
    </Frame>
  );
}

export function OnionSkinFlipbook() {
  const poses=[[20,54],[55,27],[92,16],[130,30],[165,55]];const [i,I]=useState(2);const [skin,S]=useState(true);
  return (
    <Frame title="Onion Skin Flipbook" number="03">
      <svg viewBox="0 0 185 75" aria-label={"Ball pose "+(i+1)+(skin?" with adjacent ghosts":"")} role="img" className="h-24 w-full rounded-xl bg-background-secondary-default"><path d="M3 66H182" className="stroke-separator-border"/>{poses.map(([x,y],j)=>(j===i||(skin&&Math.abs(j-i)===1))&&<circle key={j} cx={x} cy={y} r="9" className={j===i?"fill-chart-2-active":"stroke-text-tertiary"} fill={j===i?undefined:"none"} strokeDasharray={j===i?undefined:"3 2"}/>)}</svg><Dial label="Drawing" min={1} max={5} value={i+1} onChange={n=>I(n-1)}/><Tick label="Show previous and next drawings" yes={skin} change={S}/><Readout>Frame {i+1}/5 · {skin?(i===0||i===4?1:2)+" neighboring poses":"Ghosts hidden"}.</Readout>
    </Frame>
  );
}

export function TransformPivotJig() {
  const pivots:Record<string,[number,number]>={"Center":[90,48],"Top left":[62,32],"Bottom right":[118,64]}; const [p,P]=useState("Center");const [a,A]=useState(25);const [x,y]=pivots[p];
  return (
    <Frame title="Transform Pivot Jig" number="04">
      <svg viewBox="0 0 180 105" aria-label={"Card rotated "+a+" degrees around "+p} role="img" className="h-28 w-full rounded-xl bg-background-secondary-default"><rect x="62" y="32" width="56" height="32" rx="4" className="stroke-text-tertiary" strokeDasharray="4 3" fill="none"/><rect x="62" y="32" width="56" height="32" rx="4" className="fill-chart-1" transform={"rotate("+a+" "+x+" "+y+")"}/><circle cx={x} cy={y} r="3" className="fill-text-primary"/></svg><Choose label="Rotation pivot" items={Object.keys(pivots)} value={p} onChange={P}/><Dial label="Rotation" min={-90} max={90} unit="°" value={a} onChange={A}/>
    </Frame>
  );
}

export function StaggerExposureSheet() {
  const [gap,G]=useState(4);const [len,L]=useState(10);const total=3*gap+len;
  return (
    <Frame title="Stagger Exposure Sheet" number="05">
      <Dial label="Start delay" max={12} unit=" fr" value={gap} onChange={G}/><Dial label="Element duration" min={3} max={18} unit=" fr" value={len} onChange={L}/>{["Title","Kicker","Credit","Rule"].map((k,i)=><div key={k} className="grid grid-cols-4 items-center gap-2"><span className="text-caption-2-semibold">{k}</span><div className="relative col-span-3 h-2 rounded-full bg-background-tertiary-default" aria-label={k+" frames "+i*gap+" to "+(i*gap+len)}><span className="absolute h-2 rounded-full bg-chart-1" style={{insetInlineStart:100*i*gap/total+"%",width:100*len/total+"%"}}/></div></div>)}<Readout>Four entrances finish at frame {total}.</Readout>
    </Frame>
  );
}

export function OrbitPathTangent() {
  const [t,T]=useState(20);const [follow,F]=useState(true);const theta=2*Math.PI*t/100;const x=90+58*Math.cos(theta),y=48+27*Math.sin(theta);const a=Math.atan2(27*Math.cos(theta),-58*Math.sin(theta))*180/Math.PI;
  return (
    <Frame title="Orbit Path Tangent" number="06">
      <svg viewBox="0 0 180 96" role="img" aria-label={"Orbit at "+t+" percent, heading "+(follow?Math.round(a):0)+" degrees"} className="h-24 w-full rounded-xl bg-background-secondary-default"><ellipse cx="90" cy="48" rx="58" ry="27" fill="none" className="stroke-text-tertiary" strokeDasharray="3 3"/><path d="M9 0L-6 -5L-3 0L-6 5Z" className="fill-chart-2-active" transform={"translate("+x+" "+y+") rotate("+(follow?a:0)+")"}/></svg><Dial label="Orbit progress" unit="%" value={t} onChange={T}/><Tick label="Orient to motion path" yes={follow} change={F}/><Readout>Position ({x.toFixed(0)}, {y.toFixed(0)}) · {follow?"Tangent locked":"Fixed orientation"}.</Readout>
    </Frame>
  );
}

export function SpriteAtlasAddress() {
  const [cell,C]=useState(5);const [unit,U]=useState("32 px");const px=parseInt(unit);
  return (
    <Frame title="Sprite Atlas Address" number="07">
      <div role="group" aria-label="Sprite atlas cells" className="grid grid-cols-4 gap-1.5">{Array.from({length:12},(_,i)=><button key={i} type="button" aria-pressed={i===cell} aria-label={"Atlas cell "+i} onClick={()=>C(i)} className={cx("rounded-lg border border-separator-border py-1 text-caption-1-semibold outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",i===cell&&"bg-background-tertiary-default ring-1 ring-border-focus-ring")}>{String(i).padStart(2,"0")}</button>)}</div><Choose label="Cell size" items={["16 px","32 px","64 px"]} value={unit} onChange={U}/><Readout>Source rect: x {(cell%4)*px}, y {Math.floor(cell/4)*px}, width {px}, height {px}.</Readout>
    </Frame>
  );
}

export function LoopSeamComparator() {
  const [start,S]=useState(15);const [end,E]=useState(39);const drift=end-start;
  return (
    <Frame title="Loop Seam Comparator" number="08">
      <Dial label="First rotation" min={-90} max={90} unit="°" value={start} onChange={S}/><Dial label="Last rotation" min={-90} max={90} unit="°" value={end} onChange={E}/><div className="flex justify-around rounded-xl bg-background-secondary-default py-3">{[start,end].map((a,i)=><div key={i} className="grid justify-items-center gap-2"><span className="h-6 w-1 rounded bg-chart-4" style={{transform:"rotate("+a+"deg)"}}/><span className="text-caption-2-semibold">{i?"Last":"First"}</span></div>)}</div><Action disabled={!drift} run={()=>E(start)}>Match last to first</Action><Readout>{drift?"Seam jumps "+Math.abs(drift)+"° between frames.":"Rotation seam is continuous."}</Readout>
    </Frame>
  );
}

export function MotionPosterReducedVariant() {
  const [mode,M]=useState("Travel");const [p,P]=useState(50);
  return (
    <Frame title="Motion Poster Reduced Variant" number="09">
      <Choose label="Treatment" items={["Travel","Dissolve"]} value={mode} onChange={M}/><div className="relative h-16 overflow-hidden rounded-xl bg-background-secondary-default"><span aria-hidden className="absolute top-5 h-6 w-6 rounded-sm bg-chart-3" style={{insetInlineStart:(mode==="Travel"?8+.67*p:75)+"%",opacity:mode==="Dissolve"?p/100:1}}/></div><Dial label="Manual preview" value={p} unit="%" onChange={P}/><Readout>{mode==="Dissolve"?"Fixed position · opacity "+p+"%.":"Full opacity · travels across the stage."} Nothing plays automatically.</Readout>
    </Frame>
  );
}

export const MOTION_DRAFTING_SECTION: ExtendedSection = {
  id: "motion-drafting",
  title: "Motion Drafting",
  blurb: "Silent, scrub-driven instrument panels for motion designers and animators.",
  file: "motion-drafting.tsx",
  entries: [
    { name: "Easing Curve Scrubber", description: "Scrub a timeline and inspect spatial progress under different interpolation laws.", Demo: EasingCurveScrubber },
    { name: "Keyframe Hold Sheet", description: "Toggle stepped holds on keyframes and compare the rendered position against continuous interpolation.", Demo: KeyframeHoldSheet },
    { name: "Onion Skin Flipbook", description: "Inspect neighboring hand-drawn poses around the active frame without moving the current pose.", Demo: OnionSkinFlipbook },
    { name: "Transform Pivot Jig", description: "Rotate a drawn card about its center or either corner and see the unchanged pivot marker.", Demo: TransformPivotJig },
    { name: "Stagger Exposure Sheet", description: "Change the delay between elements and see their start and finish frames on a shared timeline.", Demo: StaggerExposureSheet },
    { name: "Orbit Path Tangent", description: "Scrub a sprite along an ellipse and optionally align its direction to the local path tangent.", Demo: OrbitPathTangent },
    { name: "Sprite Atlas Address", description: "Select a cell in a four-column sprite sheet and inspect its row-major pixel rectangle.", Demo: SpriteAtlasAddress },
    { name: "Loop Seam Comparator", description: "Compare the first and last animation transforms and align the endpoint to produce a seamless loop.", Demo: LoopSeamComparator },
    { name: "Motion Poster Reduced Variant", description: "Design a reduced-motion alternative by changing travel into opacity and compare the same progress sample.", Demo: MotionPosterReducedVariant },
  ],
};
