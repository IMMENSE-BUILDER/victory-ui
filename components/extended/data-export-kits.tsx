"use client";

import { useState, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

function ExportStage({ title, children }: { title: string; children: ReactNode }) {
  return <section aria-label={title} className="flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-body-2-regular text-text-secondary">{children}</section>;
}
function ExportPreview({ label, children }: { label: string; children: ReactNode }) {
  return <pre aria-label={label} dir="ltr" className="min-w-0 whitespace-pre-wrap break-all rounded-xl bg-background-tertiary-default p-2 text-start text-caption-1-regular text-text-primary">{children}</pre>;
}
function ExportLink({ filename, content, mime = "text/plain", label = "Download sample" }: { filename: string; content: string; mime?: string; label?: string }) {
  return <ButtonLink size="small" className="self-start" href={`data:${mime};charset=utf-8,${encodeURIComponent(content)}`} download={filename}>{label}</ButtonLink>;
}
function toExportCell(value: string) {
  // CSV is often opened in a spreadsheet. Treat formula-like user values as text.
  const text = /^\s*[=+@-]/.test(value) && !/^-\d+(\.\d+)?$/.test(value) ? "'" + value : value;
  return '"' + text.replace(/"/g, '""') + '"';
}

export function ExportColumnOrdering() {
  const [columns, setColumns] = useState(["SKU", "Warehouse", "Stock"]);
  const values: Record<string, string> = { SKU: "A-15", Warehouse: "North Annex", Stock: "12" };
  const csv = [columns, columns.map((field) => values[field])].map((line) => line.map(toExportCell).join(",")).join("\n");
  function moveEarlier(index: number) {
    setColumns((current) => current.map((field, i) => i === index - 1 ? current[index] : i === index ? current[index - 1] : field));
  }
  return <ExportStage title="Export column ordering">
    <ol className="grid gap-1">{columns.map((field, index) => <li key={field} className="flex items-center justify-between border-b border-separator-border py-1"><span>{index + 1}. {field}</span><Button size="xs" variant="secondary" aria-label={`Move ${field} earlier`} disabled={index === 0} onClick={() => moveEarlier(index)}>Move earlier</Button></li>)}</ol>
    <ExportPreview label="Ordered CSV">{csv}</ExportPreview>
    <ExportLink filename="inventory-columns.csv" content={csv} mime="text/csv" />
  </ExportStage>;
}

export function ContactExportReceipt() {
  const [include, setInclude] = useState(false);
  const [receipt, setReceipt] = useState("");
  const csv = include ? "Name,Email\nMeadow,meadow@example.invalid" : "Name,Email\nMeadow,[omitted]";
  return <ExportStage title="Contact export receipt">
    <Checkbox isSelected={include} onChange={(value) => { setInclude(value); setReceipt(""); }}>Include direct contact field in the sample</Checkbox>
    <ExportPreview label="Contact CSV preview">{csv}</ExportPreview>
    <Button size="small" className="self-start" disabled={!!receipt} onClick={() => setReceipt(include ? "Receipt: 1 row, contact field included." : "Receipt: 1 row, contact field omitted.")}>Record export intent</Button>
    {receipt && <><p role="status">{receipt}</p><ExportLink filename="contact-preview.csv" content={csv} mime="text/csv" /></>}
  </ExportStage>;
}

export function NestedExportShapeToggle() {
  const [shape, setShape] = useState("nested");
  const order = { reference: "Q-54", warehouse: { zone: "East", dock: 3 } };
  const projected = shape === "nested" ? order : { reference: order.reference, "warehouse.zone": order.warehouse.zone, "warehouse.dock": order.warehouse.dock };
  const json = JSON.stringify(projected, null, 2);
  return <ExportStage title="Nested export shape toggle">
    <RadioGroup aria-label="JSON export shape" value={shape} onChange={setShape}><Radio value="nested">Nested objects</Radio><Radio value="flat">Flatten with path keys</Radio></RadioGroup>
    <ExportPreview label="JSON export shape">{json}</ExportPreview>
    <ExportLink filename="warehouse-order.json" content={json} mime="application/json" />
  </ExportStage>;
}

export function ExportDateWindowReview() {
  const [start, setStart] = useState("2027-01-09");
  const [end, setEnd] = useState("2027-01-13");
  const entries = [{ day: "2027-01-08", name: "A-19" }, { day: "2027-01-09", name: "A-20" }, { day: "2027-01-13", name: "A-22" }, { day: "2027-01-14", name: "A-25" }];
  function isDay(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const time = Date.parse(value + "T00:00:00Z");
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
  }
  const valid = isDay(start) && isDay(end) && start <= end;
  const selected = valid ? entries.filter(({ day }) => day >= start && day <= end) : [];
  return <ExportStage title="Export date-window review">
    <div className="grid grid-cols-2 gap-2"><Input label="From date" value={start} onChange={setStart} inputDir="ltr" /><Input label="Through date" value={end} onChange={setEnd} inputDir="ltr" /></div>
    <p role="status" className={cx(!valid && "text-text-error-primary")}>{valid ? `${selected.length} records in the inclusive window.` : "Use valid YYYY-MM-DD dates; the end cannot precede the start."}</p>
    {selected.length > 0 && <ExportLink filename="window.csv" content={["date,key", ...selected.map(({ day, name }) => `${day},${name}`)].join("\n")} mime="text/csv" />}
  </ExportStage>;
}

export function PrecisionPreservingOutput() {
  const [format, setFormat] = useState("minor");
  const cents = 120045;
  const formatValue = format === "minor" ? cents : `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
  const json = JSON.stringify({ unit: format === "minor" ? "paise" : "INR", amount: formatValue }, null, 2);
  return <ExportStage title="Precision-preserving amount output">
    <RadioGroup aria-label="Amount encoding" value={format} onChange={setFormat}><Radio value="minor">Integer minor units</Radio><Radio value="major">Exact decimal string</Radio></RadioGroup>
    <ExportPreview label="Amount output with explicit units">{json}</ExportPreview>
    <p>Both outputs preserve the same value without binary rounding.</p>
  </ExportStage>;
}

export function OutputFilenamePreview() {
  const [prefix, setPrefix] = useState("Warehouse counts");
  const [format, setFormat] = useState("csv");
  const name = prefix.trim().toLocaleLowerCase("en-US").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const filename = name ? `${name}-2027-01-14.${format}` : "";
  return <ExportStage title="Output filename preview">
    <Input label="Export title" value={prefix} onChange={setPrefix} maxLength={48} isInvalid={!name} />
    <RadioGroup aria-label="File format" value={format} onChange={setFormat}><Radio value="csv">CSV</Radio><Radio value="json">JSON</Radio></RadioGroup>
    <p role="status">{filename ? <bdi className="break-all">{filename}</bdi> : "Include at least one letter or number."}</p>
    {filename && <ExportLink filename={filename} content={format === "csv" ? "warehouse,stock\nEast,31" : '{"warehouse":"East","stock":31}'} mime={format === "csv" ? "text/csv" : "application/json"} />}
  </ExportStage>;
}

export function CsvEscapingPreview() {
  const [label, setLabel] = useState('Desk, "Maple"');
  const [qty, setQty] = useState("12");
  const csv = `"product","quantity"\n${[label, qty].map(toExportCell).join(",")}`;
  return <ExportStage title="CSV escaping preview">
    <Input label="Product label" value={label} onChange={setLabel} maxLength={60} />
    <Input label="Quantity cell" value={qty} onChange={setQty} inputDir="ltr" maxLength={20} />
    <ExportPreview label="Escaped CSV">{csv}</ExportPreview>
    <ExportLink filename="escaped-cells.csv" content={csv} mime="text/csv" />
  </ExportStage>;
}

export function SnapshotExportFreeze() {
  const [current, setCurrent] = useState(31);
  const [frozen, setFrozen] = useState<number | null>(null);
  return <ExportStage title="Snapshot export freeze">
    <dl className="grid grid-cols-2 gap-2"><div><dt>Current stock</dt><dd className="text-title-3-semibold text-text-primary">{current}</dd></div><div><dt>Frozen stock</dt><dd className="text-title-3-semibold text-text-primary">{frozen ?? "None"}</dd></div></dl>
    <div className="flex flex-wrap gap-2"><Button size="small" variant="secondary" onClick={() => setCurrent((value) => value + 1)}>Receive one unit</Button><Button size="small" onClick={() => setFrozen(current)} disabled={frozen === current}>Freeze snapshot</Button></div>
    {frozen !== null && <ExportLink filename="frozen-stock.csv" content={`location,stock\nEast,${frozen}`} mime="text/csv" label="Download frozen values" />}
  </ExportStage>;
}

export function ArchivePartPlanner() {
  const [limit, setLimit] = useState(250);
  const total = 670;
  const parts = Array.from({ length: Math.ceil(total / limit) }, (_, index) => ({ name: `part-${index + 1}.csv`, start: index * limit + 1, end: Math.min(total, (index + 1) * limit) }));
  return <ExportStage title="Archive part planner">
    <RadioGroup aria-label="Rows per part" value={String(limit)} onChange={(value) => setLimit(Number(value))}>
      <Radio value="200">200 rows per part</Radio><Radio value="250">250 rows per part</Radio><Radio value="500">500 rows per part</Radio>
    </RadioGroup>
    <ol className="grid gap-1" aria-label="Planned archive parts">{parts.map(({ name, start, end }) => <li className="flex justify-between border-b border-separator-border py-1" key={name}><bdi>{name}</bdi><span>{start}–{end}</span></li>)}</ol>
    <p role="status">{parts.length} parts, 670 rows in total.</p>
  </ExportStage>;
}

export function OutputConsistencyCheck() {
  const [rows, setRows] = useState("82");
  const [checked, setChecked] = useState(false);
  const expected = 84;
  const valid = /^\d{1,4}$/.test(rows);
  const difference = valid ? Number(rows) - expected : null;
  return <ExportStage title="Output consistency check">
    <p>Source manifest expects 84 rows.</p>
    <Input label="Observed rows in export" value={rows} onChange={(value) => { setRows(value); setChecked(false); }} isInvalid={!!rows && !valid} inputDir="ltr" />
    <Button size="small" className="self-start" disabled={!valid} onClick={() => setChecked(true)}>Check package</Button>
    <p role="status" className={cx(checked && difference !== 0 && "text-text-error-primary")}>{!checked ? "Verify package before forwarding." : difference === 0 ? "Verified: row count matches the source manifest." : `Hold the package: ${Math.abs(difference ?? 0)} records ${(difference ?? 0) < 0 ? "missing" : "in excess"}.`}</p>
  </ExportStage>;
}

export function BlankCellEncodingChoice() {
  const [nullToken, setNullToken] = useState("NULL");
  const [omit, setOmit] = useState(false);
  const payload = omit ? { schema: { note: "optional" }, rows: [{ sku: "A01" }, { sku: "A02", note: "" }] } : { schema: { note: "null-token" }, rows: [{ sku: "A01", note: nullToken }, { sku: "A02", note: "" }] };
  return <ExportStage title="Blank cell encoding choice">
    <Checkbox isSelected={omit} onChange={setOmit}>Omit missing fields (rather than using a token)</Checkbox>
    <Input label="Missing-field token" value={nullToken} onChange={setNullToken} isDisabled={omit} maxLength={20} />
    <ExportPreview label="Missing fields versus explicitly blank notes">{JSON.stringify(payload.rows)}</ExportPreview>
    <p>An explicitly empty note remains <bdi>""</bdi>.</p>
  </ExportStage>;
}

export function ExportRevisionChangeset() {
  const [includeUnchanged, setIncludeUnchanged] = useState(false);
  const stored = [{ key: "A01", from: 12, to: 16 }, { key: "B02", from: 3, to: 3 }, { key: "C03", from: 6, to: null }, { key: "D05", from: null, to: 8 }];
  const rows = stored.filter((entry) => includeUnchanged || entry.from !== entry.to);
  const op = (from: number | null, to: number | null) => from === to ? "same" : from === null ? "create" : to === null ? "remove" : "update";
  return <ExportStage title="Export revision changeset">
    <Checkbox isSelected={includeUnchanged} onChange={setIncludeUnchanged}>Include unchanged keys</Checkbox>
    <ul className="grid gap-1">{rows.map(({ key, from, to }) => <li key={key} className="flex justify-between border-b border-separator-border py-1"><bdi>{key}</bdi><bdi>{op(from, to)} ({from ?? "absent"} → {to ?? "absent"})</bdi></li>)}</ul>
    <ExportLink filename="revision-changes.csv" mime="text/csv" content={["key,operation,before,after", ...rows.map(({ key, from, to }) => [key, op(from, to), from ?? "", to ?? ""].join(","))].join("\n")} />
  </ExportStage>;
}

export const DATA_EXPORT_KITS_SECTION: ExtendedSection = {
  id: "data-export-kits", title: "Data export kits", blurb: "Choose exactly what goes into a portable, verifiable extract.", file: "data-export-kits.tsx",
  entries: [
    { name: "Export Column Ordering", description: "Reorder CSV columns and download the resulting sample.", Demo: ExportColumnOrdering },
    { name: "Contact Export Receipt", description: "Preview optional contact data and record a sample export decision.", Demo: ContactExportReceipt },
    { name: "Nested Export Shape Toggle", description: "Compare a nested JSON object against explicit dotted keys.", Demo: NestedExportShapeToggle },
    { name: "Export Date Window Review", description: "Check an inclusive date range before downloading matching rows.", Demo: ExportDateWindowReview },
    { name: "Precision-Preserving Amount Output", description: "Compare exact decimals and integer minor units.", Demo: PrecisionPreservingOutput },
    { name: "Output Filename Preview", description: "Preview a predictable, filesystem-safe export name.", Demo: OutputFilenamePreview },
    { name: "CSV Escaping Preview", description: "Inspect how quotes and commas are represented in a downloadable record.", Demo: CsvEscapingPreview },
    { name: "Snapshot Export Freeze", description: "Download a frozen sample while the live value keeps changing.", Demo: SnapshotExportFreeze },
    { name: "Archive Part Planner", description: "Plan numbered file boundaries without skipping or duplicating rows.", Demo: ArchivePartPlanner },
    { name: "Output Consistency Check", description: "Reconcile an export row count with its source manifest.", Demo: OutputConsistencyCheck },
    { name: "Blank Cell Encoding Choice", description: "Distinguish an absent value from an explicitly empty field.", Demo: BlankCellEncodingChoice },
    { name: "Export Revision Changeset", description: "Export create, update, and remove operations as a small diff.", Demo: ExportRevisionChangeset },
  ],
};
