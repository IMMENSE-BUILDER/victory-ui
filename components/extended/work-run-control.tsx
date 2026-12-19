"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const card = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const row = "flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1.5";
const muted = "text-caption-1-regular text-text-secondary";
const inset = "rounded-lg bg-background-tertiary-default px-2 py-1.5 transition-colors duration-150 motion-reduce:transition-none";
const runSteps = ["Read inputs", "Review draft", "Publish summary"];

function RunSignal({ children }: { children: ReactNode }) {
  return <p role="status" className={muted}>{children}</p>;
}

export function BoundaryPauseControl() {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"running" | "requested" | "held">("running");
  const finished = step === runSteps.length;
  return <div className={card}>
    <p className="text-body-2-medium">Quarterly summary</p>
    <ol className="grid grid-cols-3 gap-1">
      {runSteps.map((name, i) => <li key={name} aria-current={i === step ? "step" : undefined} className={cx("border-t-2 pt-1 text-caption-1-regular transition-colors duration-150 motion-reduce:transition-none", i <= step ? "border-chart-1 text-text-primary" : "border-separator-border text-text-secondary")}>
        {i < step ? "Done: " : ""}{name}
      </li>)}
    </ol>
    <div className={row}>
      <Button size="xs" disabled={finished || mode === "held"} onClick={() => {
        setStep(step + 1);
        if (mode === "requested" && step + 1 < runSteps.length) setMode("held");
      }}>Complete step</Button>
      <Button size="xs" variant="secondary" disabled={finished} onClick={() => setMode(mode === "running" ? "requested" : "running")}>
        {mode === "held" ? "Resume" : mode === "requested" ? "Undo hold" : "Hold after step"}
      </Button>
    </div>
    <RunSignal>{finished ? "Run complete." : mode === "held" ? "Paused before " + runSteps[step] + "." : mode === "requested" ? "Will pause after the active step." : "Running: " + runSteps[step] + "."}</RunSignal>
  </div>;
}

export function DependencyReleasePanel() {
  const requirements = ["Inventory.csv attached", "Schema v4 confirmed"];
  const [checked, setChecked] = useState<string[]>([]);
  const [released, setReleased] = useState(false);
  return <div className={card}>
    <p className="text-body-2-medium">Inventory reconciliation</p>
    <div className="grid gap-1.5" role="group" aria-label="Release conditions">
      {requirements.map(label => <Checkbox key={label} size="sm" isDisabled={released} isSelected={checked.includes(label)}
        onChange={value => setChecked(previous => value ? [...previous, label] : previous.filter(entry => entry !== label))}>{label}</Checkbox>)}
    </div>
    <div className={row}>
      <RunSignal>{released ? "Run moved into the queue." : (2 - checked.length) + " checks left"}</RunSignal>
      <Button size="xs" disabled={released || checked.length !== requirements.length} onClick={() => setReleased(true)}>Release run</Button>
    </div>
  </div>;
}

export function RunQueuePromotion() {
  const [order, setOrder] = useState(["Daily digest", "Contract extracts", "Refund summary"]);
  const [active, setActive] = useState("Contract extracts");
  const position = order.indexOf(active);
  function promote() {
    if (position <= 0) return;
    const next = order.slice();
    [next[position - 1], next[position]] = [next[position], next[position - 1]];
    setOrder(next);
  }
  return <div className={card}>
    <ol aria-label="Waiting runs" className="grid gap-1">
      {order.map((name, i) => <li key={name} className={cx(row, inset, name === active && "ring-1 ring-inset ring-border-button-active")}>
        <span>{i + 1}. {name}</span>
        <Button size="xs" variant="ghost" aria-label={"Select " + name} aria-pressed={active === name} onClick={() => setActive(name)}>{active === name ? "Selected" : "Select"}</Button>
      </li>)}
    </ol>
    <div className={row}><RunSignal>{active}: position {position + 1}</RunSignal><Button size="xs" onClick={promote} disabled={position === 0}>Move up</Button></div>
  </div>;
}

