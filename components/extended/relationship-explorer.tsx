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
const POINTS = [
  { id: "Aster", x: 12, y: 19, group: "North" },
  { id: "Basil", x: 27, y: 49, group: "North" },
  { id: "Cedar", x: 32, y: 43, group: "South" },
  { id: "Dune", x: 55, y: 72, group: "South" },
  { id: "Elm", x: 62, y: 40, group: "North" },
  { id: "Flint", x: 81, y: 86, group: "South" },
];

function PointPlot({ selected, xCut, yCut }: { selected: string[]; xCut?: number; yCut?: number }) {
  const px = (value: number) => 20 + 2.8 * value;
  const py = (value: number) => 105 - value;
  return <figure className="rounded-lg bg-background-secondary-default p-2">
    <svg viewBox="0 0 320 120" className="w-full" aria-hidden="true">
      <path d="M20 5V105H300" stroke="var(--color-text-secondary)" fill="none"/>
      {xCut !== undefined && <line x1={px(xCut)} x2={px(xCut)} y1="5" y2="105" stroke="var(--color-text-secondary)" strokeDasharray="4 4"/>}
      {yCut !== undefined && <line x1="20" x2="300" y1={py(yCut)} y2={py(yCut)} stroke="var(--color-text-secondary)" strokeDasharray="4 4"/>}
      {POINTS.map((point) => <circle key={point.id} cx={px(point.x)} cy={py(point.y)} r={selected.includes(point.id) ? 6 : 3} fill={selected.includes(point.id) ? "var(--color-chart-5-active)" : "var(--color-chart-neutral)"} />)}
    </svg>
    <figcaption className={mutedClass}>Horizontal: effort · Vertical: impact (both 0–100)</figcaption>
    <details className="text-caption-1-regular"><summary className="min-h-8 cursor-pointer rounded leading-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">Read point coordinates</summary><ul>{POINTS.map((point) => <li key={point.id}>{point.id}: effort {point.x}, impact {point.y}{selected.includes(point.id) ? " · selected" : ""}</li>)}</ul></details>
  </figure>;
}

export function ScatterBrushAxisControl() {
  const [start, setStart] = useState(25);
  const [end, setEnd] = useState(70);
  const found = POINTS.filter((point) => point.x >= start && point.x <= end);
  return <Surface eyebrow="Relationships / scatter brush" title="Select a band using the effort axis">
    <div className="grid grid-cols-2 gap-2"><Range label="From effort" value={start} max={end} onChange={setStart}/><Range label="To effort" value={end} min={start} max={100} onChange={setEnd}/></div>
    <PointPlot selected={found.map((point) => point.id)}/>
    <Status>{found.length ? "Selected: " + found.map((point) => point.id).join(", ") : "No points inside this band."}</Status>
  </Surface>;
}

export function QuadrantCutoffMatrix() {
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);
  const [selected, setSelected] = useState("High impact / low effort");
  const regions = ["High impact / low effort", "High impact / high effort", "Low impact / low effort", "Low impact / high effort"];
  const found = POINTS.filter((point) => (point.y >= y) === (regions.indexOf(selected) < 2) && (point.x >= x) === (regions.indexOf(selected) % 2 === 1));
  return <Surface eyebrow="Relationships / decision matrix" title="Move the cutoffs and inspect a quadrant">
    <div className="grid grid-cols-2 gap-2"><Range label="High effort from" value={x} onChange={setX} max={100}/><Range label="High impact from" value={y} onChange={setY} max={100}/></div>
    <Select label="Quadrant" value={selected} options={regions} onChange={setSelected}/>
    <PointPlot selected={found.map((point) => point.id)} xCut={x} yCut={y}/><Status>{found.length} in selected quadrant.</Status>
  </Surface>;
}

export function ResidualDeviationPanel() {
  const [rate, setRate] = useState(1);
  const [selected, setSelected] = useState(POINTS[0].id);
  const rows = POINTS.map((point) => ({ name: point.id, value: point.y - rate * point.x }));
  const picked = rows.find((row) => row.name === selected);
  return <Surface eyebrow="Relationships / model residuals" title="See who departs from the reference slope">
    <Range label="Predicted impact per effort" value={rate} min={.5} max={2} step={.1} onChange={setRate}/>
    <BarRows data={rows} selected={selected} onSelect={setSelected}/>
    <Status>{selected}: observed minus predicted = {picked?.value.toFixed(1)}.</Status>
  </Surface>;
}

