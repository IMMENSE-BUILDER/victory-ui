"use client";

import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { Switch } from "@/components/base/switch/switch";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const frame = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const spread = "flex min-w-0 flex-wrap items-center justify-between gap-2";
const group = "flex flex-wrap items-center gap-1.5";
const info = "text-caption-1-regular text-text-secondary";
const block = "min-w-0 rounded-lg bg-background-tertiary-default px-2 py-1.5 transition-colors duration-150 motion-reduce:transition-none";

function GateOutcome({ children }: { children: ReactNode }) {
  return <p role="status" className={info}>{children}</p>;
}

export function SingleUseToolGrant() {
  const [state, setState] = useState<"waiting" | "allowed" | "denied" | "spent">("waiting");
  return <div className={frame}>
    <div className={spread}><span className="text-body-2-medium">Read selected document</span><span className={block}>One use</span></div>
    <code dir="ltr" className={cx(block, "break-all")}>notes/review-summary.md</code>
    {state === "waiting" ? <div className={group}>
      <Button size="xs" onClick={() => setState("allowed")}>Allow once</Button><Button size="xs" variant="secondary" onClick={() => setState("denied")}>Deny</Button>
    </div> : state === "allowed" ? <Button size="xs" onClick={() => setState("spent")}>Simulate tool call</Button>
      : <Button size="xs" variant="secondary" onClick={() => setState("waiting")}>Reset request</Button>}
    <GateOutcome>{state === "allowed" ? "One use remains." : state === "spent" ? "Grant consumed. Further calls need review." : state === "denied" ? "Access denied." : "Waiting for a choice."}</GateOutcome>
  </div>;
}

export function ToolScopeBatchApproval() {
  const scopes = [
    { id: "read", name: "Read five selected reports", expectation: "Required" },
    { id: "summary", name: "Create a local summary", expectation: "Optional" },
    { id: "record", name: "Record a job receipt", expectation: "Optional" },
  ];
  const [selected, setSelected] = useState(["read"]);
  const [granted, setGranted] = useState<string[] | null>(null);
  return <div className={frame}>
    <div role="group" aria-label="Scope batch" className="grid gap-2">
      {scopes.map(scope => <div key={scope.id} className={spread}>
        <Checkbox size="sm" isSelected={selected.includes(scope.id)} isDisabled={granted !== null}
          onChange={value => setSelected(previous => value ? [...previous, scope.id] : previous.filter(x => x !== scope.id))}>{scope.name}</Checkbox>
        <span className={info}>{scope.expectation}</span>
      </div>)}
    </div>
    <div className={spread}><GateOutcome>{granted ? "Approved " + granted.length + "/3 scopes." : selected.includes("read") ? selected.length + " selected." : "Reading the inputs is required."}</GateOutcome>
      <Button size="xs" disabled={!selected.includes("read") && !granted} onClick={() => setGranted(granted ? null : [...selected])}>{granted ? "Edit approval" : "Grant selected"}</Button></div>
  </div>;
}

export function ToolRequestFieldRedaction() {
  const fields = { title: "Quarterly notes", author: "Example editor", reference: "LOCAL-821" };
  const [remove, setRemove] = useState<Array<"author" | "reference">>(["author"]);
  const visible = Object.fromEntries(Object.entries(fields).filter(([key]) => !remove.some(field => field === key)));
  return <div className={frame}>
    <p className="text-body-2-medium">Summarizer arguments</p>
    <div className={group}>
      {(["author", "reference"] as const).map(key => <Checkbox key={key} size="sm" isSelected={remove.includes(key)} onChange={checked => setRemove(before => checked ? [...before, key] : before.filter(field => field !== key))}>Remove {key}</Checkbox>)}
    </div>
    <pre dir="ltr" className={cx(block, "whitespace-pre-wrap break-all text-caption-1-regular")} aria-label="Preview of included fields">{JSON.stringify(visible, null, 2)}</pre>
    <GateOutcome>{remove.length} optional fields omitted from this local preview.</GateOutcome>
  </div>;
}

