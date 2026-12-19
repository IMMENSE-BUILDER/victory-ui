"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Art proofroom";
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

export function FocalPointContactSheet() {
  const anchors:Record<string,number>={West:35,Center:80,East:125};const [spot,S]=useState("East");const [ratio,R]=useState("Square");const width=ratio==="Square"?80:128;const left=Math.max(0,Math.min(160-width,anchors[spot]-width/2));
  return (
    <Frame title="Focal Point Contact Sheet" number="01">
      <svg viewBox={left+" 0 "+width+" 80"} preserveAspectRatio="xMidYMid meet" role="img" aria-label={ratio+" crop centered near "+spot} className="h-24 w-full rounded-xl bg-background-secondary-default"><rect width="160" height="80" className="fill-background-tertiary-default"/><circle cx="121" cy="21" r="12" className="fill-chart-3"/><path d="M0 66L36 32L80 69L110 38L160 62V80H0Z" className="fill-chart-1"/><path d="M14 74L40 54L72 77H14Z" className="fill-chart-2"/></svg><Choose label="Focal point" items={Object.keys(anchors)} value={spot} onChange={S}/><Choose label="Cover shape" items={["Square","Wide"]} value={ratio} onChange={R}/><Readout>Visible source x: {left}–{left+width} of 160 units.</Readout>
    </Frame>
  );
}

export function ImagePlacementResolution() {
  const [src,S]=useState("2400 px");const [inch,I]=useState(8);const ppi=parseInt(src)/inch;
  return (
    <Frame title="Image Placement Resolution" number="02">
      <Choose label="Source width" items={["1200 px","2400 px","3600 px"]} value={src} onChange={S}/><Dial label="Printed width" min={3} max={16} unit=" in" value={inch} onChange={I}/><p className="text-title-1-medium tabular-nums">{Math.round(ppi)} ppi</p><Strip label="Against a 300 ppi target" n={100*ppi/300}/><Readout>{ppi>=300?"At or above the working target.":"Reduce the print width or use a larger original."} Maximum width at target: {(parseInt(src)/300).toFixed(1)} in.</Readout>
    </Frame>
  );
}

export function ArtworkSeparationProof() {
  const plates=["Shape","Accent","Type"];const [on,O]=useState(plates);
  return (
    <Frame title="Artwork Separation Proof" number="03">
      <svg viewBox="0 0 168 86" role="img" aria-label={"Poster plates visible: "+(on.join(", ")||"none")} className="h-28 w-full rounded-xl bg-background-secondary-default">{on.includes("Shape")&&<path d="M15 73L67 10L110 73Z" className="fill-chart-1"/>}{on.includes("Accent")&&<circle cx="94" cy="36" r="21" className="fill-chart-3"/>}{on.includes("Type")&&<g className="fill-text-primary"><rect x="17" y="64" width="56" height="4"/><rect x="17" y="72" width="35" height="3"/></g>}</svg><Choices title="Visible print plates" items={plates} chosen={on} change={O}/><Readout>{on.length?on.length+" of 3 plates enabled.":"Blank proof: all plates are hidden."}</Readout>
    </Frame>
  );
}

export function BrandmarkClearspaceRuler() {
  const [gap,G]=useState(10);const [rule,R]=useState("1× stem");const needed=rule==="1× stem"?12:24;
  return (
    <Frame title="Brandmark Clearspace Ruler" number="04">
      <svg viewBox="0 0 180 84" role="img" aria-label={"Text gap "+gap+" units; required "+needed} className="h-24 w-full rounded-xl bg-background-secondary-default"><rect x={44-needed} y={28-needed} width={28+2*needed} height={28+2*needed} fill="none" className="stroke-text-tertiary" strokeDasharray="3 2"/><path d="M44 28H56V44H72V56H44Z" className="fill-chart-1-active"/><g className="fill-text-primary"><rect x={72+gap} y="35" width="44" height="5"/><rect x={72+gap} y="45" width="30" height="3"/></g></svg><Choose label="Clearspace rule" items={["1× stem","2× stem"]} value={rule} onChange={R}/><Dial label="Text gap" max={40} unit=" units" value={gap} onChange={G}/><Readout>{gap>=needed?"Clearspace passes.":"Move the text "+(needed-gap)+" units farther from the mark."}</Readout>
    </Frame>
  );
}

