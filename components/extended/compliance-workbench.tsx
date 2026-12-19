"use client";

import { useId, useState } from "react";
import { RiArrowDownSLine, RiCheckLine, RiErrorWarningLine, RiFileCopyLine, RiHistoryLine, RiLock2Line, RiTeamLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const card = "grid w-full min-w-0 gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const title = "text-body-2-semibold text-text-primary";
const label = "text-caption-1-regular text-text-secondary";
const pass = "text-caption-1-semibold text-state-success-text";
const box = "min-w-0 rounded-lg bg-background-secondary-default p-2";
const button = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring motion-reduce:transition-none disabled:opacity-50";
const active = "bg-background-secondary-default ring-1 ring-inset ring-border-button-default";

export function EvidenceRevisionLock() {
  const [snapshot, setSnapshot] = useState(true);
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className={title}>Evidence revision</p><button type="button" className={button} aria-pressed={snapshot} onClick={() => setSnapshot(!snapshot)}>Use frozen copy</button></div>
      <div aria-live="polite" className={cx(box, "flex items-start gap-2")}>
        {snapshot ? <RiLock2Line className="mt-0.5 size-4 shrink-0 text-foreground-icon-secondary" aria-hidden /> : <RiHistoryLine className="mt-0.5 size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />}
        <div><p className={title}>{snapshot ? "Revision 3 · captured Apr 12" : "Revision 5 · still editing"}</p><p className={label}>{snapshot ? "This sample review retains the submitted copy." : "The working note has changed since the review."}</p></div>
      </div>
    </div>
  );
}

export function DataHandlingLabelSample() {
  const [internal, setInternal] = useState(true);
  return (
    <div className={card}>
      <p className={title}>Sample distribution label</p>
      <div className="flex flex-wrap gap-1"><button type="button" className={cx(button, internal && active)} aria-pressed={internal} onClick={() => setInternal(true)}>Team only</button>
        <button type="button" className={cx(button, !internal && active)} aria-pressed={!internal} onClick={() => setInternal(false)}>Public draft</button></div>
      <div aria-live="polite" className={box}>
        <p className={title}>{internal ? "Sample customer report" : "Quarterly trend summary"}</p>
        <p className={label}>{internal ? "Names and internal IDs included." : "Only the aggregate count is shown."}</p>
      </div>
    </div>
  );
}

export function ConsentVersionComparison() {
  const [view, setView] = useState<"accepted" | "current">("accepted");
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Versioned consent receipt</p><span className={label}>Synthetic record</span></div>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={cx(button, view === "accepted" && active)} aria-pressed={view === "accepted"} onClick={() => setView("accepted")}>Accepted v2</button>
        <button type="button" className={cx(button, view === "current" && active)} aria-pressed={view === "current"} onClick={() => setView("current")}>Current v3</button>
      </div>
      <dl className={cx(box, "grid gap-1")} aria-live="polite">
        <div className="flex justify-between gap-2"><dt className={label}>Purpose</dt><dd className={title}>{view === "accepted" ? "Usage trends" : "Trends and feedback"}</dd></div>
        <div className="flex justify-between gap-2"><dt className={label}>Receipt</dt><dd className={view === "accepted" ? pass : label}>{view === "accepted" ? "Accepted Apr 2" : "Not accepted"}</dd></div>
      </dl>
    </div>
  );
}

export function ControlEvidenceCrosswalk() {
  const mapping = [
    { code: "TR-01", title: "Training signoff", evidence: "Quarterly roster + attendance record" },
    { code: "DOC-02", title: "Document review", evidence: "Approved revision + review date" },
    { code: "CH-04", title: "Change trace", evidence: "Decision note + test result" },
  ];
  const [index, setIndex] = useState(0);
  return (
    <div className={card}>
      <p className={title}>Internal control crosswalk</p>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Sample controls">{mapping.map(({ code, title: name }, item) => <button key={code} type="button" aria-label={code + ": " + name} aria-pressed={index === item} className={cx(button, index === item && active)} onClick={() => setIndex(item)}>{code}</button>)}</div>
      <div className={box} aria-live="polite"><p className={title}>{mapping[index].title}</p><p className={label}>{mapping[index].evidence}</p></div>
    </div>
  );
}

