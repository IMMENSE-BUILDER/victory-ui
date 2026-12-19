"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { Switch } from "@/components/base/switch/switch";
import { Textarea } from "@/components/base/textarea/textarea";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

function ValidationStage({ label, children }: { label: string; children: ReactNode }) {
  return <section aria-label={label} className="flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-body-2-regular text-text-secondary">{children}</section>;
}
function ValidationStatus({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <p role="status" className={cx("rounded-lg bg-background-secondary-default p-2", error && "text-text-error-primary")}>{children}</p>;
}

export function FirstInvalidFieldFocus() {
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [attempt, setAttempt] = useState(false);
  const [saved, setSaved] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const badTitle = !title.trim();
  const badCode = !/^\d{4}$/.test(code);
  return <ValidationStage label="First invalid field focus">
    <form noValidate className="grid gap-2" onSubmit={(event) => {
      event.preventDefault(); setAttempt(true);
      if (badTitle || badCode) requestAnimationFrame(() => (badTitle ? titleRef : codeRef).current?.focus());
      else setSaved(true);
    }}>
      <Input ref={titleRef} name="label" label="Desk label" value={title} onChange={(value) => { setTitle(value); setSaved(false); }} isRequired isInvalid={attempt && badTitle} hint={attempt && badTitle ? "Enter a name for the desk." : undefined} maxLength={40} />
      <Input ref={codeRef} name="code" label="Desk number" value={code} onChange={(value) => { setCode(value); setSaved(false); }} isRequired isInvalid={attempt && badCode} hint={attempt && badCode ? "Enter exactly four digits." : undefined} inputDir="ltr" maxLength={4} />
      <Button size="small" type="submit" className="justify-self-start">Save desk</Button>
    </form>
    {attempt && <ValidationStatus error={badTitle || badCode}>{saved ? "Desk saved in the sample." : badTitle || badCode ? "Correct the highlighted fields." : "Ready to save again."}</ValidationStatus>}
  </ValidationStage>;
}

export function VersionedAvailabilityCheck() {
  const [name, setName] = useState("meadow");
  const [result, setResult] = useState<{ value: string; taken: boolean } | null>(null);
  const valid = /^[a-z][a-z0-9-]{2,17}$/.test(name);
  useEffect(() => {
    if (!valid) return;
    const timer = window.setTimeout(() => setResult({ value: name, taken: ["meadow", "studio", "orbit"].includes(name) }), 500);
    return () => window.clearTimeout(timer);
  }, [name, valid]);
  const current = result?.value === name ? result : null;
  return <ValidationStage label="Versioned availability check">
    <Input label="Workspace handle" value={name} onChange={(value) => { setName(value); setResult(null); }} maxLength={18} inputDir="ltr" isInvalid={!!name && (!valid || !!current?.taken)} hint="Use 3–18 lowercase letters, numbers or dashes; start with a letter." />
    <ValidationStatus error={!!current?.taken}>{!valid ? "Enter a valid handle before the sample check runs." : !current ? "Checking the current handle…" : current.taken ? "That handle is already in use in the sample." : "Handle is available in the sample."}</ValidationStatus>
  </ValidationStage>;
}

export function ConditionalExplanationField() {
  const [choice, setChoice] = useState("standard");
  const [reason, setReason] = useState("");
  const [stored, setStored] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const required = choice === "exception";
  return <ValidationStage label="Conditional explanation field">
    <RadioGroup aria-label="Change type" value={choice} onChange={(value) => { setChoice(value); setAttempted(false); setStored(false); if (value === "standard") setReason(""); }}><Radio value="standard">Standard update</Radio><Radio value="exception">Policy exception</Radio></RadioGroup>
    {required && <Textarea label="Explain the exception" value={reason} onChange={(value) => { setReason(value); setStored(false); }} isRequired isInvalid={attempted && !reason.trim()} hint="This is required only for an exception." rows={2} maxLength={120} />}
    <Button size="small" className="self-start" onClick={() => { setAttempted(true); setStored(!required || !!reason.trim()); }}>Save sample request</Button>
    {attempted && <ValidationStatus error={!stored}>{stored ? required ? "Exception and explanation saved." : "Standard request saved; no explanation included." : !required || reason.trim() ? "Ready to save again." : "Add an explanation before saving."}</ValidationStatus>}
  </ValidationStage>;
}

export function OneContactRequiredForm() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const goodEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const goodPhone = /^\+?\d[\d -]{6,19}$/.test(phone.trim()) && phone.replace(/\D/g, "").length >= 7;
  const invalid = !(goodEmail || goodPhone) || (!!email && !goodEmail) || (!!phone && !goodPhone);
  return <ValidationStage label="One contact required form">
    <form noValidate className="grid gap-2" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); setSaved(!invalid); }}>
      <fieldset className="grid gap-2"><legend className="mb-2 text-body-2-semibold text-text-primary">Provide at least one contact method</legend>
        <Input label="Email" type="email" value={email} onChange={(value) => { setEmail(value); setSaved(false); }} isInvalid={submitted && !!email && !goodEmail} />
        <Input label="Phone" type="tel" value={phone} onChange={(value) => { setPhone(value); setSaved(false); }} isInvalid={submitted && !!phone && !goodPhone} />
      </fieldset>
      <Button type="submit" size="small" className="justify-self-start">Save contact methods</Button>
    </form>
    {submitted && <ValidationStatus error={invalid}>{saved ? "Contact methods saved in the sample." : invalid ? "Enter a valid email or phone and correct any invalid value." : "Ready to save again."}</ValidationStatus>}
  </ValidationStage>;
}