export function ToolWriteDiffReview() {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  return <div className={frame}>
    <div className={spread}><p className="text-body-2-medium">Change summary visibility</p><span className={block}>Write</span></div>
    <Button size="xs" variant="secondary" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>{expanded ? "Hide value changes" : "Inspect value changes"}</Button>
    <div id={id} hidden={!expanded}>
      {expanded && <dl className="grid grid-cols-2 gap-2" aria-label="Setting diff">
        <div className={block}><dt className={info}>Before</dt><dd>Only me</dd></div>
        <div className={block}><dt className={info}>After</dt><dd>Workspace members</dd></div>
      </dl>}
    </div>
    <div className={spread}><GateOutcome>{reviewed ? "Preview reviewed. No setting changed." : "No change applied."}</GateOutcome><Button size="xs" disabled={!expanded || reviewed} onClick={() => setReviewed(true)}>Mark reviewed</Button></div>
  </div>;
}

export function ApprovalTimeWindow() {
  const [elapsed, setElapsed] = useState(0);
  const [window, setWindow] = useState(3);
  return <div className={frame}>
    <div className={spread}><span className="text-body-2-medium">Read-only report preview</span><span className={block}>{elapsed >= window ? "Expired" : "Active"}</span></div>
    <Slider thumbLabel="Grant duration in minutes" minValue={1} maxValue={8} value={window} onChange={value => { setWindow(value); setElapsed(0); }} />
    <meter aria-label="Remaining grant minutes" min={0} max={window} value={Math.max(0, window - elapsed)} className="h-2 w-full accent-chart-1" />
    <div className={spread}><GateOutcome>{Math.max(0, window - elapsed)} of {window} min left in demo.</GateOutcome>
      <Button size="xs" disabled={elapsed >= window} onClick={() => setElapsed(elapsed + 1)}>Advance 1 minute</Button></div>
  </div>;
}

export function ChangeSensitiveApproval() {
  const [path, setPath] = useState("Drafts/weekly.md");
  const [agreed, setAgreed] = useState("");
  const [dirty, setDirty] = useState(false);
  return <form className={frame} onSubmit={event => { event.preventDefault(); if (path.trim()) { setAgreed(path.trim()); setDirty(false); } }}>
    <Input label="Requested document" size="small" value={path} onChange={value => { setPath(value); if (agreed) setDirty(true); }} inputDir="ltr" />
    <GateOutcome>{agreed ? dirty ? "Arguments changed. The prior approval cannot be reused." : "Approved only for " + agreed + "." : "No approved document."}</GateOutcome>
    <Button size="xs" type="submit" disabled={!path.trim() || (!dirty && agreed === path.trim())}>{agreed ? "Review new arguments" : "Approve this request"}</Button>
  </form>;
}

export function ToolLogPrivacyLevel() {
  const levels = ["None", "Metadata", "Payload summary"] as const;
  const [level, setLevel] = useState<(typeof levels)[number]>("Metadata");
  const record = level === "None" ? null : level === "Metadata"
    ? { tool: "document_outline", result: "ok" } : { tool: "document_outline", result: "ok", output: "4 headings; no source text" };
  return <div className={frame}>
    <div role="group" aria-label="Log detail level" className={group}>{levels.map(name => <Button key={name} size="xs" variant="secondary" aria-pressed={level === name} onClick={() => setLevel(name)}>{name}</Button>)}</div>
    <div className={block} role="status">{record ? <pre dir="ltr" className="whitespace-pre-wrap break-all text-caption-1-regular">{JSON.stringify(record, null, 2)}</pre> : "No tool record retained."}</div>
  </div>;
}

export function ApprovalPolicyDryRun() {
  const [fixture, setFixture] = useState<"lookup" | "publish">("lookup");
  const [requires, setRequires] = useState(true);
  const [answer, setAnswer] = useState("");
  return <div className={frame}>
    <div role="group" aria-label="Example tool request" className={group}>
      <Button size="xs" variant="secondary" aria-pressed={fixture === "lookup"} onClick={() => { setFixture("lookup"); setAnswer(""); }}>Search notes</Button>
      <Button size="xs" variant="secondary" aria-pressed={fixture === "publish"} onClick={() => { setFixture("publish"); setAnswer(""); }}>Publish outline</Button>
    </div>
    <Switch size="sm" isSelected={requires} onChange={value => { setRequires(value); setAnswer(""); }}>Require review for writes</Switch>
    <div className={spread}><GateOutcome>{answer || "Test the rule before saving it."}</GateOutcome>
      <Button size="xs" onClick={() => setAnswer(requires && fixture === "publish" ? "Would wait for approval." : "Would proceed. No tool called.")}>Dry run</Button></div>
  </div>;
}

