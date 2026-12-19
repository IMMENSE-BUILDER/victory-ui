"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Select as VictorySelect, SelectItem } from "@/components/base/select/select";
import { Slider } from "@/components/base/slider/slider";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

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

export function CritiqueSeverityInbox() {
  const [notes, setNotes] = useState([
    { text: "Focus disappears after closing the overlay", severity: "Blocker", fixed: false },
    { text: "Refresh the empty-state copy", severity: "Suggestion", fixed: false },
    { text: "Text clips on narrow screens", severity: "Blocker", fixed: false },
  ]);
  const [filter, setFilter] = useState("Open blockers");
  const shown = notes.filter((note) => filter === "Open blockers" ? note.severity === "Blocker" && !note.fixed : filter === "Resolved" ? note.fixed : true);
  return <Surface eyebrow="Critique / triage" title="Close the blocking feedback first">
    <Select label="View" value={filter} options={["Open blockers", "All notes", "Resolved"]} onChange={setFilter}/>
    <ul className={listClass}>{shown.map((note) => <li key={note.text} className={rowClass}><div><p className="text-body-2-semibold">{note.text}</p><p className={mutedClass}>{note.severity}</p></div><Action label={(note.fixed ? "Reopen " : "Resolve ") + note.text} onClick={() => setNotes(notes.map((value) => value === note ? { ...value, fixed: !value.fixed } : value))}>{note.fixed ? "Reopen" : "Resolve"}</Action></li>)}</ul>
    <Status>{shown.length ? shown.length + " notes in this view." : "Nothing in this view."}</Status>
  </Surface>;
}

export function ReviewCoverageGrid() {
  const surfaces = ["Account", "Library", "Checkout"];
  const lenses = ["Mobile", "Keyboard", "Dark mode"];
  const [checks, setChecks] = useState([[true, false, false], [false, true, false], [true, false, true]]);
  const gaps = lenses.filter((_, column) => checks.some((row) => !row[column]));
  return <Surface eyebrow="Critique / coverage" title="Check what still needs testing">
    <div className="overflow-x-auto"><table className="w-full text-caption-1-regular"><caption className="sr-only">Review coverage by screen and context</caption><thead><tr><th scope="col" className="text-start">Screen</th>{lenses.map((lens) => <th key={lens} scope="col" className="px-1">{lens}</th>)}</tr></thead>
    <tbody>{surfaces.map((surface, row) => <tr key={surface} className="border-t border-border-button-default"><th scope="row" className="text-start">{surface}</th>{lenses.map((lens, column) => <td key={lens} className="text-center"><Checkbox className="inline-flex min-h-9 min-w-9 justify-center motion-reduce:[&_*]:animate-none" size="sm" aria-label={surface + ", " + lens + " checked"} isSelected={checks[row][column]} onChange={(checked) => setChecks(checks.map((prior, r) => r === row ? prior.map((value, c) => c === column ? checked : value) : prior))}/></td>)}</tr>)}</tbody></table></div>
    <Status>{gaps.length ? "Unfinished coverage: " + gaps.join(", ") : "Coverage complete in all contexts."}</Status>
  </Surface>;
}

export function RetroVoteBudget() {
  const choices = ["Shorter standup", "Pair on incidents", "Add review notes"];
  const [ballot, setBallot] = useState([0, 0, 0]);
  const [cast, setCast] = useState(false);
  const remaining = 3 - ballot.reduce((sum, value) => sum + value, 0);
  return <Surface eyebrow="Workshop / prioritization" title="Spend three retro votes">
    <ul className={listClass}>{choices.map((choice, index) => <li key={choice} className={rowClass}><span className="text-body-2-regular">{choice}</span><div className="flex min-w-0 items-center gap-1"><Action label={"Remove vote for " + choice} disabled={!ballot[index] || cast} onClick={() => setBallot(ballot.map((count, at) => at === index ? count - 1 : count))}>−</Action><span className="min-w-4 text-center text-body-2-semibold">{ballot[index]}</span><Action label={"Add vote for " + choice} disabled={!remaining || cast} onClick={() => setBallot(ballot.map((count, at) => at === index ? count + 1 : count))}>+</Action></div></li>)}</ul>
    <Action disabled={remaining !== 0 || cast} onClick={() => setCast(true)}>{cast ? "Ballot recorded" : "Cast ballot"}</Action>
    <Status>{cast ? "Local ballot is locked." : remaining + " votes left."}</Status>
  </Surface>;
}

