"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Film bench";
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

export function OpenGateCropMask() {
  const ratios:Record<string,number>={"Square":1,"Academy 4:3":4/3,"Wide 16:9":16/9,"Scope 2.39":2.39};const [look,L]=useState("Wide 16:9");const r=ratios[look];const w=Math.min(200,150*r),h=Math.min(150,200/r);
  return (
    <Frame title="Open Gate Crop Mask" number="01">
      <svg role="img" aria-label={"Crop overlay: "+look} viewBox="0 0 200 150" className="mx-auto h-32 w-full rounded-xl bg-background-secondary-default"><path d="M0 112L60 53L100 83L150 52L200 86V150H0Z" className="fill-chart-1"/><circle cx="145" cy="37" r="15" className="fill-chart-3"/><rect x={(200-w)/2+1} y={(150-h)/2+1} width={w-2} height={h-2} fill="none" className="stroke-text-primary" strokeWidth="2" strokeDasharray="5 3"/></svg><Choose label="Delivery aperture" items={Object.keys(ratios)} value={look} onChange={L}/><Readout>{Math.round(100*w*h/30000)}% of original frame retained · centered crop.</Readout>
    </Frame>
  );
}

export function ShutterAngleNotebook() {
  const [fps,F]=useState("24 fps");const [angle,A]=useState(180);const seconds=angle/(360*parseInt(fps));
  return (
    <Frame title="Shutter Angle Notebook" number="02">
      <Choose label="Camera speed" items={["24 fps","25 fps","30 fps","60 fps"]} value={fps} onChange={F}/><Dial label="Shutter angle" min={30} max={360} step={15} unit="°" value={angle} onChange={A}/><svg viewBox="0 0 80 80" role="img" aria-label={angle+" degrees of a full frame interval"} className="mx-auto h-20 w-20"><circle cx="40" cy="40" r="25" pathLength="360" className="stroke-background-tertiary-default" fill="none" strokeWidth="10"/><circle cx="40" cy="40" r="25" pathLength="360" className="stroke-chart-2" fill="none" strokeWidth="10" strokeDasharray={angle+" "+(360-angle)} transform="rotate(-90 40 40)"/></svg><Facts data={[["Exposure",(seconds*1000).toFixed(2)+" ms"],["Equivalent","1/"+Math.round(1/seconds)+" s"]]}/>
    </Frame>
  );
}

export function ContinuityMatchSlate() {
  const ref={mug:"Left hand",coat:"Open"};const [mug,M]=useState("Right hand");const [coat,C]=useState("Open");const errors=[mug!==ref.mug?"Mug hand":"",coat!==ref.coat?"Coat fastening":""].filter(Boolean);
  return (
    <Frame title="Continuity Match Slate" number="03">
      <Facts data={[["Reference mug",ref.mug],["Reference coat",ref.coat]]}/><p className="text-caption-1-semibold">Pickup take</p><Choose label="Pickup mug" items={["Left hand","Right hand"]} value={mug} onChange={M}/><Choose label="Pickup coat" items={["Open","Closed"]} value={coat} onChange={C}/><Readout>{errors.length?"Mismatch: "+errors.join(" and "):"Pickup matches both reference details."}</Readout><Action disabled={!errors.length} run={()=>{M(ref.mug);C(ref.coat)}}>Match reference take</Action>
    </Frame>
  );
}

export function CameraRollCircleTakes() {
  const [takes,T]=useState([1,2]);const [circled,C]=useState<number[]>([1]);
  return (
    <Frame title="Camera Roll Circle Takes" number="04">
      <div className="border-y-4 border-separator-border py-2"><p className="text-caption-2-semibold text-text-secondary">INT. ARCHIVE · CAMERA A</p><p className="text-title-2-medium">Scene 12B</p></div><div role="group" aria-label="Circle preferred takes" className="flex flex-wrap gap-1.5">{takes.map(n=><Button size="xs" variant="secondary" key={n} aria-pressed={circled.includes(n)} aria-label={"Circle take "+n} onClick={()=>C(circled.includes(n)?circled.filter(v=>v!==n):[...circled,n])}>{circled.includes(n)?"Circled ":"Take "}{n}</Button>)}</div><Action disabled={takes.length>=8} run={()=>T([...takes,takes.length+1])}>Log next take</Action><Readout>Preferred: {circled.length?[...circled].sort((a,b)=>a-b).join(", "):"none"}. Roll holds eight takes.</Readout>
    </Frame>
  );
}