export function PairedObservationLens() {
  const [person, setPerson] = useState("Aster");
  const [order, setOrder] = useState("First to second");
  const item = POINTS.find((one) => one.id === person) ?? POINTS[0];
  const pair = order === "First to second" ? [item.x, item.y] : [item.y, item.x];
  return <Surface eyebrow="Relationships / paired measures" title="Distinguish a paired change from group averages">
    <div className="grid grid-cols-2 gap-2"><Select label="Matched record" options={POINTS.map((one) => one.id)} value={person} onChange={setPerson}/><Select label="Direction" options={["First to second", "Second to first"]} value={order} onChange={setOrder}/></div>
    <dl className="grid grid-cols-3 gap-1"><Metric label="Origin">{pair[0]}</Metric><Metric label="Destination">{pair[1]}</Metric><Metric label="Delta">{pair[1] - pair[0]}</Metric></dl>
    <Status>{person} is compared against its own matching observation.</Status>
  </Surface>;
}

export function RankMovementBumpDesk() {
  const [name, setName] = useState("Elm");
  const [reverse, setReverse] = useState(false);
  const byX = [...POINTS].sort((a, b) => b.x - a.x).map((item) => item.id);
  const byY = [...POINTS].sort((a, b) => b.y - a.y).map((item) => item.id);
  const ranks = [byX.indexOf(name) + 1, byY.indexOf(name) + 1];
  if (reverse) ranks.reverse();
  return <Surface eyebrow="Relationships / ordinal changes" title="Follow how a record moves between rankings">
    <Select label="Record" value={name} options={POINTS.map((point) => point.id)} onChange={setName}/>
    <Action pressed={reverse} onClick={() => setReverse(!reverse)}>Start with impact rank</Action>
    <dl className="grid grid-cols-2 gap-2"><Metric label={reverse ? "Impact rank" : "Effort rank"}>#{ranks[0]}</Metric><Metric label={reverse ? "Effort rank" : "Impact rank"}>#{ranks[1]}</Metric></dl>
    <Status>{ranks[0] === ranks[1] ? "Rank stays unchanged." : "Moves " + (ranks[0] > ranks[1] ? "up " : "down ") + Math.abs(ranks[0] - ranks[1]) + " places."}</Status>
  </Surface>;
}

export function CorrelationSampleSelector() {
  const [cut, setCut] = useState(0);
  const included = POINTS.filter((point) => point.x >= cut);
  const count = included.length;
  const mx = included.reduce((sum, point) => sum + point.x, 0) / Math.max(1, count);
  const my = included.reduce((sum, point) => sum + point.y, 0) / Math.max(1, count);
  const covariance = included.reduce((sum, point) => sum + (point.x - mx) * (point.y - my), 0);
  const variance = Math.sqrt(included.reduce((sum, point) => sum + (point.x - mx) ** 2, 0) * included.reduce((sum, point) => sum + (point.y - my) ** 2, 0));
  return <Surface eyebrow="Relationships / association" title="Inspect sensitivity to excluding low-effort records">
    <Range label="Minimum effort" value={cut} onChange={setCut} max={90}/>
    <PointPlot selected={included.map((point) => point.id)} xCut={cut}/>
    <Status>{count} records. {count > 2 && variance > 0 ? "Pearson correlation " + (covariance / variance).toFixed(2) + "." : "Not enough varying observations to show the correlation."}</Status>
  </Surface>;
}

export function IntersectionSizeInspector() {
  const [threshold, setThreshold] = useState(40);
  const [group, setGroup] = useState("North");
  const first = POINTS.filter((point) => point.group === group);
  const second = POINTS.filter((point) => point.y >= threshold);
  const overlap = first.filter((point) => second.includes(point)).length;
  return <Surface eyebrow="Relationships / cohort overlap" title="Separate shared and exclusive memberships">
    <Select label="Region in set A" value={group} options={["North", "South"]} onChange={setGroup}/>
    <Range label="Minimum impact in set B" value={threshold} max={100} onChange={setThreshold}/>
    <BarRows data={[{ name: "A only", value: first.length - overlap }, { name: "Both", value: overlap }, { name: "B only", value: second.length - overlap }, { name: "Neither", value: POINTS.length - (first.length + second.length - overlap) }]}/>
  </Surface>;
}

