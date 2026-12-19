"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Slider } from "@/components/base/slider/slider";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const sheet = "grid w-full min-w-0 gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3 text-start text-body-2-regular text-text-primary";
const bar = "flex flex-wrap items-center justify-between gap-2";
const tools = "flex flex-wrap items-center gap-1.5";
const tiny = "text-caption-1-regular text-text-secondary";
const quote = "min-w-0 rounded-lg bg-background-tertiary-default p-2 transition-colors duration-150 motion-reduce:transition-none";

function Readout({ children }: { children: ReactNode }) {
  return <p role="status" className={tiny}>{children}</p>;
}

export function ClaimPassageBinding() {
  const claim = "Guests need to RSVP by May 8.";
  const excerpts = ["Doors open at 9 a.m.", "Register no later than May 8.", "Seating is first come, first served."];
  const [sample, setSample] = useState(0);
  const [bound, setBound] = useState<number | null>(null);
  return <div className={sheet}>
    <p className="text-body-2-medium">{claim}</p>
    <blockquote className={quote}>{excerpts[sample]}</blockquote>
    <div className={bar}><span className={tiny}>Passage {sample + 1}/{excerpts.length}</span><div className={tools}>
      <Button size="xs" variant="secondary" onClick={() => setSample((sample + 1) % excerpts.length)}>Next passage</Button>
      <Button size="xs" disabled={sample === bound} onClick={() => setBound(sample)}>Attach passage</Button>
    </div></div>
    <Readout>{bound === null ? "No support attached." : "Linked passage " + (bound + 1) + ": " + (bound === 1 ? "matches deadline" : "does not mention the deadline") + "."}</Readout>
  </div>;
}

export function SourceCoverageToggles() {
  const [enabled, setEnabled] = useState(["Meeting notes", "Support summary"]);
  const sources = [
    { title: "Meeting notes", claims: ["Launch date", "Review owner"] },
    { title: "Support summary", claims: ["Rollout group", "Launch date"] },
    { title: "Release checklist", claims: ["Rollback plan"] },
  ];
  const claims = ["Launch date", "Review owner", "Rollout group", "Rollback plan"];
  const covered = new Set(sources.filter(source => enabled.includes(source.title)).flatMap(source => source.claims));
  return <div className={sheet}>
    <div role="group" aria-label="Evidence set" className={tools}>{sources.map(source => <Checkbox key={source.title} size="sm" isSelected={enabled.includes(source.title)} onChange={value => setEnabled(before => value ? [...before, source.title] : before.filter(name => name !== source.title))}>{source.title}</Checkbox>)}</div>
    <ul className="grid grid-cols-2 gap-1.5">{claims.map(claim => <li key={claim} className={quote}><span>{claim}</span><p className={tiny}>{covered.has(claim) ? "Supported" : "Needs source"}</p></li>)}</ul>
    <Readout>{covered.size}/4 claims supported by selected sources.</Readout>
  </div>;
}

export function StaleEvidenceFilter() {
  const [maxAge, setMaxAge] = useState(30);
  const sources = [{ title: "Updated schedule", age: 2 }, { title: "Ticket confirmation", age: 15 }, { title: "Draft announcement", age: 46 }];
  const fresh = sources.filter(source => source.age <= maxAge);
  return <div className={sheet}>
    <div className={bar}><p className="text-body-2-medium">Evidence age</p><span className={tiny}>At most {maxAge} days</span></div>
    <Slider thumbLabel="Maximum source age in days" value={maxAge} minValue={0} maxValue={60} step={5} onChange={setMaxAge} />
    <ul className="grid gap-1.5">{fresh.map(source => <li key={source.title} className={cx(quote, bar)}><span>{source.title}</span><span className={tiny}>{source.age}d</span></li>)}</ul>
    <Readout>{fresh.length === 0 ? "No source is fresh enough." : sources.length - fresh.length + " older sources excluded."}</Readout>
  </div>;
}