export function MulticamClapAlignment() {
  const ref=320;const source=385;const [offset,O]=useState(0); const corrected=source+offset; const delta=corrected-ref;
  return (
    <Frame title="Multicam Clap Alignment" number="05">
      <div className="grid gap-3 rounded-xl bg-background-secondary-default p-3">{[["Master",ref],["Camera B",corrected]].map(([name,n])=><div key={name} className="grid gap-1 text-caption-2-semibold"><span>{name} · {n} ms</span><div className="relative h-2 rounded-full bg-background-tertiary-default"><i className="absolute top-0 h-2 w-1 bg-chart-2-active" style={{left:Number(n)*100/600+"%"}}/></div></div>)}</div><Dial label="Camera B offset" min={-140} max={100} step={5} unit=" ms" value={offset} onChange={O}/><Action disabled={!delta} run={()=>O(ref-source)}>Align claps</Action><Readout>{delta===0?"Claps aligned.":"Camera B "+Math.abs(delta)+" ms "+(delta>0?"late":"early")+"."}</Readout>
    </Frame>
  );
}

export function TitleSafeInspector() {
  const [guide,G]=useState("10% inset");const [y,Y]=useState(85);const edge=parseInt(guide);const safe=y>=edge&&y+8<=100-edge;
  return (
    <Frame title="Title Safe Inspector" number="06">
      <svg viewBox="0 0 180 100" role="img" aria-label={"Subtitle box starts "+y+" percent down. "+(safe?"Inside safe area":"Outside safe area")} className="h-28 w-full rounded-xl bg-background-secondary-default"><rect x={1.8*edge} y={edge} width={180-3.6*edge} height={100-2*edge} fill="none" className="stroke-chart-1-active" strokeDasharray="4 3"/><rect x="55" y={y} width="70" height="8" rx="2" className="fill-chart-3"/></svg><Choose label="Safe area" items={["5% inset","10% inset","15% inset"]} value={guide} onChange={G}/><Dial label="Title top" max={92} unit="%" value={y} onChange={Y}/><Readout>{safe?"Entire title is inside the guide.":"Title crosses the guide; move it inward."}</Readout>
    </Frame>
  );
}

export function NonDropTimecodeCounter() {
  const [fps,F]=useState("24 fps");const [n,N]=useState(1439);const rate=parseInt(fps);const secs=Math.floor(n/rate);const tc=[Math.floor(secs/3600),Math.floor(secs/60)%60,secs%60,n%rate].map(x=>String(x).padStart(2,"0")).join(":");
  return (
    <Frame title="Non Drop Timecode Counter" number="07">
      <Choose label="Integer frame rate" items={["24 fps","25 fps","30 fps"]} value={fps} onChange={F}/><p dir="ltr" className="text-title-1-medium tabular-nums">{tc}</p><div className="flex flex-wrap gap-2"><Action secondary disabled={n===0} run={()=>N(n-1)}>Back 1 frame</Action><Action run={()=>N(n+1)}>Forward 1 frame</Action></div><Readout>Frame {n.toLocaleString("en-US")} · non-drop · HH:MM:SS:FF.</Readout>
    </Frame>
  );
}

