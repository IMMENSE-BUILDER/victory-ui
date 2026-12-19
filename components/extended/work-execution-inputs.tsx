"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { Textarea } from "@/components/base/textarea/textarea";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const body = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const spread = "flex min-w-0 flex-wrap items-center justify-between gap-2";
const controls = "flex flex-wrap items-center gap-1.5";
const note = "text-caption-1-regular text-text-secondary";
const cell = "min-w-0 rounded-lg bg-background-tertiary-default px-2 py-1.5 transition-colors duration-150 motion-reduce:transition-none";
const slugify = (value: string) => value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");

function IntakeStatus({ children }: { children: ReactNode }) {
  return <p role="status" className={note}>{children}</p>;
}

export function DatasetHeaderNormalization() {
  const [header, setHeader] = useState("Topic ID, Report Date, Review Notes");
  const fields = header.slice(0, 150).split(",").slice(0, 8).map(part => part.trim()).filter(Boolean);
  const normalized = fields.map(slugify);
  const conflicts = new Set(normalized.filter((key, i) => normalized.indexOf(key) < i));
  return <div className={body}>
    <Input label="Unquoted comma-separated headers" size="small" value={header} onChange={setHeader} />
    <dl className="grid gap-1.5">{fields.map((field, i) => <div className={cx(spread, cell)} key={i}><dt className="break-all">{field}</dt><dd className="break-all"><code dir="ltr">{normalized[i] || "Missing key"}</code></dd></div>)}</dl>
    <IntakeStatus>{conflicts.size ? "Collision: " + Array.from(conflicts).map(key => key || "empty").join(", ") : normalized.some(key => !key) ? "One or more headers cannot be normalized." : fields.length + " unique field keys."}</IntakeStatus>
  </div>;
}

export function InputBundleSplitPreview() {
  const docs = [{ name: "Notes", size: 8 }, { name: "FAQ", size: 5 }, { name: "Examples", size: 4 }, { name: "History", size: 3 }];
  const [limit, setLimit] = useState(10);
  const groups: { names: string[]; size: number }[] = [];
  const skipped: string[] = [];
  for (const doc of docs) {
    const current = groups.at(-1);
    if (doc.size > limit) { skipped.push(doc.name); continue; }
    if (!current || current.size + doc.size > limit) groups.push({ names: [doc.name], size: doc.size });
    else { current.names.push(doc.name); current.size += doc.size; }
  }
  return <div className={body}>
    <div className={spread}><span className="text-body-2-medium">Bundle cap</span><span>{limit} MB</span></div>
    <Slider thumbLabel="Bundle size cap in megabytes" minValue={4} maxValue={20} value={limit} onChange={setLimit} />
    <ol className="grid gap-1.5">{groups.map((group, i) => <li key={i} className={cx(spread, cell)}><span>{group.names.join(" + ")}</span><span className={note}>{group.size} MB</span></li>)}</ol>
    <IntakeStatus>{groups.length} bundles. {skipped.length ? skipped.join(", ") + " exceeds the cap." : "Every file fits."}</IntakeStatus>
  </div>;
}

export function ToolArgumentSchemaSketch() {
  const [name, setName] = useState("page_limit");
  const [format, setFormat] = useState<"string" | "integer" | "boolean">("integer");
  const [required, setRequired] = useState(true);
  const clean = slugify(name).slice(0, 32);
  const preview = clean ? { type: "object", properties: { [clean]: { type: format } }, ...(required ? { required: [clean] } : {}) } : null;
  return <div className={body}>
    <Input label="Property name" size="small" value={name} onChange={setName} inputDir="ltr" />
    <div className={spread}>
      <div role="group" aria-label="Property type" className={controls}>{(["string", "integer", "boolean"] as const).map(kind => <Button key={kind} size="xs" variant="secondary" aria-pressed={format === kind} onClick={() => setFormat(kind)}>{kind}</Button>)}</div>
      <Checkbox size="sm" isSelected={required} onChange={setRequired}>Required</Checkbox>
    </div>
    {preview ? <pre dir="ltr" className={cx(cell, "whitespace-pre-wrap break-all text-caption-1-regular")} aria-label="Local schema preview">{JSON.stringify(preview, null, 2)}</pre> : <IntakeStatus>Enter a property name to generate the schema.</IntakeStatus>}
  </div>;
}

