"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const box = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const row = "flex min-w-0 flex-wrap items-center justify-between gap-2";
const pick = "flex flex-wrap items-center gap-1.5";
const sub = "text-caption-1-regular text-text-secondary";
const fill = "min-w-0 rounded-lg bg-background-tertiary-default px-2 py-1.5 transition-colors duration-150 motion-reduce:transition-none";

function IncidentStatus({ children }: { children: ReactNode }) {
  return <p role="status" className={sub}>{children}</p>;
}

export function IncidentSymptomRoute() {
  const symptoms = [
    { name: "Queue stuck", lane: "Runtime", first: "Check the oldest admitted run." },
    { name: "Draft incomplete", lane: "Quality", first: "Check the missing sections against the rubric." },
    { name: "Input unavailable", lane: "Intake", first: "Confirm that the required file was attached." },
  ];
  const [choice, setChoice] = useState(0);
  const [route, setRoute] = useState<number | null>(null);
  return <div className={box}>
    <div className={pick} role="group" aria-label="Observed symptom">{symptoms.map((item, i) => <Button key={item.name} size="xs" variant="secondary" aria-pressed={i === choice} onClick={() => setChoice(i)}>{item.name}</Button>)}</div>
    <p className={fill}>{symptoms[choice].first}</p>
    <div className={row}><IncidentStatus>{route === null ? "Not routed." : "Routed to " + symptoms[route].lane + " in this preview."}</IncidentStatus><Button size="xs" disabled={choice === route} onClick={() => setRoute(choice)}>Assign to {symptoms[choice].lane}</Button></div>
  </div>;
}

export function NoisySignalSnooze() {
  const [remaining, setRemaining] = useState(0);
  const [suppressed, setSuppressed] = useState(0);
  const [delivered, setDelivered] = useState(0);
  function advance() {
    if (remaining > 0) {
      setRemaining(remaining - 1);
      setSuppressed(suppressed + 1);
    } else setDelivered(delivered + 1);
  }
  return <div className={box}>
    <div className={row}><span className="text-body-2-medium">Repeated retry notice</span><span className={fill}>{remaining ? "Muted " + remaining + "m" : "Active"}</span></div>
    <div className={pick}>
      <Button size="xs" onClick={() => setRemaining(remaining ? 0 : 2)}>{remaining ? "End snooze" : "Snooze for 2 min"}</Button>
      <Button size="xs" variant="secondary" onClick={advance}>Advance 1 minute</Button>
    </div>
    <IncidentStatus>{suppressed} suppressed · {delivered} visible in simulated feed.</IncidentStatus>
  </div>;
}

export function RepeatedFailureCluster() {
  const events = [{ id: "R12", state: "No file" }, { id: "R13", state: "Timeout" }, { id: "R14", state: "No file" }, { id: "R18", state: "No file" }, { id: "R22", state: "Timeout" }];
  const [cluster, setCluster] = useState<"No file" | "Timeout" | null>(null);
  const visible = cluster ? events.filter(event => event.state === cluster) : events;
  return <div className={box}>
    <div className={pick} role="group" aria-label="Failure cluster">
      {(["No file", "Timeout"] as const).map(value => <Button key={value} size="xs" variant="secondary" aria-pressed={cluster === value} onClick={() => setCluster(cluster === value ? null : value)}>{value} · {events.filter(event => event.state === value).length}</Button>)}
    </div>
    <ul className={pick} aria-label="Matching run IDs">{visible.map(event => <li key={event.id} className={fill}><bdi>{event.id}</bdi></li>)}</ul>
    <IncidentStatus>{visible.length} of {events.length} events{cluster ? " in the " + cluster + " cluster." : " across both clusters."}</IncidentStatus>
  </div>;
}

export function FailureDetectionWindow() {
  const [minutes, setMinutes] = useState(20);
  const events = [{ label: "Response stalled", age: 7 }, { label: "Queue delay exceeded", age: 14 }, { label: "Worker lease missed", age: 28 }];
  const inside = events.filter(event => event.age <= minutes);
  return <div className={box}>
    <div className={row}><span className="text-body-2-medium">Detection lookback</span><span className={sub}>{minutes} minutes</span></div>
    <Slider thumbLabel="Detection lookback in minutes" minValue={5} maxValue={40} step={5} value={minutes} onChange={setMinutes} />
    <ol className="grid gap-1" aria-label="First signal candidates">
      {events.slice().reverse().map(event => <li key={event.label} className={cx(row, fill, event.age > minutes && "text-text-tertiary")}>
        <span>{event.label}</span><span className={sub}>{event.age}m ago{event.age > minutes ? " · outside" : ""}</span>
      </li>)}
    </ol>
    <IncidentStatus>{inside.length ? "First in window: " + inside.at(-1)?.label + "." : "No events in window."}</IncidentStatus>
  </div>;
}

