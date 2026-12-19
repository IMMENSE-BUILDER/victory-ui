"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const mark = "Museum floorbook";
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
function Choices({ title, items, chosen, change }: { title: string; items: string[]; chosen: string[]; change: (items:string[])=>void }) {
  return <fieldset className="grid min-w-0 gap-2"><legend className="mb-2 text-caption-1-semibold">{title}</legend>{items.map(item => <Tick key={item} label={item} yes={chosen.includes(item)} change={yes=>change(yes?[...chosen,item]:chosen.filter(x=>x!==item))} />)}</fieldset>;
}
function Textbox({ label, value, set, hint }: { label: string; value: string; set:(s:string)=>void; hint?:string }) {
  return <Input label={label} value={value} onChange={set} hint={hint} />;
}
function BadgeList({ items, empty = "No items yet." }: { items:string[]; empty?:string }) {
  return items.length ? <ul className="flex min-w-0 flex-wrap gap-1.5">{items.map(item=><li key={item} className="max-w-full break-words rounded-md border border-separator-border px-2 py-1 text-caption-2-semibold">{item}</li>)}</ul> : <p className="text-caption-1-medium text-text-secondary">{empty}</p>;
}

export function AccessionPrefixRegister() {
  const [yr,Y]=useState("2026");const [seq,S]=useState<Record<string,number>>({"2025":13,"2026":4});const [last,L]=useState("");const fmt=(year:string,n:number)=>year+"."+String(n).padStart(3,"0");
  return (
    <Frame title="Accession Prefix Register" number="01">
      <Choose label="Accession year" items={["2025","2026"]} value={yr} onChange={Y}/><Facts data={[["Next available",fmt(yr,seq[yr]+1)],["Current sequence",String(seq[yr]).padStart(3,"0")]]}/><Action run={()=>{const n=seq[yr]+1;S({...seq,[yr]:n});L(fmt(yr,n))}}>Reserve accession number</Action><Readout>{last?"Reserved locally: "+last:"Select a year to start its independent sequence."}</Readout>
    </Frame>
  );
}

export function CollectionLocationDelta() {
  const spots=["Store A","Gallery 2","Reading room"];const [history,H]=useState<string[]>(["Store A"]);const [dest,D]=useState("Gallery 2");const here=history[history.length-1];
  return (
    <Frame title="Collection Location Delta" number="02">
      <p className="text-caption-1-semibold">Object 26.014 · tide chart</p><Choose label="Destination" items={spots} value={dest} onChange={D}/><div className="flex flex-wrap gap-2"><Action disabled={dest===here} run={()=>H([...history,dest])}>Record movement</Action><Action secondary disabled={history.length<2} run={()=>H(history.slice(0,-1))}>Undo move</Action></div><Readout>Current: {here}. Route: {history.join(" → ")}.</Readout>
    </Frame>
  );
}

export function ExhibitWallRun() {
  const widths:Record<string,number>={"Map print":54,"Paper relief":78,"Fold study":38};const [picked,P]=useState<string[]>(["Map print","Fold study"]);const [wall,W]=useState(170);const used=picked.reduce((s,k)=>s+widths[k],0)+Math.max(0,picked.length-1)*12;
  return (
    <Frame title="Exhibit Wall Run" number="03">
      <Choices title="Works, in selection order" items={Object.keys(widths)} chosen={picked} change={P}/><Dial label="Available wall" min={100} max={240} step={5} unit=" cm" value={wall} onChange={W}/><div className="flex items-center gap-1 rounded-xl bg-background-secondary-default p-2" aria-label={"Hang order: "+picked.join(", ")}>{picked.map((k,i)=><span key={k} className={cx("h-6 min-w-0 rounded-sm",i%2?"bg-chart-2":"bg-chart-1")} style={{flexGrow:widths[k]}}/>)}</div><Readout>{used} cm required, including 12 cm between works. {used>wall?(used-wall)+" cm over.":wall-used+" cm remain."}</Readout>
    </Frame>
  );
}