export function ScreenDirectionMap() {
  const points:Record<string,[number,number]>={"A":[45,18],"B":[130,25],"C":[80,83]};const [from,F]=useState("A");const [to,T]=useState("B");const cross=(points[from][1]-50)*(points[to][1]-50)<0;
  return (
    <Frame title="Screen Direction Map" number="08">
      <svg viewBox="0 0 180 100" role="img" aria-label={"Dialogue axis with cameras "+from+" and "+to} className="h-28 w-full rounded-xl bg-background-secondary-default"><path d="M10 50H170" className="stroke-text-tertiary" strokeDasharray="4 3"/>{[22,158].map(x=><circle key={x} cx={x} cy="50" r="7" className="fill-chart-3"/>)}{Object.entries(points).map(([s,[x,y]])=><g key={s}><circle cx={x} cy={y} r="6" className={s===to?"fill-chart-2":"fill-chart-1"}/><text x={x+8} y={y+4} className="fill-text-primary" fontSize="10">{s}</text></g>)}</svg><p className="text-caption-2-semibold">Opening camera</p><Choose label="Opening camera" items={Object.keys(points)} value={from} onChange={F}/><p className="text-caption-2-semibold">Cut to</p><Choose label="Second camera" items={Object.keys(points)} value={to} onChange={T}/><Readout>{from===to?"Same angle; no camera change.":cross?"Camera crosses the dialogue axis; screen direction flips.":"Both cameras remain on the same side."}</Readout>
    </Frame>
  );
}

export function ShotCoverageLedger() {
  const sizes=["Wide","Medium","Detail"];const [takes,T]=useState<string[]>(["Wide"]);const [shot,S]=useState("Medium");const missing=sizes.filter(s=>!takes.includes(s));
  return (
    <Frame title="Shot Coverage Ledger" number="09">
      <Choose label="Record coverage" items={sizes} value={shot} onChange={S}/><div className="flex flex-wrap gap-2"><Action disabled={takes.length>=12} run={()=>T([...takes,shot])}>Log {shot.toLowerCase()} take</Action><Action secondary disabled={!takes.length} run={()=>T(takes.slice(0,-1))}>Undo last</Action></div><Facts data={sizes.map((s):[string,number]=>[s,takes.filter(x=>x===s).length])}/><Readout>{missing.length?"Coverage still needed: "+missing.join(", "):"Wide, medium and detail coverage recorded."}</Readout>
    </Frame>
  );
}

export const FILM_BENCH_SECTION: ExtendedSection = {
  id: "film-bench",
  title: "Film Bench",
  blurb: "Practical camera, continuity, and post-production instruments.",
  file: "film-bench.tsx",
  entries: [
    { name: "Open Gate Crop Mask", description: "Compare delivery apertures on an original 4:3 capture and quantify the sensor area retained.", Demo: OpenGateCropMask },
    { name: "Shutter Angle Notebook", description: "Translate shutter angle into exposure time at selectable camera frame rates.", Demo: ShutterAngleNotebook },
    { name: "Continuity Match Slate", description: "Compare the prop and wardrobe for a pickup against the reference take, then correct mismatches.", Demo: ContinuityMatchSlate },
    { name: "Camera Roll Circle Takes", description: "Log numbered takes, circle selected takes and retain the slate number in a bounded local roll.", Demo: CameraRollCircleTakes },
    { name: "Multicam Clap Alignment", description: "Offset a secondary camera's clap marker against the master and read the remaining sync error.", Demo: MulticamClapAlignment },
    { name: "Title Safe Inspector", description: "Position a subtitle and test its full text box against a selected safe-area guide.", Demo: TitleSafeInspector },
    { name: "Non Drop Timecode Counter", description: "Convert an absolute frame number to SMPTE-style non-drop timecode and step an exact frame.", Demo: NonDropTimecodeCounter },
    { name: "Screen Direction Map", description: "Choose camera positions around a two-character conversation and flag an axis-crossing cut.", Demo: ScreenDirectionMap },
    { name: "Shot Coverage Ledger", description: "Record distinct shot sizes for a scene and see whether the editor has a wide, medium and detail cutaway.", Demo: ShotCoverageLedger },
  ],
};