export function RenditionRecipeSheet() {
  const variants:Record<string,number>={"Thumbnail":320,"Card":640,"Hero":1440};const [on,O]=useState(["Card","Hero"]);const [src,S]=useState("960 × 640");const width=parseInt(src);
  return (
    <Frame title="Rendition Recipe Sheet" number="05">
      <Choose label="Original dimensions" items={["960 × 640","2400 × 1600"]} value={src} onChange={S}/><Choices title="Prepare outputs" items={Object.keys(variants)} chosen={on} change={O}/><dl className="grid gap-1">{on.map(k=>{const w=Math.min(width,variants[k]);return <div key={k} className="flex flex-wrap justify-between gap-2 border-b border-separator-border pb-1 text-caption-1-medium"><dt>{k}</dt><dd>{w} × {Math.round(w*2/3)}{w<variants[k]?" · capped":""}</dd></div>})}</dl><Readout>{on.length?on.length+" entries in the delivery recipe. Originals are never enlarged.":"Select at least one rendition."}</Readout>
    </Frame>
  );
}

export function ProofPinRegister() {
  const pins=[{x:32,y:20,n:"Quiet the headline break."},{x:68,y:57,n:"Align horizon with trim."},{x:23,y:74,n:"Credit needs more contrast."}];const [active,A]=useState(0);const [done,D]=useState<number[]>([]);
  return (
    <Frame title="Proof Pin Register" number="06">
      <div aria-label="Artwork with review pins" className="relative h-28 rounded-xl bg-background-secondary-default"><span aria-hidden className="absolute inset-x-3 top-1/2 h-2 bg-chart-1"/>{pins.map((p,i)=><button key={p.n} type="button" aria-label={"Review pin "+(i+1)+(done.includes(i)?", resolved":"")} aria-pressed={active===i} className={cx("absolute grid h-6 w-6 place-items-center rounded-full border border-border-button-default bg-background-primary-default text-caption-2-semibold outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",active===i&&"ring-1 ring-border-focus-ring")} style={{left:p.x+"%",top:p.y+"%"}} onClick={()=>A(i)}>{i+1}</button>)}</div><Readout>{done.includes(active)?"Resolved":"Open"} · {pins[active].n}</Readout><Action run={()=>D(done.includes(active)?done.filter(n=>n!==active):[...done,active])}>{done.includes(active)?"Reopen pin":"Resolve pin"}</Action><p className="text-caption-2-semibold text-text-secondary">{pins.length-done.length} open · {done.length} resolved</p>
    </Frame>
  );
}

export function CreditLineAssembler() {
  const [name,N]=useState("N. Chand");const [title,T]=useState("Tidal Atlas");const [collection,C]=useState(false);const complete=name.trim()&&title.trim();
  return (
    <Frame title="Credit Line Assembler" number="07">
      <Textbox label="Creator" value={name} set={N}/><Textbox label="Work title" value={title} set={T}/><Tick label="Include Maritime Collection" yes={collection} change={C}/><blockquote className="rounded-xl border border-separator-border p-3 text-body-2-medium">{complete?title.trim()+". "+name.trim()+(collection?", Maritime Collection":"")+".":"Enter both title and creator to preview a credit."}</blockquote><Readout>Credit text only; recording a credit does not grant permission.</Readout>
    </Frame>
  );
}

