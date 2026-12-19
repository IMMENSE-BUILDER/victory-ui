"use client";

import { useState } from "react";
import { RiAddLine, RiArrowDownSLine, RiCheckLine, RiCloseLine, RiFilterLine, RiSubtractLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const base = "grid w-full min-w-0 gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const title = "text-body-2-semibold text-text-primary";
const meta = "text-caption-1-regular text-text-secondary";
const control = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring motion-reduce:transition-none disabled:opacity-50";
const selected = "bg-background-secondary-default ring-1 ring-inset ring-border-button-default";
const inset = "rounded-lg bg-background-secondary-default p-2";

export function WeightedSegmentMixer() {
  const [room, setRoom] = useState(65);
  const other = 100 - room;
  return (
    <div className={base}>
      <p className={title}>Allocate review capacity</p>
      <div className="flex h-2 overflow-hidden rounded-full bg-chart-4" aria-hidden><span className="h-full bg-chart-1 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: room + "%" }} /></div>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className={meta} role="status">Drafts {room}% · Releases {other}%</p>
        <div className="flex gap-1"><button type="button" className={control} disabled={room <= 5} aria-label="Give drafts less capacity" onClick={() => setRoom(room - 5)}><RiSubtractLine aria-hidden className="size-4" /></button><button type="button" className={control} disabled={room >= 95} aria-label="Give drafts more capacity" onClick={() => setRoom(room + 5)}><RiAddLine className="size-4" aria-hidden /></button></div>
      </div>
    </div>
  );
}

export function EligibilitySplitMeter() {
  const [verified, setVerified] = useState(false);
  const portions = verified ? [["Eligible", 68, "bg-chart-1"], ["Needs check", 12, "bg-chart-4"], ["Excluded", 20, "bg-chart-5"]] as const : [["Eligible", 50, "bg-chart-1"], ["Needs check", 30, "bg-chart-4"], ["Excluded", 20, "bg-chart-5"]] as const;
  return (
    <div className={base}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className={title}>Eligibility split</p><button type="button" className={control} aria-pressed={verified} onClick={() => setVerified(!verified)}>Include new checks</button></div>
      <div className="flex h-2 overflow-hidden rounded-full" aria-hidden>{portions.map(([label, value, tone]) => <span key={label} className={cx("transition-[width] duration-200 motion-reduce:transition-none", tone)} style={{ width: value + "%" }} />)}</div>
      <ul className="flex flex-wrap gap-1" aria-live="polite">{portions.map(([label, value, tone]) => <li key={label} className={cx(meta, "inline-flex items-center gap-1 rounded-sm border border-border-button-default px-1.5 py-1")}><span aria-hidden className={cx("size-2 rounded-full", tone)} />{label} {value}%</li>)}</ul>
    </div>
  );
}

export function CoverageBoundaryTable() {
  const [focus, setFocus] = useState(false);
  const rows = [["Desktop", true], ["Touch", false], ["Keyboard", true], ["Reduced motion", false]] as const;
  return (
    <div className={base}>
      <div className="flex items-center justify-between gap-1"><p className={title}>Review coverage</p><button type="button" className={control} aria-pressed={focus} onClick={() => setFocus(!focus)}><RiFilterLine aria-hidden className="size-4" />Gaps only</button></div>
      <table className="w-full border-separate border-spacing-y-1 text-start" aria-label="Review coverage">
        <thead className="sr-only"><tr><th scope="col">Mode</th><th scope="col">Coverage</th></tr></thead>
        <tbody>{rows.filter(([, tested]) => !focus || !tested).map(([mode, tested]) => <tr key={mode} className="bg-background-secondary-default"><th scope="row" className={cx(title, "rounded-s px-2 py-1 text-start")}>{mode}</th><td className={cx(meta, "rounded-e px-2 py-1 text-end")}>{tested ? "Checked" : "Pending"}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export function RelativePeriodCohortStrip() {
  const [days, setDays] = useState<7 | 30 | 90>(7);
  const windows = [7, 30, 90] as const;
  const counts = { 7: [6, 2], 30: [23, 10], 90: [58, 31] };
  return (
    <div className={base}>
      <p className={title}>Contributor cohorts</p>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Observation period">
        {windows.map((span) => <button type="button" key={span} aria-pressed={days === span} className={cx(control, days === span && selected)} onClick={() => setDays(span)}>{span} days</button>)}
      </div>
      <dl className="grid grid-cols-2 gap-1" aria-live="polite">
        <div className={inset}><dt className={meta}>Returning</dt><dd className="text-title-3-semibold text-text-primary">{counts[days][0]}</dd></div>
        <div className={inset}><dt className={meta}>First visit</dt><dd className="text-title-3-semibold text-text-primary">{counts[days][1]}</dd></div>
      </dl>
    </div>
  );
}

export function SegmentExclusionChips() {
  const [exclude, setExclude] = useState<string[]>([]);
  const options = [{ name: "Archived", count: 3 }, { name: "Drafts", count: 7 }, { name: "Published", count: 8 }];
  const toggle = (label: string) => setExclude((list) => list.includes(label) ? list.filter((name) => name !== label) : [...list, label]);
  const visible = options.filter(({ name }) => !exclude.includes(name)).reduce((sum, x) => sum + x.count, 0);
  return (
    <div className={base}>
      <p className={title}>Exclude from the result set</p>
      <div className="flex flex-wrap gap-1">
        {options.map(({ name }) => <button type="button" key={name} aria-label={"Exclude " + name} aria-pressed={exclude.includes(name)} className={cx(control, "rounded-full", exclude.includes(name) && selected)} onClick={() => toggle(name)}>
          {exclude.includes(name) && <RiCloseLine className="size-4" aria-hidden />}{name}
        </button>)}
      </div>
      <p className={meta} role="status">{visible === 0 ? "No items match these exclusions." : visible + " of 18 items match."}</p>
    </div>
  );
}

export function SegmentJoinMode() {
  const [all, setAll] = useState(true);
  return (
    <div className={base}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Match rules</p><span className={meta} role="status">{all ? "4 match" : "19 match"}</span></div>
      <div className="flex flex-wrap items-center gap-1">
        <span className={cx(inset, meta)}>Has notes</span>
        <button type="button" className={control} aria-label={all ? "Match both rules. Switch to either." : "Match either rule. Switch to both."} onClick={() => setAll(!all)}>{all ? "AND" : "OR"}</button>
        <span className={cx(inset, meta)}>Assigned to team</span>
      </div>
      <p className={meta}>{all ? "Both rules must match." : "At least one rule must match."}</p>
    </div>
  );
}

export function AvailabilitySegmentCalendar() {
  const [zone, setZone] = useState<"morning" | "afternoon">("morning");
  const available = zone === "morning" ? [true, false, true, true, false] : [false, true, true, false, true];
  return (
    <div className={base}>
      <div className="flex flex-wrap items-center gap-1">
        <p className={cx(title, "me-auto")}>Open sessions</p>
        <button type="button" className={cx(control, zone === "morning" && selected)} aria-pressed={zone === "morning"} onClick={() => setZone("morning")}>AM</button>
        <button type="button" className={cx(control, zone === "afternoon" && selected)} aria-pressed={zone === "afternoon"} onClick={() => setZone("afternoon")}>PM</button>
      </div>
      <ul className="grid grid-cols-5 gap-1" aria-live="polite">
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, index) => <li key={day} className={cx("grid place-items-center rounded p-1", meta, available[index] ? "bg-background-secondary-default" : "border border-dashed border-border-button-default")}>
          <span>{day}</span>{available[index] ? <RiCheckLine className="size-4 text-state-success-text" aria-hidden /> : <RiSubtractLine className="size-4" aria-hidden />}<span className="sr-only">{available[index] ? "Available" : "Full"}</span>
        </li>)}
      </ul>
    </div>
  );
}

export function GroupThresholdBuckets() {
  const [minimum, setMinimum] = useState(3);
  const values = [2, 3, 5, 8, 12];
  const eligible = values.filter((n) => n >= minimum).length;
  return (
    <div className={base}>
      <div className="flex items-center gap-1">
        <p className={cx(title, "me-auto")}>Minimum {minimum}</p>
        <button type="button" aria-label="Lower minimum" className={control} disabled={minimum === 2} onClick={() => setMinimum(minimum - 1)}><RiSubtractLine className="size-4" aria-hidden /></button>
        <button type="button" aria-label="Raise minimum" className={control} disabled={minimum === 12} onClick={() => setMinimum(minimum + 1)}><RiAddLine className="size-4" aria-hidden /></button>
      </div>
      <ol className="flex flex-wrap gap-1" aria-label="Example group sizes">
        {values.map((n) => <li key={n} className={cx("rounded-md border border-border-button-default px-2 py-1 tabular-nums", meta, n >= minimum && selected)}>{n}<span className="sr-only">{n >= minimum ? ", included" : ", below minimum"}</span></li>)}
      </ol>
      <p className={meta} role="status">{eligible} groups meet the reporting minimum.</p>
    </div>
  );
}

export function GroupTaxonomyBreakdown() {
  const [open, setOpen] = useState<"Core" | "Community" | null>(null);
  const groups = { Core: [["Editors", 12], ["Designers", 8]], Community: [["Contributors", 17], ["Readers", 26]] } as const;
  const groupNames = ["Core", "Community"] as const;
  return (
    <div className={base}>
      <p className={title}>Member breakdown</p>
      {groupNames.map((group) => <div key={group} className={inset}>
        <button type="button" className={cx(control, "w-full justify-start")} aria-expanded={group === open} onClick={() => setOpen(open === group ? null : group)}>
          {group} <span className={cx(meta, "ms-auto")}>{groups[group].reduce((total, [, n]) => total + n, 0)}</span><RiArrowDownSLine className={cx("size-4 transition-transform motion-reduce:transition-none", open === group && "rotate-180")} aria-hidden />
        </button>
        {open === group && <dl className="grid grid-cols-2 gap-1 pt-2">{groups[group].map(([name, n]) => <div key={name}><dt className={meta}>{name}</dt><dd className={title}>{n}</dd></div>)}</dl>}
      </div>)}
    </div>
  );
}

export function AllocationRemainderInspector() {
  const [reserve, setReserve] = useState(true);
  return (
    <div className={base}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className={title}>Resource remainder</p><button type="button" className={control} aria-pressed={reserve} onClick={() => setReserve(!reserve)}>Reserve 4</button></div>
      <dl className="grid grid-cols-3 gap-1" aria-live="polite">{[["Committed", 16], ["Reserved", reserve ? 4 : 0], ["Unassigned", reserve ? 4 : 8]].map(([label, count]) => <div key={label} className={inset}><dt className={cx(meta, "break-words")}>{label}</dt><dd className={title}>{count}</dd></div>)}</dl>
      <p className={meta}>24 places total. Reserved places are held, not committed.</p>
    </div>
  );
}

export const SAMPLE_SEGMENTATION_SECTION: ExtendedSection = {
  id: "sample-segmentation",
  title: "Segmentation Patterns",
  blurb: "Show exactly which items a group includes and why the result changes.",
  file: "sample-segmentation.tsx",
  entries: [
    { name: "Weighted Segment Mixer", description: "Transfer capacity between two pools while keeping the allocation total fixed.", Demo: WeightedSegmentMixer },
    { name: "Eligibility Split Meter", description: "Distinguish eligible, unverified and excluded portions of a population.", Demo: EligibilitySplitMeter },
    { name: "Coverage Boundary Table", description: "Filter a review matrix to the missing checks without losing their labels.", Demo: CoverageBoundaryTable },
    { name: "Relative Period Cohort Strip", description: "Compare returning and new contributors over bounded observation periods.", Demo: RelativePeriodCohortStrip },
    { name: "Segment Exclusion Chips", description: "Build a negative filter and see the remaining items update.", Demo: SegmentExclusionChips },
    { name: "Segment Join Mode", description: "Swap between intersection and union for two fixed filter rules.", Demo: SegmentJoinMode },
    { name: "Availability Segment Calendar", description: "Show weekday openings separately for morning and afternoon.", Demo: AvailabilitySegmentCalendar },
    { name: "Group Threshold Buckets", description: "Reveal which group sizes qualify under an adjustable minimum.", Demo: GroupThresholdBuckets },
    { name: "Group Taxonomy Breakdown", description: "Disclose subgroup counts while preserving the readable group totals.", Demo: GroupTaxonomyBreakdown },
    { name: "Allocation Remainder Inspector", description: "Separate reserved capacity from the portion still free to assign.", Demo: AllocationRemainderInspector },
  ],
};
