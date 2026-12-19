"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Edition workshop";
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

export function WidowLineProof() {
  const lines=["Between the tide pools","the cartographer stopped","to fold her damp field map","along its softened crease","and mark the last footbridge","in pale blue pencil."];const [cut,C]=useState(5);
  return (
    <Frame title="Widow Line Proof" number="01">
      <Dial label="Lines before page break" min={1} max={5} value={cut} onChange={C}/><div className="grid grid-cols-2 gap-2">{[lines.slice(0,cut),lines.slice(cut)].map((part,i)=><div key={i} className="min-w-0 rounded-lg border border-separator-border p-2"><p className="mb-1 text-caption-2-semibold text-text-secondary">p. {12+i}</p>{part.map(l=><p key={l} className="text-caption-2-medium">{l}</p>)}</div>)}</div><Readout>{cut===5?"Widow: one line carries over to page 13.":cut===1?"Orphan: one line is stranded at the foot of page 12.":"Both fragments have at least two lines."}</Readout>
    </Frame>
  );
}

export function PullQuoteSourcing() {
  const transcript=[["Isha","The archive starts with the small things."],["Dev","A good label lets a stranger find the shelf."],["Isha","Paper remembers every fold."]];const [choice,C]=useState(0);const [credit,K]=useState(true);
  return (
    <Frame title="Pull Quote Sourcing" number="02">
      <ol className="grid gap-1">{transcript.map(([speaker,text],i)=><li key={text}><button type="button" aria-pressed={choice===i} className={cx("w-full rounded-md px-2 py-1 text-start text-caption-1-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",i===choice&&"bg-background-secondary-default")} onClick={()=>C(i)}>{speaker}: {text}</button></li>)}</ol><Tick label="Print speaker credit" yes={credit} change={K}/><blockquote className="border-s-2 border-accent-600 ps-3 text-body-medium">“{transcript[choice][1]}”{credit&&<footer className="mt-1 text-caption-2-semibold text-text-secondary">{transcript[choice][0]}</footer>}</blockquote>
    </Frame>
  );
}

export function BookletImpositionFold() {
  const [pages,P]=useState("16 pages");const [sheet,S]=useState(1);const total=parseInt(pages);const front=[total-2*(sheet-1),1+2*(sheet-1)],back=[front[1]+1,front[0]-1];
  return (
    <Frame title="Booklet Imposition Fold" number="03">
      <Choose label="Booklet extent" items={["8 pages","16 pages","24 pages"]} value={pages} onChange={s=>{P(s);S(1)}}/><Dial label="Sheet from outside" min={1} max={total/4} value={sheet} onChange={S}/>{[["Front",front],["Back",back]].map(([label,pair])=><div key={String(label)} className="grid grid-cols-3 items-center gap-1"><span className="text-caption-2-semibold">{String(label)}</span>{(pair as number[]).map(n=><span key={n} className="rounded border border-separator-border p-2 text-center text-body-medium">{n}</span>)}</div>)}<Readout>{total/4} folded sheets · sheet {sheet}. Reading pages differ from printing order.</Readout>
    </Frame>
  );
}

export function HeadlineLineBreaker() {
  const words=["Where","the","City","Meets","the","Tide"];const [at,A]=useState(3);
  return (
    <Frame title="Headline Line Breaker" number="04">
      <p className="text-caption-2-semibold uppercase text-text-secondary">Sunday feature · display proof</p><h4 className="rounded-xl bg-background-secondary-default p-3 text-title-2-medium"><span className="block">{words.slice(0,at).join(" ")}</span><span className="block">{words.slice(at).join(" ")}</span></h4><Dial label="Break after word" min={1} max={words.length-1} value={at} onChange={A}/><Readout>Line one: {at} words. Line two: {words.length-at} words.</Readout>
    </Frame>
  );
}

export function FootnoteBacklinkProof() {
  const refs=["Field notebook, folio 14","Studio interview, passage 6"];const [i,I]=useState<number|null>(null);const [focusTargets]=useState(()=>new Map<number,HTMLButtonElement>());
  return (
    <Frame title="Footnote Backlink Proof" number="05">
      <p className="text-body-2-medium">The workshop opened near the ferry <button ref={e=>{if(e)focusTargets.set(0,e);else focusTargets.delete(0)}} type="button" aria-label="Read note 1" onClick={()=>I(0)} className="rounded text-caption-1-semibold underline focus-visible:ring-2 focus-visible:ring-border-focus-ring">[1]</button> and later moved inland <button ref={e=>{if(e)focusTargets.set(1,e);else focusTargets.delete(1)}} type="button" aria-label="Read note 2" onClick={()=>I(1)} className="rounded text-caption-1-semibold underline focus-visible:ring-2 focus-visible:ring-border-focus-ring">[2]</button>.</p>{i===null?<Readout>Select an inline reference to inspect its source.</Readout>:<aside className="grid gap-2 rounded-xl border border-separator-border p-2"><p className="text-caption-1-medium">Note {i+1}: {refs[i]}</p><Action secondary run={()=>{focusTargets.get(i)?.focus();I(null)}}>Return to marker {i+1}</Action></aside>}
    </Frame>
  );
}

