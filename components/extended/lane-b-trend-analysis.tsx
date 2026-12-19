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
export function IndexedTrendAnchor() {
  const [anchor, setAnchor] = useState(0);
  const other = [22, 34, 36, 34, 48, 54, 61];
  const rebase = (series: number[]) => series.map((value) => value / series[anchor] * 100);
  const first = rebase(values);
  const second = rebase(other);
  return <Surface eyebrow="Trend / normalization" title="Index both series to the same day" detail="Index 100 represents each series' own value on the baseline day.">
    <Range label="Baseline day" value={anchor} onChange={setAnchor} max={6} display={ticks[anchor]}/>
    <LinePlot series={[first, second]} names={["Web (solid)", "Mobile (dashed)"]} axis={ticks} title="Indexed activity" marker={anchor} threshold={100}/>
    <Status>At week end: Web {first.at(-1)?.toFixed(1)} · Mobile {second.at(-1)?.toFixed(1)}.</Status>
  </Surface>;
}

export function MissingObservationExplorer() {
  const [method, setMethod] = useState("Leave gaps");
  const raw = [30, 42, null, 50, null, 57, 70];
  const series = raw.map((value, index) => value ?? (method === "Carry forward" ? raw[index - 1] : method === "Linear estimate" ? ((raw[index - 1] ?? 0) + (raw[index + 1] ?? 0)) / 2 : null));
  return <Surface eyebrow="Trend / completeness" title="Inspect gaps without silently joining them">
    <Select label="Treatment" options={["Leave gaps", "Carry forward", "Linear estimate"]} value={method} onChange={setMethod}/>
    <LinePlot series={[raw, series]} names={["Observed (solid)", "Treatment (dashed)"]} axis={ticks} title="Missing Wednesday and Friday"/>
    <Status>{method === "Leave gaps" ? "Gaps remain. Two observations are missing." : "Two estimated points are included, not measurements."}</Status>
  </Surface>;
}

export function TrendThresholdCrossings() {
  const [limit, setLimit] = useState(42);
  const first = values.findIndex((value, index) => value >= limit && (!index || values[index - 1] < limit));
  const count = values.filter((value, index) => value >= limit && (!index || values[index - 1] < limit)).length;
  return <Surface eyebrow="Trend / thresholds" title="Locate upward threshold crossings">
    <Range label="Threshold" value={limit} onChange={setLimit} min={30} max={65}/>
    <LinePlot series={[values]} names={["Volume"]} axis={ticks} threshold={limit} marker={first < 0 ? undefined : first} title="Daily volume vs. threshold"/>
    <Status>{count ? count + " crossings · first at " + ticks[first] + "." : "No crossing above this threshold."}</Status>
  </Surface>;
}

export function CumulativeContributionScrub() {
  const [end, setEnd] = useState(4);
  const sums = values.reduce<number[]>((prior, value) => [...prior, (prior.at(-1) ?? 0) + value], []);
  const total = sums.at(-1) ?? 1;
  return <Surface eyebrow="Trend / accumulation" title="Scrub cumulative progress against the week">
    <Range label="Through day" value={end} onChange={setEnd} max={6} display={ticks[end]}/>
    <LinePlot series={[sums]} axis={ticks} names={["Accumulated total"]} title="Cumulative units" marker={end}/>
    <Status>{sums[end]} of {total} total units ({Math.round(sums[end] / total * 100)}%) through {ticks[end]}.</Status>
  </Surface>;
}

export function RollingAverageWorkbench() {
  const [windowSize, setWindowSize] = useState(3);
  const smooth = values.map((_, index) => index < windowSize - 1 ? null : values.slice(index - windowSize + 1, index + 1).reduce((sum, value) => sum + value, 0) / windowSize);
  return <Surface eyebrow="Trend / smoothing" title="Compare raw and trailing-average series">
    <Range label="Window length, days" value={windowSize} min={2} max={6} onChange={setWindowSize}/>
    <LinePlot series={[values, smooth]} axis={ticks} names={["Observed (solid)", "Average (dashed)"]} title="Raw and smoothed units"/>
    <Status>First {windowSize - 1} days lack a complete window. Latest average {smooth.at(-1)?.toFixed(1)} units.</Status>
  </Surface>;
}

export function DrawdownFromPeakPlot() {
  const [through, setThrough] = useState(6);
  const raw = [62, 68, 53, 57, 48, 69, 65];
  const drawdown = raw.map((value, index) => (value / Math.max(...raw.slice(0, index + 1)) - 1) * 100);
  const low = Math.min(...drawdown.slice(0, through + 1));
  return <Surface eyebrow="Trend / drawdown" title="Find the deepest fall from an earlier peak">
    <Range label="Examine through" value={through} max={6} onChange={setThrough} display={ticks[through]}/>
    <LinePlot series={[drawdown]} axis={ticks} names={["Drawdown %"]} title="Percent below previous high" marker={through}/>
    <Status>Worst through {ticks[through]}: {low.toFixed(1)}% on {ticks[drawdown.indexOf(low)]}.</Status>
  </Surface>;
}