export function Utf8ByteBudgetComposer() {
  const [text, setText] = useState("Meet at Café North");
  const [saved, setSaved] = useState(false);
  const length = new TextEncoder().encode(text).length;
  const limit = 36;
  const invalid = length > limit;
  const id = useId();
  return <ValidationStage label="UTF-8 byte budget composer">
    <Textarea label="Small-device message" value={text} onChange={(value) => { setText(value); setSaved(false); }} isInvalid={invalid} aria-describedby={id} hint="The device limits bytes, not characters. Try adding an accented letter." maxLength={90} rows={2} />
    <p id={id} role="status" className={cx("tabular-nums", invalid && "text-text-error-primary")}>{length}/{limit} UTF-8 bytes{invalid && ` · remove ${length - limit} bytes`}</p>
    <Button size="small" className="self-start" disabled={!text.trim() || invalid || saved} onClick={() => setSaved(true)}>{saved ? "Sample saved" : "Save sample message"}</Button>
  </ValidationStage>;
}

export function ConfirmSubmittedValues() {
  const [name, setName] = useState("Afternoon pickup");
  const [publicName, setPublicName] = useState(false);
  const [step, setStep] = useState<"draft" | "review" | "saved">("draft");
  const reviewRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const move = (next: typeof step) => { setStep(next); requestAnimationFrame(() => (next === "draft" ? nameRef : reviewRef).current?.focus()); };
  return <ValidationStage label="Confirm submitted values">
    {step === "draft" ? <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); if (name.trim()) move("review"); }}>
      <Input ref={nameRef} label="Slot name" value={name} onChange={setName} maxLength={50} />
      <Checkbox isSelected={publicName} onChange={setPublicName}>Include the slot name on the public schedule</Checkbox>
      <Button type="submit" size="small" className="justify-self-start" disabled={!name.trim()}>Review values</Button>
    </form> : <>
      <h3 ref={reviewRef} tabIndex={-1} className="text-body-2-semibold text-text-primary">{step === "saved" ? "Sample saved" : "Review this submission"}</h3>
      <dl><dt className="text-caption-1-semibold">Slot name</dt><dd className="break-words"><bdi>{name.trim()}</bdi></dd><dt className="text-caption-1-semibold">Visibility</dt><dd>{publicName ? "Listed publicly" : "Internal only"}</dd></dl>
      <div className="flex gap-2"><Button size="small" variant="secondary" onClick={() => move("draft")}>{step === "saved" ? "Edit again" : "Back to form"}</Button>{step === "review" && <Button size="small" onClick={() => move("saved")}>Confirm save</Button>}</div>
    </>}
  </ValidationStage>;
}

export function FieldRejectionRecovery() {
  const [reference, setReference] = useState("HQ-01");
  const [label, setLabel] = useState("Loading desk");
  const [conflict, setConflict] = useState(false);
  const [receipt, setReceipt] = useState("");
  const field = useRef<HTMLInputElement>(null);
  return <ValidationStage label="Field rejection recovery">
    <form noValidate className="grid gap-2" onSubmit={(event) => {
      event.preventDefault();
      if (!label.trim() || !reference.trim()) return;
      if (reference.trim().toUpperCase() === "HQ-01") { setConflict(true); requestAnimationFrame(() => field.current?.focus()); }
      else setReceipt(`${label.trim()} · ${reference.trim().toUpperCase()}`);
    }}>
      <Input label="Desk display name" value={label} onChange={(value) => { setLabel(value); setReceipt(""); }} maxLength={50} />
      <Input ref={field} label="Desk reference" value={reference} onChange={(value) => { setReference(value); setConflict(false); setReceipt(""); }} isInvalid={conflict} hint={conflict ? "The sample server already assigned this reference. Other values were retained." : undefined} inputDir="ltr" maxLength={14} />
      <Button type="submit" size="small" className="justify-self-start" disabled={!reference.trim() || !label.trim()}>Submit sample desk</Button>
    </form>
    {receipt && <ValidationStatus>Saved <bdi className="break-words">{receipt}</bdi>.</ValidationStatus>}
  </ValidationStage>;
}

