"use client";

import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { Textarea } from "@/components/base/textarea/textarea";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const pane = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const row = "flex min-w-0 flex-wrap items-center justify-between gap-2";
const controls = "flex flex-wrap items-center gap-1.5";
const quiet = "text-caption-1-regular text-text-secondary";
const slab = "min-w-0 rounded-lg bg-background-tertiary-default px-2 py-1.5 transition-colors duration-150 motion-reduce:transition-none";

function AuditStatus({ children }: { children: ReactNode }) {
  return <p role="status" className={quiet}>{children}</p>;
}

export function AuditEventKindFilter() {
  const events = [
    { minute: "09:13", kind: "Read", label: "Loaded project brief" },
    { minute: "09:15", kind: "Review", label: "Reviewed revision scope" },
    { minute: "09:16", kind: "Write", label: "Saved local draft" },
    { minute: "09:18", kind: "Review", label: "Marked draft as verified" },
  ];
  const [filter, setFilter] = useState("All");
  const visible = events.filter(item => filter === "All" || item.kind === filter);
  return <div className={pane}>
    <div className={controls} role="group" aria-label="Audit event kind">{["All", "Read", "Review", "Write"].map(kind => <Button key={kind} size="xs" variant="secondary" aria-pressed={filter === kind} onClick={() => setFilter(kind)}>{kind}</Button>)}</div>
    <ol className="grid gap-1.5">{visible.map(item => <li key={item.minute} className={cx(row, slab)}><span>{item.label}</span><time className={quiet}>{item.minute}</time></li>)}</ol>
    <AuditStatus>Showing {visible.length} of {events.length} entries.</AuditStatus>
  </div>;
}

export function AuditDecisionPath() {
  const checks = [
    { name: "Requested scope", result: "Matches", why: "Input is a designated demo report." },
    { name: "Operation type", result: "Write", why: "The tool would update an existing report." },
    { name: "Approval", result: "Missing", why: "No recorded grant for changing that report." },
  ];
  const [cursor, setCursor] = useState(0);
  return <div className={pane}>
    <div className={row}><span className="text-body-2-medium">{checks[cursor].name}</span><span className={slab}>{checks[cursor].result}</span></div>
    <p aria-live="polite" className={quiet}>{checks[cursor].why}</p>
    <div className={row}><span className={quiet}>{cursor + 1} of {checks.length} · outcome: requires review</span><div className={controls}>
      <Button size="xs" variant="secondary" disabled={cursor === 0} onClick={() => setCursor(cursor - 1)}>Previous</Button>
      <Button size="xs" disabled={cursor === checks.length - 1} onClick={() => setCursor(cursor + 1)}>Next check</Button>
    </div></div>
  </div>;
}

export function AuditActorCorrelation() {
  const candidates = [{ id: "J08", name: "Indexer", run: "R42" }, { id: "J14", name: "Summary worker", run: "R62" }, { id: "J23", name: "Review worker", run: "R61" }];
  const [picked, setPicked] = useState("J08");
  const [confirmed, setConfirmed] = useState("");
  const actor = candidates.find(candidate => candidate.id === picked)!;
  return <div className={pane}>
    <p className={quiet}>Unmapped save event belongs to run R62.</p>
    <ul className="grid gap-1.5">{candidates.map(candidate => <li key={candidate.id} className={cx(row, slab)}>
      <span>{candidate.name} · {candidate.run}</span>
      <Button size="xs" variant="ghost" aria-label={"Select " + candidate.name} aria-pressed={picked === candidate.id} onClick={() => { setPicked(candidate.id); setConfirmed(""); }}>{picked === candidate.id ? "Selected" : "Select"}</Button>
    </li>)}</ul>
    <div className={row}><AuditStatus>{confirmed ? "Matched " + confirmed + "." : actor.run !== "R62" ? "Selected actor belongs to a different run." : "Run identifier matches."}</AuditStatus>
      <Button size="xs" disabled={actor.run !== "R62" || Boolean(confirmed)} onClick={() => setConfirmed(actor.name)}>Record match</Button></div>
  </div>;
}