export function MatteEdgeLoupe() {
  const [mat,M]=useState("Paper");const [zoom,Z]=useState(2);const center=52/zoom;
  return (
    <Frame title="Matte Edge Loupe" number="08">
      <div className="rounded-xl border border-separator-border p-1"><svg viewBox={(-center)+" "+(-center)+" "+(center*2)+" "+(center*2)} role="img" aria-label={"Edge proof, "+mat+" matte at "+zoom+"×"} className={cx("h-24 w-full rounded-lg",mat==="Paper"?"bg-background-primary-default":mat==="Ink"?"bg-text-primary":"bg-chart-3")}><path d="M-70 38C-30 26 -19 -29 7 -8S46 22 72 -26L76 70H-72Z" className="fill-chart-1"/><path d="M-70 38C-30 26 -19 -29 7 -8S46 22 72 -26" className="stroke-chart-1-active" fill="none" strokeWidth="1"/></svg></div><Choose label="Matte background" items={["Paper","Ink","Tint"]} value={mat} onChange={M}/><Dial label="Magnification" min={1} max={6} unit="×" value={zoom} onChange={Z}/><Readout>Inspecting the same center point; artwork stays unchanged.</Readout>
    </Frame>
  );
}

export function AssetContactBlindPick() {
  const [swap,S]=useState(false);const [pick,P]=useState<number|null>(null);const [revealed,R]=useState(false);const order=swap?["Arch study","Fold study"]:["Fold study","Arch study"];
  return (
    <Frame title="Asset Contact Blind Pick" number="09">
      <div className="grid grid-cols-2 gap-2">{order.map((n,i)=><button type="button" key={n} aria-label={"Select proof "+(i+1)} aria-pressed={pick===i} disabled={revealed} className={cx("rounded-xl border border-separator-border p-2 text-caption-1-semibold outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",pick===i&&"ring-1 ring-border-focus-ring")} onClick={()=>P(i)}><svg viewBox="0 0 64 40" aria-hidden className="h-12 w-full rounded bg-background-secondary-default">{n==="Arch study"?<path d="M10 36V24A22 22 0 0 1 54 24V36H42V24A10 10 0 0 0 22 24V36Z" className="fill-chart-1"/>:<path d="M6 34L28 5L56 34L32 22L24 34Z" className="fill-chart-3"/>}</svg>{revealed?n:"Proof "+(i+1)}</button>)}</div><Action disabled={pick===null} run={()=>{if(revealed){R(false);S(!swap);P(null)}else R(true)}}>{revealed?"New blind round":"Reveal selection"}</Action><Readout>{revealed&&pick!==null?"Selected: "+order[pick]:pick===null?"Choose by composition before revealing the version.":"Proof "+(pick+1)+" selected, identity still hidden."}</Readout>
    </Frame>
  );
}

export const ART_PROOFROOM_SECTION: ExtendedSection = {
  id: "art-proofroom",
  title: "Art Proofroom",
  blurb: "Inspect source artwork, proof conversions, and prepare credit and delivery.",
  file: "art-proofroom.tsx",
  entries: [
    { name: "Focal Point Contact Sheet", description: "Pick a focal point and compare how a wide or square cover crops the same illustrated source.", Demo: FocalPointContactSheet },
    { name: "Image Placement Resolution", description: "Calculate the effective print resolution of a source image at a trial placement width.", Demo: ImagePlacementResolution },
    { name: "Artwork Separation Proof", description: "Isolate the shape, accent and type printing plates in an original abstract poster.", Demo: ArtworkSeparationProof },
    { name: "Brandmark Clearspace Ruler", description: "Adjust a mark's protected margin and detect when adjacent typography enters the exclusion zone.", Demo: BrandmarkClearspaceRuler },
    { name: "Rendition Recipe Sheet", description: "Select delivery formats and generate real pixel dimensions for each chosen rendition without upscaling.", Demo: RenditionRecipeSheet },
    { name: "Proof Pin Register", description: "Pin specific review notes to a framed proof, resolve one, and recover resolved annotations separately.", Demo: ProofPinRegister },
    { name: "Credit Line Assembler", description: "Compose a caption credit from a sample creator, work title and optional collection without orphan punctuation.", Demo: CreditLineAssembler },
    { name: "Matte Edge Loupe", description: "Switch matte backgrounds and magnify a shaped edge to compare its silhouette against the artboard.", Demo: MatteEdgeLoupe },
    { name: "Asset Contact Blind Pick", description: "Compare two original abstract compositions anonymously, choose one, then reveal which art version won.", Demo: AssetContactBlindPick },
  ],
};