export function LoanWindowIntersection() {
  const windows:Record<string,[number,number]>={"Main show":[4,19],"Late opening":[16,28],"After hours":[25,30]};const [show,S]=useState("Main show");const [back,B]=useState(21);const lo=Math.max(windows[show][0],7),hi=Math.min(windows[show][1],back);
  return (
    <Frame title="Loan Window Intersection" number="04">
      <Choose label="Exhibition interval" items={Object.keys(windows)} value={show} onChange={S}/><Dial label="Return due, June" min={10} max={28} value={back} onChange={B}/><Facts data={[["Exhibition","Jun "+windows[show].join("–")],["Loan window","Jun 7–"+back]]}/><Readout>{hi<lo?"No overlapping display dates.":"Can display June "+lo+"–"+hi+" inclusive ("+(hi-lo+1)+" days)."}</Readout>
    </Frame>
  );
}

export function BilingualWallLabelProof() {
  const text:Record<string,[string,string]>={English:["River Chart","Ink on paper. The ferry route is drawn from memory."],Español:["Carta del río","Tinta sobre papel. La ruta del ferry está dibujada de memoria."]};const [mode,M]=useState("Both");const selected=mode==="Both"?Object.keys(text):[mode];
  return (
    <Frame title="Bilingual Wall Label Proof" number="05">
      <Choose label="Proof language" items={["Both",...Object.keys(text)]} value={mode} onChange={M}/><div className="grid gap-2">{selected.map(k=><article key={k} lang={k==="English"?"en":"es"} className="border-s-2 border-accent-600 ps-3"><h4 className="text-body-2-semibold">{text[k][0]}</h4><p className="text-caption-1-medium">{text[k][1]}</p></article>)}</div><Readout>{selected.length} label panel{selected.length===1?"":"s"} in proof.</Readout>
    </Frame>
  );
}

export function GalleryTourStopBuilder() {
  const stops:Record<string,number>={"Atrium map":4,"Paper room":8,"Print wall":5,"Reading desk":7};const [on,O]=useState<string[]>(["Atrium map","Paper room"]);const sum=on.reduce((s,k)=>s+stops[k],0)+Math.max(0,on.length-1)*2;
  return (
    <Frame title="Gallery Tour Stop Builder" number="06">
      <Choices title="Add stops in walking order" items={Object.keys(stops)} chosen={on} change={O}/><ol className="grid gap-1">{on.map((s,i)=><li className="text-caption-1-medium" key={s}>{i+1}. {s} · {stops[s]} min</li>)}</ol><Readout>{sum} minutes including 2 min transfers. {sum>25?(sum-25)+" min over the tour slot.":(25-sum)+" min of the 25-minute slot remain."}</Readout>
    </Frame>
  );
}

export function AccessionLabelMatcher() {
  const cards:Record<string,string>={"Pressed fern":"26.018","Harbour map":"26.024","Ferry ticket":"26.105"};const [object,O]=useState("Harbour map");const [code,C]=useState("");const clean=code.trim();
  return (
    <Frame title="Accession Label Matcher" number="07">
      <Choose label="Object card" items={Object.keys(cards)} value={object} onChange={v=>{O(v);C("")}}/><Facts data={[["Object",object],["Catalog no.",cards[object]]]}/><Textbox label="Tray label to compare" value={code} set={C} hint="Example: 26.024"/><Readout>{!clean?"Waiting for a label.":clean===cards[object]?"Accession numbers match.":Object.values(cards).includes(clean)?"Valid accession, but it belongs to another object.":"No matching accession in this tray."}</Readout>
    </Frame>
  );
}

export function VisitorAudioRoute() {
  const catalogue:Record<string,[string,number]>={"12":["The ferry bell",96],"18":["Making paper",150],"27":["Ink impressions",82]};const [code,C]=useState("");const [queue,Q]=useState<string[]>([]);const clean=code.trim();const known=Object.prototype.hasOwnProperty.call(catalogue,clean);const total=queue.reduce((n,k)=>n+catalogue[k][1],0);
  return (
    <Frame title="Visitor Audio Route" number="08">
      <p className="text-caption-2-semibold text-text-secondary">Stop codes: 12 · 18 · 27</p><Textbox label="Object guide code" value={code} set={C}/><div className="flex flex-wrap gap-2"><Action disabled={!known||queue.includes(clean)} run={()=>{Q([...queue,clean]);C("")}}>Add stop</Action><Action secondary disabled={!queue.length} run={()=>Q(queue.slice(0,-1))}>Remove last</Action></div><BadgeList items={queue.map(k=>k+" · "+catalogue[k][0])} empty="Route is empty."/><Readout>{clean&&!known?"Unknown stop. ":queue.includes(clean)?"Already in route. ":""}Listening time {Math.floor(total/60)}:{String(total%60).padStart(2,"0")}.</Readout>
    </Frame>
  );
}

