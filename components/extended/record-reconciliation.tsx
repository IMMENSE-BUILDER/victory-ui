"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

function ReconcilePanel({ title, children }: { title: string; children: ReactNode }) {
  return <section aria-label={title} className="flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-body-2-regular text-text-secondary">{children}</section>;
}
function ReconcileStatus({ children, blocked = false }: { children: ReactNode; blocked?: boolean }) {
  return <p role="status" className={cx("rounded-lg bg-background-secondary-default p-2", blocked && "text-text-error-primary")}>{children}</p>;
}

export function DuplicateSurvivorReview() {
  const [survivor, setSurvivor] = useState("legacy");
  const [merge, setMerge] = useState("");
  const summary = survivor === "legacy" ? "Northwind · R-62 · 3 orders retained" : "Northwind Studio · R-99 · 3 orders relinked";
  return <ReconcilePanel title="Duplicate survivor review">
    <RadioGroup aria-label="Record to keep" value={survivor} onChange={(value) => { setSurvivor(value); setMerge(""); }}>
      <Radio value="legacy">R-62 · Northwind · three orders</Radio><Radio value="new">R-99 · Northwind Studio · two contacts</Radio>
    </RadioGroup>
    <div className="flex flex-wrap gap-2">
      <Button size="small" disabled={!!merge} onClick={() => setMerge(summary)}>Merge into survivor</Button>
      {merge && <Button size="small" variant="secondary" onClick={() => setMerge("")}>Undo sample merge</Button>}
    </div>
    <ReconcileStatus>{merge ? `Merged: ${merge}.` : `Preview: ${summary}.`}</ReconcileStatus>
  </ReconcilePanel>;
}

export function PerFieldSurvivorship() {
  const [remote, setRemote] = useState<string[]>(["city"]);
  const fields = [{ id: "company", label: "Company", local: "Meadow Co", imported: "Meadow Studio" }, { id: "city", label: "City", local: "Gurugram", imported: "Delhi" }, { id: "tier", label: "Tier", local: "Standard", imported: "Partner" }];
  return <ReconcilePanel title="Per-field survivorship">
    <ul className="grid gap-1">{fields.map((field) => <li key={field.id} className="border-b border-separator-border py-1">
      <Checkbox isSelected={remote.includes(field.id)} onChange={(selected) => setRemote((keys) => selected ? [...keys, field.id] : keys.filter((id) => id !== field.id))}>{field.label}: use incoming {field.imported}</Checkbox>
    </li>)}</ul>
    <dl className="grid gap-1" aria-label="Resulting record">{fields.map((field) => <div key={field.id} className="flex min-w-0 justify-between gap-2"><dt>{field.label}</dt><dd className="text-end text-text-primary">{remote.includes(field.id) ? field.imported : field.local}</dd></div>)}</dl>
  </ReconcilePanel>;
}

export function ClearingToleranceControl() {
  const [tolerance, setTolerance] = useState("2");
  const cents = /^\d{1,4}$/.test(tolerance) ? Number(tolerance) : -1;
  const diff = 5;
  return <ReconcilePanel title="Clearing tolerance control">
    <div className="grid grid-cols-2 gap-2"><span>Ledger <strong className="block text-title-3-semibold text-text-primary">₹420.00</strong></span><span>Receipt <strong className="block text-title-3-semibold text-text-primary">₹419.95</strong></span></div>
    <Input label="Allowed difference (paise)" value={tolerance} onChange={setTolerance} isInvalid={cents < 0} inputDir="ltr" />
    <ReconcileStatus blocked={cents < diff}>{cents < 0 ? "Enter 0–9,999 whole paise." : cents >= diff ? "Eligible for automatic matching." : "5-paise discrepancy stays in review."}</ReconcileStatus>
  </ReconcilePanel>;
}

export function ReceivableSplitAllocation() {
  const [first, setFirst] = useState("65");
  const [second, setSecond] = useState("35");
  const [applied, setApplied] = useState(false);
  const valid = /^\d{1,3}$/.test(first) && /^\d{1,3}$/.test(second);
  const total = valid ? Number(first) + Number(second) : null;
  return <ReconcilePanel title="Receivable split allocation">
    <p>Allocate a ₹100 receipt to two invoices.</p>
    <div className="grid grid-cols-2 gap-2"><Input label="INV-28 (₹)" value={first} onChange={(value) => { setFirst(value); setApplied(false); }} inputDir="ltr" /><Input label="INV-29 (₹)" value={second} onChange={(value) => { setSecond(value); setApplied(false); }} inputDir="ltr" /></div>
    <ReconcileStatus blocked={total === null || total > 100}>{applied ? "Sample receipt allocated in full." : total === null ? "Use whole-rupee values." : total > 100 ? `Reduce the split by ₹${total - 100}.` : `₹${100 - total} remaining.`}</ReconcileStatus>
    <Button size="small" className="self-start" disabled={total !== 100 || applied} onClick={() => setApplied(true)}>Allocate ₹100</Button>
  </ReconcilePanel>;
}