export function RevokeToolCapability() {
  const capabilities = ["Read summary", "Read attachments", "Save draft"];
  const [active, setActive] = useState(capabilities);
  const [undo, setUndo] = useState("");
  return <div className={frame}>
    <ul className="grid gap-1.5">{capabilities.map(name => <li key={name} className={spread}>
      <span>{name}</span>
      {active.includes(name) ? <Button aria-label={"Revoke " + name} size="xs" variant="secondary" onClick={() => { setActive(previous => previous.filter(item => item !== name)); setUndo(name); }}>Revoke</Button>
        : <span className={block}>Revoked</span>}
    </li>)}</ul>
    <div className={spread}><GateOutcome>{active.length} of {capabilities.length} grants still active in this demo.</GateOutcome>
      <Button size="xs" variant="ghost" disabled={!undo} onClick={() => { setActive([...active, undo]); setUndo(""); }}>Undo last revoke</Button></div>
  </div>;
}

export function ToolSpendConfirmation() {
  const [units, setUnits] = useState(3);
  const [approved, setApproved] = useState<number | null>(null);
  const cost = units * 2;
  return <div className={frame}>
    <div className={spread}><span className="text-body-2-medium">Transform document pages</span><span className={block}>{cost} credits</span></div>
    <Slider thumbLabel="Pages to transform" minValue={1} maxValue={8} value={units} onChange={value => { setUnits(value); setApproved(null); }} />
    <p className={info}>{units} pages × 2 credits. Request limit: 10 credits.</p>
    <div className={spread}><GateOutcome>{cost > 10 ? "Above budget: remove " + (units - 5) + " page(s)." : approved !== null ? "Confirmed " + approved + " credits; no charge made." : "Awaiting spend confirmation."}</GateOutcome><Button size="xs" disabled={cost > 10 || approved !== null} onClick={() => setApproved(cost)}>Confirm preview</Button></div>
  </div>;
}

export const WORK_TOOL_GOVERNANCE_SECTION: ExtendedSection = {
  id: "work-tool-governance",
  title: "Tool Governance",
  blurb: "Review exactly what simulated tools may read, change, and disclose.",
  file: "work-tool-governance.tsx",
  entries: [
    { name: "Single-Use Tool Grant", description: "Consume a scope-limited document grant exactly once in a local fixture.", Demo: SingleUseToolGrant },
    { name: "Tool Scope Batch Approval", description: "Use independent scopes so unrelated tool permissions stay off.", Demo: ToolScopeBatchApproval },
    { name: "Tool Request Field Redaction", description: "Inspect the exact demo arguments after optional fields are removed.", Demo: ToolRequestFieldRedaction },
    { name: "Tool Write Diff Review", description: "Read the before-and-after setting before acknowledging a proposed write.", Demo: ToolWriteDiffReview },
    { name: "Approval Time Window", description: "Step through a short-lived access window and see it expire.", Demo: ApprovalTimeWindow },
    { name: "Change-Sensitive Approval", description: "Invalidate a previous decision when the tool arguments change.", Demo: ChangeSensitiveApproval },
    { name: "Tool Log Privacy Level", description: "Compare discarded, metadata-only and summarized tool records.", Demo: ToolLogPrivacyLevel },
    { name: "Approval Policy Dry Run", description: "Test a write-review policy against sample read and write requests.", Demo: ApprovalPolicyDryRun },
    { name: "Tool Capability Revocation", description: "Turn off individual preview grants and undo the last revocation.", Demo: RevokeToolCapability },
    { name: "Tool Spend Confirmation", description: "Confirm a bounded credit estimate without making a real charge.", Demo: ToolSpendConfirmation },
  ],
};
