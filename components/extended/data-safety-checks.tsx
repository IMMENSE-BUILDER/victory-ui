"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

function SafetyStage({ title, children }: { title: string; children: ReactNode }) {
  return <section aria-label={title} className="flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-body-2-regular text-text-secondary">{children}</section>;
}
function SafetyNotice({ children, blocked = false }: { children: ReactNode; blocked?: boolean }) {
  return <p role="status" className={cx("rounded-lg bg-background-secondary-default p-2 motion-safe:transition-colors motion-safe:duration-150", blocked && "text-text-error-primary")}>{children}</p>;
}

export function ReferenceDeletionFootprint() {
  const [destination, setDestination] = useState("");
  const [archived, setArchived] = useState(false);
  return <SafetyStage title="Reference deletion footprint">
    <p>Archive <strong className="text-body-2-semibold text-text-primary">Old depot</strong>. Two orders and one return still reference it.</p>
    <RadioGroup aria-label="Move dependent records to" value={destination} onChange={setDestination} isDisabled={archived}><Radio value="East depot">East depot</Radio><Radio value="West depot">West depot</Radio></RadioGroup>
    <Button size="small" className="self-start" disabled={!destination || archived} onClick={() => setArchived(true)}>Relink and archive sample</Button>
    <SafetyNotice blocked={!destination}>{archived ? `Old depot archived. All three links point to ${destination}.` : destination ? `Three links will move to ${destination}; no child rows will be removed.` : "Archiving is blocked until every dependent link has a replacement."}</SafetyNotice>
  </SafetyStage>;
}

export function QuarantineRemediationCard() {
  const [value, setValue] = useState("-4");
  const [released, setReleased] = useState(false);
  const valid = /^\d{1,3}$/.test(value);
  return <SafetyStage title="Quarantine remediation">
    <p>Quarantined row <bdi>Q-303</bdi> failed a nonnegative quantity check.</p>
    <Input label="Corrected quantity" value={value} onChange={setValue} isInvalid={!valid} isDisabled={released} inputDir="ltr" />
    <Button size="small" className="self-start" disabled={!valid || released} onClick={() => setReleased(true)}>Release to sample queue</Button>
    <SafetyNotice blocked={!valid}>{released ? `Row returned with quantity ${Number(value)}.` : valid ? "Correction passes; the row is still quarantined." : "Use a whole number between 0 and 999."}</SafetyNotice>
  </SafetyStage>;
}

export function ApprovedFieldProjection() {
  const [purpose, setPurpose] = useState("support");
  const support = ["Case ID", "Issue category"];
  const billing = ["Case ID", "Tax region", "Invoice reference"];
  const visible = purpose === "support" ? support : billing;
  return <SafetyStage title="Approved field projection">
    <RadioGroup aria-label="Data use purpose" value={purpose} onChange={setPurpose}><Radio value="support">Support summary</Radio><Radio value="billing">Billing trace</Radio></RadioGroup>
    <ul className="grid gap-1" aria-label="Fields forwarded">{visible.map((field) => <li className="border-b border-separator-border py-1" key={field}>{field}</li>)}</ul>
    <SafetyNotice>Allowed: {visible.length} fields. Contact text and internal notes are always excluded from this sample.</SafetyNotice>
  </SafetyStage>;
}

export function SmallCohortReleaseCheck() {
  const [threshold, setThreshold] = useState(5);
  const cohort = [{ region: "North", count: 14 }, { region: "Central", count: 6 }, { region: "South", count: 3 }];
  const watch = cohort.filter(({ count }) => count >= threshold);
  return <SafetyStage title="Small cohort release check">
    <RadioGroup aria-label="Minimum group size" value={String(threshold)} onChange={(next) => setThreshold(Number(next))}><Radio value="5">At least 5 records</Radio><Radio value="10">At least 10 records</Radio><Radio value="20">At least 20 records</Radio></RadioGroup>
    {watch.length > 0 && <ul className="grid gap-1">{watch.map(({ region, count }) => <li key={region} className="flex justify-between border-b border-separator-border py-1"><span>{region}</span><span>{count}</span></li>)}</ul>}
    <SafetyNotice>{watch.length ? `${watch.length} sample groups visible. The overall total is not shown.` : "No groups meet the release threshold."}</SafetyNotice>
  </SafetyStage>;
}

