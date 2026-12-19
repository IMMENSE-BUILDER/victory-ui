"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const panel = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const line = "flex flex-wrap items-center justify-between gap-2";
const choices = "flex flex-wrap items-center gap-1.5";
const chip = "rounded-md bg-background-tertiary-default px-2 py-1 text-caption-1-semibold transition-colors duration-150 motion-reduce:transition-none";
const quiet = "text-caption-1-regular text-text-secondary";

function Outcome({ children }: { children: ReactNode }) {
  return <p role="status" className={quiet}>{children}</p>;
}

export function RestoreCheckpointPicker() {
  const snapshots = [
    { key: "c-21", phase: "Evidence imported", docs: 12, edits: 0 },
    { key: "c-22", phase: "Summary drafted", docs: 12, edits: 3 },
    { key: "c-23", phase: "Draft reviewed", docs: 14, edits: 4 },
  ];
  const [selected, setSelected] = useState(snapshots[1].key);
  const [current, setCurrent] = useState(snapshots[2].key);
  const next = snapshots.find(save => save.key === selected)!;
  return <div className={panel}>
    <div role="group" aria-label="Checkpoint" className={choices}>{snapshots.map(save => <Button size="xs" variant="secondary" key={save.key} aria-pressed={save.key === selected} onClick={() => setSelected(save.key)}>{save.key}{save.key === current ? " · active" : ""}</Button>)}</div>
    <div className="grid grid-cols-2 gap-2 rounded-lg bg-background-tertiary-default p-2">
      <span className="col-span-2 text-body-2-medium">{next.phase}</span><span>{next.docs} documents</span><span>{next.edits} edits</span>
    </div>
    <div className={line}><Outcome>Active checkpoint: {current}.</Outcome><Button size="xs" disabled={selected === current} onClick={() => setCurrent(selected)}>Restore</Button></div>
  </div>;
}

export function SelectiveStepReplay() {
  const steps = ["Normalize title", "Summarize clauses", "Build index"];
  const [queued, setQueued] = useState<string[]>([steps[1]]);
  const [runs, setRuns] = useState<Record<string, number>>({});
  return <div className={panel}>
    <ul className="grid gap-1">{steps.map(step => <li key={step} className={line}>
      <Checkbox size="sm" isSelected={queued.includes(step)} onChange={enabled => setQueued(before => enabled ? [...before, step] : before.filter(name => name !== step))}>{step}</Checkbox>
      <span className={chip}>{runs[step] ? "Replayed ×" + runs[step] : "Original"}</span>
    </li>)}</ul>
    <div className={line}>
      <Outcome>{queued.length} steps selected. Outputs from other steps stay in place.</Outcome>
      <Button size="xs" disabled={!queued.length} onClick={() => {
        setRuns(previous => Object.fromEntries(steps.map(step => [step, (previous[step] ?? 0) + Number(queued.includes(step))])));
        setQueued([]);
      }}>Replay selected</Button>
    </div>
  </div>;
}

export function DivergingOutputDecision() {
  const variants = [
    { id: "live", label: "Latest", text: "Invoices are due within 15 days." },
    { id: "saved", label: "Checkpoint", text: "Invoices are due within 30 days." },
  ];
  const [choice, setChoice] = useState("");
  const [resolved, setResolved] = useState("");
  return <div className={panel}>
    <p className="text-body-2-medium">Payment terms disagree</p>
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Keep output from">
      {variants.map(option => <div key={option.id} className={cx("grid gap-2 rounded-lg border p-2 transition-colors duration-150 motion-reduce:transition-none", option.id === choice ? "border-border-button-active bg-background-tertiary-default" : "border-separator-border")}>
        <span className={quiet}>{option.label}</span><span>{option.text}</span>
        <Button size="xs" variant="secondary" aria-pressed={choice === option.id} onClick={() => setChoice(option.id)}>Keep {option.label.toLowerCase()}</Button>
      </div>)}
    </div>
    <div className={line}><Outcome>{resolved ? "Kept: " + resolved : "Choose the rendition to preserve."}</Outcome><Button size="xs" disabled={!choice} onClick={() => setResolved(variants.find(item => item.id === choice)!.text)}>Resolve</Button></div>
  </div>;
}