export function IncidentSpanAcknowledgment() {
  const stages = ["Intake", "Draft", "Review"] as const;
  const [flags, setFlags] = useState<string[]>(["Draft", "Review"]);
  const [record, setRecord] = useState<string[]>([]);
  return <div className={box}>
    <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Affected stages">{stages.map(stage => <div key={stage} className={cx("rounded-lg border-t-2 p-1.5 transition-colors duration-150 motion-reduce:transition-none", flags.includes(stage) ? "border-chart-1 bg-background-tertiary-default" : "border-separator-border")}>
      <Checkbox size="sm" isSelected={flags.includes(stage)} onChange={enabled => setFlags(stages.filter(item => item === stage ? enabled : flags.includes(item)))}>{stage}</Checkbox>
    </div>)}</div>
    <div className={row}><IncidentStatus>{record.length ? "Acknowledged: " + record.join(", ") + "." : "No stages acknowledged."}</IncidentStatus>
      <Button size="xs" disabled={!flags.length || flags.join() === record.join()} onClick={() => setRecord([...flags])}>Acknowledge span</Button></div>
  </div>;
}

export function RetryDeadEndInspector() {
  const [remaining, setRemaining] = useState(2);
  const [intake, setIntake] = useState(false);
  const [attempted, setAttempted] = useState<boolean | null>(null);
  function retry() {
    if (remaining <= 0) return;
    setRemaining(remaining - 1); setAttempted(intake);
  }
  return <div className={box}>
    <p className="text-body-2-medium">Resume invoice extraction</p>
    <Checkbox size="sm" isSelected={intake} onChange={value => { setIntake(value); setAttempted(null); }}>Confirm source file now available</Checkbox>
    <IncidentStatus>{attempted ? "Retry completed." : attempted === false ? "Retry failed: source still missing." : remaining === 0 ? "Retry budget exhausted." : remaining + " attempts left. " + (!intake ? "A missing source will keep failing." : "Source confirmed.")}</IncidentStatus>
    <div className={pick}><Button size="xs" disabled={!remaining || attempted === true} onClick={retry}>Simulate retry</Button>
      {!remaining && <Button size="xs" variant="ghost" onClick={() => { setRemaining(2); setAttempted(null); }}>Reset fixture</Button>}</div>
  </div>;
}

export function OutputContractTriage() {
  const expected = [{ field: "summary", type: "string" }, { field: "sources", type: "array" }, { field: "next_step", type: "string" }];
  const raw: Record<string, string> = { summary: "string", sources: "string" };
  const [corrected, setCorrected] = useState(false);
  const [diffOnly, setDiffOnly] = useState(true);
  const rows = expected.map(property => ({ ...property, observed: corrected ? property.type : raw[property.field] ?? "missing" }));
  return <div className={box}>
    <div className={pick}>
      <Checkbox size="sm" isSelected={diffOnly} onChange={setDiffOnly}>Mismatches only</Checkbox>
      <Checkbox size="sm" isSelected={corrected} onChange={setCorrected}>Use corrected result</Checkbox>
    </div>
    <ul className="grid gap-1.5">{rows.filter(item => !diffOnly || item.type !== item.observed).map(property => <li key={property.field} className={cx(fill, row)}>
      <code dir="ltr">{property.field}</code><span className={sub}>{property.type} expected · {property.observed} observed</span>
    </li>)}</ul>
    <IncidentStatus>{rows.filter(item => item.type !== item.observed).length} output-contract mismatches.</IncidentStatus>
  </div>;
}