export function FileTypeIntakeValidator() {
  const fixtures = [
    { name: "source.csv", reported: "text/csv", observed: "text/csv" },
    { name: "agenda.pdf", reported: "application/pdf", observed: "application/pdf" },
    { name: "renamed.csv", reported: "text/csv", observed: "text/plain" },
  ];
  const [selected, setSelected] = useState(0);
  const [checked, setChecked] = useState(false);
  const current = fixtures[selected];
  const pass = current.reported === current.observed && current.observed === "text/csv";
  return <div className={body}>
    <div role="group" aria-label="Sample file" className={controls}>{fixtures.map((file, i) => <Button size="xs" variant="secondary" key={file.name} aria-pressed={selected === i} onClick={() => { setSelected(i); setChecked(false); }}>{file.name}</Button>)}</div>
    <dl className="grid grid-cols-2 gap-1.5">
      <div className={cell}><dt className={note}>Reported type</dt><dd><bdi>{current.reported}</bdi></dd></div>
      <div className={cell}><dt className={note}>Accepted type</dt><dd><bdi>text/csv</bdi></dd></div>
    </dl>
    <div className={spread}><IntakeStatus>{checked ? pass ? "Accepted example." : "Rejected: observed " + current.observed + "." : "Preview only; no file opened."}</IntakeStatus>
      <Button size="xs" disabled={checked} onClick={() => setChecked(true)}>Check fixture</Button></div>
  </div>;
}

export function ExecutionBatchFraming() {
  const [text, setText] = useState("brief-01\nbrief-02\nbrief-03\nbrief-04\nbrief-05");
  const [size, setSize] = useState(2);
  const items = text.split("\n").map(value => value.trim().slice(0, 28)).filter(Boolean).slice(0, 12);
  const batches = Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));
  return <div className={body}>
    <Textarea label="Input IDs (one per line)" size="small" rows={2} value={text} maxLength={240} onChange={setText} />
    <Slider thumbLabel="Input IDs per batch" minValue={1} maxValue={5} value={size} onChange={setSize} />
    <ol aria-label="Preview batches" className="grid gap-1.5">{batches.map((batch, i) => <li key={i} className={cx(cell, "break-words")}>Batch {i + 1}: {batch.join(", ")}</li>)}</ol>
    <IntakeStatus>{items.length} non-empty inputs, up to {size} per batch. Preview limited to 12 items.</IntakeStatus>
  </div>;
}

export function InputTimeOffsetNormalizer() {
  const [zone, setZone] = useState<0 | 330 | -300>(330);
  const utc = new Date(Date.UTC(2026, 4, 8, 9, 0) - zone * 60_000).toISOString().replace(".000", "");
  return <div className={body}>
    <p className="text-body-2-medium">Local fixture: May 8, 2026 at 09:00</p>
    <div role="group" className={controls} aria-label="Explicit UTC offset">
      {([{ offset: 0, label: "UTC" }, { offset: 330, label: "+05:30" }, { offset: -300, label: "−05:00" }] as const).map(option =>
        <Button key={option.offset} size="xs" variant="secondary" aria-pressed={zone === option.offset} onClick={() => setZone(option.offset)}>{option.label}</Button>)}
    </div>
    <dl className={cell}><dt className={note}>Normalized UTC timestamp</dt><dd><code dir="ltr" className="break-all">{utc}</code></dd></dl>
  </div>;
}

export function OptionalInputResolution() {
  const [description, setDescription] = useState("");
  const [fallback, setFallback] = useState(true);
  const selected = description.trim() || (fallback ? "Describe key decisions only" : "");
  const origin = description.trim() ? "provided input" : fallback ? "workflow default" : "omitted";
  return <div className={body}>
    <Input label="Summary brief (optional)" size="small" value={description} onChange={setDescription} />
    <Checkbox size="sm" isSelected={fallback} onChange={setFallback} isDisabled={Boolean(description.trim())}>Use default when empty</Checkbox>
    <div className={cell}><p className={note}>Effective input · {origin}</p><p className="break-words">{selected || "No brief included"}</p></div>
  </div>;
}

