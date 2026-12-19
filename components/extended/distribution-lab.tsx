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
const sample = [8, 12, 13, 13, 16, 17, 19, 21, 23, 25, 27, 29, 31, 35, 42, 48];

function percentile(data: number[], at: number) {
  const sorted = [...data].sort((a, b) => a - b);
  const index = (sorted.length - 1) * at;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  return sorted[lower] + (index - lower) * (sorted[upper] - sorted[lower]);
}

export function AdaptiveHistogramBins() {
  const [width, setWidth] = useState(10);
  const groups = Array.from({ length: Math.ceil(50 / width) }, (_, index) => ({ name: index * width + "–<" + (index + 1) * width, value: sample.filter((value) => Math.floor(value / width) === index).length }));
  return <Surface eyebrow="Distribution / bin width" title="Change histogram granularity">
    <Range label="Bin width" value={width} min={5} max={25} step={5} onChange={setWidth}/>
    <BarRows data={groups}/>
    <Status>{groups.length} bins from the same {sample.length} observations.</Status>
  </Surface>;
}

export function QuantileInterpolationInspector() {
  const [quantile, setQuantile] = useState(75);
  const point = (sample.length - 1) * quantile / 100;
  const interpolated = percentile(sample, quantile / 100);
  return <Surface eyebrow="Distribution / quantile" title="Inspect how a percentile is estimated">
    <Range label="Percentile" value={quantile} max={100} onChange={setQuantile}/>
    <dl className="grid grid-cols-3 gap-1"><Metric label="Lower neighbor">{sample[Math.floor(point)]}</Metric><Metric label="Interpolated">{interpolated.toFixed(1)}</Metric><Metric label="Upper neighbor">{sample[Math.ceil(point)]}</Metric></dl>
    <Status>{Math.round((point - Math.floor(point)) * 100)}% of the way from the lower to the upper neighbor.</Status>
  </Surface>;
}

export function InterquartileFenceExplorer() {
  const [factor, setFactor] = useState(1.5);
  const low = percentile(sample, .25);
  const high = percentile(sample, .75);
  const span = high - low;
  const lo = low - factor * span;
  const hi = high + factor * span;
  const outliers = sample.filter((value) => value < lo || value > hi);
  const x = (value: number) => 10 + value * 6;
  const start = Math.max(0, lo);
  const end = Math.min(50, hi);
  return <Surface eyebrow="Distribution / outliers" title="Adjust the fence around the middle half" detail="The chart clips fences to the visible 0–50 scale.">
    <Range label="IQR multiplier" value={factor} min={.5} max={2.5} step={.25} onChange={setFactor}/>
    <svg viewBox="0 0 320 65" className="w-full rounded bg-background-secondary-default" aria-hidden="true">
      <line x1={x(start)} x2={x(end)} y1="28" y2="28" stroke="var(--color-text-secondary)"/>
      <rect x={x(low)} y="14" width={span * 6} height="28" rx="3" fill="var(--color-chart-4)"/>
      <line x1={x(percentile(sample, .5))} x2={x(percentile(sample, .5))} y1="14" y2="42" stroke="var(--color-text-primary)"/>
      {outliers.map((value, index) => <circle key={index} cx={x(value)} cy="53" r="3" fill="var(--color-chart-3-active)"/>)}
    </svg>
    <Status>Fence {lo.toFixed(1)} to {hi.toFixed(1)}. {outliers.length ? "Flagged: " + outliers.join(", ") : "No values flagged."}</Status>
  </Surface>;
}

export function EmpiricalCdfCursor() {
  const [at, setAt] = useState(25);
  const cdf = (limit: number) => sample.filter((value) => value <= limit).length / sample.length * 100;
  const stops = [0, 10, 20, 30, 40, 50];
  return <Surface eyebrow="Distribution / cumulative rank" title="Find the share at or below a value">
    <Range label="Value cutoff" min={0} max={50} value={at} onChange={setAt}/>
    <LinePlot series={[stops.map(cdf)]} names={["Cumulative %"]} axis={stops.map(String)} title="Empirical CDF sampled at 10-unit intervals"/>
    <Status>{cdf(at).toFixed(1)}% of all samples are at or below {at}.</Status>
  </Surface>;
}