export function WorkerSlotTuner() {
  const [limit, setLimit] = useState(2);
  const [applied, setApplied] = useState(2);
  const active = Math.min(applied, 3);
  return <div className={card}>
    <p className="text-body-2-medium">Document workers</p>
    <div aria-hidden="true" className="grid grid-cols-4 gap-1">
      {Array.from({ length: 4 }, (_, index) => <span key={index} className={cx("h-2 rounded-sm transition-colors duration-150 motion-reduce:transition-none", index < active ? "bg-chart-1" : "bg-background-tertiary-default")} />)}
    </div>
    <Slider thumbLabel="Maximum worker slots" value={limit} minValue={1} maxValue={4} onChange={setLimit} />
    <div className={row}>
      <RunSignal>{active} running, {3 - active} waiting. Set limit to {limit}.</RunSignal>
      <Button size="xs" disabled={limit === applied} onClick={() => setApplied(limit)}>Apply limit</Button>
    </div>
  </div>;
}

export function CancellationScopeReview() {
  const choices = ["Build preview", "Extract filenames", "Collect metadata"];
  const [chosen, setChosen] = useState<string[]>([]);
  const [reviewing, setReviewing] = useState(false);
  const [cancelled, setCancelled] = useState<string[]>([]);
  return <div className={card}>
    <div role="group" aria-label="Subtasks to cancel" className="grid gap-1">
      {choices.map(item => <Checkbox key={item} size="sm" isSelected={chosen.includes(item)}
        isDisabled={reviewing || cancelled.includes(item)}
        onChange={value => setChosen(previous => value ? [...previous, item] : previous.filter(x => x !== item))}>
        {item}{cancelled.includes(item) ? " (cancelled)" : ""}
      </Checkbox>)}
    </div>
    <RunSignal>{reviewing ? "Cancel " + chosen.join(", ") + "? Other subtasks will continue." : cancelled.length + " cancelled. Preview data only."}</RunSignal>
    <div className={row}>
      <Button size="xs" disabled={!chosen.length} onClick={() => {
        if (!reviewing) { setReviewing(true); return; }
        setCancelled(previous => [...previous, ...chosen]); setChosen([]); setReviewing(false);
      }}>{reviewing ? "Confirm cancellation" : "Review scope"}</Button>
      {reviewing && <Button size="xs" variant="secondary" onClick={() => setReviewing(false)}>Go back</Button>}
    </div>
  </div>;
}

export function AgentLeaseHandoff() {
  const [active, setActive] = useState("Worker 07");
  const [released, setReleased] = useState(false);
  const incoming = active === "Worker 07" ? "Worker 12" : "Worker 07";
  return <div className={card}>
    <dl className="grid grid-cols-2 gap-2">
      <div className={inset}><dt className={muted}>Lease holder</dt><dd>{released ? "None" : active}</dd></div>
      <div className={inset}><dt className={muted}>Standby</dt><dd>{incoming}</dd></div>
    </dl>
    <RunSignal>{released ? "Checkpoint saved. Standby can now claim the lease." : "The holder has exclusive write access."}</RunSignal>
    {released
      ? <Button size="xs" onClick={() => { setActive(incoming); setReleased(false); }}>Claim saved lease</Button>
      : <Button size="xs" onClick={() => setReleased(true)}>Save and release</Button>}
  </div>;
}

export function StepDeadlinePlanner() {
  const [minutes, setMinutes] = useState(8);
  const [planned, setPlanned] = useState<number | null>(null);
  const headroom = minutes - 6;
  return <div className={card}>
    <div className={row}><span className="text-body-2-medium">Extract key clauses</span><span className={muted}>Typical: 6 min</span></div>
    <Slider thumbLabel="Deadline in minutes" value={minutes} minValue={2} maxValue={15} onChange={setMinutes} />
    <p className={headroom < 0 ? "text-text-error-primary" : muted}>{minutes} min limit · {headroom < 0 ? Math.abs(headroom) + " min below typical" : headroom + " min headroom"}</p>
    <div className={row}><RunSignal>{planned === null ? "No limit set." : "Saved: " + planned + " min."}</RunSignal><Button size="xs" disabled={planned === minutes} onClick={() => setPlanned(minutes)}>Set deadline</Button></div>
  </div>;
}

