"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { Switch } from "@/components/base/switch/switch";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

function ComposeFormStage({ label, children }: { label: string; children: ReactNode }) {
  return <section aria-label={label} className="flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-body-2-regular text-text-secondary">{children}</section>;
}

export function RepeatableLabelRows() {
  const nextId = useRef(3);
  const inputs = useRef(new Map<number, HTMLInputElement>());
  const add = useRef<HTMLButtonElement>(null);
  const [rows, setRows] = useState([{ id: 1, value: "North" }, { id: 2, value: "South" }]);
  const trimmed = rows.map((row) => row.value.trim());
  const duplicate = trimmed.some((label, index) => label && trimmed.indexOf(label) !== index);
  return <ComposeFormStage label="Repeatable label rows">
    <ol className="grid gap-2">{rows.map((row, index) => <li key={row.id} className="flex min-w-0 items-end gap-1">
      <Input ref={(node) => { if (node) inputs.current.set(row.id, node); else inputs.current.delete(row.id); }} label={`Pickup label ${index + 1}`} value={row.value} onChange={(value) => setRows((old) => old.map((item) => item.id === row.id ? { ...item, value } : item))} maxLength={35} />
      <Button size="small" variant="secondary" aria-label={`Remove pickup label ${index + 1}`} onClick={() => {
        const following = rows[index + 1]?.id ?? rows[index - 1]?.id;
        setRows((old) => old.filter((item) => item.id !== row.id));
        requestAnimationFrame(() => (following ? inputs.current.get(following) : add.current)?.focus());
      }}>Remove</Button>
    </li>)}</ol>
    <Button ref={add} size="small" className="self-start" disabled={rows.length >= 4} onClick={() => {
      const id = nextId.current++; setRows((old) => [...old, { id, value: "" }]); requestAnimationFrame(() => inputs.current.get(id)?.focus());
    }}>Add pickup label</Button>
    <p role="status" className={cx(duplicate && "text-text-error-primary")}>{!rows.length ? "No pickup labels yet." : duplicate ? "Use distinct pickup labels." : `${trimmed.filter(Boolean).length} labels ready.`}</p>
  </ComposeFormStage>;
}

export function PostalRulesByCountry() {
  const [region, setRegion] = useState("in");
  const [codes, setCodes] = useState({ in: "110001", us: "" });
  const code = codes[region === "in" ? "in" : "us"];
  const valid = region === "in" ? /^[1-9]\d{5}$/.test(code) : /^\d{5}(-\d{4})?$/.test(code);
  return <ComposeFormStage label="Postal rules by country">
    <RadioGroup aria-label="Delivery country" value={region} onChange={setRegion}><Radio value="in">India</Radio><Radio value="us">United States</Radio></RadioGroup>
    <Input label={region === "in" ? "PIN code" : "ZIP code"} value={code} onChange={(value) => setCodes({ ...codes, [region]: value })} isInvalid={!!code && !valid} hint={region === "in" ? "Six digits, starting with 1–9." : "Five digits, optionally followed by a 4-digit extension."} inputDir="ltr" maxLength={10} />
    <p role="status">{valid ? "Format accepted. Address verification is separate." : code ? "Postal format does not match the selected country." : "Enter a postal code for this country."}</p>
  </ComposeFormStage>;
}

export function UnitSwitchingLengthField() {
  const [unit, setUnit] = useState("cm");
  const [raw, setRaw] = useState("30");
  const [centimeters, setCentimeters] = useState<number | null>(30);
  const scale = unit === "cm" ? 1 : 2.54;
  function edit(next: string) {
    setRaw(next);
    const amount = /^\d{1,6}(\.\d{1,3})?$/.test(next) ? Number(next) : -1;
    setCentimeters(amount > 0 ? amount * scale : null);
  }
  function change(next: string) {
    setUnit(next);
    if (centimeters !== null) setRaw(String(Number((centimeters / (next === "cm" ? 1 : 2.54)).toFixed(3))));
  }
  return <ComposeFormStage label="Unit-switching length field">
    <RadioGroup aria-label="Length unit" value={unit} onChange={change}><Radio value="cm">Centimeters</Radio><Radio value="in">Inches</Radio></RadioGroup>
    <Input label={unit === "cm" ? "Length in centimeters" : "Length in inches"} value={raw} onChange={edit} isInvalid={centimeters === null} inputDir="ltr" maxLength={10} />
    <p role="status">{centimeters === null ? "Enter a positive decimal length." : `Stored: ${Number(centimeters.toFixed(3))} cm. Switching units preserves the underlying length.`}</p>
  </ComposeFormStage>;
}

