"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Mix engineer’s notes";
const railColor = "bg-chart-4";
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

export function EqualPowerCrossfade() {
  const [law,L]=useState("Equal power");const [p,P]=useState(50);const a=(t:number)=>law==="Linear"?1-t:Math.cos(t*Math.PI/2);const b=(t:number)=>law==="Linear"?t:Math.sin(t*Math.PI/2);
  return (
    <Frame title="Equal Power Crossfade" number="01">
      <Choose label="Crossfade law" items={["Equal power","Linear"]} value={law} onChange={L}/><Plot label={law+" outgoing and incoming gain envelopes"} paths={[trace(a),trace(b)]} dots={[[4+2.32*p,68-60*a(p/100)],[4+2.32*p,68-60*b(p/100)]]}/><Dial label="Crossfade position" unit="%" value={p} onChange={P}/><Facts data={[["Outgoing gain",a(p/100).toFixed(2)],["Incoming gain",b(p/100).toFixed(2)]]}/>
    </Frame>
  );
}

export function TempoDelayRuler() {
  const divisions:Record<string,number>={"Quarter":1,"Dotted eighth":.75,"Triplet eighth":1/3};const [bpm,B]=useState(120);const [div,D]=useState("Dotted eighth");const ms=60000/bpm*divisions[div];
  return (
    <Frame title="Tempo Delay Ruler" number="02">
      <Dial label="Song tempo" min={45} max={200} unit=" BPM" value={bpm} onChange={B}/><Choose label="Beat division" items={Object.keys(divisions)} value={div} onChange={D}/><p className="text-title-1-medium tabular-nums">{ms.toFixed(1)} ms</p><Readout>{(60000/bpm).toFixed(1)} ms per quarter note × {divisions[div].toFixed(3)}. Silent timing reference.</Readout>
    </Frame>
  );
}

export function PhaseFoldPreview() {
  const [phase,P]=useState(90);const rad=phase*Math.PI/180;const sample=(t:number)=>(Math.sin(4*Math.PI*t)+Math.sin(4*Math.PI*t+rad))/2; const peak=Math.abs(Math.cos(rad/2));
  return (
    <Frame title="Phase Fold Preview" number="03">
      <Plot label={"Mono sum wave at "+phase+" degrees separation"} paths={[trace(t=>.5+.46*sample(t))]}/><Dial label="Channel phase offset" max={180} step={5} unit="°" value={phase} onChange={P}/><Facts data={[["Mono peak",(100*peak).toFixed(1)+"%"],["Relationship",phase===180?"Cancellation":phase===0?"In phase":"Partial sum"]]}/>
    </Frame>
  );
}

export function NoiseGateInspector() {
  const levels=[-44,-38,-29,-23,-18,-31,-42,-36];const [floor,F]=useState(-32);const passed=levels.filter(n=>n>=floor).length;
  return (
    <Frame title="Noise Gate Inspector" number="04">
      <div className="grid grid-cols-8 items-end gap-1 rounded-xl bg-background-secondary-default p-2" role="img" aria-label={"Input levels in dBFS: "+levels.join(", ")}>{levels.map((n,i)=><span key={i} className={cx("rounded-t-sm",n>=floor?"bg-chart-1-active":"bg-background-tertiary-default")} style={{height:(60+n)*1.5}}/>)}</div><Dial label="Gate threshold" min={-55} max={-12} unit=" dBFS" value={floor} onChange={F}/><Readout>{passed} of {levels.length} segments pass; {levels.length-passed} are closed. Equality opens the gate.</Readout>
    </Frame>
  );
}

export function DialoguePickupSlate() {
  const lines=["Hold the door.","Room tone follows.","That was the last train."];const [i,I]=useState(0);const [marks,M]=useState<Record<number,string>>({});
  return (
    <Frame title="Dialogue Pickup Slate" number="05">
      <p className="text-caption-2-semibold text-text-secondary">REEL 02 · LINE {i+1} / 3</p><blockquote className="border-s-2 border-accent-600 ps-3 text-title-3-semibold">{lines[i]}</blockquote><Choose label="Take disposition" items={["Usable","Pickup needed"]} value={marks[i]||""} onChange={v=>M({...marks,[i]:v})}/><div className="flex gap-2"><Action secondary disabled={!i} run={()=>I(i-1)}>Previous line</Action><Action disabled={i>=2} run={()=>I(i+1)}>Next line</Action></div><Readout>Pickups: {lines.filter((_,j)=>marks[j]==="Pickup needed").join(" / ")||"none marked"}</Readout>
    </Frame>
  );
}

export function MeterGroupingPads() {
  const [meter,M]=useState("7/8");const [acc,A]=useState<number[]>([0,2,4]);const count=parseInt(meter);const ordered=acc.filter(n=>n<count).sort((a,b)=>a-b);const groups=ordered.map((start,i)=>(ordered[i+1]??count)-start);
  return (
    <Frame title="Meter Grouping Pads" number="06">
      <Choose label="Meter" items={["5/8","7/8","9/8"]} value={meter} onChange={M}/><div role="group" aria-label="Accented beats" className="flex flex-wrap gap-1">{Array.from({length:count},(_,n)=><Button key={n} aria-pressed={acc.includes(n)} aria-label={"Accent beat "+(n+1)} size="xs" variant="secondary" disabled={!n} className={cx(acc.includes(n)&&"ring-1 ring-border-focus-ring")} onClick={()=>A(acc.includes(n)?acc.filter(x=>x!==n):[...acc,n])}>{n+1}</Button>)}</div><Readout>Grouping: {groups.join(" + ")} eighths. Beat one anchors the bar.</Readout>
    </Frame>
  );
}