export function ExecutionHeadingSlug() {
  const [display, setDisplay] = useState("R&D Review: May 2026");
  const [reserved, setReserved] = useState(["r_d_review_may_2026"]);
  const key = slugify(display).slice(0, 48);
  const conflict = reserved.includes(key);
  return <form className={body} onSubmit={event => { event.preventDefault(); if (key && !conflict) setReserved(before => [...before, key]); }}>
    <Input label="Run heading" size="small" onChange={setDisplay} value={display} />
    <p className={cell}><code dir="ltr" className="break-all">{key || "No key generated"}</code></p>
    <div className={spread}><IntakeStatus>{conflict ? "Key already reserved. Choose a different heading." : key ? "Unique in this fixture." : "Use letters or numbers to generate a key."}</IntakeStatus>
      <Button size="xs" type="submit" disabled={conflict || !key}>Reserve key</Button></div>
  </form>;
}

export function RetrievalContextOrder() {
  const [context, setContext] = useState(["User notes", "Product handbook", "Q2 decision"]);
  function shift(index: number) {
    if (index < 1) return;
    setContext(before => {
      const next = before.slice(); [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  }
  return <div className={body}>
    <p className={note}>Read order (first context has priority)</p>
    <ol className="grid gap-1.5">{context.map((item, i) => <li key={item} className={cx(spread, cell)}>
      <span>{i + 1}. {item}</span><Button size="xs" variant="ghost" aria-label={"Move " + item + " earlier"} disabled={i === 0} onClick={() => shift(i)}>Earlier</Button>
    </li>)}</ol>
    <IntakeStatus>Top context: {context[0]}.</IntakeStatus>
  </div>;
}

export function LocalTestFixtureComposer() {
  const [name, setName] = useState("roadmap summary");
  const [empty, setEmpty] = useState(false);
  const [notes, setNotes] = useState(true);
  const fixture = { label: name.trim().slice(0, 48), input: empty ? [] : ["milestone", "owner"], ...(notes ? { expected: empty ? "ask for missing items" : "produce summary" } : {}) };
  return <div className={body}>
    <Input size="small" label="Fixture label" value={name} onChange={setName} />
    <div className={controls}><Checkbox size="sm" isSelected={empty} onChange={setEmpty}>Test empty input</Checkbox><Checkbox size="sm" isSelected={notes} onChange={setNotes}>Include expected outcome</Checkbox></div>
    <pre dir="ltr" aria-label="Runnable fixture JSON" className={cx(cell, "whitespace-pre-wrap break-all text-caption-1-regular")}>{JSON.stringify(fixture, null, 2)}</pre>
  </div>;
}

export const WORK_EXECUTION_INPUTS_SECTION: ExtendedSection = {
  id: "work-execution-inputs",
  title: "Execution Inputs",
  blurb: "Shape test inputs so runs are explicit, repeatable, and easy to inspect.",
  file: "work-execution-inputs.tsx",
  entries: [
    { name: "Dataset Header Normalization", description: "Turn sample column headings into keys and catch name collisions.", Demo: DatasetHeaderNormalization },
    { name: "Input Bundle Split Preview", description: "Pack ordered input files within a cap and report oversized files separately.", Demo: InputBundleSplitPreview },
    { name: "Tool Argument Schema Sketch", description: "Create a minimal JSON schema for one typed argument.", Demo: ToolArgumentSchemaSketch },
    { name: "File Type Intake Validator", description: "Compare reported and observed example file types with the intake contract.", Demo: FileTypeIntakeValidator },
    { name: "Execution Batch Framing", description: "Group entered identifiers into deterministic batches.", Demo: ExecutionBatchFraming },
    { name: "Input Time Offset Normalizer", description: "Convert a test timestamp from an explicit offset into UTC.", Demo: InputTimeOffsetNormalizer },
    { name: "Optional Input Resolution", description: "Show whether an argument is provided, supplied by default or omitted.", Demo: OptionalInputResolution },
    { name: "Execution Heading Slug", description: "Preview a stable heading key and prevent duplicate reservations.", Demo: ExecutionHeadingSlug },
    { name: "Retrieval Context Order", description: "Reorder source precedence using accessible keyboard buttons.", Demo: RetrievalContextOrder },
    { name: "Local Test Fixture Composer", description: "Compose a copyable test fixture with optional expected outcome and empty input.", Demo: LocalTestFixtureComposer },
  ],
};
