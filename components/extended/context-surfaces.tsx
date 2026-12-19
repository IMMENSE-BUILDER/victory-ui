"use client";

import { useId, useState } from "react";
import { RiAlignLeft, RiArrowDownSLine, RiArrowRightSLine, RiBookOpenLine, RiChat1Line, RiCloseLine, RiFilePaper2Line, RiInformationLine, RiLayoutGridLine, RiLayoutRowLine, RiStickyNoteLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const card = "grid w-full min-w-0 gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const subcard = "min-w-0 rounded-lg border border-border-button-default bg-background-secondary-default p-2";
const head = "text-body-2-semibold text-text-primary";
const sub = "text-caption-1-regular text-text-secondary";
const action = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring motion-reduce:transition-none disabled:opacity-50";

export function SplitContextSurface() {
  const [focus, setFocus] = useState<"all" | "note" | "source">("all");
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-1">
        <span className={cx(head, "me-auto")}>Reading desk</span>
        <button type="button" className={action} aria-pressed={focus === "note"} onClick={() => setFocus(focus === "note" ? "all" : "note")}>Note</button>
        <button type="button" className={action} aria-pressed={focus === "source"} onClick={() => setFocus(focus === "source" ? "all" : "source")}>Source</button>
      </div>
      <div className={cx("grid gap-1", focus === "all" && "grid-cols-2")}>
        {focus !== "source" && <article className={subcard}><RiStickyNoteLine aria-hidden className="mb-1 size-4 text-foreground-icon-secondary" /><p className={head}>Onboarding caveat</p><p className={sub}>Check activation before sending a reminder.</p></article>}
        {focus !== "note" && <article className={subcard}><RiBookOpenLine aria-hidden className="mb-1 size-4 text-foreground-icon-secondary" /><p className={head}>Research brief</p><p className={sub}>6 of 8 accounts finished setup the same day.</p></article>}
      </div>
    </div>
  );
}

export function PairedPropertyPanel() {
  const parents = [["Format", "Editorial"], ["Retention", "90 days"], ["Reading mode", "Continuous"]];
  const [overrides, showOverrides] = useState(false);
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><span className={head}>Inherited properties</span><button type="button" aria-pressed={overrides} className={action} onClick={() => showOverrides(!overrides)}>Overrides only</button></div>
      <dl className="divide-y divide-separator-border">
        {parents.filter((_, index) => !overrides || index === 1).map(([key, value]) => <div key={key} className="flex items-center justify-between gap-2 py-1.5"><dt className={sub}>{key}</dt><dd className={head}>{key === "Retention" ? <><del className={sub}>{value}</del> 30 days</> : value}</dd></div>)}
      </dl>
    </div>
  );
}

export function AnnotationAnchorSurface() {
  const [note, setNote] = useState<number | null>(1);
  const notes = ["Verify with the billing sample.", "Check this at narrow widths."];
  const id = useId();
  return (
    <figure className={card}>
      <figcaption className={head}>Scan notes on the layout</figcaption>
      <div className="flex items-center justify-between rounded-lg bg-background-secondary-default p-2">
        <span aria-hidden className="h-2 w-14 rounded-full bg-separator-border" />
        <div className="flex gap-1">{notes.map((text, index) => <button key={text} type="button" aria-label={"Annotation " + (index + 1)} aria-controls={id} aria-expanded={note === index} className={cx(action, "rounded-full", note === index && "bg-background-tertiary-default")} onClick={() => setNote(note === index ? null : index)}>{index + 1}</button>)}</div>
      </div>
      <p id={id} role="status" className={sub}>{note === null ? "Select an anchor to read its note." : notes[note]}</p>
    </figure>
  );
}

export function CornerActionPeek() {
  const [tools, setTools] = useState(false);
  const [locked, lock] = useState(false);
  const id = useId();
  return (
    <div className={card}>
      <div className="flex items-start justify-between gap-2">
        <div><div className={head}>Research note</div><p className={sub}>Last changed yesterday</p></div>
        <button type="button" className={action} onClick={() => setTools(!tools)} aria-expanded={tools} aria-controls={id}>Actions<RiArrowDownSLine aria-hidden className="size-4" /></button>
      </div>
      <div id={id} hidden={!tools} className={subcard}>
        <button type="button" className={action} onClick={() => lock(!locked)} aria-pressed={locked}>{locked ? "Unlock sample" : "Lock sample"}</button>
      </div>
      <span role="status" className={sub}>{locked ? "Read-only note" : "Editable note"}</span>
    </div>
  );
}

export function SplitUnitMeasurementCard() {
  const [metric, setMetric] = useState(true);
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className={head}>Layout measurement</p><button type="button" className={action} aria-pressed={!metric} onClick={() => setMetric(!metric)}>Inches</button></div>
      <dl className="grid grid-cols-2 gap-1" aria-live="polite">
        {[["Width", 240], ["Height", 160]].map(([label, size]) => <div key={label} className={subcard}><dt className={sub}>{label}</dt><dd className="text-title-3-semibold text-text-primary tabular-nums">{metric ? size : (Number(size) / 25.4).toFixed(2)} <span className={sub}>{metric ? "mm" : "in"}</span></dd></div>)}
      </dl>
    </div>
  );
}

export function GlossaryDefinitionCard() {
  const terms = [["The canonical copy", "The edit to keep when different copies disagree."], ["Derived copy", "A version regenerated from the canonical source."]];
  const [position, move] = useState(0);
  return (
    <aside className={card} aria-label="Glossary">
      <div className="flex items-center justify-between gap-2"><p className={sub}>Glossary · {position + 1} / {terms.length}</p><button type="button" className={action} onClick={() => move((position + 1) % terms.length)}>Next term<RiArrowRightSLine aria-hidden className="size-4 rtl:-scale-x-100" /></button></div>
      <dl className={subcard} aria-live="polite"><dt className={head}>{terms[position][0]}</dt><dd className={sub}>{terms[position][1]}</dd></dl>
    </aside>
  );
}