export function TailDirectionFilter() {
  const [limit, setLimit] = useState(30);
  const [direction, setDirection] = useState("At or above");
  const visible = sample.filter((value) => direction === "At or above" ? value >= limit : value <= limit);
  return <Surface eyebrow="Distribution / tails" title="Isolate an upper or lower tail">
    <Select label="Keep points" options={["At or above", "At or below"]} value={direction} onChange={setDirection}/>
    <Range label="Cutoff" value={limit} max={50} onChange={setLimit}/>
    <div className="flex flex-wrap gap-1" aria-label="Visible points">{visible.map((value, index) => <span key={index} className="rounded-md bg-background-secondary-default px-2 py-1 text-caption-1-semibold">{value}</span>)}</div>
    <Status>{visible.length ? visible.length + " values · " + (100 * visible.length / sample.length).toFixed(1) + "% of sample." : "No observations in this tail."}</Status>
  </Surface>;
}

export function MeanMedianSensitivity() {
  const [extra, setExtra] = useState(51);
  const [enabled, setEnabled] = useState(true);
  const values = enabled ? [...sample, extra] : sample;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return <Surface eyebrow="Distribution / robustness" title="Test the effect of one extreme observation">
    <Action pressed={enabled} onClick={() => setEnabled(!enabled)}>Include extra observation</Action>
    <Range label="Extra observation" value={extra} min={0} max={100} onChange={setExtra}/>
    <dl className="grid grid-cols-2 gap-2"><Metric label="Mean">{mean.toFixed(1)}</Metric><Metric label="Median">{percentile(values, .5).toFixed(1)}</Metric></dl>
    <Status>{values.length} values included.</Status>
  </Surface>;
}

export function DensityOverlapDesk() {
  const [shift, setShift] = useState(2);
  const bins = ["0–9", "10–19", "20–29", "30–39", "40–49"];
  const variants = [7, 9, 12, 19, 19, 25, 28, 31, 32, 39, 43, 45, 46, 47, 51, 53];
  const count = (arr: number[], bucket: number) => arr.filter((value) => Math.floor(value / 10) === bucket).length;
  const overlap = bins.reduce((sum, _, bucket) => sum + Math.min(count(sample, bucket), count(variants.map((value) => value + shift), bucket)), 0);
  return <Surface eyebrow="Distribution / overlap" title="Shift a cohort against a reference" detail="Overlap is the sum of the smaller count per bin; the displayed range is 0–49.">
    <Range label="Shift comparison cohort" value={shift} min={-10} max={10} onChange={setShift}/>
    <LinePlot series={[bins.map((_, i) => count(sample, i)), bins.map((_, i) => count(variants.map((value) => value + shift), i))]} names={["Reference (solid)", "Shifted cohort (dashed)"]} axis={bins} title="Count by value bin"/>
    <Status>{overlap} overlapped counts inside visible bins.</Status>
  </Surface>;
}

export function SamplePrecisionDial() {
  const [n, setN] = useState(100);
  const [confidence, setConfidence] = useState("95%");
  const z = confidence === "95%" ? 1.96 : 1.645;
  const margin = z * 12 / Math.sqrt(n);
  return <Surface eyebrow="Distribution / precision" title="Estimate mean interval width" detail="Illustration: mean 25, known population SD 12, independent normal-sample approximation.">
    <Select label="Confidence" value={confidence} options={["90%", "95%"]} onChange={setConfidence}/>
    <Range label="Sample size" min={25} max={400} step={25} value={n} onChange={setN}/>
    <dl className="grid grid-cols-3 gap-1"><Metric label="Lower">{(25 - margin).toFixed(1)}</Metric><Metric label="Estimate">25.0</Metric><Metric label="Upper">{(25 + margin).toFixed(1)}</Metric></dl>
    <Status>Margin of error ±{margin.toFixed(2)}.</Status>
  </Surface>;
}