export function ReviewRoundDelta() {
  const [before, setBefore] = useState(2);
  const [after, setAfter] = useState(4);
  const [require, setRequire] = useState(true);
  const delta = after - before;
  return <Surface eyebrow="Research / before and after" title="Measure confidence change after review">
    <Range label="Before" value={before} onChange={setBefore} min={1} max={5}/>
    <Range label="After" value={after} onChange={setAfter} min={1} max={5}/>
    <Action pressed={require} onClick={() => setRequire(!require)}>Require two-point improvement</Action>
    <Status>{delta > 0 ? "+" + delta : delta} points. {delta >= (require ? 2 : 1) ? "Improvement threshold met." : "Below the current threshold."}</Status>
  </Surface>;
}

export function ReviewerPanelRubric() {
  const [clarity, setClarity] = useState(3);
  const [quality, setQuality] = useState(5);
  const [weight, setWeight] = useState(2);
  const grade = (clarity + quality * weight) / (1 + weight);
  return <Surface eyebrow="Panel / scoring" title="Weight the review criteria" detail="Clarity has a fixed weight of one. Both inputs use a 1–5 scale.">
    <Range label="Clarity rating" min={1} max={5} value={clarity} onChange={setClarity}/>
    <Range label="Execution rating" min={1} max={5} value={quality} onChange={setQuality}/>
    <Range label="Execution weight" min={1} max={4} value={weight} onChange={setWeight}/>
    <Status>Weighted score {grade.toFixed(2)} / 5. {grade >= 4 ? "Ready for panel sign-off." : "Needs another pass."}</Status>
  </Surface>;
}

export function AnonymousBallotReveal() {
  const options = ["Approve", "Request another pass"];
  const [vote, setVote] = useState("Approve");
  const [secret, setSecret] = useState("");
  const [revealed, setRevealed] = useState(false);
  const approvals = 2 + (secret === options[0] ? 1 : 0);
  return <Surface eyebrow="Panel / blind ballot" title="Submit before seeing the tally" detail="Two fixture votes already exist; no identities are stored.">
    {!secret && <div className="flex flex-wrap items-end gap-2"><Select label="Your vote" value={vote} options={options} onChange={setVote}/><Action onClick={() => setSecret(vote)}>Submit privately in demo</Action></div>}
    {secret && !revealed && <Action onClick={() => setRevealed(true)}>Reveal tally</Action>}
    {revealed && <dl className="grid grid-cols-2 gap-2"><Metric label="Approve">{approvals}</Metric><Metric label="Another pass">{3 - approvals}</Metric></dl>}
    <Status>{revealed ? "Aggregate results revealed." : secret ? "Your vote is locked; tally can now be revealed." : "Tally hidden while voting remains open."}</Status>
  </Surface>;
}

export function PatternComparisonPinboard() {
  const criteria = ["Keyboard", "Touch", "Maintenance"];
  const [pinned, setPinned] = useState("Keyboard");
  const data: Record<string, string[]> = { Keyboard: ["Single focus stop", "Multiple native controls"], Touch: ["One sticky action", "Two adjacent actions"], Maintenance: ["One shared primitive", "Two variants to change"] };
  return <Surface eyebrow="Design / proposal comparison" title="Review both proposals by criterion">
    <div role="group" aria-label="Comparison criterion" className="flex flex-wrap gap-1">{criteria.map((criterion) => <Action key={criterion} pressed={pinned === criterion} onClick={() => setPinned(criterion)}>{criterion}</Action>)}</div>
    <dl className="grid grid-cols-2 gap-2"><Metric label={"Option A · " + pinned}>{data[pinned][0]}</Metric><Metric label={"Option B · " + pinned}>{data[pinned][1]}</Metric></dl>
  </Surface>;
}

