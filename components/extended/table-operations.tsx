"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { Textarea } from "@/components/base/textarea/textarea";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

function TableOpsDemo({ title, children }: { title: string; children: ReactNode }) {
  return <section aria-label={title} className="flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-body-2-regular text-text-secondary">{children}</section>;
}
function OpsTable({ label, headings, rows }: { label: string; headings: string[]; rows: (string | number)[][] }) {
  return <table className="w-full table-fixed">
    <caption className="sr-only">{label}</caption>
    <thead><tr className="border-b border-separator-border text-start text-body-2-semibold text-text-primary">{headings.map((label) => <th scope="col" key={label} className="break-words p-1 text-start">{label}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i} className="border-b border-separator-border">{row.map((cell, j) => <td key={j} className="break-words p-1"><bdi>{cell}</bdi></td>)}</tr>)}</tbody>
  </table>;
}

export function JumpToIndexedRow() {
  const [input, setInput] = useState("501");
  const [anchor, setAnchor] = useState(1);
  const [error, setError] = useState(false);
  const rows = Array.from({ length: Math.min(4, 2401 - anchor) }, (_, i) => [anchor + i, `INV-${String(anchor + i).padStart(4, "0")}`, (anchor + i) % 13 + 3]);
  return <TableOpsDemo title="Jump to indexed row">
    <form className="flex items-end gap-2" onSubmit={(event) => {
      event.preventDefault();
      const id = /^\d{1,4}$/.test(input) ? Number(input) : 0;
      setError(id < 1 || id > 2400);
      if (id >= 1 && id <= 2400) setAnchor(id);
    }}>
      <Input label="Row number (1–2,400)" value={input} onChange={(next) => { setInput(next); setError(false); }} inputDir="ltr" isInvalid={error} maxLength={4} className="min-w-0" />
      <Button type="submit" size="small">Jump</Button>
    </form>
    <div role="status" className={cx(error && "text-text-error-primary")}>{error ? "Enter a row number between 1 and 2,400." : `Showing rows ${anchor}–${anchor + rows.length - 1}.`}</div>
    <OpsTable label="Indexed ledger rows" headings={["Row", "Record", "Units"]} rows={rows} />
  </TableOpsDemo>;
}

export function AcrossPageSelectionScope() {
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const pages = [["A-12", "B-07", "C-13"], ["D-04", "E-09", "F-23"]];
  const visible = pages[page];
  const matched = visible.filter((id) => selected.includes(id)).length;
  function toggle(ids: string[], checked: boolean) {
    setSelected((current) => checked ? [...new Set([...current, ...ids])] : current.filter((id) => !ids.includes(id)));
  }
  return <TableOpsDemo title="Across-page selection scope">
    <Checkbox isSelected={matched === visible.length} isIndeterminate={matched > 0 && matched < visible.length} onChange={(value) => toggle(visible, value)}>Select only this page</Checkbox>
    <div className="flex flex-wrap gap-3">{visible.map((id) => <Checkbox key={id} isSelected={selected.includes(id)} onChange={(value) => toggle([id], value)}><bdi>{id}</bdi></Checkbox>)}</div>
    <div className="flex flex-wrap gap-2"><Button size="small" variant="secondary" onClick={() => setPage(1 - page)}>Page {2 - page}</Button><Button size="small" variant="secondary" disabled={!selected.length} onClick={() => setSelected([])}>Clear selection</Button></div>
    <p role="status">Page {page + 1} of 2 · {selected.length} selected ({selected.length - matched} on other page)</p>
  </TableOpsDemo>;
}

export function ContiguousRowRange() {
  const [start, setStart] = useState(2);
  const [end, setEnd] = useState(4);
  const [pickEnd, setPickEnd] = useState(false);
  return <TableOpsDemo title="Contiguous row range">
    <p>{pickEnd ? "Choose the last row. Selection includes both endpoints." : "Choose the first row."}</p>
    <div className="grid grid-cols-3 gap-1">{[1, 2, 3, 4, 5, 6].map((row) => <Button key={row} size="xs" variant="secondary" aria-pressed={row >= Math.min(start, end) && row <= Math.max(start, end)} className="aria-pressed:bg-background-tertiary-default" onClick={() => { if (pickEnd) setEnd(row); else { setStart(row); setEnd(row); } setPickEnd(!pickEnd); }}>Row {row}</Button>)}</div>
    <p role="status">Rows {Math.min(start, end)}–{Math.max(start, end)} selected ({Math.abs(start - end) + 1}).</p>
  </TableOpsDemo>;
}

