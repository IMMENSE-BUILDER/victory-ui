"use client";

import { useEffect, useRef, useState } from "react";
import { RiArrowGoBackLine, RiArrowGoForwardLine, RiCheckboxCircleLine, RiCloudLine, RiErrorWarningLine, RiLoader4Line, RiPauseLine, RiPlayLine, RiRefreshLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const frame = "grid w-full min-w-0 gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const title = "text-body-2-semibold text-text-primary";
const caption = "text-caption-1-regular text-text-secondary";
const action = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring motion-reduce:transition-none disabled:opacity-50";
const inset = "rounded-lg bg-background-secondary-default p-2";
const ok = "text-caption-1-semibold text-state-success-text";

export function DraftResumeCard() {
  const [decision, setDecision] = useState<"pending" | "recovered" | "discarded">("pending");
  return (
    <div className={frame}>
      <div className="flex items-center gap-2">
        <RiArrowGoBackLine aria-hidden className="size-4 shrink-0 text-foreground-icon-secondary rtl:-scale-x-100" />
        <p className={title}>Unsaved session found</p>
      </div>
      <div className={inset} role="status">
        <p className={title}>{decision === "pending" ? "Outline · 3 edits" : decision === "recovered" ? "Outline restored" : "Started a blank session"}</p>
        <p className={caption}>{decision === "pending" ? "Saved locally before the tab closed." : "Only the sample session changed."}</p>
      </div>
      <div className="flex flex-wrap gap-1">
        {decision === "pending" ? <>
          <button className={action} type="button" onClick={() => setDecision("recovered")}>Restore draft</button>
          <button className={action} type="button" onClick={() => setDecision("discarded")}>Start blank</button>
        </> : <button className={action} type="button" onClick={() => setDecision("pending")}>Reset sample</button>}
      </div>
    </div>
  );
}

export function BatchRetryProgress() {
  const names = ["Thumbnails", "Cover image", "Captions"];
  const [recovered, setRecovered] = useState(false);
  const failed = recovered ? 0 : 1;
  return (
    <div className={frame}>
      <div className="flex items-center justify-between gap-1"><p className={title}>Upload results</p><span className={caption} role="status">{names.length - failed}/{names.length} uploaded</span></div>
      <ul className="divide-y divide-separator-border">
        {names.map((file, index) => {
          const problem = !recovered && index === 1;
          return <li key={file} className="flex items-center justify-between gap-1 py-1"><span className={caption}>{file}</span>
            <span className={cx("flex items-center gap-1", problem ? "text-caption-1-medium text-text-error-primary" : ok)}>{problem ? <RiErrorWarningLine aria-hidden className="size-4" /> : <RiCheckboxCircleLine aria-hidden className="size-4" />}{problem ? "Timed out" : "Uploaded"}</span></li>;
        })}
      </ul>
      <div className="flex gap-1"><button type="button" className={action} onClick={() => setRecovered(true)} disabled={!failed}><RiRefreshLine aria-hidden className="size-4" />Retry failed</button>
      {recovered && <button type="button" className={action} onClick={() => setRecovered(false)}>Reset</button>}</div>
    </div>
  );
}

export function SyncConflictDiff() {
  const [winner, setWinner] = useState<"local" | "remote" | null>(null);
  return (
    <div className={frame}>
      <p className={title}>Resolve a renamed file</p>
      <div className="grid grid-cols-2 gap-1">
        <div className={inset}><p className={caption}>This tab</p><p className={title}>Release notes</p></div>
        <div className={inset}><p className={caption}>Shared copy</p><p className={title}>Launch notes</p></div>
      </div>
      <p className={caption} role="status">{winner ? (winner === "local" ? "Kept Release notes." : "Kept Launch notes.") : "Both versions changed independently."}</p>
      <div className="flex flex-wrap gap-1">
        {winner ? <button type="button" className={action} onClick={() => setWinner(null)}>Reset</button> : <>
          <button type="button" className={action} onClick={() => setWinner("local")}>Keep this tab</button>
          <button type="button" className={action} onClick={() => setWinner("remote")}>Keep shared</button>
        </>}
      </div>
    </div>
  );
}

export function InlineChangeReceipt() {
  const [saved, setSaved] = useState(false);
  return (
    <div className={frame}>
      <p className={title}>Brief visibility</p>
      <dl className="grid grid-cols-2 gap-1">
        <div className={inset}><dt className={caption}>Before</dt><dd className={title}>Only me</dd></div>
        <div className={inset}><dt className={caption}>After</dt><dd className={title}>{saved ? "Review team" : "Not shared yet"}</dd></div>
      </dl>
      <div className="flex flex-wrap items-center gap-2"><button type="button" className={action} onClick={() => setSaved(!saved)}>{saved ? "Restore visibility" : "Share in sample"}</button>
      <span className={saved ? ok : caption} role="status">{saved ? "Visibility updated" : "Private"}</span></div>
    </div>
  );
}

export function DataFreshnessProbe() {
  const [state, setState] = useState<"old" | "refreshing" | "fresh">("old");
  useEffect(() => {
    if (state !== "refreshing") return;
    const timer = window.setTimeout(() => setState("fresh"), 680);
    return () => window.clearTimeout(timer);
  }, [state]);
  return (
    <div className={frame}>
      <div className="flex justify-between gap-2"><p className={title}>Report freshness</p><span className={caption}>Sample</span></div>
      <div className={cx(inset, "flex items-center gap-2")} role="status">
        {state === "refreshing" ? <RiLoader4Line className="size-5 animate-spin text-foreground-icon-secondary motion-reduce:animate-none" aria-hidden /> : state === "fresh" ? <RiCheckboxCircleLine className="size-5 text-state-success-text" aria-hidden /> : <RiErrorWarningLine className="size-5 text-foreground-icon-secondary" aria-hidden />}
        <span className={state === "fresh" ? ok : caption}>{state === "old" ? "Cached · 2 hours old" : state === "refreshing" ? "Refreshing sample data" : "Fresh · updated just now"}</span>
      </div>
      <button type="button" className={cx(action, "justify-self-start")} disabled={state === "refreshing"} onClick={() => setState("refreshing")}>Refresh report</button>
    </div>
  );
}

export function BackgroundJobPauseCard() {
  const [count, setCount] = useState(0);
  const [active, setActive] = useState(false);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!active || count >= 8) return;
    const timer = window.setTimeout(() => setCount((value) => value + 1), 420);
    return () => window.clearTimeout(timer);
  }, [active, count]);
  const done = count === 8;
  return (
    <div className={frame}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Build thumbnails</p><span className={caption}>{count} / 8</span></div>
      <div role="progressbar" aria-label="Thumbnails rendered" aria-valuemin={0} aria-valuemax={8} aria-valuenow={count} className="h-2 overflow-hidden rounded-full bg-background-tertiary-default">
        <div className="h-full rounded-full bg-chart-1 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: (count / 8 * 100) + "%" }} />
      </div>
      <div className="flex flex-wrap items-center gap-2"><button type="button" className={action} onClick={() => {
        if (done) { setCount(0); setStarted(false); setActive(false); } else { setStarted(true); setActive(!active); }
      }}>{active && !done ? <RiPauseLine aria-hidden className="size-4" /> : <RiPlayLine aria-hidden className="size-4" />}{done ? "Reset" : active ? "Pause" : started ? "Resume" : "Start"}</button>
      <span className={done ? ok : caption} role="status">{done ? "Preview ready" : active ? "Processing" : started ? "Paused" : "Demo ready"}</span></div>
    </div>
  );
}