function minuteOfDay(value: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export function EndAfterStartAvailability() {
  const [start, setStart] = useState("22:00");
  const [end, setEnd] = useState("02:30");
  const [overnight, setOvernight] = useState(true);
  const from = minuteOfDay(start);
  const until = minuteOfDay(end);
  const minutes = from === null || until === null ? 0 : until - from + (overnight ? 1440 : 0);
  const valid = minutes > 0 && minutes <= 1440;
  return <ComposeFormStage label="End-after-start availability">
    <div className="grid grid-cols-2 gap-2"><Input label="Start time" value={start} onChange={setStart} isInvalid={from === null} inputDir="ltr" maxLength={5} /><Input label="End time" value={end} onChange={setEnd} isInvalid={!valid} inputDir="ltr" maxLength={5} /></div>
    <Checkbox isSelected={overnight} onChange={setOvernight}>End is on the next day</Checkbox>
    <p role="status" className={cx(!valid && "text-text-error-primary")}>{valid ? `Window: ${Math.floor(minutes / 60)}h ${minutes % 60}m.` : from === null || until === null ? "Use HH:MM on a 24-hour clock." : "Choose an end after the start, within 24 hours."}</p>
  </ComposeFormStage>;
}

export function TimeZoneReadbackField() {
  const [zone, setZone] = useState("Asia/Kolkata");
  const at = new Date("2027-01-13T20:30:00Z");
  const display = new Intl.DateTimeFormat("en-GB", { timeZone: zone, month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
  return <ComposeFormStage label="Time zone readback field">
    <RadioGroup aria-label="Confirm display time zone" value={zone} onChange={setZone}><Radio value="Asia/Kolkata">Kolkata</Radio><Radio value="Europe/Paris">Paris</Radio><Radio value="America/Los_Angeles">Los Angeles</Radio></RadioGroup>
    <div className="rounded-xl bg-background-tertiary-default p-2" role="status"><strong className="block text-title-3-semibold text-text-primary"><bdi>{display}</bdi></strong><span>Original appointment: 13 Jan, 20:30 UTC.</span></div>
  </ComposeFormStage>;
}

export function FixedOrPercentageAdjustment() {
  const [kind, setKind] = useState("fixed");
  const [fixed, setFixed] = useState("16");
  const [percent, setPercent] = useState("10");
  const raw = kind === "fixed" ? fixed : percent;
  const number = /^\d{1,3}$/.test(raw) ? Number(raw) : -1;
  const valid = number >= 0 && number <= (kind === "fixed" ? 160 : 100);
  const delta = valid ? kind === "fixed" ? number : 160 * number / 100 : 0;
  return <ComposeFormStage label="Fixed or percentage adjustment">
    <RadioGroup aria-label="Adjustment basis" value={kind} onChange={setKind}><Radio value="fixed">Reduce by units</Radio><Radio value="percent">Reduce by percentage</Radio></RadioGroup>
    <Input label={kind === "fixed" ? "Units to remove" : "Percent to remove"} value={raw} onChange={kind === "fixed" ? setFixed : setPercent} inputDir="ltr" isInvalid={!valid} maxLength={3} />
    <p role="status">{valid ? `Sample target 160 → ${Number((160 - delta).toFixed(2))} units.` : "Enter a reduction from zero up to the starting amount."}</p>
  </ComposeFormStage>;
}

export function FixedReferencePrefixField() {
  const [category, setCategory] = useState("ORD");
  const [suffix, setSuffix] = useState("0062");
  const [receipt, setReceipt] = useState("");
  const pattern = /^\d{4}$/.test(suffix);
  return <ComposeFormStage label="Fixed reference prefix">
    <RadioGroup aria-label="Reference type" value={category} onChange={(value) => { setCategory(value); setReceipt(""); }}><Radio value="ORD">Order</Radio><Radio value="RET">Return</Radio></RadioGroup>
    <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); if (pattern) setReceipt(`${category}-${suffix}`); }}>
      <Input label="Four-digit reference number" value={suffix} onChange={(value) => { setSuffix(value); setReceipt(""); }} isInvalid={!pattern} leadingAddon={<bdi>{category}-</bdi>} maxLength={4} inputDir="ltr" />
      <Button type="submit" size="small" className="justify-self-start" disabled={!pattern}>Stage reference</Button>
    </form>
    <p role="status">{receipt ? <>Staged: <bdi>{receipt}</bdi>.</> : "The prefix follows the reference type; leading zeroes are preserved."}</p>
  </ComposeFormStage>;
}

export function PairedTranslationDraft() {
  const [english, setEnglish] = useState("Visitor entrance");
  const [arabic, setArabic] = useState("مدخل الزوار");
  const [locale, setLocale] = useState("en");
  const language = locale === "ar" ? "ar" : "en";
  const visible = locale === "ar" ? arabic.trim() : english.trim();
  return <ComposeFormStage label="Paired translation draft">
    <Input label="English sign" value={english} onChange={setEnglish} inputDir="ltr" maxLength={50} />
    <Input label="Arabic sign" value={arabic} onChange={setArabic} inputDir="rtl" maxLength={50} />
    <RadioGroup aria-label="Preview language" value={locale} onChange={setLocale}><Radio value="en">English preview</Radio><Radio value="ar">Arabic preview</Radio></RadioGroup>
    <p className="break-words rounded-xl bg-background-tertiary-default p-2 text-start text-body-2-semibold text-text-primary" role="status">
      {visible ? <span className="block" dir={language === "ar" ? "rtl" : "ltr"} lang={language}>{visible}</span> : "Add a label in the previewed language."}
    </p>
  </ComposeFormStage>;
}

