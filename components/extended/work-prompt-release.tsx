"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { Textarea } from "@/components/base/textarea/textarea";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const layout = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const spread = "flex min-w-0 flex-wrap items-center justify-between gap-2";
const actions = "flex flex-wrap items-center gap-1.5";
const hint = "text-caption-1-regular text-text-secondary";
const inset = "min-w-0 rounded-lg bg-background-tertiary-default p-2 transition-colors duration-150 motion-reduce:transition-none";

function PromptStatus({ children }: { children: ReactNode }) {
  return <p role="status" className={hint}>{children}</p>;
}

export function WorkingPromptDraft() {
  const original = "Write a concise status update. Cite the progress notes.";
  const [draft, setDraft] = useState(original);
  const [saved, setSaved] = useState(original);
  const [number, setNumber] = useState(1);
  const dirty = draft !== saved;
  return <div className={layout}>
    <Textarea label="Working instruction" size="small" rows={2} value={draft} onChange={setDraft} maxLength={240} />
    <div className={spread}>
      <PromptStatus>{dirty ? "Unsaved draft: " + draft.length + " characters." : "Saved revision " + number + "."}</PromptStatus>
      <div className={actions}>
        <Button size="xs" disabled={!draft.trim() || !dirty} onClick={() => { setSaved(draft); setNumber(number + 1); }}>Save draft</Button>
        <Button size="xs" variant="secondary" disabled={!dirty} onClick={() => setDraft(saved)}>Discard edits</Button>
      </div>
    </div>
  </div>;
}

export function PromptVariableResolution() {
  const [audience, setAudience] = useState("operations team");
  const [report, setReport] = useState("");
  const missing = [!audience.trim() && "audience", !report.trim() && "report"].filter(Boolean);
  return <div className={layout}>
    <div className="grid grid-cols-2 gap-2">
      <Input size="small" label="audience" value={audience} onChange={setAudience} />
      <Input size="small" label="report" value={report} onChange={setReport} />
    </div>
    <p className={cx(inset, "break-words")}>Summarize <strong>{report.trim() || "{{report}}"}</strong> for <strong>{audience.trim() || "{{audience}}"}</strong>.</p>
    <PromptStatus>{missing.length ? "Unresolved: " + missing.join(", ") : "Both variables resolved."}</PromptStatus>
  </div>;
}

export function PromptBehaviorComparison() {
  const [fixture, setFixture] = useState<"complete" | "missing">("missing");
  const [shown, setShown] = useState(false);
  return <div className={layout}>
    <div role="group" aria-label="Scenario inputs" className={actions}>
      <Button size="xs" variant="secondary" aria-pressed={fixture === "complete"} onClick={() => { setFixture("complete"); setShown(false); }}>Owner known</Button>
      <Button size="xs" variant="secondary" aria-pressed={fixture === "missing"} onClick={() => { setFixture("missing"); setShown(false); }}>Owner missing</Button>
    </div>
    <Button size="xs" onClick={() => setShown(true)} disabled={shown}>Compare recorded outcomes</Button>
    {shown && <dl className="grid grid-cols-2 gap-2" aria-live="polite">
      <div className={inset}><dt className={hint}>Prior</dt><dd>{fixture === "complete" ? "Owner: Robin" : "Assigned to editor"}</dd></div>
      <div className={inset}><dt className={hint}>Proposed</dt><dd>{fixture === "complete" ? "Owner: Robin" : "Asked who owns the task"}</dd></div>
    </dl>}
  </div>;
}

export function StopMarkerValidation() {
  const draft = "Proposed outline: Background, Findings, Appendix.";
  const [marker, setMarker] = useState("Appendix");
  const position = marker ? draft.indexOf(marker) : -1;
  const tooShort = marker.trim().length < 3;
  return <div className={layout}>
    <Input label="Stop marker" size="small" value={marker} onChange={setMarker} isInvalid={tooShort || position >= 0}
      hint={tooShort ? "Choose at least three characters." : position >= 0 ? "This marker occurs inside the sample." : "No collision in the sample."} />
    <div className={inset}><p className={hint}>Sample after applying stop marker</p><p className="break-words">{position >= 0 ? draft.slice(0, position) || "[empty output]" : draft}</p></div>
  </div>;
}

