"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const surface = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const row = "flex min-w-0 flex-wrap items-center justify-between gap-2";
const actions = "flex flex-wrap items-center gap-1.5";
const caption = "text-caption-1-regular text-text-secondary";
const metric = "min-w-0 rounded-lg bg-background-tertiary-default px-2 py-1.5 transition-colors duration-150 motion-reduce:transition-none";
const currency = (cents: number) => "$" + (cents / 100).toFixed(3);

function Readout({ children }: { children: ReactNode }) {
  return <p role="status" className={caption}>{children}</p>;
}

export function RequestCostEstimator() {
  const [input, setInput] = useState(5);
  const [output, setOutput] = useState(2);
  const inputRate = 2, outputRate = 6;
  return <div className={surface}>
    <p className={caption}>Example rates: 2¢ input and 6¢ output per 1k tokens.</p>
    <div className="grid grid-cols-2 gap-2">
      <div><p>{input}k input</p><Slider thumbLabel="Input thousands of tokens" minValue={1} maxValue={20} value={input} onChange={setInput} /></div>
      <div><p>{output}k output</p><Slider thumbLabel="Output thousands of tokens" minValue={1} maxValue={10} value={output} onChange={setOutput} /></div>
    </div>
    <dl className="grid grid-cols-2 gap-2">
      <div className={metric}><dt className={caption}>Input cost</dt><dd>{currency(input * inputRate)}</dd></div>
      <div className={metric}><dt className={caption}>Output cost</dt><dd>{currency(output * outputRate)}</dd></div>
    </dl>
    <Readout>Estimated request total: {currency(input * inputRate + output * outputRate)}.</Readout>
  </div>;
}

export function VariantQualityTradeoff() {
  const samples = [{ name: "Lean", accuracy: 83, brevity: 96 }, { name: "Balanced", accuracy: 91, brevity: 89 }, { name: "Detailed", accuracy: 96, brevity: 73 }];
  const [criterion, setCriterion] = useState<"accuracy" | "brevity">("accuracy");
  const ranked = samples.slice().sort((a, b) => b[criterion] - a[criterion]);
  return <div className={surface}>
    <div className={actions} role="group" aria-label="Ranking criterion">
      {(["accuracy", "brevity"] as const).map(metric => <Button key={metric} size="xs" variant="secondary" aria-pressed={criterion === metric} onClick={() => setCriterion(metric)}>{metric === "accuracy" ? "Accuracy" : "Brevity"}</Button>)}
    </div>
    <ol aria-label={"Example variants ranked by " + criterion} className="grid gap-1.5">
      {ranked.map((variant, i) => <li key={variant.name} className={cx(metric, row)}><span>{i + 1}. {variant.name}</span><span className={caption}>{variant[criterion]}%</span></li>)}
    </ol>
  </div>;
}

export function PrefixCachePolicySimulator() {
  const arrivals = [0, 2, 6, 11, 14, 24];
  const [ttl, setTtl] = useState(5);
  let inserted = -Infinity;
  const hits = arrivals.map(minute => {
    if (ttl && minute - inserted < ttl) return true;
    inserted = minute;
    return false;
  });
  const count = hits.filter(Boolean).length;
  return <div className={surface}>
    <div className={row}><span className="text-body-2-medium">Shared instruction prefix</span><span className={caption}>{ttl ? "TTL: " + ttl + " min" : "Cache off"}</span></div>
    <Slider thumbLabel="Cache lifetime in minutes" minValue={0} maxValue={20} step={5} value={ttl} onChange={setTtl} />
    <ol className={actions} aria-label="Cache reads by minute">{arrivals.map((minute, i) => <li key={minute} className={metric}>{minute}m · {hits[i] ? "Hit" : "Miss"}</li>)}</ol>
    <Readout>{count} hits out of {arrivals.length} requests. Fixed lifetime from the last miss.</Readout>
  </div>;
}