export function StatusLedgerTimeTravel() {
  const events = [
    { state: "Waiting", label: "09:12 · Job submitted" },
    { state: "Active", label: "09:13 · Worker started" },
    { state: "Held", label: "09:16 · Review requested" },
    { state: "Active", label: "09:20 · Review approved" },
    { state: "Done", label: "09:24 · Summary saved" },
  ];
  const [point, setPoint] = useState(4);
  return <div className={pane}>
    <Slider thumbLabel="Ledger event position" value={point} minValue={0} maxValue={events.length - 1} onChange={setPoint} />
    <dl className={slab} aria-live="polite"><dt className={quiet}>{events[point].label}</dt><dd>{events[point].state}</dd></dl>
    <ol className="grid grid-cols-5 gap-1" aria-label="Recorded states">{events.map((event, i) => <li key={event.label} aria-current={i === point ? "step" : undefined} className={cx("break-words border-t-2 pt-1 text-caption-1-regular transition-colors duration-150 motion-reduce:transition-none", i === point ? "border-chart-1 text-text-primary" : "border-separator-border text-text-secondary")}>{event.state}</li>)}</ol>
  </div>;
}

export function AuditRetentionException() {
  const records = [
    { id: "Run R48", age: 19 },
    { id: "Run R53", age: 12 },
    { id: "Run R58", age: 4 },
  ];
  const [days, setDays] = useState(14);
  const [pinned, setPinned] = useState(false);
  const kept = records.filter(record => record.age <= days || (record.id === "Run R48" && pinned)).length;
  return <div className={pane}>
    <div className={row}><span className="text-body-2-medium">Retention preview</span><span>{days} days</span></div>
    <Slider thumbLabel="Default retention in days" minValue={5} maxValue={30} value={days} onChange={setDays} />
    <Checkbox size="sm" isSelected={pinned} onChange={setPinned}>Retain R48 for open review</Checkbox>
    <ul className="grid gap-1.5">{records.map(record => <li key={record.id} className={cx(row, slab)}>
      <span>{record.id} · {record.age}d old</span><span className={quiet}>{record.id === "Run R48" && pinned ? "Exception" : record.age <= days ? "Keep" : "Would expire"}</span>
    </li>)}</ul>
    <AuditStatus>{kept}/{records.length} kept; no records deleted.</AuditStatus>
  </div>;
}

export function MinimalAuditExport() {
  const [format, setFormat] = useState<"text" | "JSON">("text");
  const [message, setMessage] = useState("");
  const record = { id: "E-391", decision: "reviewed", scope: "sample summary" };
  const content = format === "text" ? "Event E-391: reviewed (sample summary)" : JSON.stringify(record, null, 2);
  async function copy() {
    try { await navigator.clipboard.writeText(content); setMessage("Copied example " + format + "."); }
    catch { setMessage("Clipboard unavailable. Select the text to copy manually."); }
  }
  return <div className={pane}>
    <div className={controls} role="group" aria-label="Audit export format">{(["text", "JSON"] as const).map(value => <Button key={value} size="xs" variant="secondary" aria-pressed={format === value} onClick={() => { setFormat(value); setMessage(""); }}>{value}</Button>)}</div>
    <Textarea label="Audit export preview" value={content} isReadOnly rows={2} size="small" />
    <div className={row}><AuditStatus>{message || "Includes only event, decision and scope."}</AuditStatus><Button size="xs" onClick={copy}>Copy record</Button></div>
  </div>;
}

export function RedactionAuditProof() {
  const checks = ["Source fields inventoried", "Export reviewed", "Source values omitted"];
  const [finished, setFinished] = useState<string[]>([]);
  const [proof, setProof] = useState(false);
  return <div className={pane}>
    <p className="text-body-2-medium">Export R19 · contact fields</p>
    <ul className="grid gap-1.5">{checks.map(check => <li key={check}><Checkbox size="sm" isSelected={finished.includes(check)} onChange={value => { setProof(false); setFinished(before => value ? [...before, check] : before.filter(item => item !== check)); }}>{check}</Checkbox></li>)}</ul>
    {proof && <p className={slab} role="status">R19: redaction confirmed; audit stores check names, not contact values.</p>}
    <Button size="xs" disabled={proof || finished.length !== checks.length} onClick={() => setProof(true)}>Create proof record</Button>
  </div>;
}

export function AuditBaselineBookmark() {
  const batches = [{ name: "Initial", completed: 12, blocked: 5 }, { name: "Mid-review", completed: 17, blocked: 4 }, { name: "Recent", completed: 24, blocked: 2 }];
  const [selected, setSelected] = useState(0);
  const [baseline, setBaseline] = useState(0);
  const latest = batches[2], pinned = batches[baseline];
  const diff = (number: number) => number > 0 ? "+" + number : String(number);
  return <div className={pane}>
    <div className={controls} role="group" aria-label="Audit baseline snapshot">{batches.map((entry, i) => <Button key={entry.name} size="xs" variant="secondary" aria-pressed={selected === i} onClick={() => setSelected(i)}>{entry.name}</Button>)}</div>
    <dl className="grid grid-cols-2 gap-1.5">
      <div className={slab}><dt className={quiet}>Completed vs {pinned.name}</dt><dd>{diff(latest.completed - pinned.completed)}</dd></div>
      <div className={slab}><dt className={quiet}>Blocked vs {pinned.name}</dt><dd>{diff(latest.blocked - pinned.blocked)}</dd></div>
    </dl>
    <Button size="xs" disabled={baseline === selected} onClick={() => setBaseline(selected)}>Pin comparison baseline</Button>
  </div>;
}