export function HandoffEvidenceSurface() {
  const [evidence, setEvidence] = useState(false);
  const id = useId();
  return (
    <article className={card}>
      <div className="flex items-start justify-between gap-2"><div><p className={head}>Mobile review handoff</p><p className={sub}>Maya → Quality team</p></div><RiChat1Line className="size-4 text-foreground-icon-secondary" aria-hidden /></div>
      <p className={sub}>The title no longer wraps into the main action.</p>
      <button type="button" className={cx(action, "justify-self-start")} onClick={() => setEvidence(!evidence)} aria-controls={id} aria-expanded={evidence}><RiFilePaper2Line aria-hidden className="size-4" />{evidence ? "Hide evidence" : "Show evidence"}</button>
      <div hidden={!evidence} id={id} className={cx(subcard, sub)}>At a 390 px viewport, the title can wrap to two lines while the action stays in view.</div>
    </article>
  );
}

export function ClickToPopulateEmptySurface() {
  const [count, setCount] = useState(0);
  return (
    <div className={card}>
      <p className={head}>Working tray</p>
      <div className={cx("min-h-16 rounded-lg border p-2", count ? "border-border-button-default bg-background-secondary-default" : "border-dashed border-border-button-default")} role="status">
        {!count ? <p className={sub}>Nothing collected yet. Add a sample to see the tray fill.</p> : <ul className="flex flex-wrap gap-1">{Array.from({ length: count }, (_, index) => <li key={index} className={cx("rounded-sm bg-background-primary-default px-2 py-1", head)}>Clip {index + 1}</li>)}</ul>}
      </div>
      <div className="flex flex-wrap gap-1"><button type="button" className={action} disabled={count >= 4} onClick={() => setCount(count + 1)}>Add clip</button><button type="button" className={action} disabled={!count} onClick={() => setCount(0)}>Clear tray</button></div>
    </div>
  );
}

export function CanvasContextMode() {
  const [layout, setLayout] = useState<"columns" | "rows">("columns");
  return (
    <div className={card}>
      <div className="flex items-center gap-1"><p className={cx(head, "me-auto")}>Canvas arrangement</p>
        <button type="button" className={action} aria-label="Arrange the sample in columns" aria-pressed={layout === "columns"} onClick={() => setLayout("columns")}><RiLayoutGridLine aria-hidden className="size-4" /></button>
        <button type="button" className={action} aria-label="Arrange the sample in rows" aria-pressed={layout === "rows"} onClick={() => setLayout("rows")}><RiLayoutRowLine aria-hidden className="size-4" /></button>
      </div>
      <div className={cx("grid gap-1", layout === "columns" && "grid-cols-2")}>
        <div className={subcard}><RiAlignLeft aria-hidden className="size-4 text-foreground-icon-secondary" /><span className={sub}>Opening panel</span></div>
        <div className={subcard}><RiFilePaper2Line aria-hidden className="size-4 text-foreground-icon-secondary" /><span className={sub}>Evidence panel</span></div>
      </div>
    </div>
  );
}

export function DismissibleSurfaceNote() {
  const [show, setShow] = useState(true);
  return (
    <div className={card}>
      <h3 className={head}>Reading view</h3>
      {show ? <div className={cx(subcard, "flex items-start gap-2")}><RiInformationLine aria-hidden className="mt-0.5 size-4 shrink-0 text-foreground-icon-secondary" />
        <p className={cx(sub, "flex-1")}>The labels match the desktop editor. This hint stays local to the preview.</p>
        <button type="button" className={action} aria-label="Dismiss reading hint" onClick={() => setShow(false)}><RiCloseLine aria-hidden className="size-4" /></button>
      </div> : <div className="flex flex-wrap items-center gap-2"><p className={sub} role="status">Reading hint hidden</p><button type="button" className={action} onClick={() => setShow(true)}>Restore hint</button></div>}
    </div>
  );
}

export const CONTEXT_SURFACES_SECTION: ExtendedSection = {
  id: "context-surfaces",
  title: "Context Surfaces",
  blurb: "Keep secondary context at hand without losing room for the main work.",
  file: "context-surfaces.tsx",
  entries: [
    { name: "Split Context Surface", description: "Read a source alongside its note, or focus either pane.", Demo: SplitContextSurface },
    { name: "Paired Property Panel", description: "Show inherited values and filter to the overridden values.", Demo: PairedPropertyPanel },
    { name: "Annotation Anchor Surface", description: "Bind local notes to numbered anchors on a design surface.", Demo: AnnotationAnchorSurface },
    { name: "Corner Action Peek", description: "Disclose object-level controls without taking space from the note.", Demo: CornerActionPeek },
    { name: "Split Unit Measurement Card", description: "Compare width and height across locale-friendly unit presentations.", Demo: SplitUnitMeasurementCard },
    { name: "Glossary Definition Card", description: "Read a compact definition beside the content using the term.", Demo: GlossaryDefinitionCard },
    { name: "Handoff Evidence Surface", description: "When taking over a task, reveal its concrete verification evidence.", Demo: HandoffEvidenceSurface },
    { name: "Click to Populate Empty Surface", description: "Transition a working tray from empty to collected material.", Demo: ClickToPopulateEmptySurface },
    { name: "Canvas Context Mode", description: "Recompose a paired workspace between rows and columns.", Demo: CanvasContextMode },
    { name: "Dismissible Surface Note", description: "Dismiss a context-only reading hint and restore it on demand.", Demo: DismissibleSurfaceNote },
  ],
};
