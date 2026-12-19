"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const surface = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const spread = "flex min-w-0 flex-wrap items-center justify-between gap-2";
const controls = "flex flex-wrap items-center gap-1.5";
const small = "text-caption-1-regular text-text-secondary";
const field = "rounded-lg border border-separator-border bg-background-tertiary-default px-2 py-1.5";

function Verdict({ children }: { children: ReactNode }) {
  return <p role="status" className={small}>{children}</p>;
}

export function WeightedRubricScoring() {
  const rubric = [{ name: "Factual", weight: 3 }, { name: "Complete", weight: 2 }, { name: "Concise", weight: 1 }];
  const [values, setValues] = useState([0, 0, 0]);
  const earned = rubric.reduce((sum, criterion, i) => sum + values[i] * criterion.weight, 0);
  return <div className={surface}>
    {rubric.map((criterion, i) => <div key={criterion.name} className={spread}>
      <span>{criterion.name} <span className={small}>×{criterion.weight}</span></span>
      <div className={controls} role="group" aria-label={criterion.name + " score"}>
        {[0, 1, 2].map(score => <Button key={score} size="xs" variant="secondary" aria-pressed={score === values[i]}
          className={cx(score === values[i] && "ring-1 ring-inset ring-border-button-active")}
          onClick={() => setValues(previous => previous.map((value, j) => j === i ? score : value))}>{score}</Button>)}
      </div>
    </div>)}
    <meter aria-label="Weighted rubric score" min={0} max={12} value={earned} className="h-2 w-full accent-chart-1" />
    <Verdict>{earned}/12 points · {earned >= 9 ? "meets rubric" : "needs review"}</Verdict>
  </div>;
}

const sampleRatings = [
  { rating: 95, passes: true }, { rating: 84, passes: true }, { rating: 76, passes: false },
  { rating: 71, passes: true }, { rating: 62, passes: false }, { rating: 49, passes: false },
];

export function ConfidenceThresholdCalibration() {
  const [threshold, setThreshold] = useState(75);
  const selected = sampleRatings.filter(row => row.rating >= threshold);
  const correct = selected.filter(row => row.passes).length;
  const percent = (a: number, b: number) => b ? Math.round(a / b * 100) + "%" : "n/a";
  return <div className={surface}>
    <div className={spread}><span className="text-body-2-medium">Confidence cutoff</span><span className={field}>{threshold}%</span></div>
    <Slider thumbLabel="Confidence cutoff percentage" minValue={40} maxValue={100} step={5} value={threshold} onChange={setThreshold} />
    <dl className="grid grid-cols-3 gap-1.5">
      <div className={field}><dt className={small}>Precision</dt><dd>{percent(correct, selected.length)}</dd></div>
      <div className={field}><dt className={small}>Recall</dt><dd>{percent(correct, 3)}</dd></div>
      <div className={field}><dt className={small}>Accepted</dt><dd>{selected.length}/6</dd></div>
    </dl>
    <Verdict>{selected.length - correct} false accepts; {3 - correct} correct items held.</Verdict>
  </div>;
}

export function SplitVerdictReview() {
  const [ruling, setRuling] = useState<"pass" | "fail" | null>(null);
  return <div className={surface}>
    <dl className="grid grid-cols-2 gap-2">
      <div className={field}><dt className="text-body-2-medium">Judge A · Pass</dt><dd className={small}>Dates match the supplied timeline.</dd></div>
      <div className={field}><dt className="text-body-2-medium">Judge B · Fail</dt><dd className={small}>No citation on the second date.</dd></div>
    </dl>
    <p className={small}>Rule: every reported date must cite evidence.</p>
    <div className={controls} role="group" aria-label="Resolve inconsistent judge scores">
      <Button size="xs" aria-pressed={ruling === "fail"} onClick={() => setRuling("fail")}>Record fail</Button>
      <Button size="xs" variant="secondary" aria-pressed={ruling === "pass"} onClick={() => setRuling("pass")}>Accept pass</Button>
    </div>
    <Verdict>{ruling ? "Reviewer verdict: " + ruling + "." : "Awaiting reviewer verdict."}</Verdict>
  </div>;
}

