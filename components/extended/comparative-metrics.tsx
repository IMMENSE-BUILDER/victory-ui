"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Select as VictorySelect, SelectItem } from "@/components/base/select/select";
import { Slider } from "@/components/base/slider/slider";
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

const ticks = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const chartColors = ["var(--color-chart-1-active)", "var(--color-chart-5-active)", "var(--color-chart-7-active)"];
const palette = ["var(--color-chart-1)", "var(--color-chart-4)", "var(--color-chart-5)", "var(--color-chart-7)", "var(--color-chart-3)", "var(--color-chart-8)"];
const values = [31, 37, 34, 45, 51, 47, 61];

function LinePlot({ series, names, axis, marker, threshold, title }: { series: (number | null)[][]; names: string[]; axis?: string[]; marker?: number; threshold?: number; title: string }) {
  const available = series.flat().filter((value): value is number => value !== null);
  const low = Math.min(0, ...available, threshold ?? 0);
  const high = Math.max(low + 1, ...available, threshold ?? 0);
  const width = Math.max(2, ...series.map((one) => one.length));
  const x = (step: number) => 13 + (step / (width - 1)) * 294;
  const y = (value: number) => 93 - ((value - low) / (high - low)) * 80;
  const cells = axis ?? Array.from({ length: width }, (_, index) => String(index + 1));
  return <figure className="rounded-lg border border-border-button-default bg-background-secondary-default p-2.5">
    <svg aria-hidden="true" className="w-full" viewBox="0 0 320 105">
      {[13, 33, 53, 73, 93].map((at) => <line key={at} x1="13" x2="307" y1={at} y2={at} stroke="var(--color-border-button-default)" />)}
      {threshold !== undefined && <line x1="13" x2="307" y1={y(threshold)} y2={y(threshold)} stroke="var(--color-text-secondary)" strokeDasharray="4 3"/>}
      {marker !== undefined && <line x1={x(marker)} x2={x(marker)} y1="9" y2="97" stroke="var(--color-text-secondary)" strokeDasharray="3 3"/>}
      {series.map((row, ri) => <g key={names[ri] ?? ri} stroke={chartColors[ri % chartColors.length]} fill="none" strokeWidth="2">
        {row.map((value, index) => value !== null && index > 0 && row[index - 1] !== null ? <line key={"line" + index} x1={x(index - 1)} x2={x(index)} y1={y(row[index - 1] as number)} y2={y(value)} strokeDasharray={ri % 2 ? "5 3" : undefined}/> : null)}
        {row.map((value, index) => value !== null ? <circle key={"dot" + index} cx={x(index)} cy={y(value)} r={index === marker ? 4 : 2} /> : null)}
      </g>)}
    </svg>
    <figcaption className="flex flex-wrap justify-between gap-1 "><span className={mutedClass}>{title}</span><span className={mutedClass}>{cells[0]} to {cells.at(-1)}</span></figcaption>
    <details className="mt-1 text-caption-1-regular"><summary className="min-h-8 cursor-pointer rounded leading-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">Read chart values</summary>
      <ul className="space-y-1">{series.map((row, i) => <li key={names[i] ?? i}><span className="text-caption-1-semibold">{names[i] ?? "Series"}: </span>{row.map((value, index) => (cells[index] ?? index + 1) + " " + (value === null ? "missing" : Number(value.toFixed(2)))).join(" · ")}</li>)}</ul>
    </details>
  </figure>;
}