export function ValidationFailureJump() {
  const [repaired, setRepaired] = useState(false);
  const fix = useRef<HTMLButtonElement>(null);
  return (
    <div className={frame}>
      <div className={cx(inset, "flex items-center justify-between gap-2")} role="status">
        <span className={repaired ? ok : title}>{repaired ? "No missing details" : "1 missing detail"}</span>
        {!repaired && <button type="button" className={action} onClick={() => fix.current?.focus()}>Go to issue</button>}
      </div>
      <ul className="grid gap-1">
        <li className={caption}>✓ Title present</li>
        <li className="flex items-center justify-between gap-1"><span className={caption}>{repaired ? "✓ Caption present" : "Image caption missing"}</span>
          <button type="button" ref={fix} className={action} onClick={() => setRepaired(!repaired)}>{repaired ? "Reset" : "Add sample caption"}</button></li>
      </ul>
    </div>
  );
}

export function PermissionPendingNotice() {
  const [state, setState] = useState<"none" | "pending" | "granted">("none");
  return (
    <div className={frame}>
      <p className={title}>Reviewer access</p>
      <p className={cx(inset, state === "granted" ? ok : caption)} role="status">{state === "none" ? "Only authors can open this sample." : state === "pending" ? "Request queued for a workspace owner." : "Owner approved access to the sample."}</p>
      <div className="flex flex-wrap gap-1">
        {state === "none" ? <button type="button" className={action} onClick={() => setState("pending")}>Request sample access</button> : state === "pending" ? <>
          <button type="button" className={action} onClick={() => setState("granted")}>Simulate approval</button>
          <button type="button" className={action} onClick={() => setState("none")}>Withdraw</button>
        </> : <button type="button" className={action} onClick={() => setState("none")}>Reset sample</button>}
      </div>
    </div>
  );
}