export function RegressionSliceExplorer() {
  const strata = [
    { name: "Short", prior: 20, current: 19, total: 20 },
    { name: "Long", prior: 17, current: 14, total: 20 },
    { name: "Multilingual", prior: 12, current: 15, total: 20 },
  ];
  const [filter, setFilter] = useState(false);
  return <div className={surface}>
    <Checkbox size="sm" isSelected={filter} onChange={setFilter}>Regressions only</Checkbox>
    <ul className="grid gap-2.5">{strata.filter(item => !filter || item.current < item.prior).map(item => <li key={item.name}>
      <div className={spread}><span>{item.name}</span><span className={item.current < item.prior ? "text-caption-1-semibold text-text-error-primary" : small}>{item.prior} → {item.current} of {item.total}</span></div>
      <div aria-hidden="true" className="mt-1 h-1.5 rounded-full bg-background-tertiary-default"><div className="h-full rounded-full bg-chart-1 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: (100 * item.current / item.total) + "%" }} /></div>
    </li>)}</ul>
  </div>;
}

export function EvaluationFailureAnnotation() {
  const reasons = ["Unsupported claim", "Missing detail", "Format mismatch"];
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [records, setRecords] = useState<{ category: string; note: string }[]>([]);
  return <form className={surface} onSubmit={event => {
    event.preventDefault();
    if (category && note.trim() && records.length < 3) { setRecords(previous => [...previous, { category, note: note.trim().slice(0, 120) }]); setNote(""); }
  }}>
    <p className={field}>Case 087: “The workshop starts at noon.”</p>
    <div className={controls} role="group" aria-label="Failure category">
      {reasons.map(value => <Button size="xs" variant="secondary" key={value} aria-pressed={category === value} onClick={() => setCategory(value)}>{value}</Button>)}
    </div>
    <Input label="Reviewer note" size="small" value={note} onChange={setNote} />
    <Button size="xs" type="submit" disabled={!category || !note.trim() || records.length === 3}>Save annotation</Button>
    <ul className="grid gap-1.5" aria-label="Saved annotations">{records.map((record, i) => <li key={i} className="break-words border-s-2 border-separator-border ps-2"><strong>{record.category}:</strong> {record.note}</li>)}</ul>
  </form>;
}

export function HoldoutSplitLock() {
  const [count, setCount] = useState(2);
  const [locked, setLocked] = useState(false);
  const items = ["Short", "Long", "Noisy", "Tables", "Quotes", "Mixed"];
  return <div className={surface}>
    <Slider thumbLabel="Holdout sample count" value={count} minValue={1} maxValue={4} isDisabled={locked} onChange={setCount} />
    <dl className="grid grid-cols-2 gap-2">
      <div className={field}><dt className={small}>Training fixture</dt><dd>{items.slice(0, items.length - count).join(", ")}</dd></div>
      <div className={field}><dt className={small}>Holdout fixture</dt><dd>{items.slice(-count).join(", ")}</dd></div>
    </dl>
    <div className={spread}><Verdict>{locked ? "Holdout locked; changes blocked." : "Reserve " + count + " cases for final scoring."}</Verdict><Button size="xs" onClick={() => setLocked(!locked)}>{locked ? "Unlock split" : "Lock holdout"}</Button></div>
  </div>;
}

export function AnonymousAnswerVote() {
  const [vote, setVote] = useState<"A" | "B" | "Tie" | null>(null);
  return <div className={surface}>
    <div className="grid grid-cols-2 gap-2">
      <div className={field}><p className={small}>{vote ? "A · Baseline" : "Answer A"}</p><p>Renewals happen each January.</p></div>
      <div className={field}><p className={small}>{vote ? "B · Candidate" : "Answer B"}</p><p>Renewals begin January 3, per §4.</p></div>
    </div>
    <div role="group" aria-label="Blind preference" className={controls}>
      {(["A", "B", "Tie"] as const).map(option => <Button key={option} size="xs" variant="secondary" aria-pressed={vote === option} disabled={vote !== null} onClick={() => setVote(option)}>{option === "Tie" ? option : "Prefer " + option}</Button>)}
      {vote && <Button size="xs" variant="ghost" onClick={() => setVote(null)}>Reset</Button>}
    </div>
    <Verdict>{vote ? "Recorded: " + vote + ". Variant labels revealed." : "Vote before revealing variants."}</Verdict>
  </div>;
}

export function EvaluationReleaseCriteria() {
  const [coverage, setCoverage] = useState(95);
  const [latency, setLatency] = useState(4);
  const [noCritical, setNoCritical] = useState(true);
  const passing = 94 >= coverage && 3 <= latency && noCritical;
  return <div className={surface}>
    <p className={small}>Candidate: 94% coverage · 3s P95 latency</p>
    <div className="grid grid-cols-2 gap-2">
      <div><p className={small}>At least {coverage}% coverage</p><Slider thumbLabel="Minimum coverage in percent" value={coverage} minValue={80} maxValue={100} onChange={setCoverage} /></div>
      <div><p className={small}>At most {latency}s P95</p><Slider thumbLabel="Maximum p95 seconds" value={latency} minValue={1} maxValue={6} onChange={setLatency} /></div>
    </div>
    <Checkbox size="sm" isSelected={noCritical} onChange={setNoCritical}>Critical checks clear</Checkbox>
    <Verdict>{passing ? "All gates clear." : "Rollout blocked: " + [94 < coverage && "coverage", 3 > latency && "latency", !noCritical && "critical checks"].filter(Boolean).join(", ") + "."}</Verdict>
  </div>;
}