export function ConditionalRateContingency() {
  const [denominator, setDenominator] = useState("Within each region");
  const [limit, setLimit] = useState(50);
  const rows = ["North", "South"].map((group) => {
    const population = POINTS.filter((point) => point.group === group);
    return { group, count: population.filter((point) => point.y >= limit).length, total: population.length };
  });
  const totals = rows.reduce((sum, row) => sum + row.count, 0);
  return <Surface eyebrow="Relationships / conditional proportions" title="Check what the denominator means">
    <Select label="Percent of" value={denominator} options={["Within each region", "Among passing records"]} onChange={setDenominator}/>
    <Range label="Passing impact" value={limit} max={100} onChange={setLimit}/>
    <BarRows unit="%" data={rows.map((row) => ({ name: row.group, value: row.count / Math.max(1, denominator === "Within each region" ? row.total : totals) * 100 }))}/>
    <Status>{totals ? totals + " passing records; " + denominator.toLowerCase() + "." : "No records pass; proportions are shown at zero."}</Status>
  </Surface>;
}

export function TreeBranchContribution() {
  const branches = { Experience: [{ name: "Search", value: 24 }, { name: "Browse", value: 38 }], Operations: [{ name: "Logs", value: 13 }, { name: "Billing", value: 25 }] };
  const [branch, setBranch] = useState("All branches");
  const selected = branch === "Operations" || branch === "Experience" ? branches[branch] : Object.entries(branches).map(([name, values]) => ({ name, value: values.reduce((sum, row) => sum + row.value, 0) }));
  return <Surface eyebrow="Relationships / hierarchy" title="Drill from a total into branch contributions">
    <Select label="Hierarchy level" value={branch} options={["All branches", ...Object.keys(branches)]} onChange={setBranch}/>
    <BarRows data={selected} onSelect={branch === "All branches" ? setBranch : undefined}/>
    <Status>{selected.reduce((sum, row) => sum + row.value, 0)} of 100 overall points in view.</Status>
  </Surface>;
}

export function DirectedFlowBalance() {
  const edges = [{ from: "Draft", to: "Review", count: 15 }, { from: "Review", to: "Done", count: 11 }, { from: "Review", to: "Draft", count: 3 }, { from: "Done", to: "Review", count: 1 }];
  const [stage, setStage] = useState("Review");
  const inbound = edges.filter((edge) => edge.to === stage).reduce((sum, edge) => sum + edge.count, 0);
  const outbound = edges.filter((edge) => edge.from === stage).reduce((sum, edge) => sum + edge.count, 0);
  return <Surface eyebrow="Relationships / direction" title="Read net movement through a stage">
    <Select label="Stage" value={stage} options={["Draft", "Review", "Done"]} onChange={setStage}/>
    <BarRows data={edges.filter((edge) => edge.to === stage || edge.from === stage).map((edge) => ({ name: edge.from + " to " + edge.to, value: edge.count }))}/>
    <Status>{inbound} inbound · {outbound} outbound · net {inbound - outbound}.</Status>
  </Surface>;
}

export const LANE_B_RELATIONSHIP_EXPLORER_SECTION: ExtendedSection = {
  id: "relationship-explorer",
  title: "Relationship explorer",
  blurb: "Inspect paired measures, residuals, rank shifts, overlap, and directional relationships.",
  file: "relationship-explorer.tsx",
  entries: [
    { name: "Scatter brush axis control", description: "Use keyboard-friendly axis boundaries to highlight a band of scatter observations.", Demo: ScatterBrushAxisControl },
    { name: "Quadrant cutoff matrix", description: "Move the two classification cutoffs and inspect the members of a selected quadrant.", Demo: QuadrantCutoffMatrix },
    { name: "Residual deviation panel", description: "Adjust a reference slope and inspect signed residuals for each observed record.", Demo: ResidualDeviationPanel },
    { name: "Paired observation lens", description: "Inspect an individual matched pair and its signed change in either direction.", Demo: PairedObservationLens },
    { name: "Rank movement bump desk", description: "Track a record's rank movement across two orderings without confusing rankings with raw values.", Demo: RankMovementBumpDesk },
    { name: "Correlation sample selector", description: "Change the included sample and compute association only with enough observations.", Demo: CorrelationSampleSelector },
    { name: "Intersection size inspector", description: "Build an overlap breakdown using a region set and an adjustable impact set.", Demo: IntersectionSizeInspector },
    { name: "Conditional rate contingency", description: "Compare proportions under two explicit denominators for the same qualifying records.", Demo: ConditionalRateContingency },
    { name: "Tree branch contribution", description: "Drill into parent categories and reveal their constituent contributions.", Demo: TreeBranchContribution },
    { name: "Directed flow balance", description: "Select a stage to inspect its directional edges and net inbound flow.", Demo: DirectedFlowBalance },
  ],
};