export function QueuedOfflineDelivery() {
  const [connected, setConnected] = useState(false);
  const [queued, setQueued] = useState(2);
  const [sent, setSent] = useState(0);
  const toggle = () => {
    if (!connected) { setSent(sent + queued); setQueued(0); }
    setConnected(!connected);
  };
  return (
    <div className={frame}>
      <div className="flex items-center justify-between gap-1"><p className={title}>Local outbox</p><span className={caption}>{connected ? "Simulator online" : "Simulator offline"}</span></div>
      <div className={cx(inset, "flex items-center gap-2")} role="status"><RiCloudLine aria-hidden className="size-5 shrink-0 text-foreground-icon-secondary" /><span className={caption}>{queued} queued · {sent} delivered in demo</span></div>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={action} onClick={toggle}>{connected ? "Simulate offline" : "Reconnect"}</button>
        <button type="button" className={action} onClick={() => connected ? setSent(sent + 1) : setQueued(queued + 1)}>Add sample item</button>
      </div>
    </div>
  );
}

export function UndoStepTrail() {
  const actions = ["Original draft", "Renamed section", "Reordered pages", "Added footnote"];
  const [point, setPoint] = useState(2);
  return (
    <div className={frame}>
      <div className="flex items-center gap-1"><p className={cx(title, "me-auto")}>Edit history</p>
        <button type="button" aria-label="Undo one edit" className={action} disabled={point === 0} onClick={() => setPoint(point - 1)}><RiArrowGoBackLine aria-hidden className="size-4 rtl:-scale-x-100" /></button>
        <button type="button" aria-label="Redo one edit" className={action} disabled={point === actions.length - 1} onClick={() => setPoint(point + 1)}><RiArrowGoForwardLine aria-hidden className="size-4 rtl:-scale-x-100" /></button>
      </div>
      <ol className="flex flex-wrap gap-1">
        {actions.map((step, index) => <li key={step} aria-current={index === point ? "step" : undefined} className={cx("rounded border px-1.5 py-0.5", caption, index < point ? "border-separator-border" : index === point ? "border-border-button-default bg-background-secondary-default text-text-primary" : "border-dashed border-border-button-default")}>{step}</li>)}
      </ol>
      <span className="sr-only" role="status">{actions[point]}</span>
    </div>
  );
}

export const RECOVERY_FEEDBACK_SECTION: ExtendedSection = {
  id: "recovery-feedback",
  title: "Recovery Feedback",
  blurb: "Explain what happened, what can be retried, and how to return to a safe state.",
  file: "recovery-feedback.tsx",
  entries: [
    { name: "Draft Resume Card", description: "Decide whether to recover a locally saved working session.", Demo: DraftResumeCard },
    { name: "Batch Retry Progress", description: "Retry only the failed rows after a partially successful upload.", Demo: BatchRetryProgress },
    { name: "Sync Conflict Diff", description: "Compare two independently changed names and choose the retained version.", Demo: SyncConflictDiff },
    { name: "Inline Change Receipt", description: "Confirm a visibility change with clear before and after values.", Demo: InlineChangeReceipt },
    { name: "Data Freshness Probe", description: "Distinguish cached data from a pending or completed refresh.", Demo: DataFreshnessProbe },
    { name: "Background Job Pause Card", description: "Pause and resume a simulated job without losing its completed work.", Demo: BackgroundJobPauseCard },
    { name: "Validation Failure Jump", description: "Move focus straight from the summary to the unresolved item.", Demo: ValidationFailureJump },
    { name: "Permission Pending Notice", description: "Distinguish a request from an approval and allow withdrawal.", Demo: PermissionPendingNotice },
    { name: "Queued Offline Delivery", description: "Show what will replay when a simulated connection returns.", Demo: QueuedOfflineDelivery },
    { name: "Undo Step Trail", description: "Track edits, undone changes and the exact next redo step.", Demo: UndoStepTrail },
  ],
};
