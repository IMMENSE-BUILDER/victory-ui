"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Select as VictorySelect, SelectItem } from "@/components/base/select/select";
import { Slider } from "@/components/base/slider/slider";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Textarea } from "@/components/base/textarea/textarea";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const fieldClass = "min-h-9 min-w-0 max-w-full rounded-md border border-border-button-default bg-background-primary-default px-2 text-body-2-regular text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring";
const mutedClass = "text-caption-1-regular text-text-secondary";
const listClass = "divide-y divide-border-button-default rounded-lg border border-border-button-default";
const rowClass = "flex flex-wrap items-center justify-between gap-2 px-3 py-2";

function Surface({ eyebrow, title, detail, children }: { eyebrow: string; title: string; detail?: string; children: ReactNode }) {
  return (
    <div className="w-full min-w-0 max-w-2xl space-y-3 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-text-primary shadow-card sm:p-4">
      <div className="space-y-0.5">
        <p className="text-caption-1-semibold text-text-secondary">{eyebrow}</p>
        <p className="text-body-semibold">{title}</p>
        {detail && <p className={mutedClass}>{detail}</p>}
      </div>
      {children}
    </div>
  );
}

function Action({ children, onClick, pressed, disabled, label }: { children: ReactNode; onClick?: () => void; pressed?: boolean; disabled?: boolean; label?: string }) {
  return (
    <button type="button" aria-label={label} aria-pressed={pressed} onClick={onClick} disabled={disabled}
      className={cx(
        "inline-flex min-h-9 max-w-full items-center gap-1 rounded-md border border-border-button-default px-2.5 text-start text-caption-1-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring disabled:opacity-45",
        pressed ? "bg-background-tertiary-default text-text-primary" : "bg-background-primary-default text-text-secondary hover:bg-background-secondary-default hover:text-text-primary",
      )}>
      {children}
    </button>
  );
}

function Metric({ label, children }: { label: string; children: ReactNode }) {
  return <div className="min-w-0 rounded-lg bg-background-secondary-default p-2.5"><dt className={mutedClass}>{label}</dt><dd className="mt-0.5 break-words text-body-semibold tabular-nums">{children}</dd></div>;
}

function Status({ children }: { children: ReactNode }) {
  return <p role="status" className="min-h-4 text-caption-1-regular text-text-secondary">{children}</p>;
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: readonly string[] }) {
  return (
    <div className="grid min-w-0 gap-1">
      <span className="text-caption-1-semibold text-text-secondary">{label}</span>
      <VictorySelect
        aria-label={label}
        size="sm"
        selectedKey={value}
        onSelectionChange={(key) => { if (key !== null) onChange(String(key)); }}
        className="min-w-0 motion-reduce:[&_*]:transition-none"
        triggerClassName="min-h-9"
      >
        {options.map((option) => <SelectItem id={option} key={option}>{option}</SelectItem>)}
      </VictorySelect>
    </div>
  );
}

function Range({ label, value, onChange, max, min = 0, step = 1, display }: { label: string; value: number; onChange: (value: number) => void; max: number; min?: number; step?: number; display?: string }) {
  const formatted = display ?? value;
  if (min === max) return <p className={mutedClass}>{label}: {formatted} (fixed)</p>;
  return (
    <Slider
      label={<span className="text-caption-1-semibold">{label}: <span className="text-text-primary">{formatted}</span></span>}
      thumbLabel={label + (display ? ", " + display : "")}
      minValue={min}
      maxValue={max}
      step={step}
      value={value}
      onChange={onChange}
      showTooltip={false}
      className="gap-0.5 motion-reduce:[&_*]:transition-none"
    />
  );
}

const DELIVERABLES = [
  { title: "Design tokens", done: true, effort: 3 },
  { title: "Navigation spec", done: false, effort: 2 },
  { title: "Prototype", done: false, effort: 4 },
  { title: "Accessibility QA", done: false, effort: 3 },
];

export function DependencyGateBoard({ tasks = DELIVERABLES }: { tasks?: typeof DELIVERABLES }) {
  const [completed, setCompleted] = useState(() => tasks.map((task) => task.done));
  return <Surface eyebrow="Planning / dependencies" title="Unblock the next deliverable" detail="Each stage starts only after the prior ones are done.">
    <ol className={listClass}>{tasks.map((task, index) => {
      const ready = completed.slice(0, index).every(Boolean);
      return <li key={task.title} className={rowClass}>
        <span className="text-body-2-semibold">{index + 1}. {task.title}</span>
        <Action label={(completed[index] ? "Reopen " : "Complete ") + task.title} disabled={!ready} onClick={() => setCompleted((values) => values.map((value, at) => at === index ? !value : at > index && values[index] ? false : value))}>
          {completed[index] ? "Reopen" : ready ? "Complete" : "Blocked"}
        </Action>
      </li>;
    })}</ol>
    <Status>{completed.filter(Boolean).length} of {tasks.length} deliverables complete.</Status>
  </Surface>;
}