export function IntegerCellCommit() {
  const [stored, setStored] = useState(14);
  const [raw, setRaw] = useState("14");
  const [editing, setEditing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const edit = useRef<HTMLButtonElement>(null);
  const valid = /^\d{1,3}$/.test(raw);
  function close(commit: boolean) {
    if (commit) setStored(Number(raw));
    setEditing(false);
    requestAnimationFrame(() => edit.current?.focus());
  }
  return <TableOpsDemo title="Integer cell commit">
    <OpsTable label="Stored inventory" headings={["ID", "Saved stock"]} rows={[["A-12", stored]]} />
    {!editing ? <Button ref={edit} size="small" className="self-start" type="button" onClick={() => {
      setRaw(String(stored)); setEditing(true); requestAnimationFrame(() => input.current?.focus());
    }}>Edit stock</Button> : <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); if (valid) close(true); }} onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); close(false); } }}>
      <Input ref={input} label="New stock for A-12" value={raw} onChange={setRaw} isInvalid={!valid} hint={valid ? "Enter saves; Escape cancels." : "Use a whole number from 0 to 999."} inputDir="ltr" />
      <div className="flex gap-2"><Button type="submit" size="small" disabled={!valid}>Save</Button><Button type="button" variant="secondary" size="small" onClick={() => close(false)}>Cancel</Button></div>
    </form>}
  </TableOpsDemo>;
}

export function FillDownWithLockedRows() {
  const [values, setValues] = useState(["Packed", "Pending", "Audited", "Pending"]);
  const [ran, setRan] = useState(false);
  return <TableOpsDemo title="Fill-down with locked rows">
    <OpsTable label="Staged dispatch rows" headings={["Row", "Status", "Editable"]} rows={values.map((value, i) => [i + 1, value, i === 2 ? "Locked" : "Yes"])} />
    <div className="flex gap-2"><Button size="small" disabled={ran} onClick={() => { setValues((old) => old.map((value, i) => i === 2 ? value : old[0])); setRan(true); }}>Fill down from row 1</Button>{ran && <Button size="small" variant="secondary" onClick={() => { setValues(["Packed", "Pending", "Audited", "Pending"]); setRan(false); }}>Undo</Button>}</div>
    <p role="status">{ran ? "Two rows updated. Audited row 3 was skipped." : "Locked rows are never overwritten."}</p>
  </TableOpsDemo>;
}

export function BulkPatchPreview() {
  const [staged, setStaged] = useState(false);
  const [applied, setApplied] = useState(false);
  const projects = [{ id: "K-1", units: 18 }, { id: "K-2", units: 3 }, { id: "K-3", units: 8 }];
  return <TableOpsDemo title="Bulk patch preview">
    <p>Apply +2 units only to rows below 10.</p>
    <OpsTable label="Patch scope" headings={["ID", "Stock", "Action"]} rows={projects.map(({ id, units }) => [id, applied && units < 10 ? units + 2 : units, !staged ? "—" : units >= 10 ? "No change" : applied ? "Updated" : `+2 → ${units + 2}`])} />
    <div className="flex gap-2">{!staged ? <Button size="small" onClick={() => setStaged(true)}>Preview patch</Button> : <Button size="small" disabled={applied} onClick={() => setApplied(true)}>Apply two changes</Button>}{staged && <Button size="small" variant="secondary" onClick={() => { setStaged(false); setApplied(false); }}>{applied ? "Undo patch" : "Discard preview"}</Button>}</div>
  </TableOpsDemo>;
}