export function PolicyReadingAttestation() {
  const [open, setOpen] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const id = useId();
  return (
    <article className={card}>
      <div className="flex items-start justify-between gap-2"><div><p className={title}>File review policy</p><p className={label}>Sample version 2.4</p></div>
        <button type="button" className={button} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? "Hide" : "Read"}<RiArrowDownSLine aria-hidden className="size-4" /></button></div>
      <div className={box} id={id} hidden={!open}>
        <p className={label}>For this sample, record the approval date beside the reviewed version.</p>
        {!acknowledged && <button type="button" className={cx(button, "mt-1")} onClick={() => setAcknowledged(true)}>Acknowledge sample</button>}
      </div>
      <p className={acknowledged ? pass : label} role="status">{acknowledged ? "Acknowledged 2.4 in demo" : "Not yet acknowledged"}</p>
    </article>
  );
}

export function DisposalHoldNotice() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <aside className={card} aria-label="Sample disposal restriction">
      <div className="flex items-start gap-2">
        <RiLock2Line className="mt-0.5 size-4 shrink-0 text-foreground-icon-secondary" aria-hidden /><div className="flex-1"><p className={title}>Records on hold</p><p className={label}>Disposal is unavailable pending the sample review.</p></div>
      </div>
      <button type="button" aria-controls={id} aria-expanded={open} className={cx(button, "justify-self-start")} onClick={() => setOpen(!open)}>{open ? "Hide scope" : "View scope"}</button>
      <dl id={id} hidden={!open} className={cx(box, "space-y-1")}>
        <div className="flex justify-between gap-2"><dt className={label}>Affected</dt><dd className={title}>Apr orders · 18 files</dd></div>
        <div className="flex justify-between gap-2"><dt className={label}>Custodian</dt><dd className={title}>Records team</dd></div>
      </dl>
    </aside>
  );
}

export function AuditSampleResponseWindow() {
  const [resolved, setResolved] = useState(false);
  const entries = [["Inventory sample", "1 day left"], ["Log sample", resolved ? "Responded" : "2 days overdue"], ["Training sample", "4 days left"]];
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Sample evidence windows</p><span className={label}>As of May 8</span></div>
      <ol className="divide-y divide-separator-border" aria-label="Evidence due dates">
        {entries.map(([name, limit], index) => <li key={name} className="flex items-center justify-between gap-2 py-1.5"><span className={title}>{name}</span><span className={cx("inline-flex items-center gap-1", index === 1 && !resolved ? "text-caption-1-semibold text-text-error-primary" : label)}>{index === 1 && !resolved && <RiErrorWarningLine className="size-4" aria-hidden />}{limit}</span></li>)}
      </ol>
      <button type="button" className={cx(button, "justify-self-start")} onClick={() => setResolved(!resolved)}>{resolved ? "Reopen log sample" : "Record log response"}</button>
      <span className="sr-only" role="status">{resolved ? "Log sample response recorded" : "Log sample still outstanding"}</span>
    </div>
  );
}

export function ReviewerSeparationCheck() {
  const [second, setSecond] = useState(false);
  return (
    <div className={card}>
      <p className={title}>Independent review check</p>
      <div className="grid grid-cols-2 gap-1">
        <div className={box}><p className={label}>Draft prepared by</p><p className={title}>Alex</p></div>
        <div className={box}><p className={label}>Proposed reviewer</p><p className={title}>{second ? "Jordan" : "Alex"}</p></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={button} onClick={() => setSecond(!second)}><RiTeamLine className="size-4" aria-hidden />{second ? "Use Alex" : "Use Jordan"}</button>
        <span className={second ? pass : label} role="status">{second ? "Independent reviewer" : "Choose a different reviewer"}</span>
      </div>
    </div>
  );
}