export function CapacityWhatIfBoard({ baseline = [11, 13, 10] }: { baseline?: [number, number, number] }) {
  const [shift, setShift] = useState(0);
  const loads = [baseline[0] - shift, baseline[1] + shift, baseline[2]];
  return <Surface eyebrow="Planning / staffing" title="Shift work before committing" detail="Band: 12 hours per workstream this week.">
    <Range label="Hours moved from product to platform" min={-baseline[1]} max={baseline[0]} value={shift} onChange={setShift} />
    <dl className="grid grid-cols-3 gap-1">{loads.map((hours, index) => <Metric key={index} label={["Product", "Platform", "QA"][index]}>{hours}h</Metric>)}</dl>
    <Status>{loads.filter((hours) => hours > 12).length} streams over capacity. {loads.some((hours) => hours > 12) ? "Balance the load before booking." : "All streams are within capacity."}</Status>
  </Surface>;
}

export function ScopeTradeoffQueue({ items = DELIVERABLES }: { items?: typeof DELIVERABLES }) {
  const [included, setIncluded] = useState<string[]>(() => items.filter((item) => item.done).map((item) => item.title));
  const budget = 8;
  const total = items.filter((item) => included.includes(item.title)).reduce((sum, item) => sum + item.effort, 0);
  return <Surface eyebrow="Planning / scope" title="Choose release scope" detail="Add work until the estimate reaches the fixed eight-point budget.">
    <ul className={listClass}>{items.map((item) => {
      const selected = included.includes(item.title);
      return <li key={item.title} className={rowClass}><Checkbox size="sm" className="min-h-9 motion-reduce:[&_*]:animate-none" isSelected={selected} isDisabled={!selected && total + item.effort > budget} onChange={(checked) => setIncluded(checked ? [...included, item.title] : included.filter((name) => name !== item.title))}>{item.title}</Checkbox><span className={mutedClass}>{item.effort} pts</span></li>;
    })}</ul>
    <Status>{budget - total} points available. {included.length} deliverables chosen.</Status>
  </Surface>;
}

type Escalation = { topic: string; hours: number; owner: string };
const BLOCKERS: Escalation[] = [
  { topic: "Staging credentials", hours: 18, owner: "Mina" },
  { topic: "Copy sign-off", hours: 6, owner: "Arun" },
  { topic: "QA device", hours: 2, owner: "Marie" },
];
export function BlockerEscalationQueue({ blockers = BLOCKERS }: { blockers?: Escalation[] }) {
  const [escalated, setEscalated] = useState<string[]>([]);
  const [minimum, setMinimum] = useState(4);
  const visible = blockers.filter((blocker) => blocker.hours >= minimum || escalated.includes(blocker.topic));
  return <Surface eyebrow="Delivery / exceptions" title="Route aging blockers" detail="Escalated blockers stay visible even when the filter changes.">
    <Range label="Show blockers at least this old" value={minimum} onChange={setMinimum} max={24} display={minimum + "h"} />
    {visible.length ? <ul className={listClass}>{visible.map((blocker) => <li key={blocker.topic} className={rowClass}>
      <div><p className="text-body-2-semibold">{blocker.topic}</p><p className={mutedClass}>{blocker.hours}h open · {blocker.owner}</p></div>
      <Action label={"Escalate " + blocker.topic} disabled={escalated.includes(blocker.topic)} onClick={() => setEscalated([...escalated, blocker.topic])}>{escalated.includes(blocker.topic) ? "Escalated" : "Escalate"}</Action>
    </li>)}</ul> : <p className={mutedClass}>No blockers at this age.</p>}
    <Status>{escalated.length ? escalated.length + " routed to the delivery lead (demo)." : "Nothing escalated."}</Status>
  </Surface>;
}