export function PrefixCompressionSavings() {
  const chunks = [{ title: "Repeated glossary", tokens: 120 }, { title: "Duplicate style notes", tokens: 85 }, { title: "Old output examples", tokens: 300 }];
  const [removed, setRemoved] = useState(["Repeated glossary"]);
  const total = chunks.reduce((sum, item) => sum + (removed.includes(item.title) ? item.tokens : 0), 0);
  return <div className={surface}>
    <ul className="grid gap-1.5">{chunks.map(item => <li key={item.title} className={row}>
      <Checkbox size="sm" isSelected={removed.includes(item.title)} onChange={selected => setRemoved(before => selected ? [...before, item.title] : before.filter(name => name !== item.title))}>Trim {item.title.toLowerCase()}</Checkbox>
      <span className={caption}>{item.tokens} tokens</span>
    </li>)}</ul>
    <p className={metric}>{(total * 1000).toLocaleString("en-US")} input tokens saved per 1,000 example requests.</p>
    <Readout>{total} tokens trimmed per request. Recheck output quality before rollout.</Readout>
  </div>;
}

export function ParallelFanoutPlanner() {
  const [workers, setWorkers] = useState(2);
  const jobs = 7, duration = 4;
  const waves = Math.ceil(jobs / workers);
  return <div className={surface}>
    <div className={row}><p className="text-body-2-medium">Seven independent summaries</p><span className={caption}>{workers} at a time</span></div>
    <Slider thumbLabel="Parallel summary workers" minValue={1} maxValue={7} value={workers} onChange={setWorkers} />
    <ol aria-label="Execution waves" className={actions}>{Array.from({ length: waves }, (_, i) => <li key={i} className={metric}>{Math.min(workers, jobs - i * workers)} jobs</li>)}</ol>
    <Readout>{waves} waves · about {waves * duration}s elapsed, {jobs * duration} worker-seconds.</Readout>
  </div>;
}

export function TailLatencyPercentile() {
  const durations = [150, 170, 180, 195, 230, 270, 320, 460, 800, 1500];
  const [percentile, setPercentile] = useState(90);
  const rank = Math.ceil(percentile * durations.length / 100) - 1;
  return <div className={surface}>
    <div className={row}><span>Ten measured fixture calls</span><strong>P{percentile}: {durations[rank]} ms</strong></div>
    <div aria-hidden="true" className="flex h-12 items-end gap-1">
      {durations.map((duration, index) => <div key={duration} className={cx("min-h-1 flex-1 rounded-t transition-colors duration-150 motion-reduce:transition-none", index === rank ? "bg-chart-1" : "bg-background-tertiary-default")} style={{ height: (duration / 15) + "%" }} />)}
    </div>
    <Slider thumbLabel="Latency percentile" minValue={50} maxValue={100} step={5} value={percentile} onChange={setPercentile} />
    <Readout>Nearest-rank sample {rank + 1} of {durations.length}.</Readout>
  </div>;
}

export function StratifiedWorkloadSampler() {
  const populations = [{ label: "Summaries", size: 60 }, { label: "Tables", size: 25 }, { label: "Emails", size: 15 }];
  const [target, setTarget] = useState(10);
  const counts = populations.map(lane => Math.floor(lane.size * target / 100));
  const left = target - counts.reduce((sum, count) => sum + count, 0);
  // Largest-remainder rounding keeps the displayed sample equal to the budget.
  const ranks = populations.map((lane, i) => ({ i, remainder: (lane.size * target) % 100 })).sort((a, b) => b.remainder - a.remainder);
  const additions = new Set(ranks.slice(0, left).map(item => item.i));
  return <div className={surface}>
    <Slider thumbLabel="Total cases in stratified sample" value={target} minValue={5} maxValue={30} onChange={setTarget} />
    <dl className="grid grid-cols-3 gap-1.5">{populations.map((lane, i) => <div key={lane.label} className={metric}><dt className={caption}>{lane.label}</dt><dd>{counts[i] + Number(additions.has(i))} / {lane.size}</dd></div>)}</dl>
    <Readout>{target} sampled from 100 cases, preserving workload mix as closely as whole cases allow.</Readout>
  </div>;
}

