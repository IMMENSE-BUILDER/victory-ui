"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { Select, SelectItem, type SelectProps } from "@/components/base/select/select";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

function IngestPanel({ title, children }: { title: string; children: ReactNode }) {
  return <section aria-label={title} className="flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4">{children}</section>;
}

function IngestNote({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <p role="status" className={cx("text-body-2-regular", error ? "text-text-error-primary" : "text-text-secondary")}>{children}</p>;
}

function IngestSelect({ label, ...props }: SelectProps<object> & { label: string }) {
  return <div className="grid min-w-0 gap-1">
    <span className="text-body-2-medium text-text-secondary">{label}</span>
    <Select aria-label={label} {...props} />
  </div>;
}

function parsePastedRows(source: string, delimiter: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let closedQuote = false;
  const finishField = () => { row.push(field); field = ""; closedQuote = false; };
  const finishRow = () => { finishField(); if (row.some((cell) => cell.length)) rows.push(row); row = []; };
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') { quoted = false; closedQuote = true; }
      else field += char;
    } else if (char === delimiter) finishField();
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++;
      finishRow();
    } else if (closedQuote) return { rows, issue: "Expected a field separator after a closing quote." };
    else if (char === '"' && !field) quoted = true;
    else if (char === '"') return { rows, issue: "Quote the whole field, not just part of it." };
    else field += char;
  }
  if (quoted) return { rows, issue: "Close the final quoted field before importing." };
  finishRow();
  return { rows, issue: "" };
}

function IngestRows({ rows, heading }: { rows: string[][]; heading: string }) {
  if (!rows.length) return <IngestNote>No rows to preview.</IngestNote>;
  return <table className="w-full table-fixed text-start text-caption-1-regular text-text-secondary">
    <caption className="text-start text-caption-1-semibold text-text-primary">{heading}</caption>
    <tbody>{rows.slice(0, 4).map((row, i) => <tr key={i} className="border-b border-separator-border">
      {row.slice(0, 5).map((cell, j) => <td key={j} className="break-words py-1 pe-2"><bdi>{cell || "Blank"}</bdi></td>)}
    </tr>)}</tbody></table>;
}

export function DelimitedPasteWorkbench() {
  const [source, setSource] = useState('sku;title\nA01;"Field; notebook"\nB02;"Water bottle"');
  const [delimiter, setDelimiter] = useState(";");
  const { rows, issue } = parsePastedRows(source, delimiter === "tab" ? "\t" : delimiter);
  return <IngestPanel title="Delimited paste workbench">
    <Textarea label="Pasted rows" value={source} onChange={setSource} rows={3} maxLength={3000} />
    <IngestSelect label="Field separator" value={delimiter} onChange={(next) => { if (typeof next === "string") setDelimiter(next); }}>
      <SelectItem id=";">Semicolon</SelectItem><SelectItem id=",">Comma</SelectItem><SelectItem id="tab">Tab</SelectItem>
    </IngestSelect>
    {issue ? <IngestNote error>{issue}</IngestNote> : <IngestRows rows={rows} heading={rows.length > 4 ? "First four parsed rows" : "Parsed rows"} />}
  </IngestPanel>;
}

export function SourceHeaderOffset() {
  const [offset, setOffset] = useState(1);
  const source = [["Export from North warehouse"], ["sku", "stock"], ["A01", "12"], ["B02", "8"]];
  const headers = source[offset];
  return <IngestPanel title="Source header offset">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <strong className="text-body-2-semibold text-text-primary">Headers on row {offset + 1}</strong>
      <div className="flex gap-1">
        <Button size="small" variant="secondary" disabled={offset === 0} onClick={() => setOffset(offset - 1)}>Earlier</Button>
        <Button size="small" variant="secondary" disabled={offset === source.length - 2} onClick={() => setOffset(offset + 1)}>Later</Button>
      </div>
    </div>
    <IngestRows heading="Source slice" rows={source.slice(offset)} />
    <IngestNote error={!headers.includes("sku")}>{offset} skipped before header. {headers.includes("sku") ? "SKU column found." : "No SKU header at this row."}</IngestNote>
  </IngestPanel>;
}