export function SequencedLaunchChecklist() {
  const checks = ["Create snapshot", "Switch traffic", "Verify health"];
  const [step, setStep] = useState(0);
  const rollback = step > 1;
  return <Surface eyebrow="Release / runbook" title="Execute a staged rollout" detail="The rollout is simulated. Verify health only after switching traffic.">
    <ol className={listClass}>{checks.map((check, index) => <li key={check} className={rowClass}>
      <span className="text-body-2-regular">{check}</span><span className={mutedClass}>{index < step ? "Done" : index === step ? "Up next" : "Waiting"}</span>
    </li>)}</ol>
    <div className="flex flex-wrap gap-2"><Action disabled={step >= checks.length} onClick={() => setStep(step + 1)}>{checks[step] ?? "Release verified"}</Action>
      {rollback && <Action onClick={() => setStep(1)}>Roll back traffic</Action>}
    </div>
    <Status>{step === 3 ? "New release verified." : step === 2 ? "New release is serving traffic." : "Traffic remains on the previous release."}</Status>
  </Surface>;
}

export function DeliverableAcceptanceMatrix() {
  const teams = ["Design", "Engineering", "QA"] as const;
  const [marked, setMarked] = useState<boolean[][]>([[true, true, false], [true, false, false]]);
  const [accepted, setAccepted] = useState(false);
  const all = marked.every((cells) => cells.every(Boolean));
  return <Surface eyebrow="Delivery / acceptance" title="Collect team sign-offs" detail="Each deliverable needs all three teams. Changes invalidate prior acceptance.">
    <div className="overflow-x-auto"><table className="w-full text-start text-caption-1-regular">
      <caption className="sr-only">Deliverable sign-off matrix</caption><thead><tr><th scope="col" className="p-1 text-start">Deliverable</th>{teams.map((team) => <th scope="col" className="p-1 text-center" key={team}>{team}</th>)}</tr></thead>
      <tbody>{["Navigation", "Usability notes"].map((name, r) => <tr key={name} className="border-t border-border-button-default"><th className="p-1 text-start" scope="row">{name}</th>{teams.map((team, c) => <td className="p-1 text-center" key={team}><Checkbox className="inline-flex min-h-9 min-w-9 justify-center motion-reduce:[&_*]:animate-none" size="sm" aria-label={team + " accepted " + name} isSelected={marked[r][c]} onChange={(checked) => { setAccepted(false); setMarked(marked.map((cells, row) => row === r ? cells.map((value, column) => column === c ? checked : value) : cells)); }}/></td>)}</tr>)}</tbody>
    </table></div>
    <Action disabled={!all || accepted} onClick={() => setAccepted(true)}>{accepted ? "Accepted" : "Accept package"}</Action>
    <Status>{accepted ? "Sign-offs recorded locally." : all ? "All teams ready. Acceptance can be recorded." : "Waiting for " + marked.flat().filter((value) => !value).length + " sign-offs."}</Status>
  </Surface>;
}

export function HandoffBriefComposer() {
  const [recipient, setRecipient] = useState("Design");
  const [next, setNext] = useState("");
  const [sent, setSent] = useState<{ recipient: string; next: string } | null>(null);
  return <Surface eyebrow="Delivery / handoff" title="Prepare the next owner's brief" detail="Record a specific next action and route it to the team taking over.">
    <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); if (next.trim()) setSent({ recipient, next: next.trim() }); }}>
      <Select label="Handoff to" value={recipient} options={["Design", "Engineering", "Research"]} onChange={setRecipient} />
      <Textarea label="Next action" rows={2} maxLength={180} value={next} onChange={setNext} placeholder="Review the mobile spacing notes" isRequired className="motion-reduce:[&_*]:transition-none"/>
      <button className={cx(fieldClass, "justify-self-start disabled:opacity-45")} disabled={!next.trim()} type="submit">Create handoff</button>
    </form>
    <Status>{sent ? "Handoff drafted for " + sent.recipient + " (not sent)" : "Drafts are local to this preview."}</Status>
    {sent && <aside className="break-words rounded-lg bg-background-secondary-default p-2 text-body-2-regular">{sent.next}</aside>}
  </Surface>;
}

export function MilestoneRiskSimulator() {
  const [remaining, setRemaining] = useState(21);
  const [runway, setRunway] = useState(3);
  const capacity = runway * 8;
  const surplus = capacity - remaining;
  return <Surface eyebrow="Planning / schedule risk" title="Test a milestone date" detail="Forecast assumes eight points of throughput per working day.">
    <Range label="Remaining effort" value={remaining} max={40} onChange={setRemaining} display={remaining + " pts"} />
    <Range label="Working days left" value={runway} min={1} max={8} onChange={setRunway} />
    <dl className="grid grid-cols-2 gap-2"><Metric label="Expected capacity">{capacity} pts</Metric><Metric label="Schedule buffer">{surplus < 0 ? "−" + -surplus : "+" + surplus} pts</Metric></dl>
    <Status>{surplus < 0 ? "The forecast misses by " + Math.ceil(-surplus / 8) + " working day(s)." : surplus === 0 ? "Exact fit with no buffer." : "On track with buffer."}</Status>
  </Surface>;
}