export function AuditManifestCursor() {
  const manifest = ["B11: Run requested", "B12: Input verified", "B13: Plan created", "B14: Review queued", "B15: Review completed", "B16: Result saved", "B17: Run ended"];
  const pageSize = 3;
  const [cursor, setCursor] = useState(0);
  const page = manifest.slice(cursor, cursor + pageSize);
  return <div className={pane}>
    <ol aria-label="Sequential event manifest" className="grid gap-1.5">{page.map(item => <li key={item} className={slab}>{item}</li>)}</ol>
    <div className={row}><AuditStatus>Entries {cursor + 1}–{cursor + page.length} of {manifest.length}.</AuditStatus>
      <div className={controls}><Button size="xs" variant="secondary" disabled={cursor === 0} onClick={() => setCursor(cursor - pageSize)}>Previous</Button>
        <Button size="xs" variant="secondary" disabled={cursor + pageSize >= manifest.length} onClick={() => setCursor(cursor + pageSize)}>Next records</Button></div></div>
  </div>;
}

export function LocalAuditClearConfirmation() {
  const key = useId();
  const [count, setCount] = useState(3);
  const [review, setReview] = useState(false);
  const [term, setTerm] = useState("");
  return <div className={pane}>
    <div className={row}><p className="text-body-2-medium">Example audit history</p><span className={slab}>{count} entries</span></div>
    <Button size="xs" variant="secondary" aria-expanded={review} aria-controls={key} disabled={!count} onClick={() => { setReview(!review); setTerm(""); }}>{review ? "Keep history" : "Review clearing"}</Button>
    <div id={key} hidden={!review}>
      {review && <form className="grid gap-2" onSubmit={event => { event.preventDefault(); if (term === "CLEAR") { setCount(0); setReview(false); setTerm(""); } }}>
        <Input label="Type CLEAR to empty this fixture" inputDir="ltr" value={term} onChange={setTerm} size="small" />
        <Button type="submit" size="xs" disabled={term !== "CLEAR"}>Clear local entries</Button>
      </form>}
    </div>
    {!count && <div className={row}><AuditStatus>Local example cleared.</AuditStatus><Button size="xs" variant="secondary" onClick={() => setCount(3)}>Reset fixture</Button></div>}
  </div>;
}

export const WORK_AUDIT_RECORDS_SECTION: ExtendedSection = {
  id: "work-audit-records",
  title: "Automation Audit Records",
  blurb: "Inspect decisions and changes without exposing source content.",
  file: "work-audit-records.tsx",
  entries: [
    { name: "Audit Event Kind Filter", description: "Show only selected event types without changing the history.", Demo: AuditEventKindFilter },
    { name: "Audit Decision Path", description: "Step through the recorded checks behind a tool approval decision.", Demo: AuditDecisionPath },
    { name: "Audit Actor Correlation", description: "Match an unmapped event to the worker with the same run ID.", Demo: AuditActorCorrelation },
    { name: "Status Ledger Time Travel", description: "Inspect the status at any event without changing recorded history.", Demo: StatusLedgerTimeTravel },
    { name: "Audit Retention Exception", description: "Preserve an example record during open review while previewing expiry.", Demo: AuditRetentionException },
    { name: "Minimal Audit Export", description: "Copy a reduced audit record as text or JSON without the source payload.", Demo: MinimalAuditExport },
    { name: "Redaction Audit Proof", description: "Record verification checks without retaining the selected sensitive fields.", Demo: RedactionAuditProof },
    { name: "Audit Baseline Bookmark", description: "Compare a current snapshot with the explicitly pinned audit baseline.", Demo: AuditBaselineBookmark },
    { name: "Audit Manifest Cursor", description: "Read a sequential event ledger in bounded windows.", Demo: AuditManifestCursor },
    { name: "Local Audit Clear Confirmation", description: "Confirm before clearing the session-local example history.", Demo: LocalAuditClearConfirmation },
  ],
};