export function BaselineFieldReset() {
  const [name, setName] = useState("North workshop");
  const [alias, setAlias] = useState("NW");
  const changes = Number(name !== "North workshop") + Number(alias !== "NW");
  return <ValidationStage label="Baseline field reset">
    <div className="flex items-end gap-2"><Input label="Workshop name" value={name} onChange={setName} maxLength={60} className="min-w-0" /><Button size="small" variant="secondary" aria-label="Reset workshop name" disabled={name === "North workshop"} onClick={() => setName("North workshop")}>Reset</Button></div>
    <div className="flex items-end gap-2"><Input label="Workshop code" value={alias} onChange={setAlias} maxLength={12} className="min-w-0" inputDir="ltr" /><Button size="small" variant="secondary" aria-label="Reset workshop code" disabled={alias === "NW"} onClick={() => setAlias("NW")}>Reset</Button></div>
    <ValidationStatus>{changes ? `${changes} field(s) differ from the saved baseline.` : "All fields match the saved baseline."}</ValidationStatus>
  </ValidationStage>;
}

export function OfflineDraftSnapshot() {
  const [online, setOnline] = useState(false);
  const [draft, setDraft] = useState("Call before delivery");
  const [queued, setQueued] = useState("");
  const [saved, setSaved] = useState("");
  return <ValidationStage label="Offline draft snapshot">
    <Switch isSelected={online} onChange={setOnline}>Simulated connection online</Switch>
    <Input label="Delivery note draft" value={draft} onChange={setDraft} maxLength={100} />
    <div className="flex flex-wrap gap-2"><Button size="small" disabled={!draft.trim()} onClick={() => { if (online) setSaved(draft.trim()); else setQueued(draft.trim()); }}>{online ? "Save current draft" : "Queue draft snapshot"}</Button>
      {queued && <Button size="small" variant="secondary" disabled={!online} onClick={() => { setSaved(queued); setQueued(""); }}>Sync queued snapshot</Button>}</div>
    <ValidationStatus>{queued ? <>Queued: <bdi className="break-words">{queued}</bdi>. Later edits do not replace it unless queued again.</> : saved ? <>Saved: <bdi className="break-words">{saved}</bdi>.</> : "No queued changes."}</ValidationStatus>
  </ValidationStage>;
}

export function VerifiedFieldChangeRequest() {
  const [proposed, setProposed] = useState("");
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState("");
  const valid = /^[A-Z]{2}-\d{3}$/.test(proposed);
  return <ValidationStage label="Verified field change request">
    <Input label="Verified depot reference" value="NW-063" isReadOnly inputDir="ltr" hint="This verified value is not editable in place." />
    {!editing ? <Button size="small" variant="secondary" className="self-start" onClick={() => { setEditing(true); setProposed(pending); }}>Propose a correction</Button> : <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); if (valid && proposed !== "NW-063") { setPending(proposed); setEditing(false); } }}>
      <Input label="Proposed reference" value={proposed} onChange={(value) => setProposed(value.toUpperCase())} isInvalid={!!proposed && (!valid || proposed === "NW-063")} hint="Use a different reference in AA-999 format." inputDir="ltr" maxLength={6} />
      <div className="flex gap-2"><Button type="submit" size="small" disabled={!valid || proposed === "NW-063"}>Stage request</Button><Button type="button" variant="secondary" size="small" onClick={() => setEditing(false)}>Cancel</Button></div>
    </form>}
    {pending && <ValidationStatus>Sample correction staged: <bdi>{pending}</bdi>. Verified reference unchanged.</ValidationStatus>}
  </ValidationStage>;
}

export const VALIDATION_WORKFLOWS_SECTION: ExtendedSection = {
  id: "validation-workflows", title: "Validation workflows", blurb: "Help people recover from form errors without losing intent or input.", file: "validation-workflows.tsx",
  entries: [
    { name: "First Invalid Field Focus", description: "Put keyboard focus on the first invalid field after submit.", Demo: FirstInvalidFieldFocus },
    { name: "Versioned Availability Check", description: "Clear stale lookup results when the entered handle changes.", Demo: VersionedAvailabilityCheck },
    { name: "Conditional Explanation Field", description: "Require a reason only when a policy exception is selected.", Demo: ConditionalExplanationField },
    { name: "One Contact Required Form", description: "Validate either contact path while rejecting a malformed supplied value.", Demo: OneContactRequiredForm },
    { name: "UTF-8 Byte Budget Composer", description: "Count actual UTF-8 bytes, not characters, for a device limit.", Demo: Utf8ByteBudgetComposer },
    { name: "Confirm Submitted Values", description: "Review a form's exact values and visibility before final submission.", Demo: ConfirmSubmittedValues },
    { name: "Field Rejection Recovery", description: "Correct a rejected reference while keeping other entered fields intact.", Demo: FieldRejectionRecovery },
    { name: "Baseline Field Reset", description: "Reset one edited field without discarding changes to its sibling.", Demo: BaselineFieldReset },
    { name: "Offline Draft Snapshot", description: "Queue a snapshot separately from the live form and sync it later.", Demo: OfflineDraftSnapshot },
    { name: "Verified Field Change Request", description: "Keep a verified value read-only while staging a proposed correction.", Demo: VerifiedFieldChangeRequest },
  ],
};