export function StreamEventSampler() {
  const events = ["Queue admitted", "Inputs loaded", "Draft produced", "Review passed", "Delivery queued"];
  const [samples, setSamples] = useState<number[]>([]);
  const [cursor, setCursor] = useState(0);
  const current = events[cursor];
  return <div className={card}>
    <p className={muted}>Event {Math.min(cursor + 1, events.length)} of {events.length}</p>
    <p className={inset} aria-live="polite">{current ?? "End of sample stream"}</p>
    <div className={row}>
      <Button size="xs" disabled={!current} onClick={() => { setSamples(previous => [...previous, cursor]); setCursor(cursor + 1); }}>Keep event</Button>
      <Button size="xs" variant="secondary" disabled={!current} onClick={() => setCursor(cursor + 1)}>Skip</Button>
      {!current && <Button size="xs" variant="ghost" onClick={() => { setCursor(0); setSamples([]); }}>Restart</Button>}
    </div>
    <p className={muted}>Sampled: {samples.length ? samples.map(i => events[i]).join(", ") : "none yet"}</p>
  </div>;
}

export function RetryWindowBudget() {
  const [seconds, setSeconds] = useState(30);
  const schedule = [2, 6, 14, 30, 62];
  const allowed = schedule.filter(value => value <= seconds);
  return <div className={card}>
    <p className="text-body-2-medium">Exponential backoff</p>
    <Slider thumbLabel="Retry window in seconds" minValue={5} maxValue={65} step={5} value={seconds} onChange={setSeconds} />
    <ol aria-label="Retry schedule" className="flex flex-wrap gap-1">
      {schedule.map(value => <li key={value} className={cx(inset, value > seconds && "text-text-tertiary line-through")}>+{value}s</li>)}
    </ol>
    <RunSignal>{seconds}s window allows {allowed.length} retries. Stop after +{allowed.at(-1)}s.</RunSignal>
  </div>;
}

export function QueuedJobQuarantine() {
  const [held, setHeld] = useState(false);
  const [revised, setRevised] = useState(false);
  return <div className={card}>
    <div className={row}><span className="text-body-2-medium">Survey import</span><span className={inset}>{held ? "Quarantined" : "Waiting"}</span></div>
    <p className={muted}>{revised ? "Header matches intake v3." : "Payout column does not match the intake schema."}</p>
    {held && <Checkbox size="sm" isSelected={revised} onChange={setRevised}>Confirm corrected test file</Checkbox>}
    <div className={row}><RunSignal>{held ? "Job will not consume a worker slot." : "Job is eligible for a worker."}</RunSignal>
      <Button size="xs" disabled={held && !revised} onClick={() => setHeld(!held)}>{held ? "Return to queue" : "Quarantine"}</Button></div>
  </div>;
}

export const WORK_RUN_CONTROL_SECTION: ExtendedSection = {
  id: "work-run-control",
  title: "Agent Run Control",
  blurb: "Take over active runs without losing their place or starving the queue.",
  file: "work-run-control.tsx",
  entries: [
    { name: "Run Boundary Hold", description: "Pause only after the current action, then resume from the next step.", Demo: BoundaryPauseControl },
    { name: "Blocked Run Release", description: "Confirm both dependencies before returning a blocked run to the queue.", Demo: DependencyReleasePanel },
    { name: "Queue Position Promotion", description: "Move one waiting run ahead without reordering unrelated jobs.", Demo: RunQueuePromotion },
    { name: "Worker Slot Tuner", description: "Change concurrency and inspect the effect on running and waiting jobs.", Demo: WorkerSlotTuner },
    { name: "Cancellation Scope Review", description: "Review selected subtasks before cancelling only those jobs.", Demo: CancellationScopeReview },
    { name: "Worker Lease Handoff", description: "Release an exclusive checkpoint lease before a standby worker claims it.", Demo: AgentLeaseHandoff },
    { name: "Step Deadline Planner", description: "Set a step timeout with a warning when it undercuts the typical duration.", Demo: StepDeadlinePlanner },
    { name: "Stream Event Sampler", description: "Walk a finite event stream and keep only useful samples.", Demo: StreamEventSampler },
    { name: "Retry Window Budget", description: "Preview which exponential retries fit in an elapsed time budget.", Demo: RetryWindowBudget },
    { name: "Queued Job Quarantine", description: "Hold a job out of scheduling until a corrected input is confirmed.", Demo: QueuedJobQuarantine },
  ],
};