export function DestinationFieldMapper() {
  const [sku, setSku] = useState("item_code");
  const [name, setName] = useState("item_label");
  const headings = ["item_code", "item_label", "supplier_ref"];
  const example: Record<string, string> = { item_code: "A-101", item_label: "Canvas bag", supplier_ref: "PO-87" };
  const conflict = sku === name;
  return <IngestPanel title="Destination field mapper">
    <div className="grid gap-2 sm:grid-cols-2">
      <IngestSelect label="Destination: SKU" value={sku} onChange={(next) => { if (typeof next === "string") setSku(next); }}>{headings.map((h) => <SelectItem key={h} id={h}>{h}</SelectItem>)}</IngestSelect>
      <IngestSelect label="Destination: product name" value={name} onChange={(next) => { if (typeof next === "string") setName(next); }}>{headings.map((h) => <SelectItem key={h} id={h}>{h}</SelectItem>)}</IngestSelect>
    </div>
    {conflict ? <IngestNote error>Map SKU and name to different source columns.</IngestNote> : <IngestRows heading="Destination values" rows={[["SKU", "Product name"], [example[sku], example[name]]]} />}
  </IngestPanel>;
}

export function ImportRequiredCells() {
  const [region, setRegion] = useState("");
  const [sku, setSku] = useState("A-37");
  const missing = [!sku.trim() && "SKU", !region.trim() && "Region"].filter(Boolean);
  return <IngestPanel title="Import required cells">
    <IngestRows heading="Staged row 09" rows={[["SKU", "Region", "Quantity"], [sku, region, "14"]]} />
    <div className="grid gap-2 sm:grid-cols-2">
      <Input label="Staged SKU" value={sku} onChange={setSku} isRequired isInvalid={!sku.trim()} />
      <Input label="Staged region" value={region} onChange={setRegion} isRequired isInvalid={!region.trim()} />
    </div>
    <IngestNote error={missing.length > 0}>{missing.length ? `Missing required cells: ${missing.join(", ")}.` : "This row is ready to stage."}</IngestNote>
  </IngestPanel>;
}

export function JaggedRowTriage() {
  const [pad, setPad] = useState(false);
  const sample = [["A01", "Pune", "14"], ["A02", "Delhi"], ["A03", "Gurugram", "7", "extra"]];
  const projected = sample.map((row) => pad && row.length < 3 ? [...row, ""] : row);
  const remaining = projected.filter((row) => row.length !== 3);
  return <IngestPanel title="Jagged row triage">
    <Checkbox isSelected={pad} onChange={setPad}>Pad short rows with an empty cell</Checkbox>
    <ol className="flex flex-col gap-1 text-body-2-regular text-text-secondary">{projected.map((row, position) => <li key={row[0]} className="flex justify-between border-b border-separator-border py-1"><bdi>{row[0]}</bdi><span>Row {position + 1}: {row.length}/3 cells</span></li>)}</ol>
    <IngestNote error={remaining.length > 0}>{remaining.length ? `${remaining.length} require review. Extra cells are not dropped.` : "All widths match."}</IngestNote>
  </IngestPanel>;
}

export function CaseAwareKeyCheck() {
  const [fold, setFold] = useState(false);
  const [raw, setRaw] = useState("a-12, A-12, B-03, b-03");
  const keys = raw.split(",").map((s) => s.trim()).filter(Boolean);
  const canonical = keys.map((k) => fold ? k.toLocaleLowerCase("en-US") : k);
  const collisions = [...new Set(canonical.filter((key, i) => canonical.indexOf(key) !== i))];
  return <IngestPanel title="Case-aware import key check">
    <Input label="Comma-separated source keys" value={raw} onChange={setRaw} maxLength={260} inputDir="ltr" />
    <Checkbox isSelected={fold} onChange={setFold}>Compare without case</Checkbox>
    <IngestNote error={collisions.length > 0}>{!keys.length ? "Enter at least one key." : collisions.length ? `Collisions: ${collisions.join(", ")}.` : `${keys.length} distinct keys.`}</IngestNote>
  </IngestPanel>;
}