function BarRows({ data, selected, onSelect, unit = "" }: { data: { name: string; value: number }[]; selected?: string; onSelect?: (name: string) => void; unit?: string }) {
  const max = Math.max(1, ...data.map((row) => Math.abs(row.value)));
  return <ul className="space-y-0.5">{data.map(({ name, value }, index) => <li key={name} className="grid min-h-8 grid-cols-[minmax(4rem,1fr)_minmax(2rem,1.3fr)_auto] items-center gap-1.5">
    {onSelect ? <Action pressed={selected === name} onClick={() => onSelect(name)}>{name}</Action> : <span className="break-words text-caption-1-semibold">{name}</span>}
    <span aria-hidden="true" className="h-2 min-w-0 rounded-full bg-chart-track"><span className="block h-full rounded-full" style={{ width: Math.abs(value) / max * 100 + "%", backgroundColor: palette[index % palette.length] }}/></span>
    <span className="text-caption-1-regular tabular-nums">{Number(value.toFixed(2))}{unit}</span>
  </li>)}</ul>;
}
export function ScenarioVarianceBridge() {
  const factors = [{ name: "Traffic", delta: 28 }, { name: "Mix", delta: -14 }, { name: "Retention", delta: 10 }];
  const [included, setIncluded] = useState([true, true, true]);
  let cumulative = 90;
  const steps = factors.map((factor, index) => {
    const before = cumulative;
    cumulative += included[index] ? factor.delta : 0;
    return { before, after: cumulative, ...factor };
  });
  const height = (number: number) => 105 - number / 140 * 95;
  return <Surface eyebrow="Comparison / variance bridge" title="Build a total from signed contributions">
    <div className="flex flex-wrap gap-1">{factors.map((factor, index) => <Action key={factor.name} pressed={included[index]} onClick={() => setIncluded(included.map((value, at) => at === index ? !value : value))}>{factor.name} {factor.delta > 0 ? "+" : ""}{factor.delta}</Action>)}</div>
    <svg viewBox="0 0 205 112" className="w-full rounded-lg bg-background-secondary-default" aria-hidden="true">
      <line x1="4" x2="201" y1="105" y2="105" stroke="var(--color-text-secondary)"/>
      <rect x="10" y={height(90)} width="23" height={105 - height(90)} fill="var(--color-chart-neutral)"/>
      {steps.map((step, index) => <rect key={step.name} x={49 + index * 40} y={height(Math.max(step.before, step.after))} width="23" height={Math.max(1, Math.abs(height(step.before) - height(step.after)))} fill={step.delta >= 0 ? "var(--color-chart-7)" : "var(--color-chart-3)"}/>)}
      <rect x="169" y={height(cumulative)} width="23" height={105 - height(cumulative)} fill="var(--color-chart-4)"/>
    </svg>
    <Status>Baseline 90 → {steps.map((step) => step.after).join(" → ")} total.</Status>
  </Surface>;
}

export function BenchmarkDistanceBoard() {
  const profiles = { "Team median": [120, 94, 82], "Top quartile": [100, 99, 91] };
  const observed = [112, 96, 85];
  const [benchmark, setBenchmark] = useState("Team median");
  const target = profiles[benchmark as keyof typeof profiles];
  const comparison = observed.map((value, index) => (value - target[index]) / target[index] * 100 * (index === 0 ? -1 : 1));
  return <Surface eyebrow="Comparison / benchmark distance" title="Normalize better and worse across measures" detail="Lower response time is better; higher reliability and resolution are better.">
    <Select label="Benchmark" value={benchmark} options={Object.keys(profiles)} onChange={setBenchmark}/>
    <BarRows unit="%" data={comparison.map((value, index) => ({ name: ["Response time", "Reliability", "Resolution"][index], value }))}/>
    <Status>{comparison.filter((value) => value >= 0).length} of 3 meet or beat this benchmark.</Status>
  </Surface>;
}

export function IntervalOverlapComparator() {
  const [leftMargin, setLeftMargin] = useState(5);
  const [rightMargin, setRightMargin] = useState(2);
  const lower = Math.max(20 - leftMargin, 27 - rightMargin);
  const upper = Math.min(20 + leftMargin, 27 + rightMargin);
  return <Surface eyebrow="Comparison / uncertainty" title="Compare two uncertainty intervals" detail="Overlap alone does not determine statistical significance.">
    <div className="grid grid-cols-2 gap-2"><Range label="A margin" value={leftMargin} min={1} max={12} onChange={setLeftMargin}/><Range label="B margin" value={rightMargin} min={1} max={12} onChange={setRightMargin}/></div>
    <div className="space-y-2">{[{ name: "A", mean: 20, margin: leftMargin }, { name: "B", mean: 27, margin: rightMargin }].map(({ name, mean, margin }, index) => <div key={name} className="grid gap-0.5"><span className={mutedClass}>{name}: {mean - margin}–{mean + margin}</span><div aria-hidden="true" className="h-2 rounded-full bg-chart-track"><div className="h-full rounded-full" style={{ marginInlineStart: (mean - margin) * 2 + "%", width: margin * 4 + "%", backgroundColor: palette[index] }}/></div></div>)}</div>
    <Status>{upper < lower ? "Intervals are disjoint." : upper === lower ? "Intervals touch at " + lower + "." : "Overlap: " + lower + " to " + upper + "."}</Status>
  </Surface>;
}