export function ArchiveDrawerFinder() {
  const drawers:[number,number,string][]=[[1,24,"A / upper"],[25,48,"A / lower"],[61,80,"B / upper"],[81,100,"B / lower"]];const [n,N]=useState(37);const match=drawers.find(([a,b])=>a<=n&&n<=b);
  return (
    <Frame title="Archive Drawer Finder" number="09">
      <Dial label="Folio number" min={1} max={110} value={n} onChange={N}/><div className="grid grid-cols-2 gap-1">{drawers.map(([a,b,label])=><div key={label} className={cx("rounded-lg border border-separator-border p-2 text-caption-2-semibold",match?.[2]===label&&"border-s-2 border-s-accent-600 bg-background-secondary-default")}>{label}<span className="block text-text-secondary">{a}–{b}</span></div>)}</div><Readout>{match?"Retrieve folio "+n+" from drawer "+match[2]+".":"No drawer allocation recorded for folio "+n+"."}</Readout>
    </Frame>
  );
}

export function ExhibitHandlingPair() {
  const skills:Record<string,string[]>={Ari:["Prints"],Mei:["Textiles"],Noor:["Prints","Textiles"]};const [first,F]=useState("Ari");const [second,S]=useState("Mei");const [work,W]=useState("Prints");const same=first===second;const eligible=!same&&[first,second].some(k=>skills[k].includes(work));
  return (
    <Frame title="Exhibit Handling Pair" number="10">
      <Choose label="Work type" items={["Prints","Textiles"]} value={work} onChange={W}/><p className="text-caption-2-semibold">Lead</p><Choose label="Lead volunteer" items={Object.keys(skills)} value={first} onChange={F}/><p className="text-caption-2-semibold">Partner</p><Choose label="Second volunteer" items={Object.keys(skills)} value={second} onChange={S}/><Readout>{same?"Select two different people.":eligible?"Pair includes "+work.toLowerCase()+" orientation.":"Neither member has the required orientation."} Local roster only.</Readout>
    </Frame>
  );
}

export const MUSEUM_FLOORBOOK_SECTION: ExtendedSection = {
  id: "museum-floorbook",
  title: "Museum Floorbook",
  blurb: "A registrar’s and gallery team's working tools for accessions, loans, labels, and exhibition planning.",
  file: "museum-floorbook.tsx",
  entries: [
    { name: "Accession Prefix Register", description: "Choose an accession year and reserve the next padded number for that year's collection ledger.", Demo: AccessionPrefixRegister },
    { name: "Collection Location Delta", description: "Move an object between store and gallery and retain a reversible movement record.", Demo: CollectionLocationDelta },
    { name: "Exhibit Wall Run", description: "Order two labeled works on a gallery wall and compute remaining hanging width including required spacing.", Demo: ExhibitWallRun },
    { name: "Loan Window Intersection", description: "Compare an exhibit's opening interval with the lender's permitted days and find the actual display overlap.", Demo: LoanWindowIntersection },
    { name: "Bilingual Wall Label Proof", description: "Switch between two original label translations or inspect the pair side by side before mounting.", Demo: BilingualWallLabelProof },
    { name: "Gallery Tour Stop Builder", description: "Select tour stops in walking order and balance their interpretation time against a fixed visit window.", Demo: GalleryTourStopBuilder },
    { name: "Accession Label Matcher", description: "Match a tray label to the correct object card and surface mismatched accession numbers without changing records.", Demo: AccessionLabelMatcher },
    { name: "Visitor Audio Route", description: "Build an audio-guide route by short code; reject unknown or repeated stops and calculate the listening time.", Demo: VisitorAudioRoute },
    { name: "Archive Drawer Finder", description: "Locate a folio's drawer through its accession range and surface intentional gaps in the numbering.", Demo: ArchiveDrawerFinder },
    { name: "Exhibit Handling Pair", description: "Pair two distinct volunteers for mounting duty and match either member's orientation with the assigned work.", Demo: ExhibitHandlingPair },
  ],
};