export function PromptTokenHeadroom() {
  const [prefix, setPrefix] = useState("Use the supplied report. Include dates and cite pages.");
  const [budget, setBudget] = useState(128);
  const input = Math.ceil(prefix.length / 4);
  const reserved = 96;
  const remaining = budget - input - reserved;
  return <div className={layout}>
    <Textarea label="Instruction" size="small" rows={2} value={prefix} onChange={setPrefix} maxLength={360} />
    <Slider thumbLabel="Context allowance in estimated tokens" minValue={112} maxValue={256} step={16} value={budget} onChange={setBudget} />
    <dl className="grid grid-cols-3 gap-1.5">
      <div className={inset}><dt className={hint}>Instruction</dt><dd>~{input}</dd></div>
      <div className={inset}><dt className={hint}>Reserved</dt><dd>{reserved}</dd></div>
      <div className={inset}><dt className={hint}>Allowance</dt><dd>{budget}</dd></div>
    </dl>
    <PromptStatus>{remaining >= 0 ? remaining + " estimated tokens left." : Math.abs(remaining) + " estimated tokens over."} Uses a characters-per-token estimate.</PromptStatus>
  </div>;
}

export function PromptReleaseNoteRecord() {
  const [tag, setTag] = useState("v1.4");
  const [reason, setReason] = useState("");
  const [releases, setReleases] = useState([{ version: "v1.3", reason: "Added date citations" }]);
  const version = tag.trim();
  const duplicate = releases.some(item => item.version === version);
  const valid = /^v\d+\.\d+(?:\.\d+)?$/.test(version) && !duplicate;
  return <form className={layout} onSubmit={event => {
    event.preventDefault();
    if (valid && reason.trim() && releases.length < 4) {
      setReleases(before => [{ version, reason: reason.trim().slice(0, 100) }, ...before]); setReason("");
    }
  }}>
    <div className="grid grid-cols-2 gap-2">
      <Input label="Version tag" value={tag} onChange={setTag} size="small" inputDir="ltr" isInvalid={Boolean(version) && !valid} hint={duplicate ? "Tag already recorded." : "Example: v1.4"} />
      <Input label="What changed" value={reason} onChange={setReason} size="small" />
    </div>
    <Button size="xs" type="submit" disabled={!valid || !reason.trim() || releases.length >= 4}>Record release</Button>
    <ul className="grid gap-1.5" aria-label="Local release notes">{releases.map(item => <li key={item.version} className="break-words rounded-md bg-background-tertiary-default px-2 py-1"><bdi>{item.version}</bdi> · {item.reason}</li>)}</ul>
    {releases.length >= 4 && <PromptStatus>Local preview contains four recorded releases.</PromptStatus>}
  </form>;
}

export function PromptRolloutCohort() {
  const [group, setGroup] = useState<"Staff" | "Pilot" | "Everyone">("Staff");
  const [percent, setPercent] = useState(25);
  const totals = { Staff: 12, Pilot: 60, Everyone: 840 };
  const reached = Math.floor(totals[group] * percent / 100);
  return <div className={layout}>
    <div role="group" aria-label="Rollout cohort" className={actions}>{(["Staff", "Pilot", "Everyone"] as const).map(option => <Button key={option} size="xs" variant="secondary" aria-pressed={option === group} onClick={() => setGroup(option)}>{option}</Button>)}</div>
    <Slider thumbLabel="Candidate rollout percentage" minValue={0} maxValue={100} step={5} value={percent} onChange={setPercent} />
    <div className="h-2 overflow-hidden rounded-full bg-background-tertiary-default" aria-hidden="true">
      <div className="h-full bg-chart-1 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: percent + "%" }} />
    </div>
    <PromptStatus>{percent}% of {group.toLowerCase()}: {reached} candidate, {totals[group] - reached} baseline. Preview only.</PromptStatus>
  </div>;
}

export function PromptFallbackPin() {
  const [primary, setPrimary] = useState("v2.6");
  const [pin, setPin] = useState("v2.5");
  const versions = ["v2.4", "v2.5", "v2.6"];
  const [valid, setValid] = useState<string | null>(null);
  return <div className={layout}>
    {[{ name: "Primary instruction", selected: primary, set: setPrimary }, { name: "Fallback instruction", selected: pin, set: setPin }].map(controls => <div key={controls.name} className={spread}>
      <span>{controls.name}</span><div className={actions} role="group" aria-label={controls.name}>
        {versions.map(version => <Button key={version} size="xs" variant="secondary" aria-pressed={controls.selected === version} onClick={() => { controls.set(version); setValid(null); }}>{version}</Button>)}
      </div>
    </div>)}
    <div className={spread}><PromptStatus>{primary === pin ? "Fallback must differ from primary." : valid ? "Pinned " + valid + " for fallback." : "Ready to pin a fixed revision."}</PromptStatus><Button size="xs" disabled={primary === pin || valid !== null} onClick={() => setValid(pin)}>Pin revision</Button></div>
  </div>;
}