export function SampleFrameBudget() {
  const [rate,R]=useState("48 kHz");const [mode,M]=useState("Stereo");const [secs,S]=useState(12);const frames=Math.round(parseFloat(rate)*1000*secs);const bytes=frames*(mode==="Stereo"?2:1)*3;
  return (
    <Frame title="Sample Frame Budget" number="07">
      <Choose label="Sample rate" items={["44.1 kHz","48 kHz","96 kHz"]} value={rate} onChange={R}/><Choose label="PCM channels" items={["Mono","Stereo"]} value={mode} onChange={M}/><Dial label="Clip duration" min={1} max={60} unit=" s" value={secs} onChange={S}/><Facts data={[["Sample frames",frames.toLocaleString("en-US")],["24-bit PCM",(bytes/1048576).toFixed(2)+" MiB"]]}/><Readout>Audio data only; file headers are excluded.</Readout>
    </Frame>
  );
}

export function CompressorKneeSketch() {
  const [threshold,T]=useState(-18);const [ratio,R]=useState("4:1");const [level,L]=useState(-8);const out=(v:number)=>v<=threshold?v:threshold+(v-threshold)/parseInt(ratio);
  return (
    <Frame title="Compressor Knee Sketch" number="08">
      <Plot label="Input versus compressed output from minus 48 to zero dB" paths={[trace(t=>t),trace(t=>(out(t*48-48)+48)/48)]}/><Choose label="Compression ratio" items={["2:1","4:1","8:1"]} value={ratio} onChange={R}/><Dial label="Threshold" min={-36} max={-4} unit=" dB" value={threshold} onChange={T}/><Dial label="Probe input" min={-48} max={0} unit=" dB" value={level} onChange={L}/><Readout>Output {out(level).toFixed(1)} dB · Gain reduction {(level-out(level)).toFixed(1)} dB.</Readout>
    </Frame>
  );
}

export function RoomToneSpliceFinder() {
  const s=(n:number)=>Math.sin(n*.42+.6);const [pick,P]=useState(20);const [snap,S]=useState(false);const zero=Array.from({length:63},(_,i)=>i+1).filter(n=>s(n)*s(n-1)<=0);const at=snap?zero.reduce((a,b)=>Math.abs(b-pick)<Math.abs(a-pick)?b:a):pick;
  return (
    <Frame title="Room Tone Splice Finder" number="09">
      <Plot label={"Waveform with splice marker at sample "+at} paths={[trace(t=>.5+.42*s(63*t),126)]} dots={[[4+232*at/63,68-60*(.5+.42*s(at))]]}/><Dial label="Requested sample" min={0} max={63} value={pick} onChange={P}/><Tick label="Snap to nearest sign crossing" yes={snap} change={S}/><Readout>Splice at sample {at}. {snap?"Moved "+Math.abs(at-pick)+" sample(s).":"Manual placement."}</Readout>
    </Frame>
  );
}

export const MIX_ENGINEERS_NOTES_SECTION: ExtendedSection = {
  id: "mix-engineers-notes",
  title: "Mix Engineer’s Notes",
  blurb: "Visual tools for audio editing, timing, and signal relationships. All previews run silently.",
  file: "mix-engineers-notes.tsx",
  entries: [
    { name: "Equal Power Crossfade", description: "Compare linear and equal-power gain curves and inspect the gains at a chosen point.", Demo: EqualPowerCrossfade },
    { name: "Tempo Delay Ruler", description: "Convert a tempo and rhythmic subdivision into delay time in milliseconds.", Demo: TempoDelayRuler },
    { name: "Phase Fold Preview", description: "Fold two equal-level sine channels into mono and inspect cancellation as phase shifts.", Demo: PhaseFoldPreview },
    { name: "Noise Gate Inspector", description: "Shift a gate threshold over sampled level readings and see exactly which segments pass.", Demo: NoiseGateInspector },
    { name: "Dialogue Pickup Slate", description: "Mark dialogue takes usable or needing a pickup and move between lines without discarding marks.", Demo: DialoguePickupSlate },
    { name: "Meter Grouping Pads", description: "Toggle individual accented beats inside a selected meter and read its rhythmic grouping.", Demo: MeterGroupingPads },
    { name: "Sample Frame Budget", description: "Convert a short clip duration into sample frames, PCM bytes and channel-dependent file size.", Demo: SampleFrameBudget },
    { name: "Compressor Knee Sketch", description: "Read a hard-knee output curve and its gain reduction at a movable input level.", Demo: CompressorKneeSketch },
    { name: "Room Tone Splice Finder", description: "Inspect candidate edit points and snap to the nearest sampled zero crossing in a short waveform.", Demo: RoomToneSpliceFinder },
  ],
};
