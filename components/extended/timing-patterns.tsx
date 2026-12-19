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
export function DaypartProfileGrid() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const blocks = ["Dawn", "Midday", "Afternoon", "Night"];
  const matrix = [[8, 20, 29, 12], [12, 22, 30, 15], [10, 24, 39, 12], [5, 36, 42, 8], [9, 33, 27, 7]];
  const [day, setDay] = useState(2);
  const [part, setPart] = useState(1);
  return <Surface eyebrow="Timing / focus cell" title="Read the day-by-day activity shape">
    <div className="grid grid-cols-2 gap-2"><Select label="Weekday" options={days} value={days[day]} onChange={(value) => setDay(days.indexOf(value))}/><Select label="Daypart" options={blocks} value={blocks[part]} onChange={(value) => setPart(blocks.indexOf(value))}/></div>
    <div className="grid grid-cols-4 gap-1" aria-hidden="true">{matrix.flatMap((row, r) => row.map((value, c) => <div key={r * 4 + c} className={cx("grid min-h-7 place-items-center rounded text-caption-1-semibold", r === day && c === part && "ring-2 ring-border-focus-ring", value > 28 ? "bg-status-cyan-background text-status-cyan-text" : "bg-background-secondary-default text-text-primary")}>{value}</div>))}</div>
    <Status>{days[day]} {blocks[part].toLowerCase()}: {matrix[day][part]} events.</Status>
  </Surface>;
}

export function ShiftedClockWindow() {
  const [start, setStart] = useState(22);
  const [hours, setHours] = useState(6);
  const end = (start + hours) % 24;
  const events = [0, 2, 7, 8, 10, 12, 14, 18, 20, 23];
  const hit = events.filter((hour) => (hour - start + 24) % 24 < hours);
  const hourLabel = (value: number) => String(value).padStart(2, "0") + ":00";
  return <Surface eyebrow="Timing / circular clock window" title="Analyze a window that crosses midnight" detail="Events exactly at the end of the interval are excluded.">
    <Range label="Opening hour" value={start} onChange={setStart} max={23} display={hourLabel(start)}/>
    <Range label="Duration, hours" value={hours} onChange={setHours} min={1} max={23}/>
    <Status>{hourLabel(start)}–{hourLabel(end)}{start + hours >= 24 ? " next day" : ""}: {hit.length} events{hit.length ? " at " + hit.map(hourLabel).join(", ") : ""}.</Status>
  </Surface>;
}

export function EventCadenceHistogram() {
  const stamps = [2, 5, 9, 16, 31, 32, 49, 55];
  const gaps = stamps.slice(1).map((time, index) => time - stamps[index]);
  const [limit, setLimit] = useState(8);
  const burst = gaps.filter((gap) => gap <= limit).length;
  return <Surface eyebrow="Timing / inter-arrival gaps" title="Separate bursts from quiet gaps">
    <Range label="Burst cutoff, minutes" value={limit} max={20} onChange={setLimit}/>
    <BarRows data={[{ name: "Burst gaps", value: burst }, { name: "Quiet gaps", value: gaps.length - burst }]}/>
    <details className="text-caption-1-regular"><summary className="min-h-8 cursor-pointer rounded leading-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">Read each gap</summary><p>{gaps.join(", ")} minutes.</p></details>
    <Status>{burst} of {gaps.length} successive gaps are at most {limit}m.</Status>
  </Surface>;
}

export function ConcurrencyOverlapSweep() {
  const windows = [{ name: "Indexing", start: 0, end: 5 }, { name: "Filtering", start: 3, end: 8 }, { name: "Rendering", start: 4, end: 11 }];
  const [cursor, setCursor] = useState(4);
  const active = windows.filter((window) => window.start <= cursor && cursor < window.end);
  return <Surface eyebrow="Timing / overlap" title="See which jobs are running concurrently">
    <Range label="Elapsed seconds" value={cursor} onChange={setCursor} max={12}/>
    <div className="space-y-2">{windows.map((window, index) => <div key={window.name} className="grid gap-0.5"><span className={mutedClass}>{window.name} · {window.start}–{window.end}s{active.includes(window) ? " · running" : ""}</span><div aria-hidden="true" className="h-2 rounded-full bg-chart-track"><div className="h-full rounded-full" style={{ marginInlineStart: window.start / 12 * 100 + "%", width: (window.end - window.start) / 12 * 100 + "%", backgroundColor: palette[index] }}/></div></div>)}</div>
    <Status>{active.length} jobs running at {cursor}s.</Status>
  </Surface>;
}