export function MigrationCompatibilityGate() {
  const [change, setChange] = useState("required");
  const cases: Record<string, { ledger: string; dashboard: string; allowed: boolean }> = {
    required: { ledger: "Blocked · still sends no region", dashboard: "Compatible", allowed: false },
    optional: { ledger: "Compatible", dashboard: "Compatible", allowed: true },
    remove: { ledger: "Compatible", dashboard: "Blocked · still reads the region", allowed: false },
  };
  const result = cases[change];
  return <SafetyStage title="Migration compatibility gate">
    <RadioGroup aria-label="Proposed migration" value={change} onChange={setChange}><Radio value="required">Require region</Radio><Radio value="optional">Add optional field</Radio><Radio value="remove">Remove region field</Radio></RadioGroup>
    <dl className="grid gap-1"><div className="flex justify-between gap-2"><dt>Ledger writer</dt><dd className="text-end">{result.ledger}</dd></div><div className="flex justify-between gap-2"><dt>Dashboard reader</dt><dd className="text-end">{result.dashboard}</dd></div></dl>
    <SafetyNotice blocked={!result.allowed}>{result.allowed ? "Both known consumers support this sample migration." : "Update the incompatible consumer before publishing."}</SafetyNotice>
  </SafetyStage>;
}

export function SampleRetentionEligibility() {
  const [age, setAge] = useState(30);
  const sample = [{ id: "A-07", age: 180, hold: true }, { id: "A-08", age: 57, hold: false }, { id: "A-09", age: 12, hold: false }];
  const eligible = sample.filter((record) => record.age >= age && !record.hold);
  return <SafetyStage title="Sample retention eligibility">
    <RadioGroup aria-label="Keep records for" value={String(age)} onChange={(next) => setAge(Number(next))}><Radio value="30">30 days</Radio><Radio value="90">90 days</Radio></RadioGroup>
    <ul className="grid gap-1">{sample.map((record) => <li key={record.id} className="flex justify-between gap-2 border-b border-separator-border py-1"><bdi>{record.id} · {record.age} days old</bdi><span>{record.hold ? "Preservation hold" : eligible.includes(record) ? "Eligible" : "Keep"}</span></li>)}</ul>
    <SafetyNotice>{eligible.length} eligible. This preview never deletes data.</SafetyNotice>
  </SafetyStage>;
}

export function RestoreScopeComparison() {
  const [shipping, setShipping] = useState(true);
  const [notes, setNotes] = useState(false);
  const [restored, setRestored] = useState(false);
  const values = [{ label: "Dispatch window", backup: "13:00", current: "15:00", checked: shipping, update: setShipping }, { label: "Handoff note", backup: "Gate 2", current: "Gate 3", checked: notes, update: setNotes }];
  return <SafetyStage title="Restore scope comparison">
    <ul className="grid gap-1">{values.map((field) => <li className="border-b border-separator-border py-1" key={field.label}><Checkbox isSelected={field.checked} onChange={field.update} isDisabled={restored}>{field.label}: {field.current} → {field.backup}</Checkbox></li>)}</ul>
    <Button size="small" className="self-start" disabled={restored || (!shipping && !notes)} onClick={() => setRestored(true)}>Restore selected fields</Button>
    <SafetyNotice>{restored ? `Sample now: ${shipping ? "13:00" : "15:00"} · ${notes ? "Gate 2" : "Gate 3"}.` : "Unselected fields keep their current values."}</SafetyNotice>
  </SafetyStage>;
}

export function RedactionScopeReadback() {
  const [mode, setMode] = useState("identifiers");
  const original = "Member 8395 applied on 2027-01-11. Pickup at Gate 3.";
  const projected = mode === "full" ? "Record withheld." : original.replace("8395", "[member ID removed]");
  return <SafetyStage title="Redaction scope readback">
    <RadioGroup aria-label="Sample redaction coverage" value={mode} onChange={setMode}><Radio value="identifiers">Remove member identifier</Radio><Radio value="full">Withhold the whole note</Radio></RadioGroup>
    <p className="rounded-xl bg-background-tertiary-default p-2 text-text-primary" aria-label="Resulting text">{projected}</p>
    <SafetyNotice>{mode === "full" ? "No record text remains." : "Pickup time context remains. This is not anonymous data."}</SafetyNotice>
  </SafetyStage>;
}

export function ScopedProcessingLimit() {
  const [limit, setLimit] = useState("12");
  const [enabled, setEnabled] = useState(false);
  const valid = /^\d{1,3}$/.test(limit);
  const count = 17;
  const permitted = valid && Number(limit) >= count;
  return <SafetyStage title="Scoped processing limit">
    <p>The proposed batch matches 17 records.</p>
    <Input label="Maximum allowed records" value={limit} onChange={(value) => { setLimit(value); setEnabled(false); }} inputDir="ltr" isInvalid={!!limit && !valid} />
    <Button size="small" className="self-start" disabled={!valid || enabled} onClick={() => setEnabled(true)}>Evaluate scope</Button>
    <SafetyNotice blocked={enabled && !permitted}>{!enabled ? "Run a preflight; no writes are performed." : permitted ? "Within limit: all 17 records may proceed." : "Scope blocked: refine the criteria. No partial application."}</SafetyNotice>
  </SafetyStage>;
}