export function ParetoOptionFrontier() {
  const options = [{ id: "Basic", cost: 22, impact: 30 }, { id: "Lean", cost: 28, impact: 55 }, { id: "Balanced", cost: 43, impact: 82 }, { id: "Overbuilt", cost: 62, impact: 72 }, { id: "Premium", cost: 75, impact: 92 }];
  const [cap, setCap] = useState(60);
  const [frontier, setFrontier] = useState(true);
  const eligible = options.filter((one) => one.cost <= cap);
  const visible = frontier ? eligible.filter((candidate) => !eligible.some((challenger) => challenger.cost <= candidate.cost && challenger.impact >= candidate.impact && (challenger.cost < candidate.cost || challenger.impact > candidate.impact))) : eligible;
  return <Surface eyebrow="Comparison / trade-offs" title="Find affordable non-dominated options">
    <Range label="Budget ceiling" value={cap} onChange={setCap} max={80}/>
    <Action pressed={frontier} onClick={() => setFrontier(!frontier)}>Only Pareto frontier</Action>
    <dl className="grid grid-cols-2 gap-2">{visible.map((row) => <Metric key={row.id} label={row.id}>Cost {row.cost} · Impact {row.impact}</Metric>)}</dl>
    <Status>{visible.length ? visible.length + " options visible." : "No options inside this budget."}</Status>
  </Surface>;
}

export function CohortReversalWorkbench() {
  const rows = [{ group: "Easy", a: [9, 10], b: [80, 100] }, { group: "Hard", a: [30, 100], b: [2, 10] }];
  const [view, setView] = useState("Combined");
  const rate = (pair: number[]) => pair[0] / pair[1] * 100;
  const chosen = rows.find((row) => row.group === view);
  const a = chosen ? rate(chosen.a) : rate([39, 110]);
  const b = chosen ? rate(chosen.b) : rate([82, 110]);
  return <Surface eyebrow="Comparison / cohort mix" title="See when an aggregate comparison reverses" detail="A leads within each stratum, but B has many more easy cases.">
    <Select label="Cohort scope" value={view} options={["Combined", "Easy", "Hard"]} onChange={setView}/>
    <BarRows unit="%" data={[{ name: "Option A", value: a }, { name: "Option B", value: b }]}/>
    <Status>{a > b ? "A" : "B"} leads by {Math.abs(a - b).toFixed(1)} points in {view.toLowerCase()} view.</Status>
  </Surface>;
}

export function BreakEvenCrossoverEstimate() {
  const [volume, setVolume] = useState(30);
  const [fixed, setFixed] = useState(60);
  const a = volume * 4;
  const b = fixed + volume * 2;
  return <Surface eyebrow="Comparison / cost crossover" title="Find where lower unit cost pays back fixed cost" detail="A costs 4 per unit. B costs 2 per unit plus a fixed setup fee.">
    <Range label="Volume" value={volume} max={60} onChange={setVolume}/>
    <Range label="B setup fee" value={fixed} max={120} step={5} onChange={setFixed}/>
    <dl className="grid grid-cols-2 gap-2"><Metric label="Plan A cost">{a}</Metric><Metric label="Plan B cost">{b}</Metric></dl>
    <Status>Equal at {fixed / 2} units. {a === b ? "Both plans cost the same here." : (a < b ? "A" : "B") + " is cheaper by " + Math.abs(a - b) + "."}</Status>
  </Surface>;
}

export function ConversionLossAttribution() {
  const labels = ["Visited", "Trial", "Activated", "Retained"];
  const counts = [1200, 420, 210, 126];
  const [selected, setSelected] = useState(2);
  return <Surface eyebrow="Comparison / sequence loss" title="Locate the leak at a specific stage">
    <BarRows data={labels.map((name, index) => ({ name, value: counts[index] }))} selected={labels[selected]} onSelect={(label) => setSelected(labels.indexOf(label))}/>
    <Status>{selected === 0 ? "Entry cohort: " + counts[0] + " visits." : labels[selected - 1] + " → " + labels[selected] + ": " + (counts[selected - 1] - counts[selected]) + " lost; " + Math.round(counts[selected] / counts[selected - 1] * 100) + "% of previous stage, " + (counts[selected] / counts[0] * 100).toFixed(1) + "% of entry."}</Status>
  </Surface>;
}