export function OrphanParentRepair() {
  const [target, setTarget] = useState("");
  const [linked, setLinked] = useState("");
  return <ReconcilePanel title="Orphan parent repair">
    <p><strong className="text-body-2-semibold text-text-primary">Shipment S-17</strong> points to an archived warehouse.</p>
    <RadioGroup aria-label="Replacement warehouse" value={target} onChange={setTarget}>
      <Radio value="Pune West">Pune West · accepting shipments</Radio><Radio value="Delhi North">Delhi North · accepting shipments</Radio><Radio value="Old central" isDisabled>Old central · archived</Radio>
    </RadioGroup>
    <Button size="small" className="self-start" disabled={!target || linked === target} onClick={() => setLinked(target)}>Relink shipment</Button>
    <ReconcileStatus>{linked ? `Current warehouse: ${linked}.` : "No replacement saved."}</ReconcileStatus>
  </ReconcilePanel>;
}

export function ParentBeforeChildPlanner() {
  const [order, setOrder] = useState(["Invoices", "Accounts", "Invoice lines"]);
  const prerequisites = [["Accounts", "Invoices"], ["Invoices", "Invoice lines"]];
  const misplaced = prerequisites.find(([parent, child]) => order.indexOf(parent) > order.indexOf(child));
  const promote = (index: number) => setOrder((current) => current.map((name, i) => i === index - 1 ? current[index] : i === index ? current[index - 1] : name));
  return <ReconcilePanel title="Parent-before-child planner">
    <ol className="grid gap-2">{order.map((name, index) => <li key={name} className="flex items-center justify-between gap-2 border-b border-separator-border pb-1"><span>{index + 1}. {name}</span><Button size="xs" variant="secondary" aria-label={`Move ${name} earlier`} disabled={!index} onClick={() => promote(index)}>Move earlier</Button></li>)}</ol>
    <ReconcileStatus blocked={!!misplaced}>{misplaced ? `${misplaced[0]} must load before ${misplaced[1]}.` : "Load order satisfies every parent dependency."}</ReconcileStatus>
  </ReconcilePanel>;
}

export function InvisibleWhitespaceAudit() {
  const [raw, setRaw] = useState("   East  Annex");
  const [collapse, setCollapse] = useState(false);
  const fixed = collapse ? raw.trim().replace(/\s+/g, " ") : raw.trim();
  return <ReconcilePanel title="Invisible whitespace audit">
    <Input label="Incoming display name" value={raw} onChange={setRaw} maxLength={80} />
    <Checkbox isSelected={collapse} onChange={setCollapse}>Collapse repeated internal spaces</Checkbox>
    <div className="grid gap-1 rounded-xl bg-background-tertiary-default p-2">
      <span>Before · <bdi className="break-all text-text-primary">{raw.replace(/ /g, "·") || "(empty)"}</bdi></span>
      <span>After · <bdi className="break-all text-text-primary">{fixed.replace(/ /g, "·") || "(empty)"}</bdi></span>
    </div>
    <Button size="small" className="self-start" disabled={fixed === raw || !fixed} onClick={() => setRaw(fixed)}>Use normalized name</Button>
  </ReconcilePanel>;
}

export function RecordSetReconciliation() {
  const [incoming, setIncoming] = useState("N-14, E-20, M-19");
  const expected = ["N-14", "W-11", "E-20"];
  const actual = [...new Set(incoming.split(",").map((id) => id.trim()).filter(Boolean))];
  const missing = expected.filter((id) => !actual.includes(id));
  const unexpected = actual.filter((id) => !expected.includes(id));
  return <ReconcilePanel title="Record-set reconciliation">
    <p>Expected keys: <bdi>N-14, W-11, E-20</bdi></p>
    <Input label="Observed keys, comma-separated" value={incoming} onChange={setIncoming} maxLength={120} inputDir="ltr" />
    <dl className="grid grid-cols-2 gap-2"><div><dt className="text-body-2-semibold">Missing</dt><dd className="break-words">{missing.join(", ") || "None"}</dd></div><div><dt className="text-body-2-semibold">Unexpected</dt><dd className="break-words">{unexpected.join(", ") || "None"}</dd></div></dl>
    <ReconcileStatus blocked={missing.length + unexpected.length > 0}>{expected.length - missing.length}/{expected.length} expected keys matched.</ReconcileStatus>
  </ReconcilePanel>;
}

export function ReconciliationAssignment() {
  const [assignee, setAssignee] = useState("Inventory");
  const [queue, setQueue] = useState("");
  return <ReconcilePanel title="Reconciliation assignment">
    <p>Exception <bdi>E-202</bdi>: received 24 units, counted 23.</p>
    <RadioGroup aria-label="Destination review queue" value={assignee} onChange={setAssignee}>
      <Radio value="Inventory">Inventory · physical counts</Radio><Radio value="Purchasing">Purchasing · purchase order corrections</Radio>
    </RadioGroup>
    <Button size="small" className="self-start" disabled={assignee === queue} onClick={() => setQueue(assignee)}>Route exception</Button>
    <ReconcileStatus>{queue ? `In ${queue}; variance remains open.` : "Unassigned."}</ReconcileStatus>
  </ReconcilePanel>;
}