export function ChangePointSplitView() {
  const [pivot, setPivot] = useState(3);
  const data = [13, 14, 16, 26, 29, 26, 31];
  const mean = (part: number[]) => part.reduce((sum, value) => sum + value, 0) / part.length;
  const pre = mean(data.slice(0, pivot));
  const post = mean(data.slice(pivot));
  return <Surface eyebrow="Timing / before-after split" title="Test a candidate change point">
    <Range label="New segment starts" value={pivot} min={1} max={6} onChange={setPivot} display={ticks[pivot]}/>
    <LinePlot series={[data]} names={["Observed"]} axis={ticks} title="Measured values and split" marker={pivot}/>
    <Status>Before average {pre.toFixed(1)}. After average {post.toFixed(1)}; delta {(post - pre).toFixed(1)}.</Status>
  </Surface>;
}

export function TimingBucketRollup() {
  const [size, setSize] = useState(2);
  const source = [8, 7, 10, 16, 14, 10, 11, 7, 12, 9, 5, 4];
  const rows = Array.from({ length: source.length / size }, (_, index) => ({
    name: index * size + "–<" + (index + 1) * size + "h",
    value: source.slice(index * size, (index + 1) * size).reduce((sum, value) => sum + value, 0),
  }));
  return <Surface eyebrow="Timing / aggregation" title="Roll hourly counts into longer buckets">
    <div role="group" aria-label="Grouping width" className="flex flex-wrap gap-1">{[1, 2, 3, 4, 6].map((width) => <Action key={width} pressed={size === width} onClick={() => setSize(width)}>{width}h</Action>)}</div>
    <BarRows data={rows}/>
    <Status>{source.reduce((sum, value) => sum + value, 0)} events remain conserved across buckets.</Status>
  </Surface>;
}

export function MissingCalendarDayProof() {
  const [missing, setMissing] = useState<boolean[]>([false, false, true, false, false, true, false]);
  const [policy, setPolicy] = useState("Observed only");
  const lengths = values.filter((_, index) => !missing[index]);
  const size = policy === "Count missing as zero" ? values.length : lengths.length;
  const mean = size ? lengths.reduce((sum, value) => sum + value, 0) / size : null;
  return <Surface eyebrow="Timing / calendar coverage" title="See how missing days affect an average">
    <Select label="Policy" value={policy} onChange={setPolicy} options={["Observed only", "Count missing as zero"]}/>
    <div role="group" aria-label="Missing calendar days" className="flex flex-wrap gap-1">{ticks.map((day, index) => <Action key={day} label={day + " missing"} pressed={missing[index]} onClick={() => setMissing(missing.map((value, at) => at === index ? !value : value))}>{day}</Action>)}</div>
    <Status>{lengths.length} observed days. {mean === null ? "Average unavailable." : "Average " + mean.toFixed(1) + " over " + size + " days."}</Status>
  </Surface>;
}

export function TimeWeightedAverageCheck() {
  const [hours, setHours] = useState(5);
  const [lowLevel, setLowLevel] = useState(30);
  const full = 10;
  const weighted = (hours * lowLevel + (full - hours) * 74) / full;
  return <Surface eyebrow="Timing / time weighting" title="Compare sample average with duration weighting" detail="The high phase is fixed at 74. Both phases share a ten-hour period.">
    <Range label="Hours at the low level" value={hours} min={1} max={9} onChange={setHours}/>
    <Range label="Low level" value={lowLevel} min={0} max={74} onChange={setLowLevel}/>
    <dl className="grid grid-cols-2 gap-2"><Metric label="Average of levels">{((lowLevel + 74) / 2).toFixed(1)}</Metric><Metric label="Weighted by hours">{weighted.toFixed(1)}</Metric></dl>
    <Status>High phase lasts {full - hours} hours.</Status>
  </Surface>;
}