export function RestoreProtectionList() {
  const files = [{ name: "abstract.md", saved: 1, working: 3 }, { name: "citations.json", saved: 2, working: 4 }, { name: "outline.md", saved: 1, working: 2 }];
  const [pinned, setPinned] = useState(["abstract.md"]);
  const [restored, setRestored] = useState<Record<string, number>>({});
  return <div className={panel}>
    <p className={quiet}>Protected files retain their working revision.</p>
    <ul className="grid gap-2">{files.map(file => <li key={file.name} className={line}>
      <Checkbox size="sm" aria-label={"Protect " + file.name} isSelected={pinned.includes(file.name)}
        onChange={value => setPinned(previous => value ? [...previous, file.name] : previous.filter(x => x !== file.name))}>
        <code dir="ltr">{file.name}</code>
      </Checkbox>
      <span className={chip}>v{restored[file.name] ?? file.working} current · v{file.saved} saved</span>
    </li>)}</ul>
    <Button size="xs" onClick={() => setRestored(Object.fromEntries(files.map(file => [file.name, pinned.includes(file.name) ? restored[file.name] ?? file.working : file.saved])))}>Restore unprotected</Button>
  </div>;
}

export function AssertionFailureDrilldown() {
  const assertions = [
    { name: "Sources included", expected: 4, before: 2, after: 4 },
    { name: "Empty sections", expected: 0, before: 1, after: 1 },
    { name: "Broken links", expected: 0, before: 3, after: 0 },
  ];
  const [index, setIndex] = useState(0);
  const [checked, setChecked] = useState(false);
  const item = assertions[index];
  const observed = checked ? item.after : item.before;
  return <div className={panel}>
    <div className={line}><span className="text-body-2-medium">{item.name}</span><span className={chip}>{index + 1}/{assertions.length}</span></div>
    <dl className="grid grid-cols-2 rounded-lg bg-background-tertiary-default p-2">
      <div><dt className={quiet}>Expected</dt><dd>{item.expected}</dd></div>
      <div><dt className={quiet}>{checked ? "Recheck" : "Observed"}</dt><dd>{observed}</dd></div>
    </dl>
    <Outcome>{observed === item.expected ? "Passed" : "Mismatch: " + Math.abs(observed - item.expected)}</Outcome>
    <div className={choices}>
      <Button size="xs" disabled={checked} onClick={() => setChecked(true)}>Test revised sample</Button>
      <Button size="xs" variant="secondary" onClick={() => { setIndex((index + 1) % assertions.length); setChecked(false); }}>Next assertion</Button>
    </div>
  </div>;
}

export function OptionalStepOmission() {
  const [note, setNote] = useState("");
  const [omitted, setOmitted] = useState("");
  return <form className={panel} onSubmit={event => { event.preventDefault(); if (note.trim()) setOmitted(note.trim()); }}>
    <div className={line}><span className="text-body-2-medium">Create cover thumbnail</span><span className={chip}>{omitted ? "Omitted" : "Optional"}</span></div>
    {omitted ? <div className="grid gap-2"><Outcome>Recorded: {omitted}. The written report remains required.</Outcome>
      <Button variant="secondary" size="xs" onClick={() => setOmitted("")}>Restore to plan</Button></div> : <>
      <Input label="Reason to omit" size="small" value={note} onChange={setNote} placeholder="Report has no cover image" />
      <Button type="submit" size="xs" disabled={!note.trim()}>Omit and record</Button>
    </>}
  </form>;
}

export function RecoveryBranchFork() {
  const [name, setName] = useState("");
  const [branches, setBranches] = useState<string[]>(["Primary"]);
  const base = name.trim().slice(0, 24);
  const duplicate = branches.some(branch => branch.toLowerCase() === base.toLowerCase());
  return <form className={panel} onSubmit={event => {
    event.preventDefault();
    if (base && !duplicate && branches.length < 4) { setBranches(previous => [...previous, base]); setName(""); }
  }}>
    <p className={quiet}>Fork from checkpoint C-19. The primary run is unchanged.</p>
    <ul aria-label="Recovery branches" className={choices}>{branches.map(branch => <li key={branch} className={chip}><bdi>{branch}</bdi></li>)}</ul>
    <Input label="Branch name" size="small" value={name} onChange={setName} isInvalid={duplicate} hint={duplicate ? "Name already exists." : "Up to 24 characters"} />
    <Button size="xs" type="submit" disabled={!base || duplicate || branches.length >= 4}>Create branch</Button>
    {branches.length >= 4 && <Outcome>Four-branch limit reached in this preview.</Outcome>}
  </form>;
}