export function AmbiguousDateGate() {
  const [raw, setRaw] = useState("04/07/2027");
  const [order, setOrder] = useState("");
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(raw.trim());
  const month = match && Number(match[order === "day" ? 2 : 1]);
  const day = match && Number(match[order === "day" ? 1 : 2]);
  const year = match && Number(match[3]);
  const leap = !!year && year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const limit = month ? [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] : 0;
  const iso = match && order && day && limit && day <= limit && year ? `${match[3]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` : "";
  return <IngestPanel title="Ambiguous date gate">
    <Input label="Source date" value={raw} onChange={setRaw} inputDir="ltr" />
    <IngestSelect label="Read the first part as" value={order || null} onChange={(next) => { if (typeof next === "string") setOrder(next); }} placeholder="Choose a date convention">
      <SelectItem id="day">Day</SelectItem><SelectItem id="month">Month</SelectItem>
    </IngestSelect>
    <IngestNote error={!!order && !iso}>{iso ? `Import as ${iso}.` : order ? "No valid date in the chosen format." : "Choose the source convention to resolve the date."}</IngestNote>
  </IngestPanel>;
}

export function DecimalSeparatorProbe() {
  const [sample, setSample] = useState("1.240,50");
  const [comma, setComma] = useState(true);
  const raw = sample.trim();
  const syntax = comma ? /^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/ : /^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/;
  const normalized = syntax.test(raw) ? comma ? raw.replace(/\./g, "").replace(",", ".") : raw.replace(/,/g, "") : "";
  return <IngestPanel title="Decimal separator probe">
    <Input label="Amount from file" value={sample} onChange={setSample} inputDir="ltr" maxLength={24} />
    <Checkbox isSelected={comma} onChange={setComma}>Decimal separator is a comma</Checkbox>
    <IngestNote error={!!raw && !normalized}>{normalized ? `Store decimal string ${normalized}.` : raw ? "Not a valid amount for that convention." : "Paste one amount to check its format."}</IngestNote>
  </IngestPanel>;
}

export function MissingValueDictionary() {
  const [tokens, setTokens] = useState("NA, null");
  const [trim, setTrim] = useState(true);
  const nulls = new Set(tokens.split(",").map((token) => token.trim()).filter(Boolean));
  const cells = ["NA", " null ", "0", "Unknown"];
  return <IngestPanel title="Missing value dictionary">
    <Input label="Treat these tokens as missing" value={tokens} onChange={setTokens} maxLength={200} />
    <Checkbox isSelected={trim} onChange={setTrim}>Trim cells before matching</Checkbox>
    <IngestRows heading="Original → stored value" rows={cells.map((cell) => [JSON.stringify(cell), nulls.has(trim ? cell.trim() : cell) ? "Null" : `Value: ${cell.trim()}`])} />
  </IngestPanel>;
}

export function SourceDefaultPreview() {
  const [defaultValue, setDefaultValue] = useState("EU-West");
  const [fill, setFill] = useState(false);
  const source = [["A01", ""], ["B02", "AP-South"], ["B03", ""]];
  return <IngestPanel title="Source default preview">
    <Checkbox isSelected={fill} onChange={setFill}>Fill blank regions</Checkbox>
    <Input label="Fallback region" value={defaultValue} onChange={setDefaultValue} isDisabled={!fill} isInvalid={fill && !defaultValue.trim()} />
    <IngestRows heading={fill && defaultValue.trim() ? "Preview: 2 values filled" : "Preview: source unchanged"} rows={source.map(([sku, value]) => [sku, value || (fill ? defaultValue.trim() : "")])} />
  </IngestPanel>;
}