export function SeasonalStrengthToggle() {
  const [remove, setRemove] = useState(false);
  const [strength, setStrength] = useState(8);
  const pattern = [0, 1, -1, 0, 1, -1];
  const actual = [29, 43, 34, 45, 51, 45];
  const adjusted = actual.map((value, index) => value - pattern[index] * strength);
  return <Surface eyebrow="Timing / seasonality" title="Compare a repeated seasonal pattern with a corrected series">
    <Range label="Seasonal amplitude" value={strength} onChange={setStrength} max={15}/>
    <Action pressed={remove} onClick={() => setRemove(!remove)}>Overlay adjusted values</Action>
    <LinePlot series={remove ? [actual, adjusted] : [actual]} names={["Observed (solid)", "Adjusted (dashed)"]} axis={["A1", "B1", "C1", "A2", "B2", "C2"]} title="Two periods, three phases each"/>
    <Status>{remove ? "Latest correction adds " + strength + " units to the observed value." : "Only observations shown."}</Status>
  </Surface>;
}

export function PlanActualTimeDrift() {
  const rows = [{ name: "Intake", plan: 2, actual: 3 }, { name: "Review", plan: 7, actual: 8 }, { name: "Rework", plan: 10, actual: 14 }, { name: "Close", plan: 15, actual: 15 }];
  const [tolerance, setTolerance] = useState(1);
  const [exceptions, setExceptions] = useState(false);
  const drift = rows.map((row) => ({ name: row.name, value: row.actual - row.plan }));
  const over = drift.filter((row) => Math.abs(row.value) > tolerance);
  return <Surface eyebrow="Timing / plan drift" title="Filter timing deviations beyond tolerance">
    <Range label="Tolerance, minutes" value={tolerance} max={5} onChange={setTolerance}/>
    <Action pressed={exceptions} onClick={() => setExceptions(!exceptions)}>Show exceptions only</Action>
    <BarRows data={exceptions ? over : drift} unit="m"/>
    <Status>{over.length ? over.length + " steps outside tolerance." : "All step timestamps are within tolerance."}</Status>
  </Surface>;
}

export const LANE_B_TIMING_PATTERNS_SECTION: ExtendedSection = {
  id: "timing-patterns",
  title: "Timing patterns",
  blurb: "Explore timing, cadence, concurrency, seasonality, and windows on equal terms.",
  file: "timing-patterns.tsx",
  entries: [
    { name: "Daypart profile grid", description: "Use labelled weekday and daypart controls to inspect a two-axis time profile.", Demo: DaypartProfileGrid },
    { name: "Shifted clock window", description: "Count events in a wrapping clock interval using a consistent end-boundary rule.", Demo: ShiftedClockWindow },
    { name: "Event cadence histogram", description: "Group successive arrival gaps into burst or quiet classifications.", Demo: EventCadenceHistogram },
    { name: "Concurrency overlap sweep", description: "Move a cursor through overlapping intervals and identify active operations.", Demo: ConcurrencyOverlapSweep },
    { name: "Change-point split view", description: "Choose a candidate split and compare measurements before and after it.", Demo: ChangePointSplitView },
    { name: "Timing bucket rollup", description: "Apply equal-width rollups and keep the event count conserved.", Demo: TimingBucketRollup },
    { name: "Missing calendar day proof", description: "Compare averages when missing days are excluded or treated as explicit zeros.", Demo: MissingCalendarDayProof },
    { name: "Time-weighted average check", description: "Vary phase duration and compare time-weighted with unweighted averages.", Demo: TimeWeightedAverageCheck },
    { name: "Seasonal strength toggle", description: "Adjust a repeating correction and compare raw observations with the adjusted values.", Demo: SeasonalStrengthToggle },
    { name: "Plan–actual time drift", description: "Set a time tolerance and surface deviations for the affected milestones.", Demo: PlanActualTimeDrift },
  ],
};