export function ContradictoryObservationReview() {
  const observations = [{ label: "Original note", statement: "Ends at 5:00 PM", updated: "May 2" }, { label: "Current agenda", statement: "Ends at 4:30 PM", updated: "May 6" }];
  const [resolution, setResolution] = useState<"agenda" | "hold" | null>(null);
  return <div className={sheet}>
    <div className="grid grid-cols-2 gap-2">{observations.map(item => <div key={item.label} className={quote}>
      <p className={tiny}>{item.label} · {item.updated}</p><p className="text-body-2-medium">{item.statement}</p>
    </div>)}</div>
    <p>The sources disagree on the end time.</p>
    <div className={tools}><Button size="xs" aria-pressed={resolution === "agenda"} onClick={() => setResolution("agenda")}>Use current agenda</Button>
      <Button size="xs" variant="secondary" aria-pressed={resolution === "hold"} onClick={() => setResolution("hold")}>Flag unresolved</Button></div>
    <Readout>{resolution === "agenda" ? "Supported answer: 4:30 PM (May 6 agenda)." : resolution === "hold" ? "Keep both observations; publish no time." : "Resolve the contradiction before using this claim."}</Readout>
  </div>;
}

export function ProvenanceGapTracker() {
  const rows = ["Original memo", "Page reference", "Reviewed date"];
  const [known, setKnown] = useState(["Original memo"]);
  const [flag, setFlag] = useState(false);
  return <div className={sheet}>
    <ul className="grid gap-1.5">{rows.map(label => <li key={label} className={bar}>
      <Checkbox size="sm" isSelected={known.includes(label)} onChange={value => { setKnown(previous => value ? [...previous, label] : previous.filter(item => item !== label)); setFlag(false); }}>{label}</Checkbox>
      <span className={tiny}>{known.includes(label) ? "Verified" : "Missing"}</span>
    </li>)}</ul>
    <div className={bar}><Readout>{known.length === rows.length ? "No provenance gaps." : flag ? "Flagged: " + rows.filter(row => !known.includes(row)).join(", ") + "." : rows.length - known.length + " missing fields."}</Readout>
      <Button size="xs" disabled={known.length === rows.length || flag} onClick={() => setFlag(true)}>Flag gaps</Button></div>
  </div>;
}