export function PressSheetBleedGauge() {
  const sizes:Record<string,[number,number]>={"A6":[105,148],"Square":[140,140],"Postcard":[150,100]};const [size,S]=useState("A6");const [bleed,B]=useState(3);const [w,h]=sizes[size];const aw=w+2*bleed,ah=h+2*bleed;
  return (
    <Frame title="Press Sheet Bleed Gauge" number="06">
      <Choose label="Finished trim size" items={Object.keys(sizes)} value={size} onChange={S}/><svg viewBox={[-6,-6,aw+12,ah+12].join(" ")} aria-label="Outer artwork edge and dashed inner trim line" role="img" className="h-24 w-full"><rect x="0" y="0" width={aw} height={ah} className="fill-chart-3"/><rect x={bleed} y={bleed} width={w} height={h} className="fill-background-secondary-default stroke-text-primary" strokeDasharray="3 2"/></svg><Dial label="Bleed per side" min={0} max={8} unit=" mm" value={bleed} onChange={B}/><Facts data={[["Trim",w+" × "+h+" mm"],["Artwork",aw+" × "+ah+" mm"]]}/>
    </Frame>
  );
}

export function IndexLocatorCollator() {
  const [raw,R]=useState("12, 7, 8, 9, 12, 18");const tokens=raw.trim()?raw.split(",").map(x=>x.trim()):[];const valid=tokens.length>0&&tokens.every(x=>/^[1-9]\d{0,3}$/.test(x));const nums=[...new Set(tokens.map(Number))].sort((a,b)=>a-b);const groups:number[][]=[];if(valid)for(const x of nums){const group=groups[groups.length-1];if(group&&x===group[group.length-1]+1)group.push(x);else groups.push([x]);}
  return (
    <Frame title="Index Locator Collator" number="07">
      <Textbox label="Page locators" value={raw} set={R} hint="Comma-separated positive page numbers, up to 9999."/><p className="text-caption-2-semibold uppercase text-text-secondary">Printed index line</p><Readout>{valid?"Bookbinding, "+groups.map(g=>g.length>1?g[0]+"–"+g[g.length-1]:g[0]).join(", "):"Enter valid comma-separated page numbers."}</Readout>
    </Frame>
  );
}

export function GlossaryFirstUse() {
  const words=["The","RIP","queues","the","PDF","before","the","RIP","starts."];const terms:Record<string,string>={RIP:"raster image processor",PDF:"portable document format"};const [selected,S]=useState(["RIP"]);const text=words.map((w,i)=>selected.includes(w)&&words.indexOf(w)===i?terms[w]+" ("+w+")":w).join(" ");
  return (
    <Frame title="Glossary First Use" number="08">
      <Choices title="Expand the first mention" items={Object.keys(terms)} chosen={selected} change={S}/><blockquote className="rounded-xl border-s-2 border-accent-600 bg-background-secondary-default p-3 text-body-medium">{text}</blockquote><Readout>{selected.length} abbreviation{selected.length===1?"":"s"} expanded. Later occurrences stay short.</Readout>
    </Frame>
  );
}

export function SignatureStartPlanner() {
  const [end,E]=useState(17);const [side,S]=useState("Recto only");const next=end+1;const blank=side==="Recto only"&&next%2===0;const start=next+(blank?1:0);
  return (
    <Frame title="Signature Start Planner" number="09">
      <Dial label="Previous section ends on page" min={1} max={80} value={end} onChange={E}/><Choose label="New section starts on" items={["Recto only","Next available"]} value={side} onChange={S}/><div className="grid grid-cols-2 gap-2"><div className="rounded-s-xl border border-separator-border p-3 text-caption-1-semibold">Previous · {end}</div><div className="rounded-e-xl border border-separator-border p-3 text-caption-1-semibold">Opening · {start}</div></div><Readout>{blank?"Insert blank verso at page "+next+".":"No blank page needed."} Opening is {start%2?"recto":"verso"}.</Readout>
    </Frame>
  );
}

export const EDITION_WORKSHOP_SECTION: ExtendedSection = {
  id: "edition-workshop",
  title: "Edition Workshop",
  blurb: "Editorial instruments for composing, proofing, and imposing original work.",
  file: "edition-workshop.tsx",
  entries: [
    { name: "Widow Line Proof", description: "Shift a page break, inspect the split paragraph and identify one-line fragments on either page.", Demo: WidowLineProof },
    { name: "Pull Quote Sourcing", description: "Lift an exact excerpt from an original interview and keep its speaker attribution attached.", Demo: PullQuoteSourcing },
    { name: "Booklet Imposition Fold", description: "Select a sheet in a saddle-stitched booklet and read the printer's front and back page pairing.", Demo: BookletImpositionFold },
    { name: "Headline Line Breaker", description: "Set a manual hinge in a headline and preview the resulting two-line display.", Demo: HeadlineLineBreaker },
    { name: "Footnote Backlink Proof", description: "Select a note marker in a sentence, inspect its source, and return focus to the original marker.", Demo: FootnoteBacklinkProof },
    { name: "Press Sheet Bleed Gauge", description: "Inspect trim and bleed bounds at press-ready sizes and calculate the artwork extents.", Demo: PressSheetBleedGauge },
    { name: "Index Locator Collator", description: "Enter page locators and normalize a back-of-book index into deduplicated numbers and contiguous ranges.", Demo: IndexLocatorCollator },
    { name: "Glossary First Use", description: "Expand or collapse the first occurrence of each abbreviation without expanding later mentions.", Demo: GlossaryFirstUse },
    { name: "Signature Start Planner", description: "Plan where a new section begins and insert a blank verso only when a recto start needs it.", Demo: SignatureStartPlanner },
  ],
};