export function FlakyTrialReplication() {
  const fixtures = [true, false, true, true, false];
  const [attempts, setAttempts] = useState(0);
  const observed = fixtures.slice(0, attempts);
  const count = observed.filter(Boolean).length;
  return <div className={surface}>
    <p className="text-body-2-medium">Citation order check</p>
    <ol aria-label="Observed trial outcomes" className={controls}>{observed.map((pass, i) => <li className={field} key={i}>{i + 1}. {pass ? "Pass" : "Fail"}</li>)}</ol>
    <div className={spread}>
      <Verdict>{attempts ? count + "/" + attempts + " passed" + (count > 0 && count < attempts ? " · flaky" : "") : "No trials yet."}</Verdict>
      <Button size="xs" disabled={attempts === fixtures.length} onClick={() => setAttempts(attempts + 1)}>Run next fixture</Button>
      {attempts > 0 && <Button size="xs" variant="secondary" onClick={() => setAttempts(0)}>Reset trials</Button>}
    </div>
  </div>;
}

export function UncertainCaseCoverage() {
  const cohorts = [{ name: "Supported", count: 31 }, { name: "Unsupported", count: 5 }, { name: "Unclear", count: 4 }];
  const [reviewed, setReviewed] = useState(0);
  return <div className={surface}>
    <div className="flex h-2 overflow-hidden rounded-full" aria-hidden="true">
      <span className="bg-chart-1 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: (31 + reviewed) * 2.5 + "%" }} />
      <span className="w-[12.5%] bg-chart-2" />
      <span className="bg-background-tertiary-default transition-[width] duration-200 motion-reduce:transition-none" style={{ width: (4 - reviewed) * 2.5 + "%" }} />
    </div>
    <dl className="grid grid-cols-3 gap-1.5">{cohorts.map((item, i) => <div key={item.name} className={field}><dt className={small}>{item.name}</dt><dd>{item.count + (i === 0 ? reviewed : i === 2 ? -reviewed : 0)}</dd></div>)}</dl>
    <div className={spread}><Verdict>{90 + reviewed * 2.5}% decided out of 40 cases.</Verdict>
      <Button size="xs" disabled={reviewed === 4} onClick={() => setReviewed(reviewed + 1)}>Confirm supporting source</Button>
    </div>
  </div>;
}

export const WORK_EVALUATION_SECTION: ExtendedSection = {
  id: "work-evaluation",
  title: "Agent Evaluations",
  blurb: "Score behavior on test fixtures instead of relying on a single demo.",
  file: "work-evaluation.tsx",
  entries: [
    { name: "Weighted Rubric Scoring", description: "Score three dimensions and compute a weighted verdict.", Demo: WeightedRubricScoring },
    { name: "Confidence Cutoff Calibration", description: "Tune precision and recall against a fixed labelled sample.", Demo: ConfidenceThresholdCalibration },
    { name: "Split Verdict Review", description: "Resolve judge disagreement with the rubric in view.", Demo: SplitVerdictReview },
    { name: "Regression Slice Explorer", description: "Find the cohorts that regressed without hiding their magnitude.", Demo: RegressionSliceExplorer },
    { name: "Evaluation Failure Annotation", description: "Record an accountable failure category and a local note.", Demo: EvaluationFailureAnnotation, wide: true },
    { name: "Holdout Split Lock", description: "Reserve cases and lock the partition before evaluation.", Demo: HoldoutSplitLock },
    { name: "Anonymous Answer Vote", description: "Collect a blind preference before revealing candidate labels.", Demo: AnonymousAnswerVote },
    { name: "Evaluation Release Criteria", description: "See which release gates fail as thresholds change.", Demo: EvaluationReleaseCriteria },
    { name: "Flaky Trial Replication", description: "Replay fixed trials and detect inconsistent results.", Demo: FlakyTrialReplication },
    { name: "Uncertain Case Coverage", description: "Track decided versus ambiguous evidence cases as review progresses.", Demo: UncertainCaseCoverage },
  ],
};