export function DecisionDisagreementLog() {
  const [votes, setVotes] = useState(["Support", "Object", "Undecided"]);
  const [decision, setDecision] = useState(false);
  return <Surface eyebrow="Team / decision record" title="Resolve concerns before logging" detail="A recorded decision requires no objections and no outstanding vote.">
    <div className="grid gap-2">{["Bea", "Jon", "Reema"].map((person, index) => <Select key={person} label={person} value={votes[index]} options={["Support", "Object", "Undecided"]} onChange={(vote) => { setVotes(votes.map((prior, at) => index === at ? vote : prior)); setDecision(false); }} />)}</div>
    <Action disabled={decision || !votes.every((vote) => vote === "Support")} onClick={() => setDecision(true)}>{decision ? "Decision logged" : "Log decision"}</Action>
    <Status>{decision ? "Decision recorded in this demo." : votes.filter((vote) => vote === "Object").length + " objections · " + votes.filter((vote) => vote === "Undecided").length + " pending"}</Status>
  </Surface>;
}

export function SprintPriorityStaging({ initial = ["Capture research", "Run contrast audit", "Write empty states", "Align tokens"] }: { initial?: string[] }) {
  const [items, setItems] = useState(initial);
  const [announced, setAnnounced] = useState("Move items across the two-slot sprint boundary.");
  function move(index: number, direction: number) {
    const next = [...items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    setAnnounced(next[target] + " moved to position " + (target + 1) + ".");
  }
  return <Surface eyebrow="Planning / priorities" title="Stage the next sprint" detail="Only the first two ranked items fit this sprint.">
    <ol className={listClass}>{items.map((item, index) => <li key={item} className={rowClass}>
      <div><p className="text-body-2-semibold">{item}</p><p className={mutedClass}>{index < 2 ? "In sprint" : "Backlog"}</p></div>
      <div className="flex gap-1"><Action label={"Move " + item + " earlier"} disabled={index === 0} onClick={() => move(index, -1)}>Earlier</Action><Action label={"Move " + item + " later"} disabled={index === items.length - 1} onClick={() => move(index, 1)}>Later</Action></div>
    </li>)}</ol>
    <Status>{announced}</Status>
  </Surface>;
}

export const LANE_B_PROJECT_DELIVERY_SECTION: ExtendedSection = {
  id: "lane-b-project-delivery",
  title: "Project delivery",
  blurb: "Plan, hand off, and release work with explicit ownership and gates.",
  file: "lane-b-project-delivery.tsx",
  entries: [
    { name: "Dependency gate board", description: "Move through a dependent delivery chain; reopening a prerequisite clears downstream completion.", Demo: DependencyGateBoard, wide: true },
    { name: "Capacity what-if board", description: "Transfer hours between workstreams and see how many exceed their weekly capacity.", Demo: CapacityWhatIfBoard },
    { name: "Scope trade-off queue", description: "Stage a set of release deliverables within a finite effort budget.", Demo: ScopeTradeoffQueue },
    { name: "Blocker escalation queue", description: "Filter aging blockers and route selected items to a simulated escalation queue.", Demo: BlockerEscalationQueue },
    { name: "Sequenced launch checklist", description: "Run a three-stage release and roll traffic back without redoing its snapshot.", Demo: SequencedLaunchChecklist },
    { name: "Deliverable acceptance matrix", description: "Collect sign-offs per deliverable and invalidate acceptance when a check changes.", Demo: DeliverableAcceptanceMatrix, wide: true },
    { name: "Handoff brief composer", description: "Build a team-specific handoff with a captured next action.", Demo: HandoffBriefComposer },
    { name: "Milestone risk simulator", description: "Compare committed effort to capacity across hypothetical milestone dates.", Demo: MilestoneRiskSimulator },
    { name: "Decision disagreement log", description: "Track team objections and allow a decision record only once all votes agree.", Demo: DecisionDisagreementLog },
    { name: "Sprint priority staging", description: "Reorder a list using keyboard-friendly controls and see work move across the sprint boundary.", Demo: SprintPriorityStaging, wide: true },
  ],
};