export function ReviewWindowNegotiator() {
  const [earliest, setEarliest] = useState(1);
  const [latest, setLatest] = useState(3);
  const [confirmed, setConfirmed] = useState(false);
  const span = latest - earliest + 1;
  return <Surface eyebrow="Review / SLA" title="Give a reviewer a feasible window" detail="The reviewer needs at least two business days.">
    <Range label="Earliest delivery day" min={1} max={5} value={earliest} onChange={(value) => { setEarliest(value); setConfirmed(false); }}/>
    <Range label="Latest feedback day" min={1} max={5} value={latest} onChange={(value) => { setLatest(value); setConfirmed(false); }}/>
    <Action disabled={span < 2 || confirmed} onClick={() => setConfirmed(true)}>{confirmed ? "Window confirmed" : "Confirm window"}</Action>
    <Status>{span <= 0 ? "Feedback day falls before delivery." : span < 2 ? "Only one day; adjust the window." : span + " business days available."}</Status>
  </Surface>;
}

export function EvidencePacketScorer() {
  const [included, setIncluded] = useState(["Capture"]);
  const items = [{ label: "Capture", weight: 2 }, { label: "Reproduction notes", weight: 3 }, { label: "Scope note", weight: 1 }];
  const total = items.reduce((sum, item) => sum + (included.includes(item.label) ? item.weight : 0), 0);
  return <Surface eyebrow="Review / evidence packet" title="Check whether a packet is actionable" detail="A packet must include behavior notes and earn at least four evidence points.">
    <ul className={listClass}>{items.map((item) => <li key={item.label} className={rowClass}><Action pressed={included.includes(item.label)} onClick={() => setIncluded(included.includes(item.label) ? included.filter((one) => one !== item.label) : [...included, item.label])}>{item.label}</Action><span className={mutedClass}>{item.weight} pts</span></li>)}</ul>
    <Status>{total} points. {total >= 4 && included.includes("Reproduction notes") ? "Ready for review." : "Needs more evidence."}</Status>
  </Surface>;
}

export function FeedbackOwnerLedger() {
  const items = ["Simplify blank state", "Verify screen reader heading", "Confirm tab order"];
  const [owners, setOwners] = useState(["Nobody", "Bea", "Nobody"]);
  const [active, setActive] = useState(true);
  return <Surface eyebrow="Critique / accountability" title="Route feedback nobody owns">
    <Action pressed={active} onClick={() => setActive(!active)}>Only unowned notes</Action>
    <div className="grid gap-2">{items.map((item, index) => active && owners[index] !== "Nobody" ? null : <Select key={item} label={item} options={["Nobody", "Bea", "Amir", "Mo"]} value={owners[index]} onChange={(value) => setOwners(owners.map((old, at) => at === index ? value : old))}/>)}</div>
    <Status>{owners.filter((owner) => owner === "Nobody").length} notes require an owner.</Status>
  </Surface>;
}

export const LANE_B_TEAM_REVIEW_SECTION: ExtendedSection = {
  id: "lane-b-team-review",
  title: "Team review",
  blurb: "Triage critique, build review coverage, prioritize fixes, and compare proposals with your team.",
  file: "lane-b-team-review.tsx",
  entries: [
    { name: "Critique severity inbox", description: "Filter blockers, resolve individual notes, and reopen items during review.", Demo: CritiqueSeverityInbox },
    { name: "Review coverage grid", description: "Record inspection coverage at the intersection of screens and testing contexts.", Demo: ReviewCoverageGrid },
    { name: "Retro vote budget", description: "Allocate a limited number of votes across proposals and lock the completed ballot.", Demo: RetroVoteBudget },
    { name: "Review round delta", description: "Measure change between review rounds against a configurable improvement threshold.", Demo: ReviewRoundDelta },
    { name: "Reviewer panel rubric", description: "Rate two criteria and change the relative weight of one dimension.", Demo: ReviewerPanelRubric },
    { name: "Anonymous ballot reveal", description: "Lock the current vote before revealing an aggregate without voter identities.", Demo: AnonymousBallotReveal },
    { name: "Pattern comparison pinboard", description: "Pin one comparison criterion and read equivalent evidence side by side.", Demo: PatternComparisonPinboard },
    { name: "Review window negotiator", description: "Choose delivery and feedback bounds, validate their order, and confirm a viable window.", Demo: ReviewWindowNegotiator },
    { name: "Evidence packet scorer", description: "Check whether a critique packet includes mandatory reproduction notes and enough supporting evidence.", Demo: EvidencePacketScorer },
    { name: "Feedback owner ledger", description: "Assign an owner to each review note and zoom in on unclaimed items.", Demo: FeedbackOwnerLedger },
  ],
};