export function PercentileBandCounter() {
  const [low, setLow] = useState(25);
  const [high, setHigh] = useState(75);
  const lower = percentile(sample, low / 100);
  const upper = percentile(sample, high / 100);
  const included = sample.filter((value) => value >= lower && value <= upper);
  return <Surface eyebrow="Distribution / middle bands" title="Compare nominal and observed percentile-band size">
    <div className="grid grid-cols-2 gap-2"><Range label="Lower percentile" value={low} max={high} onChange={setLow}/><Range label="Upper percentile" value={high} min={low} max={100} onChange={setHigh}/></div>
    <dl className="grid grid-cols-2 gap-2"><Metric label="Value bounds">{lower.toFixed(1)}–{upper.toFixed(1)}</Metric><Metric label="Observed count">{included.length}/{sample.length}</Metric></dl>
    <Status>Nominal band {high - low}%. Observed inclusive share {(100 * included.length / sample.length).toFixed(1)}%.</Status>
  </Surface>;
}

export function ConcentrationShareCurve() {
  const [top, setTop] = useState(3);
  const descending = [...sample].reverse();
  const total = descending.reduce((sum, value) => sum + value, 0);
  const selectShare = descending.slice(0, top).reduce((sum, value) => sum + value, 0) / total * 100;
  return <Surface eyebrow="Distribution / concentration" title="Find how much the largest items contribute">
    <Range label="Top observations" value={top} min={1} max={sample.length} onChange={setTop}/>
    <dl className="grid grid-cols-2 gap-2"><Metric label="Share of observations">{(100 * top / sample.length).toFixed(1)}%</Metric><Metric label="Share of value">{selectShare.toFixed(1)}%</Metric></dl>
    <div className="h-2 rounded-full bg-chart-track" aria-hidden="true"><div className="h-full rounded-full bg-chart-1" style={{ width: selectShare + "%" }}/></div>
    <Status>Smallest selected value: {descending[top - 1]}.</Status>
  </Surface>;
}

export const LANE_B_DISTRIBUTION_LAB_SECTION: ExtendedSection = {
  id: "distribution-lab",
  title: "Distribution lab",
  blurb: "Explore a sample's shape, spread, tails, and uncertainty with keyboard-operable controls.",
  file: "distribution-lab.tsx",
  entries: [
    { name: "Adaptive histogram bins", description: "Rebin a fixed observation set and inspect counts at each granularity.", Demo: AdaptiveHistogramBins },
    { name: "Quantile interpolation inspector", description: "See the nearest sample values and the interpolation behind any percentile.", Demo: QuantileInterpolationInspector },
    { name: "Interquartile fence explorer", description: "Move Tukey-style fences and identify exactly which observations are flagged.", Demo: InterquartileFenceExplorer },
    { name: "Empirical CDF cursor", description: "Place a cursor at any value and compute the share at or below it.", Demo: EmpiricalCdfCursor },
    { name: "Tail direction filter", description: "Isolate either tail at a chosen boundary and report its share of the sample.", Demo: TailDirectionFilter },
    { name: "Mean–median sensitivity", description: "Change or remove a single extreme value and compare its impact on two estimators.", Demo: MeanMedianSensitivity },
    { name: "Density overlap desk", description: "Shift one cohort and compute the common binned counts over a known range.", Demo: DensityOverlapDesk },
    { name: "Sample precision dial", description: "Vary sample size and confidence level to inspect the resulting mean interval.", Demo: SamplePrecisionDial },
    { name: "Percentile band counter", description: "Choose two quantile bounds and compare the nominal band to its empirical inclusion.", Demo: PercentileBandCounter },
    { name: "Concentration share curve", description: "Choose the top observations and compare their count share with total-value share.", Demo: ConcentrationShareCurve },
  ],
};