export function IncidentBlastRadius() {
  const locales = [{ name: "US", jobs: 12 }, { name: "India", jobs: 9 }, { name: "EU", jobs: 6 }];
  const [regions, setRegions] = useState(["India"]);
  const affected = locales.reduce((sum, region) => sum + (regions.includes(region.name) ? region.jobs : 0), 0);
  return <div className={box}>
    <div className={row}><span className="text-body-2-medium">Example queue impact</span><span>{affected}/27 jobs</span></div>
    <meter aria-label="Affected queue jobs" min={0} max={27} value={affected} className="h-2 w-full accent-chart-1" />
    <div className="grid gap-1.5">{locales.map(region => <Checkbox key={region.name} size="sm" isSelected={regions.includes(region.name)} onChange={value => setRegions(previous => value ? [...previous, region.name] : previous.filter(name => name !== region.name))}>{region.name} · {region.jobs} jobs</Checkbox>)}</div>
    <IncidentStatus>{affected === 0 ? "No affected regions selected." : regions.length === 1 ? "Isolated to one queue region." : "Cross-region incident."}</IncidentStatus>
  </div>;
}

export function RetryAfterAdvisor() {
  const [header, setHeader] = useState("12");
  const [interval, setInterval] = useState(5);
  const seconds = /^\d{1,3}$/.test(header.trim()) ? Number(header) : null;
  return <div className={box}>
    <Input size="small" label="Retry-After (seconds)" inputMode="numeric" value={header} onChange={setHeader} isInvalid={seconds === null} />
    <p className={sub}>Planned wait: {interval}s</p>
    <Slider thumbLabel="Planned retry wait in seconds" minValue={0} maxValue={60} value={interval} onChange={setInterval} />
    <IncidentStatus>{seconds === null ? "Enter a 0–999 second delta." : interval < seconds ? "Wait at least " + (seconds - interval) + "s longer." : "Planned wait respects the provided header."}</IncidentStatus>
  </div>;
}

export function IncidentClosureProof() {
  const checks = ["New runs accepted", "Completed sample confirmed", "Backlog cleared"];
  const [proofs, setProofs] = useState<string[]>([]);
  const [closed, setClosed] = useState(false);
  return <div className={box}>
    <ul className="grid gap-1.5">{checks.map(check => <li key={check}><Checkbox size="sm" isDisabled={closed} isSelected={proofs.includes(check)} onChange={value => setProofs(before => value ? [...before, check] : before.filter(item => item !== check))}>{check}</Checkbox></li>)}</ul>
    <div className={row}><IncidentStatus>{closed ? "Closed with " + proofs.length + " recovery checks." : proofs.length + "/3 recovery checks recorded."}</IncidentStatus>
      <Button size="xs" disabled={!closed && proofs.length !== 3} onClick={() => { if (closed) setProofs([]); setClosed(!closed); }}>{closed ? "Reopen fixture" : "Mark incident closed"}</Button></div>
  </div>;
}

export const WORK_INCIDENT_TRIAGE_SECTION: ExtendedSection = {
  id: "work-incident-triage",
  title: "Execution Incident Triage",
  blurb: "Triage abnormal job runs using local signals, not a live incident feed.",
  file: "work-incident-triage.tsx",
  entries: [
    { name: "Incident Symptom Routing", description: "Route a run incident from its observed symptom and first check.", Demo: IncidentSymptomRoute },
    { name: "Noisy Signal Snooze", description: "Mute repeated signals for a short simulated window without muting subsequent notices.", Demo: NoisySignalSnooze },
    { name: "Repeated Failure Cluster", description: "Group repeat signatures and reveal exactly which runs are affected.", Demo: RepeatedFailureCluster },
    { name: "Failure Detection Window", description: "Change the lookback and identify which failure was first in it.", Demo: FailureDetectionWindow },
    { name: "Incident Span Acknowledgment", description: "Acknowledge only the affected intake, draft or review stages.", Demo: IncidentSpanAcknowledgment },
    { name: "Retry Dead-End Inspector", description: "Show when retrying cannot help until a missing input is fixed.", Demo: RetryDeadEndInspector },
    { name: "Output Contract Triage", description: "Find missing fields or wrong types before downstream components use the result.", Demo: OutputContractTriage },
    { name: "Incident Blast Radius", description: "Roll up affected job counts across selected regions.", Demo: IncidentBlastRadius },
    { name: "Retry-After Advisor", description: "Compare a planned retry wait with a supplied Retry-After delta.", Demo: RetryAfterAdvisor },
    { name: "Incident Closure Proof", description: "Require sample recovery and queue checks before closing an incident.", Demo: IncidentClosureProof },
  ],
};