export function WorkflowQuotaAllocation() {
  const [review, setReview] = useState(35);
  const [intake, setIntake] = useState(45);
  const [saved, setSaved] = useState({ review: 35, intake: 45 });
  const remaining = 100 - review - intake;
  const equal = saved.review === review && saved.intake === intake;
  return <div className={surface}>
    <div className="grid grid-cols-2 gap-2">
      <div><p>Review: {review}%</p><Slider thumbLabel="Review quota percentage" value={review} minValue={0} maxValue={100} step={5} onChange={value => { setReview(value); if (value + intake > 100) setIntake(100 - value); }} /></div>
      <div><p>Intake: {intake}%</p><Slider thumbLabel="Intake quota percentage" value={intake} minValue={0} maxValue={100} step={5} onChange={value => { setIntake(value); if (value + review > 100) setReview(100 - value); }} /></div>
    </div>
    <div className="flex h-2 overflow-hidden rounded-full bg-background-tertiary-default" aria-hidden="true">
      <span className="bg-chart-1 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: review + "%" }} />
      <span className="bg-chart-2 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: intake + "%" }} />
    </div>
    <div className={row}><Readout>{remaining}% unallocated. {equal ? "Allocation saved." : "Unsaved allocation."}</Readout><Button size="xs" disabled={equal} onClick={() => setSaved({ review, intake })}>Save allocation</Button></div>
  </div>;
}

export function BatchPaddingComparison() {
  const [grouped, setGrouped] = useState(false);
  const prompts = [90, 130, 200, 380, 390, 410];
  const blocks = grouped ? [prompts.slice(0, 3), prompts.slice(3)] : [prompts];
  const useful = prompts.reduce((sum, n) => sum + n, 0);
  const padded = blocks.reduce((sum, values) => sum + Math.max(...values) * values.length, 0);
  return <div className={surface}>
    <Checkbox size="sm" isSelected={grouped} onChange={setGrouped}>Bucket by similar length</Checkbox>
    <ul className="grid gap-1.5">{blocks.map((block, i) => <li className={cx(row, metric)} key={i}>
      <span>Batch {i + 1}: {block.length} prompts</span><span>{Math.max(...block)} tokens wide</span>
    </li>)}</ul>
    <Readout>{padded - useful} padding tokens out of {padded}. Useful tokens unchanged: {useful}.</Readout>
  </div>;
}

export function RetryCostBreakdown() {
  const attempts = [{ title: "First attempt", charge: 8 }, { title: "Format retry", charge: 5 }, { title: "Context retry", charge: 11 }];
  const [retries, setRetries] = useState(true);
  const shown = retries ? attempts : attempts.slice(0, 1);
  const total = shown.reduce((sum, line) => sum + line.charge, 0);
  return <div className={surface}>
    <Checkbox size="sm" isSelected={retries} onChange={setRetries}>Include retry charges</Checkbox>
    <dl className="grid gap-1.5">{shown.map(line => <div key={line.title} className={cx(row, metric)}><dt>{line.title}</dt><dd>{currency(line.charge)}</dd></div>)}</dl>
    <Readout>Example trace total: {currency(total)}. Retries added {currency(16)}.</Readout>
  </div>;
}

export const WORK_USAGE_QUALITY_SECTION: ExtendedSection = {
  id: "work-usage-quality",
  title: "Agent Quality and Usage",
  blurb: "Balance result quality, throughput, and compute on bounded examples.",
  file: "work-usage-quality.tsx",
  entries: [
    { name: "Request Cost Estimator", description: "Estimate token spend from illustrative input and output rates.", Demo: RequestCostEstimator },
    { name: "Variant Quality Tradeoff", description: "Rank variants by different quality dimensions without conflating them.", Demo: VariantQualityTradeoff },
    { name: "Prefix Cache Policy Simulator", description: "Step through request times and compute hits for a chosen lifetime.", Demo: PrefixCachePolicySimulator },
    { name: "Prefix Compression Savings", description: "Estimate repeat-request savings from selectively removing redundant context.", Demo: PrefixCompressionSavings },
    { name: "Parallel Fanout Planner", description: "Compare parallel execution waves with total worker time.", Demo: ParallelFanoutPlanner },
    { name: "Tail Latency Percentile", description: "Inspect how the selected percentile moves through measured fixture values.", Demo: TailLatencyPercentile },
    { name: "Stratified Workload Sampler", description: "Allocate whole test cases proportionately across workload groups.", Demo: StratifiedWorkloadSampler },
    { name: "Workflow Quota Allocation", description: "Split a fixed quota across workflow types without exceeding the total.", Demo: WorkflowQuotaAllocation },
    { name: "Batch Padding Comparison", description: "Estimate token overhead caused by padding mixed-length inputs.", Demo: BatchPaddingComparison },
    { name: "Retry Cost Breakdown", description: "Keep first-run and retry spend separate in a sample trace.", Demo: RetryCostBreakdown },
  ],
};