export function ProportionalDimensionEntry() {
  const [width, setWidth] = useState("1920");
  const [height, setHeight] = useState("1080");
  const [locked, setLocked] = useState(true);
  const isDimension = (value: string) => /^[1-9]\d{0,3}$/.test(value);
  function setDownstream(value: string, field: "width" | "height") {
    if (field === "width") setWidth(value); else setHeight(value);
    if (locked && isDimension(value)) {
      if (field === "width") setHeight(String(Math.max(1, Math.round(Number(value) * 9 / 16))));
      else setWidth(String(Math.round(Number(value) * 16 / 9)));
    }
  }
  return <ComposeFormStage label="Proportional dimension entry">
    <Switch isSelected={locked} onChange={(next) => { setLocked(next); if (next && isDimension(width)) setHeight(String(Math.max(1, Math.round(Number(width) * 9 / 16)))); }}>Lock to 16:9, nearest pixel</Switch>
    <div className="grid grid-cols-2 gap-2"><Input label="Width (px)" value={width} onChange={(value) => setDownstream(value, "width")} isInvalid={!isDimension(width)} inputDir="ltr" maxLength={4} /><Input label="Height (px)" value={height} onChange={(value) => setDownstream(value, "height")} isInvalid={!isDimension(height)} inputDir="ltr" maxLength={4} /></div>
    <p role="status">{isDimension(width) && isDimension(height) ? <bdi>{width} × {height} px</bdi> : "Both dimensions must be from 1 to 9,999 pixels."}</p>
  </ComposeFormStage>;
}

export function OptionalConsentReceipt() {
  const [updates, setUpdates] = useState(false);
  const [research, setResearch] = useState(false);
  const [receipt, setReceipt] = useState<{ updates: boolean; research: boolean } | null>(null);
  return <ComposeFormStage label="Optional consent receipt">
    <fieldset className="grid gap-1"><legend className="mb-2 text-body-2-semibold text-text-primary">Optional contact preferences</legend>
      <Checkbox isSelected={updates} onChange={(value) => { setUpdates(value); setReceipt(null); }}>Product release email</Checkbox>
      <Checkbox isSelected={research} onChange={(value) => { setResearch(value); setReceipt(null); }}>Research invitation email</Checkbox>
    </fieldset>
    <Button size="small" className="self-start" disabled={!!receipt} onClick={() => setReceipt({ updates, research })}>Save choices</Button>
    <p role="status">{receipt ? `Sample receipt: release email ${receipt.updates ? "yes" : "no"}, research email ${receipt.research ? "yes" : "no"}.` : "Save with either, both, or neither option. No email is sent."}</p>
  </ComposeFormStage>;
}

export const COMPOSED_FORM_FIELDS_SECTION: ExtendedSection = {
  id: "composed-form-fields", title: "Composed form fields", blurb: "Handle coupled input values and readbacks without losing accessibility.", file: "composed-form-fields.tsx",
  entries: [
    { name: "Repeatable Label Rows", description: "Add or remove labeled rows with stable IDs and intentional focus.", Demo: RepeatableLabelRows },
    { name: "Postal Rules by Country", description: "Keep separate entries and apply country-specific postal formats.", Demo: PostalRulesByCountry },
    { name: "Unit-Switching Length Field", description: "Change units without changing the stored length.", Demo: UnitSwitchingLengthField },
    { name: "End-After-Start Availability", description: "Validate a local time window with an explicit overnight end.", Demo: EndAfterStartAvailability },
    { name: "Time Zone Readback Field", description: "Preview a fixed appointment in selectable local time zones.", Demo: TimeZoneReadbackField },
    { name: "Fixed or Percentage Adjustment", description: "Retain separate drafts for unit and percentage reductions.", Demo: FixedOrPercentageAdjustment },
    { name: "Fixed Reference Prefix Field", description: "Compose a reference from a fixed prefix and zero-padded suffix.", Demo: FixedReferencePrefixField },
    { name: "Paired Translation Draft", description: "Preserve each translation and preview it in its reading direction.", Demo: PairedTranslationDraft },
    { name: "Proportional Dimension Entry", description: "Edit either dimension while optionally retaining aspect ratio.", Demo: ProportionalDimensionEntry },
    { name: "Optional Consent Receipt", description: "Record independent choices, including declining both categories.", Demo: OptionalConsentReceipt },
  ],
};