export function PriceVolumeDecomposition() {
  const [price, setPrice] = useState(9);
  const [volume, setVolume] = useState(80);
  const baseline = 7 * 100;
  const priceEffect = (price - 7) * 100;
  const volumeEffect = 7 * (volume - 100);
  const interaction = (price - 7) * (volume - 100);
  return <Surface eyebrow="Comparison / revenue drivers" title="Separate price, quantity, and interaction effects" detail="Baseline: 100 units at 7 each.">
    <Range label="Scenario price" value={price} min={1} max={15} onChange={setPrice}/>
    <Range label="Scenario quantity" value={volume} max={160} step={5} onChange={setVolume}/>
    <BarRows data={[{ name: "Price", value: priceEffect }, { name: "Quantity", value: volumeEffect }, { name: "Interaction", value: interaction }]}/>
    <Status>{baseline} baseline → {price * volume} scenario revenue; difference {price * volume - baseline}.</Status>
  </Surface>;
}

export function PercentileServiceTarget() {
  const samples = [72, 76, 78, 85, 88, 91, 100, 109, 141, 188];
  const [objective, setObjective] = useState(110);
  const [target, setTarget] = useState(90);
  const pass = samples.filter((value) => value <= objective).length / samples.length * 100;
  return <Surface eyebrow="Comparison / service objective" title="Check latency coverage against a service target">
    <Range label="Maximum latency, ms" value={objective} min={60} max={200} onChange={setObjective}/>
    <Range label="Minimum coverage, %" value={target} min={50} max={100} step={5} onChange={setTarget}/>
    <dl className="grid grid-cols-2 gap-2"><Metric label="Observed coverage">{pass}%</Metric><Metric label="Target coverage">{target}%</Metric></dl>
    <Status>{pass >= target ? "Satisfies" : "Misses"} the target by {Math.abs(pass - target)} percentage points.</Status>
  </Surface>;
}

export function ShareOfTotalSliceCompare() {
  const segments = [{ name: "Direct", a: 60, b: 57 }, { name: "Organic", a: 34, b: 42 }, { name: "Partner", a: 26, b: 51 }];
  const [selected, setSelected] = useState("Direct");
  const row = segments.find((segment) => segment.name === selected) ?? segments[0];
  const a = row.a / segments.reduce((sum, item) => sum + item.a, 0) * 100;
  const b = row.b / segments.reduce((sum, item) => sum + item.b, 0) * 100;
  return <Surface eyebrow="Comparison / share shift" title="Compare a segment when group sizes differ">
    <Select label="Segment" options={segments.map((item) => item.name)} value={selected} onChange={setSelected}/>
    <BarRows unit="%" data={[{ name: "Period A share", value: a }, { name: "Period B share", value: b }]}/>
    <Status>{row.a} vs {row.b} observations · share changed {(b - a).toFixed(1)} percentage points.</Status>
  </Surface>;
}

export const LANE_B_COMPARATIVE_METRICS_SECTION: ExtendedSection = {
  id: "comparative-metrics",
  title: "Comparative metrics",
  blurb: "Explain differences across metrics, cohorts, targets, and competing options.",
  file: "comparative-metrics.tsx",
  entries: [
    { name: "Scenario variance bridge", description: "Toggle signed drivers in a bridge from starting value to scenario total.", Demo: ScenarioVarianceBridge },
    { name: "Benchmark distance board", description: "Normalize deviations from a benchmark while respecting which direction is favorable.", Demo: BenchmarkDistanceBoard },
    { name: "Interval overlap comparator", description: "Compare uncertainty intervals and report whether they are disjoint, touching, or overlapping.", Demo: IntervalOverlapComparator },
    { name: "Pareto option frontier", description: "Set a budget and identify options not strictly worse on cost and impact.", Demo: ParetoOptionFrontier },
    { name: "Cohort reversal workbench", description: "Compare a pooled result with its subgroup results to reveal a reversal.", Demo: CohortReversalWorkbench },
    { name: "Break-even crossover estimate", description: "Compare fixed and per-unit costs and compute the volume where alternatives tie.", Demo: BreakEvenCrossoverEstimate },
    { name: "Conversion loss attribution", description: "Inspect losses at a chosen transition and compare local vs. entry conversion denominators.", Demo: ConversionLossAttribution },
    { name: "Price–volume decomposition", description: "Split the total revenue change into price, quantity, and interaction effects.", Demo: PriceVolumeDecomposition },
    { name: "Percentile service target", description: "Evaluate how much of a latency sample passes a stated service objective.", Demo: PercentileServiceTarget },
    { name: "Share-of-total slice compare", description: "Compare a segment's count and relative share across differently sized periods.", Demo: ShareOfTotalSliceCompare },
  ],
};