export function TimeSeriesRevisionInspector() {
  const [index, setIndex] = useState(3);
  const old = [30, 38, 40, 41, 49, 46, 59];
  const revision = values[index] - old[index];
  return <Surface eyebrow="Trend / data vintages" title="Compare the same observation before revision">
    <LinePlot series={[old, values]} names={["First release (solid)", "Revised (dashed)"]} axis={ticks} marker={index} title="Daily original and revised values"/>
    <Range label="Observation" value={index} max={6} onChange={setIndex} display={ticks[index]}/>
    <Status>{ticks[index]}: {old[index]} → {values[index]} ({revision > 0 ? "+" : ""}{revision}).</Status>
  </Surface>;
}

export function RateOfChangeTrace() {
  const [lag, setLag] = useState(1);
  const [relative, setRelative] = useState(true);
  const changes = values.map((value, index) => index < lag ? null : (value - values[index - lag]) * (relative ? 100 / values[index - lag] : 1));
  return <Surface eyebrow="Trend / change rate" title="Expose gains and losses at different lags">
    <Range label="Lag, days" value={lag} min={1} max={4} onChange={setLag}/>
    <Action pressed={relative} onClick={() => setRelative(!relative)}>Percent rather than units</Action>
    <LinePlot series={[changes]} names={[relative ? "Change %" : "Change units"]} axis={ticks} title="Change since earlier observation"/>
    <Status>Latest {lag}-day change: {changes.at(-1)?.toFixed(1)} {relative ? "%" : "units"}.</Status>
  </Surface>;
}

export function PeriodEndpointZoom() {
  const [start, setStart] = useState(1);
  const [end, setEnd] = useState(5);
  const view = values.slice(start, end + 1);
  const dayRange = ticks.slice(start, end + 1);
  return <Surface eyebrow="Trend / time window" title="Zoom while keeping a valid interval">
    <div className="grid grid-cols-2 gap-2"><Range label="Start" value={start} max={end - 1} onChange={setStart} display={ticks[start]}/><Range label="End" value={end} min={start + 1} max={6} onChange={setEnd} display={ticks[end]}/></div>
    <LinePlot series={[view]} axis={dayRange} names={["Activity"]} title="Current visible window"/>
    <Status>{view.length} days · local minimum {Math.min(...view)} · local maximum {Math.max(...view)}.</Status>
  </Surface>;
}

export function EventAlignedTrendOffset() {
  const [align, setAlign] = useState(true);
  const a = [null, 24, 32, 52, 57, 62, 70];
  const b = [19, 27, 48, 59, 68, 77, null];
  return <Surface eyebrow="Trend / relative timing" title="Align launches at day zero">
    <Action pressed={align} onClick={() => setAlign(!align)}>Align relative to launch</Action>
    <LinePlot series={align ? [a.slice(1), b.slice(0, -1)] : [a, b]} names={["A (solid)", "B (dashed)"]} axis={align ? ["−2", "−1", "0", "+1", "+2", "+3"] : ticks} marker={align ? 2 : undefined} title={align ? "Days around launch" : "Calendar view"}/>
    <Status>{align ? "Both launches are at day 0 for direct comparison." : "A launches Thursday; B launches Wednesday."}</Status>
  </Surface>;
}

export const LANE_B_TREND_ANALYSIS_SECTION: ExtendedSection = {
  id: "lane-b-trend-analysis",
  title: "Trend analysis",
  blurb: "Interrogate a timeline's scale, gaps, changes, and windows without hiding the underlying values.",
  file: "lane-b-trend-analysis.tsx",
  entries: [
    { name: "Indexed trend anchor", description: "Rebase two observed time series to index 100 at a shared reference date.", Demo: IndexedTrendAnchor },
    { name: "Missing observation explorer", description: "Compare gaps, forward-fill and interpolation without disguising estimates as observations.", Demo: MissingObservationExplorer },
    { name: "Trend threshold crossings", description: "Track upward crossings and cue the first qualifying sample.", Demo: TrendThresholdCrossings },
    { name: "Cumulative contribution scrub", description: "Inspect how much of a final cumulative total was reached by any date.", Demo: CumulativeContributionScrub },
    { name: "Rolling average workbench", description: "Compare a trailing window's smoothing against raw values and retain incomplete gaps.", Demo: RollingAverageWorkbench },
    { name: "Drawdown from peak plot", description: "See decline from the preceding running peak by evaluation date.", Demo: DrawdownFromPeakPlot },
    { name: "Time-series revision inspector", description: "Inspect published and revised values for the same observation.", Demo: TimeSeriesRevisionInspector },
    { name: "Rate of change trace", description: "Choose an observation lag and show changes in units or percentages.", Demo: RateOfChangeTrace },
    { name: "Period endpoint zoom", description: "Adjust both interval endpoints and inspect statistics in the resulting window.", Demo: PeriodEndpointZoom },
    { name: "Event-aligned trend offset", description: "Align two launches to a common origin instead of their calendar dates.", Demo: EventAlignedTrendOffset },
  ],
};