export function RecoveryIntegrityChecklist() {
  const [keys, setKeys] = useState(true);
  const [artifacts, setArtifacts] = useState(false);
  const [result, setResult] = useState<boolean[] | null>(null);
  const tests = ["Checkpoint readable", "Input keys match", "Artifacts present"];
  return <div className={panel}>
    <div className={choices}>
      <Checkbox size="sm" isSelected={keys} onChange={value => { setKeys(value); setResult(null); }}>Matching keys</Checkbox>
      <Checkbox size="sm" isSelected={artifacts} onChange={value => { setArtifacts(value); setResult(null); }}>Artifacts available</Checkbox>
    </div>
    <ul className="grid gap-1.5">{tests.map((label, i) => <li key={label} className={line}><span>{label}</span><span className={chip}>{result ? result[i] ? "Pass" : "Fail" : "Not checked"}</span></li>)}</ul>
    <div className={line}><Outcome>{result?.every(Boolean) ? "Checkpoint ready." : result ? "Resolve failed checks before resuming." : "Check the selected recovery fixture."}</Outcome>
      <Button size="xs" onClick={() => setResult([true, keys, artifacts])}>Validate</Button></div>
  </div>;
}

export function SideEffectReconciliation() {
  const [resolved, setResolved] = useState<"check" | "recorded" | "retry">("check");
  const [receipt, setReceipt] = useState(true);
  return <div className={panel}>
    <p className="text-body-2-medium">Publish draft receipt</p>
    <div className="border-s-2 border-separator-border ps-2"><p>Execution interrupted after dispatch.</p><p className={quiet}>Check the receipt before deciding whether to retry.</p></div>
    <Checkbox size="sm" isSelected={receipt} onChange={value => { setReceipt(value); setResolved("check"); }}>Matching receipt found</Checkbox>
    <div className={line}><Outcome>{resolved === "recorded" ? "Marked complete without publishing twice." : resolved === "retry" ? "Queued for local replay." : "No action taken."}</Outcome>
      <Button size="xs" onClick={() => setResolved(receipt ? "recorded" : "retry")} disabled={resolved !== "check"}>{receipt ? "Record completed" : "Queue replay"}</Button></div>
  </div>;
}

export function RecoveryAttemptDiff() {
  const rows = [{ label: "Parse", first: 11, second: 11 }, { label: "Summarize", first: 27, second: 18 }, { label: "Verify", first: 8, second: 12 }];
  const [changedOnly, setChangedOnly] = useState(false);
  return <div className={panel}>
    <Checkbox size="sm" isSelected={changedOnly} onChange={setChangedOnly}>Show changed durations only</Checkbox>
    <table className="w-full border-collapse text-start">
      <caption className="sr-only">Step durations in seconds for two attempts</caption>
      <thead><tr className={quiet}><th scope="col" className="text-start">Step</th><th scope="col" className="text-end">First</th><th scope="col" className="text-end">Recovered</th></tr></thead>
      <tbody>{rows.filter(row => !changedOnly || row.first !== row.second).map(row => <tr key={row.label} className="border-t border-separator-border">
        <th scope="row" className="py-1 text-start text-body-2-medium">{row.label}</th><td className="text-end tabular-nums">{row.first}s</td><td className="text-end tabular-nums">{row.second}s</td>
      </tr>)}</tbody>
    </table>
    <Outcome>Recovery completed 5 seconds faster overall.</Outcome>
  </div>;
}

export const WORK_RUN_RECOVERY_SECTION: ExtendedSection = {
  id: "work-run-recovery",
  title: "Agent Run Recovery",
  blurb: "Recover from partial work without rerunning or rewriting more than necessary.",
  file: "work-run-recovery.tsx",
  entries: [
    { name: "Checkpoint Restore Picker", description: "Select a point to restore while comparing its documents and edits.", Demo: RestoreCheckpointPicker },
    { name: "Selective Step Replay", description: "Replay only selected operations and leave other results untouched.", Demo: SelectiveStepReplay },
    { name: "Diverging Output Decision", description: "Resolve two conflicting outputs by explicitly preserving one.", Demo: DivergingOutputDecision, wide: true },
    { name: "Restore Protection List", description: "Pin working revisions of individual files before loading a checkpoint.", Demo: RestoreProtectionList },
    { name: "Assertion Failure Drilldown", description: "Inspect mismatched assertions and recheck against a revised fixture.", Demo: AssertionFailureDrilldown },
    { name: "Optional Step Omission", description: "Record the reason to skip one optional action without skipping required work.", Demo: OptionalStepOmission },
    { name: "Recovery Branch Fork", description: "Fork a named branch from a save point without replacing the primary run.", Demo: RecoveryBranchFork },
    { name: "Recovery Integrity Checklist", description: "Run deterministic prerequisite checks before resuming saved work.", Demo: RecoveryIntegrityChecklist },
    { name: "Interrupted Side Effect Reconciliation", description: "Use an existing receipt to decide whether a replay is needed.", Demo: SideEffectReconciliation },
    { name: "Recovery Attempt Diff", description: "Compare original and recovered durations and hide unchanged steps.", Demo: RecoveryAttemptDiff },
  ],
};