export function PromptPolicyExampleCheck() {
  const [needsSource, setNeedsSource] = useState(true);
  const [requiresOwner, setRequiresOwner] = useState(false);
  const testCases = [
    { name: "Date with no citation", sourced: false, owner: true },
    { name: "Cited date, no owner", sourced: true, owner: false },
    { name: "Cited date and owner", sourced: true, owner: true },
  ];
  return <div className={layout}>
    <div className={actions} role="group" aria-label="Instruction policy checks">
      <Checkbox size="sm" isSelected={needsSource} onChange={setNeedsSource}>Require citation</Checkbox>
      <Checkbox size="sm" isSelected={requiresOwner} onChange={setRequiresOwner}>Require owner</Checkbox>
    </div>
    <ul className="grid gap-1.5">{testCases.map(item => <li key={item.name} className={cx(spread, inset)}>
      <span>{item.name}</span><span className={hint}>{(!needsSource || item.sourced) && (!requiresOwner || item.owner) ? "Pass" : "Needs follow-up"}</span>
    </li>)}</ul>
  </div>;
}

export function PromptReleaseRollback() {
  const releases = [
    { id: "v1.5", note: "Include one required citation per claim." },
    { id: "v1.4", note: "Citations are encouraged where available." },
    { id: "v1.3", note: "Link to the supplied report only." },
  ];
  const [current, setCurrent] = useState("v1.5");
  const [selection, setSelection] = useState("v1.4");
  const [prior, setPrior] = useState<string | null>(null);
  return <div className={layout}>
    <div role="group" aria-label="Archived prompt releases" className={actions}>{releases.map(item => <Button key={item.id} size="xs" variant="secondary" aria-pressed={selection === item.id} onClick={() => setSelection(item.id)}>{item.id}{current === item.id ? " · active" : ""}</Button>)}</div>
    <p className={inset}>{releases.find(item => item.id === selection)?.note}</p>
    <div className={spread}>
      <PromptStatus>{prior ? "Active: " + current + ". " + prior + " stays archived." : "Active: " + current + "."}</PromptStatus>
      <Button size="xs" disabled={current === selection} onClick={() => { setPrior(current); setCurrent(selection); }}>Activate saved release</Button>
    </div>
  </div>;
}

export const WORK_PROMPT_RELEASE_SECTION: ExtendedSection = {
  id: "work-prompt-release",
  title: "Prompt Releases",
  blurb: "Edit, test, and roll back instructions before a new release is used.",
  file: "work-prompt-release.tsx",
  entries: [
    { name: "Working Prompt Draft", description: "Save a local prompt revision or discard unsaved edits.", Demo: WorkingPromptDraft },
    { name: "Prompt Variable Resolution", description: "Render provided values and surface variables that still need inputs.", Demo: PromptVariableResolution },
    { name: "Prompt Behavior Comparison", description: "Compare recorded baseline and candidate behavior for the same input.", Demo: PromptBehaviorComparison },
    { name: "Stop Marker Validation", description: "Detect stop markers that cut off useful content in a sample.", Demo: StopMarkerValidation },
    { name: "Prompt Token Headroom", description: "Estimate input room after reserving capacity for the output.", Demo: PromptTokenHeadroom },
    { name: "Prompt Release Note Record", description: "Record a unique release tag together with its change note.", Demo: PromptReleaseNoteRecord, wide: true },
    { name: "Prompt Rollout Cohort", description: "Model preview rollout sizes by cohort without making live changes.", Demo: PromptRolloutCohort },
    { name: "Prompt Fallback Pin", description: "Pin a specific fallback distinct from the current instruction.", Demo: PromptFallbackPin },
    { name: "Prompt Policy Example Check", description: "Evaluate deterministic instruction rules against three example cases.", Demo: PromptPolicyExampleCheck },
    { name: "Prompt Release Rollback", description: "Activate an archived release while preserving revision history.", Demo: PromptReleaseRollback },
  ],
};