export function StaleRowDecision() {
  const [remote, setRemote] = useState(false);
  const [done, setDone] = useState(false);
  return <TableOpsDemo title="Stale row decision">
    <OpsTable label="Offer price at each revision" headings={["Version", "Price"]} rows={[["Last seen (v2)", "₹20"], ["Saved elsewhere (v3)", "₹24"], ["Your draft", "₹22"]]} />
    <RadioGroup aria-label="Resolve a stale version" value={remote ? "remote" : "draft"} onChange={(value) => { setRemote(value === "remote"); setDone(false); }}>
      <Radio value="draft">Save ₹22 against v3</Radio><Radio value="remote">Keep newer ₹24</Radio>
    </RadioGroup>
    <Button size="small" className="self-start" disabled={done} onClick={() => setDone(true)}>Resolve sample collision</Button>
    <p role="status">{done ? remote ? "Kept ₹24 at version 3." : "Saved ₹22 as version 4." : "Version 2 can no longer be overwritten."}</p>
  </TableOpsDemo>;
}

export function TwoColumnPasteStaging() {
  const [clipboard, setClipboard] = useState("K-1\t12\nK-2\t7");
  const [applied, setApplied] = useState<string[][]>([]);
  const rows = clipboard.trim().split(/\r?\n/).filter((row) => row.trim()).map((row) => row.split("\t"));
  const valid = rows.length > 0 && rows.length <= 4 && rows.every(([key, count, ...extra]) => /^K-\d+$/.test(key) && /^\d{1,3}$/.test(count ?? "") && !extra.length) && new Set(rows.map(([key]) => key)).size === rows.length;
  return <TableOpsDemo title="Two-column paste staging">
    <Textarea label="Paste ID and quantity from a sheet" value={clipboard} onChange={(value) => { setClipboard(value); setApplied([]); }} rows={3} maxLength={200} />
    <p role="status" className={cx(!valid && "text-text-error-primary")}>{valid ? `${rows.length} row(s) staged.` : "Paste 1–4 unique K-IDs with one tab-separated whole quantity each."}</p>
    {valid && <Button size="small" className="self-start" disabled={!!applied.length} onClick={() => setApplied(rows)}>Apply to sample table</Button>}
    {applied.length > 0 && <OpsTable label="Applied entries" headings={["ID", "Quantity"]} rows={applied} />}
  </TableOpsDemo>;
}

export function StablePageSizeChange() {
  const [size, setSize] = useState(10);
  const [anchor, setAnchor] = useState(25);
  const first = Math.floor((anchor - 1) / size) * size + 1;
  const last = Math.min(first + size - 1, 50);
  return <TableOpsDemo title="Stable page-size change">
    <RadioGroup aria-label="Rows per page" value={String(size)} onChange={(next) => setSize(Number(next))}><Radio value="10">10 rows</Radio><Radio value="20">20 rows</Radio><Radio value="50">50 rows</Radio></RadioGroup>
    <p role="status">Window {first}–{last} of 50; anchored to row {anchor}.</p>
    <div className="flex gap-2"><Button size="small" variant="secondary" disabled={first === 1} onClick={() => setAnchor(first - 1)}>Previous window</Button><Button size="small" variant="secondary" disabled={last === 50} onClick={() => setAnchor(last + 1)}>Next window</Button></div>
  </TableOpsDemo>;
}

export function PinnedRecordCheckpoint() {
  const [pins, setPins] = useState(["B-20"]);
  const samples = ["A-29", "B-20", "C-10"];
  const sorted = [...samples].sort((a, b) => Number(pins.includes(b)) - Number(pins.includes(a)) || a.localeCompare(b));
  return <TableOpsDemo title="Pinned record checkpoint">
    <ul className="grid gap-1">{sorted.map((id) => <li key={id} className={cx("flex items-center justify-between gap-2 rounded-lg p-1 motion-safe:transition-colors motion-safe:duration-150", pins.includes(id) && "bg-background-tertiary-default")}>
      <span><bdi>{id}</bdi>{pins.includes(id) && " · pinned"}</span>
      <Button size="xs" variant="secondary" aria-pressed={pins.includes(id)} aria-label={`Pin ${id}`} onClick={() => setPins((current) => current.includes(id) ? current.filter((key) => key !== id) : [...current, id])}>{pins.includes(id) ? "Unpin" : "Pin"}</Button>
    </li>)}</ul>
    <p role="status">{pins.length} pinned; unpinned records keep their natural order.</p>
  </TableOpsDemo>;
}