export function ImportInsertOnly() {
  const [mode, setMode] = useState("insert");
  const [applied, setApplied] = useState("");
  const existing = new Set(["A-042", "B-019"]);
  const incoming = ["A-042", "C-006", "C-018"];
  const creates = incoming.filter((key) => !existing.has(key)).length;
  const changes = mode === "upsert" ? incoming.length - creates : 0;
  return <IngestPanel title="Import insert-only policy">
    <IngestSelect label="Existing keys" value={mode} onChange={(next) => { if (typeof next === "string") { setMode(next); setApplied(""); } }}>
      <SelectItem id="insert">Leave existing records unchanged</SelectItem><SelectItem id="upsert">Update existing records</SelectItem>
    </IngestSelect>
    <ul className="grid gap-1 text-body-2-regular text-text-secondary">{incoming.map((key) => <li key={key} className="flex justify-between border-b border-separator-border py-1"><bdi>{key}</bdi><span>{!existing.has(key) ? "Create" : mode === "upsert" ? "Update" : "Skip"}</span></li>)}</ul>
    <Button className="self-start" size="small" type="button" disabled={!!applied} onClick={() => setApplied(`Applied to sample: ${creates} created; ${changes} updated.`)}>Apply to sample</Button>
    <IngestNote>{applied || `${creates} to create; ${changes} to update.`}</IngestNote>
  </IngestPanel>;
}

export function ImportErrorBudget() {
  const [limit, setLimit] = useState(1);
  const [checked, setChecked] = useState(false);
  const rejectedRows = 2;
  return <IngestPanel title="Import error budget">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <strong className="text-body-2-semibold text-text-primary">Allow {limit} rejected rows</strong>
      <div className="flex gap-1">
        <Button size="small" variant="secondary" aria-label="Allow one fewer error" disabled={limit === 0} onClick={() => { setLimit(limit - 1); setChecked(false); }}>Less</Button>
        <Button size="small" variant="secondary" aria-label="Allow one more error" disabled={limit === 4} onClick={() => { setLimit(limit + 1); setChecked(false); }}>More</Button>
      </div>
    </div>
    <Button size="small" className="self-start" onClick={() => setChecked(true)}>Run sample preflight</Button>
    <IngestNote error={checked && rejectedRows > limit}>{checked ? rejectedRows > limit ? "Blocked: 2 rejected rows exceed the allowance." : "Pass: 18 valid rows can proceed; 2 remain rejected." : "Preflight checks 20 rows without writing any data."}</IngestNote>
  </IngestPanel>;
}

export const INGEST_WORKBENCH_SECTION: ExtendedSection = {
  id: "ingest-workbench", title: "Ingest workbench", blurb: "Resolve source-file ambiguity before any records are written.", file: "ingest-workbench.tsx",
  entries: [
    { name: "Delimited Paste Workbench", description: "Parse pasted cells with quoting and an explicit delimiter.", Demo: DelimitedPasteWorkbench, wide: true },
    { name: "Source Header Offset", description: "Skip preamble rows and verify the chosen file header.", Demo: SourceHeaderOffset },
    { name: "Destination Field Mapper", description: "Map source headers without assigning a column twice.", Demo: DestinationFieldMapper, wide: true },
    { name: "Import Required Cells", description: "Fill missing required values in one staged row.", Demo: ImportRequiredCells },
    { name: "Jagged Row Triage", description: "Pad short rows while keeping wide rows for review.", Demo: JaggedRowTriage },
    { name: "Case-Aware Key Check", description: "Review which source keys collide under case folding.", Demo: CaseAwareKeyCheck },
    { name: "Ambiguous Date Gate", description: "Resolve day/month ambiguity and reject impossible dates.", Demo: AmbiguousDateGate },
    { name: "Decimal Separator Probe", description: "Normalize localized amounts without floating-point parsing.", Demo: DecimalSeparatorProbe },
    { name: "Missing Value Dictionary", description: "Preview which source tokens will be stored as null.", Demo: MissingValueDictionary },
    { name: "Source Default Preview", description: "Fill only missing cells from an explicit import default.", Demo: SourceDefaultPreview },
    { name: "Import Insert-Only Policy", description: "Compare insert-only and upsert policies before applying to a sample.", Demo: ImportInsertOnly },
    { name: "Import Error Budget", description: "Block an import when its rejected rows exceed a threshold.", Demo: ImportErrorBudget },
  ],
};