export function TieBreakPriorityPreview() {
  const [preferVerified, setPreferVerified] = useState(true);
  const candidates = [{ id: "R-04", time: 10, verified: true }, { id: "R-07", time: 24, verified: false }, { id: "R-11", time: 18, verified: true }];
  const ranked = [...candidates].sort((left, right) => (preferVerified ? Number(right.verified) - Number(left.verified) : 0) || right.time - left.time);
  return <ReconcilePanel title="Tie-break priority preview">
    <Checkbox isSelected={preferVerified} onChange={setPreferVerified}>Prefer verified sources over the newest row</Checkbox>
    <ol className="grid gap-1">{ranked.map((row, index) => <li key={row.id} className={cx("flex justify-between rounded-lg p-2 motion-safe:transition-colors motion-safe:duration-150", !index && "bg-background-tertiary-default text-text-primary")}><bdi>{row.id} · 09:{row.time}</bdi><span>{!index ? "Winner" : row.verified ? "Verified" : "Unverified"}</span></li>)}</ol>
  </ReconcilePanel>;
}

export function SynchronizationCursorReview() {
  const [cursor, setCursor] = useState(21);
  const points = [{ time: 20, key: "A-06" }, { time: 21, key: "B-07" }, { time: 23, key: "A-10" }, { time: 24, key: "D-04" }];
  const next = points.filter((item) => item.time > cursor);
  return <ReconcilePanel title="Synchronization cursor review">
    <div className="flex flex-wrap items-center justify-between gap-2"><span>Cursor: <bdi>10:{cursor}</bdi></span><div className="flex gap-1">
      <Button size="small" variant="secondary" disabled={cursor <= 19} onClick={() => setCursor(cursor - 1)}>Back one minute</Button><Button size="small" variant="secondary" disabled={cursor >= 24} onClick={() => setCursor(cursor + 1)}>Advance</Button>
    </div></div>
    {next.length > 0 && <ul className="grid gap-1">{next.map((record) => <li key={record.key} className="flex justify-between border-b border-separator-border py-1"><bdi>{record.key}</bdi><bdi>10:{record.time}</bdi></li>)}</ul>}
    <ReconcileStatus>{next.length ? `${next.length} records strictly newer than the cursor.` : "Caught up; no records after this cursor."}</ReconcileStatus>
  </ReconcilePanel>;
}

export function DiscrepancyEvidenceNote() {
  const [note, setNote] = useState("");
  const [closed, setClosed] = useState("");
  return <ReconcilePanel title="Discrepancy evidence note">
    <p><bdi>COUNT-103</bdi> · expected 54 kits, counted 55. Closing this ticket will not change the inventory balance.</p>
    <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); if (note.trim().length >= 12) setClosed(note.trim()); }}>
      <Input label="Evidence or reason" value={note} onChange={setNote} isDisabled={!!closed} hint="At least 12 characters." maxLength={120} />
      <Button type="submit" size="small" className="justify-self-start" disabled={note.trim().length < 12 || !!closed}>Close discrepancy</Button>
    </form>
    {closed && <ReconcileStatus>Closed with note: <bdi className="break-words">{closed}</bdi></ReconcileStatus>}
  </ReconcilePanel>;
}

export const RECORD_RECONCILIATION_SECTION: ExtendedSection = {
  id: "record-reconciliation", title: "Record reconciliation", blurb: "Resolve conflict and variance without silently discarding details.", file: "record-reconciliation.tsx",
  entries: [
    { name: "Duplicate Survivor Review", description: "Choose the record that survives a sample merge and undo it.", Demo: DuplicateSurvivorReview },
    { name: "Per-Field Survivorship", description: "Mix incoming and current values in a record merge.", Demo: PerFieldSurvivorship },
    { name: "Clearing Tolerance Control", description: "Check an integer minor-unit variance against a matching tolerance.", Demo: ClearingToleranceControl },
    { name: "Receivable Split Allocation", description: "Allocate a single receipt only when both splits sum exactly.", Demo: ReceivableSplitAllocation },
    { name: "Orphan Parent Repair", description: "Relink a child while keeping archived replacements unavailable.", Demo: OrphanParentRepair },
    { name: "Parent-Before-Child Planner", description: "Reorder import steps until parent dependencies are met.", Demo: ParentBeforeChildPlanner },
    { name: "Invisible Whitespace Audit", description: "Reveal invisible spaces and apply a normalized display name.", Demo: InvisibleWhitespaceAudit },
    { name: "Record Set Reconciliation", description: "Separate missing keys from unexpected ones.", Demo: RecordSetReconciliation },
    { name: "Reconciliation Assignment", description: "Route an open inventory discrepancy to its responsible queue.", Demo: ReconciliationAssignment },
    { name: "Tie-Break Priority Preview", description: "Compare how a source wins under two match priorities.", Demo: TieBreakPriorityPreview },
    { name: "Synchronization Cursor Review", description: "Advance a sample cursor and preview only later records.", Demo: SynchronizationCursorReview },
    { name: "Discrepancy Evidence Note", description: "Capture evidence before closing a variance without adjusting stock.", Demo: DiscrepancyEvidenceNote },
  ],
};