export function IncomingRowsPauseBuffer() {
  const [paused, setPaused] = useState(false);
  const [received, setReceived] = useState(11);
  const [visible, setVisible] = useState(11);
  const statusId = useId();
  return <TableOpsDemo title="Incoming rows pause buffer">
    <Checkbox isSelected={paused} onChange={(value) => { setPaused(value); if (!value) setVisible(received); }} aria-describedby={statusId}>Pause visible updates</Checkbox>
    <OpsTable label="Most recent accepted events" headings={["Event", "State"]} rows={[0, 1, 2].map((offset) => [`Event ${visible - offset}`, "Accepted"])} />
    <Button size="small" className="self-start" onClick={() => { setReceived(received + 1); if (!paused) setVisible(received + 1); }}>Receive sample event</Button>
    <p id={statusId} role="status">{paused ? `Paused: ${received - visible} queued.` : "Live updates enabled."}</p>
  </TableOpsDemo>;
}

export function RowRemovalRestoreLedger() {
  const [deleted, setDeleted] = useState<string[]>([]);
  const all = ["T-12", "T-13", "T-14"];
  const present = all.filter((id) => !deleted.includes(id));
  return <TableOpsDemo title="Row removal restore ledger">
    {present.length ? <ul className="grid gap-1">{present.map((id) => <li key={id} className="flex items-center justify-between border-b border-separator-border py-1"><bdi>{id}</bdi><Button size="xs" variant="secondary" aria-label={`Remove ${id}`} onClick={() => setDeleted((old) => [...old, id])}>Remove</Button></li>)}</ul> : <p>No active rows. Removed rows can still be restored.</p>}
    <Button size="small" variant="secondary" className="self-start" disabled={!deleted.length} onClick={() => setDeleted((old) => old.slice(0, -1))}>Restore latest</Button>
    <p role="status">{present.length} active · {deleted.length} removed</p>
  </TableOpsDemo>;
}

export const TABLE_OPERATIONS_SECTION: ExtendedSection = {
  id: "table-operations", title: "Table operations", blurb: "Make precise, reversible changes in long lists of records.", file: "table-operations.tsx",
  entries: [
    { name: "Jump to Indexed Row", description: "Navigate directly to a window in a 2,400-row sample.", Demo: JumpToIndexedRow },
    { name: "Across-Page Selection Scope", description: "Select the visible page without losing cross-page context.", Demo: AcrossPageSelectionScope },
    { name: "Contiguous Row Range", description: "Choose two endpoints to select a contiguous range.", Demo: ContiguousRowRange },
    { name: "Integer Cell Commit", description: "Edit a cell, validate in place, and restore focus on save or cancel.", Demo: IntegerCellCommit },
    { name: "Fill-Down With Locked Rows", description: "Apply a value down a column while preserving locked rows.", Demo: FillDownWithLockedRows },
    { name: "Bulk Patch Preview", description: "Stage a scoped adjustment, inspect its diff, and undo.", Demo: BulkPatchPreview },
    { name: "Stale Row Decision", description: "Resolve a revision collision against the newer record.", Demo: StaleRowDecision },
    { name: "Two-Column Paste Staging", description: "Validate and apply a small ID-and-quantity clipboard block.", Demo: TwoColumnPasteStaging },
    { name: "Stable Page-Size Change", description: "Keep the anchored row visible when row density changes.", Demo: StablePageSizeChange },
    { name: "Pinned Record Checkpoint", description: "Pin important records without reordering the rest.", Demo: PinnedRecordCheckpoint },
    { name: "Incoming Rows Pause Buffer", description: "Freeze a live list while retaining incoming updates.", Demo: IncomingRowsPauseBuffer },
    { name: "Row Removal Restore Ledger", description: "Remove rows locally and restore them in reverse order.", Demo: RowRemovalRestoreLedger },
  ],
};