export function SourceCaptureComparison() {
  const fields = [
    { label: "Event title", first: "Research review", latest: "Research review" },
    { label: "Room", first: "Blue", latest: "Library" },
    { label: "Time", first: "14:00", latest: "14:30" },
  ];
  const [onlyDiffs, setOnlyDiffs] = useState(true);
  return <div className={sheet}>
    <Checkbox size="sm" isSelected={onlyDiffs} onChange={setOnlyDiffs}>Hide unchanged evidence</Checkbox>
    <table className="w-full border-collapse">
      <caption className="sr-only">Two captures of the same event page</caption>
      <thead className={tiny}><tr><th scope="col" className="text-start">Field</th><th scope="col" className="text-start">May 4</th><th scope="col" className="text-start">May 6</th></tr></thead>
      <tbody>{fields.filter(field => !onlyDiffs || field.first !== field.latest).map(field => <tr key={field.label} className="border-t border-separator-border">
        <th scope="row" className="py-1 text-start text-body-2-medium">{field.label}</th><td>{field.first}</td><td>{field.latest}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

export function EvidenceDependencyTrail() {
  const trail = [
    { name: "Summary claim", detail: "Eight sites took part in the pilot." },
    { name: "Site count calculation", detail: "8 distinct eligible site IDs after filtering empty rows." },
    { name: "Pilot sheet", detail: "Original data: Appendix B, rows 6–25." },
  ];
  const [active, setActive] = useState(0);
  return <div className={sheet}>
    <ol className="grid gap-1" aria-label="Evidence dependency path">
      {trail.map((node, index) => <li key={node.name} className={cx("border-s-2 ps-2 transition-colors duration-150 motion-reduce:transition-none", index === active ? "border-chart-1" : "border-separator-border")}>
        <Button size="xs" variant="ghost" aria-current={active === index ? "step" : undefined} onClick={() => setActive(index)}>{node.name}</Button>
      </li>)}
    </ol>
    <p role="status" className={quote}>{trail[active].detail}</p>
  </div>;
}

export function QuotedRangeVerifier() {
  const origin = "Five vendors submitted final bids by June 4.";
  const [selection, setSelection] = useState("by June 4");
  const [matched, setMatched] = useState<boolean | null>(null);
  const start = selection.trim() ? origin.indexOf(selection.trim()) : -1;
  return <form className={sheet} onSubmit={event => { event.preventDefault(); setMatched(start >= 0); }}>
    <blockquote className={quote}>{matched && start >= 0 ? <>{origin.slice(0, start)}<mark className="rounded-sm bg-background-primary-default text-text-primary underline">{selection.trim()}</mark>{origin.slice(start + selection.trim().length)}</> : origin}</blockquote>
    <Input label="Exact quote to verify" size="small" value={selection} onChange={value => { setSelection(value); setMatched(null); }} />
    <div className={bar}><Readout>{matched === null ? "Verify punctuation and wording." : matched ? "Exact match highlighted." : "No exact match in this source."}</Readout><Button type="submit" size="xs" disabled={!selection.trim()}>Find quote</Button></div>
  </form>;
}

export function EvidenceExcerptMask() {
  const [contact, setContact] = useState(true);
  const [id, setId] = useState(true);
  return <div className={sheet}>
    <p className="text-body-2-medium">Excerpt preview</p>
    <blockquote className={quote}>The pilot included three schools. Contact: <bdi>{contact ? "[masked]" : "editor@example.org"}</bdi>. Request: <bdi>{id ? "[masked]" : "Fixture 42"}</bdi>.</blockquote>
    <div className={tools} role="group" aria-label="Mask excerpt fields">
      <Checkbox size="sm" isSelected={contact} onChange={setContact}>Mask contact</Checkbox>
      <Checkbox size="sm" isSelected={id} onChange={setId}>Mask request ID</Checkbox>
    </div>
    <Readout>{Number(contact) + Number(id)} of 2 example fields masked.</Readout>
  </div>;
}

export function EvidencePacketComposer() {
  const claims = [{ name: "Report scope", link: "Intro, p. 2" }, { name: "Median response time", link: "Appendix, Fig. 3" }, { name: "Study caveat", link: "Methods, p. 6" }];
  const [picks, setPicks] = useState(["Report scope"]);
  const [packet, setPacket] = useState<typeof claims | null>(null);
  return <div className={sheet}>
    <div className="grid gap-1.5" role="group" aria-label="Items in support packet">{claims.map(item => <Checkbox key={item.name} size="sm" isSelected={picks.includes(item.name)} onChange={checked => { setPacket(null); setPicks(before => checked ? [...before, item.name] : before.filter(name => name !== item.name)); }}>{item.name}</Checkbox>)}</div>
    <Button size="xs" disabled={!picks.length} onClick={() => setPacket(claims.filter(item => picks.includes(item.name)))}>Assemble packet</Button>
    {packet && <div className={quote} aria-live="polite"><p className="text-body-2-medium">{packet.length} selected citations</p><ol className="list-decimal ps-4">{packet.map(item => <li key={item.name}>{item.name} · {item.link}</li>)}</ol></div>}
  </div>;
}

export const WORK_EVIDENCE_SECTION: ExtendedSection = {
  id: "work-evidence",
  title: "Model Evidence",
  blurb: "Check whether a model’s answer is supported, current, and safe to quote.",
  file: "work-evidence.tsx",
  entries: [
    { name: "Claim Passage Binding", description: "Pick supporting text and distinguish support from a nearby but unrelated excerpt.", Demo: ClaimPassageBinding },
    { name: "Source Coverage Toggles", description: "Measure which claims lose support when a source is omitted.", Demo: SourceCoverageToggles },
    { name: "Stale Evidence Filter", description: "Keep evidence inside a chosen freshness window.", Demo: StaleEvidenceFilter },
    { name: "Contradictory Observation Review", description: "Preserve conflicting observations while choosing a supported answer.", Demo: ContradictoryObservationReview },
    { name: "Provenance Gap Tracker", description: "Track incomplete source records without claiming they were verified.", Demo: ProvenanceGapTracker },
    { name: "Source Capture Comparison", description: "Compare fields from two dates and hide unaffected details.", Demo: SourceCaptureComparison },
    { name: "Evidence Dependency Trail", description: "Navigate from a final claim to its calculation and underlying record.", Demo: EvidenceDependencyTrail },
    { name: "Exact Quoted Range Verifier", description: "Find verbatim wording and highlight it in context.", Demo: QuotedRangeVerifier },
    { name: "Evidence Excerpt Mask", description: "Remove identifiable example fields from a visible excerpt.", Demo: EvidenceExcerptMask },
    { name: "Evidence Packet Composer", description: "Assemble an explicit set of support citations locally.", Demo: EvidencePacketComposer },
  ],
};