export function AccessibilityExceptionRegister() {
  const [retest, setRetest] = useState(false);
  const id = useId();
  return (
    <article className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className={title}>A11y follow-up · EX-07</p><span className="rounded-full border border-border-button-default px-1.5 py-0.5 text-caption-1-medium text-text-primary">Review May 20</span></div>
      <p className={label}>Embedded diagram still needs a text alternative. The surrounding text summarizes it for now.</p>
      <button type="button" className={cx(button, "justify-self-start")} aria-expanded={retest} aria-controls={id} onClick={() => setRetest(!retest)}>{retest ? "Hide retest" : "Retest criteria"}</button>
      <p className={cx(box, label)} id={id} hidden={!retest}>Verify the diagram's alt text in the new embed and remove the exception after that check.</p>
    </article>
  );
}

export function EvidenceBundleReadiness() {
  const [scope, setScope] = useState(false);
  const [ready, setReady] = useState(false);
  return (
    <div className={card}>
      <p className={title}>Evidence bundle readiness</p>
      <ul className="flex flex-wrap gap-1" aria-label="Bundle items">
        <li className={cx(box, pass)}><RiCheckLine className="me-1 inline size-4" aria-hidden />Change log</li>
        <li className={cx(box, pass)}><RiCheckLine className="me-1 inline size-4" aria-hidden />Test result</li>
        <li className={cx(box, scope ? pass : label)}>{scope && <RiCheckLine className="me-1 inline size-4" aria-hidden />}Scope {scope ? "included" : "missing"}</li>
      </ul>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={button} aria-pressed={scope} onClick={() => { setScope(!scope); setReady(false); }}>{scope ? "Remove scope" : "Include scope"}</button>
        <button type="button" className={button} onClick={() => setReady(true)} disabled={!scope || ready}><RiFileCopyLine className="size-4" aria-hidden />Prepare sample</button>
      </div>
      <p role="status" className={ready ? pass : label}>{ready ? "3 sample items prepared; nothing exported." : scope ? "Ready to prepare" : "Add the missing scope to continue."}</p>
    </div>
  );
}

export const COMPLIANCE_WORKBENCH_SECTION: ExtendedSection = {
  id: "compliance-workbench",
  title: "Compliance Workbench",
  blurb: "Keep sample review evidence, scope, and exceptions explicit and easy to audit.",
  file: "compliance-workbench.tsx",
  entries: [
    { name: "Evidence Revision Lock", description: "Distinguish a frozen review artifact from the mutable working revision.", Demo: EvidenceRevisionLock },
    { name: "Data Handling Label Sample", description: "Show how team-only and shareable drafts differ in included detail.", Demo: DataHandlingLabelSample },
    { name: "Consent Version Comparison", description: "Keep previous consent and an unaccepted revision distinguishable.", Demo: ConsentVersionComparison },
    { name: "Control Evidence Crosswalk", description: "Map an internal sample control to the evidence a reviewer needs.", Demo: ControlEvidenceCrosswalk },
    { name: "Policy Reading Attestation", description: "Read the specific sample version before locally acknowledging it.", Demo: PolicyReadingAttestation },
    { name: "Disposal Hold Notice", description: "Explain why sample records cannot be disposed of and show the hold scope.", Demo: DisposalHoldNotice },
    { name: "Audit Sample Response Window", description: "Expose open, overdue and responded sample evidence requests.", Demo: AuditSampleResponseWindow },
    { name: "Reviewer Separation Check", description: "Flag when the proposed reviewer also drafted the sample.", Demo: ReviewerSeparationCheck },
    { name: "Accessibility Exception Register", description: "Document a bounded accessibility exception and its closing test.", Demo: AccessibilityExceptionRegister },
    { name: "Evidence Bundle Readiness", description: "Require a scope record before locally preparing a sample evidence pack.", Demo: EvidenceBundleReadiness },
  ],
};