export function DestinationClassificationGuard() {
  const [target, setTarget] = useState("external");
  const records = [{ field: "Order ID", tier: "public" }, { field: "Dispatch zone", tier: "internal" }, { field: "Partner agreement", tier: "restricted" }];
  const allowed = (tier: string) => tier === "public" || (target === "team" && tier === "internal");
  return <SafetyStage title="Destination classification guard">
    <RadioGroup aria-label="Sample destination" value={target} onChange={setTarget}><Radio value="external">Public handoff</Radio><Radio value="team">Internal team</Radio></RadioGroup>
    <ul className="grid gap-1">{records.map(({ field, tier }) => <li className="flex justify-between gap-2 border-b border-separator-border py-1" key={field}><span>{field}</span><span>{allowed(tier) ? "Included" : "Blocked"}</span></li>)}</ul>
    <SafetyNotice>Restricted fields cannot leave this sample workspace.</SafetyNotice>
  </SafetyStage>;
}

export function IndependentPurgeReview() {
  const [request, setRequest] = useState(false);
  const [independent, setIndependent] = useState(false);
  const [done, setDone] = useState(false);
  return <SafetyStage title="Independent purge review">
    <p>Demo only: removing 6 archived test records.</p>
    <Checkbox isSelected={request} onChange={(checked) => { setRequest(checked); if (!checked) setIndependent(false); }} isDisabled={done}>Requester reviewed the six record IDs</Checkbox>
    <Checkbox isSelected={independent} onChange={setIndependent} isDisabled={!request || done}>Independent reviewer approved (simulation)</Checkbox>
    <Button size="small" className="self-start" disabled={!request || !independent || done} onClick={() => setDone(true)}>Purge sample records</Button>
    <SafetyNotice>{done ? "Six synthetic records removed." : "Two explicit review steps are required. No external approvals are sent."}</SafetyNotice>
  </SafetyStage>;
}

export function DryRunFailureStopPolicy() {
  const [stop, setStop] = useState(true);
  const [executed, setExecuted] = useState(false);
  const stages = ["Read sample", "Validate references", "Plan updates"];
  return <SafetyStage title="Dry-run failure stop policy">
    <Checkbox isSelected={stop} onChange={(checked) => { setStop(checked); setExecuted(false); }}>Stop after first failure</Checkbox>
    <ol className="grid gap-1">{stages.map((stage, i) => <li className="flex justify-between gap-2 border-b border-separator-border py-1" key={stage}><span>{stage}</span><span>{!executed ? "Pending" : i === 0 ? "Pass" : i === 1 ? "Missing reference" : stop ? "Not attempted" : "Previewed"}</span></li>)}</ol>
    <Button size="small" className="self-start" onClick={() => setExecuted(true)} disabled={executed}>Run preview</Button>
    <SafetyNotice blocked={executed}>{executed ? "Sample completed with a validation failure. Nothing was written." : "Preview stages and see what gets skipped."}</SafetyNotice>
  </SafetyStage>;
}

export const DATA_SAFETY_CHECKS_SECTION: ExtendedSection = {
  id: "data-safety-checks", title: "Data safety checks", blurb: "Make scope, dependencies, and consequences visible before changing data.", file: "data-safety-checks.tsx",
  entries: [
    { name: "Reference Deletion Footprint", description: "Move child references before archiving their source.", Demo: ReferenceDeletionFootprint },
    { name: "Quarantine Remediation Card", description: "Correct an invalid record before releasing it from quarantine.", Demo: QuarantineRemediationCard },
    { name: "Approved Field Projection", description: "Show the allowed fields for each sample business purpose.", Demo: ApprovedFieldProjection },
    { name: "Small Cohort Release Check", description: "Suppress groups below a minimum count without showing a total.", Demo: SmallCohortReleaseCheck },
    { name: "Migration Compatibility Gate", description: "Check a proposed schema change against readers and writers.", Demo: MigrationCompatibilityGate },
    { name: "Sample Retention Eligibility", description: "Preview retention eligibility while honoring a preservation hold.", Demo: SampleRetentionEligibility },
    { name: "Restore Scope Comparison", description: "Restore chosen fields without replacing the entire record.", Demo: RestoreScopeComparison },
    { name: "Redaction Scope Readback", description: "Compare partial masking with withholding the entire sample note.", Demo: RedactionScopeReadback },
    { name: "Scoped Processing Limit", description: "Block an entire batch when more rows match than authorized.", Demo: ScopedProcessingLimit },
    { name: "Destination Classification Guard", description: "Preview which classified fields can follow a chosen destination.", Demo: DestinationClassificationGuard },
    { name: "Independent Purge Review", description: "Simulate independent approval before purging six test records.", Demo: IndependentPurgeReview },
    { name: "Dry-Run Failure Stop Policy", description: "Compare fail-fast and continue behavior without writing sample data.", Demo: DryRunFailureStopPolicy },
  ],
};
