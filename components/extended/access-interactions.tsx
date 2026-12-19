"use client";

import { useEffect, useId, useRef, useState } from "react";
import { RiArrowDownSLine, RiArrowRightLine, RiArrowUpSLine, RiCheckLine, RiCloseLine, RiErrorWarningLine, RiInformationLine, RiPauseLine, RiPlayLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const shell = "grid w-full min-w-0 gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const title = "text-body-2-semibold text-text-primary";
const caption = "text-caption-1-regular text-text-secondary";
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring";
const button = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover motion-reduce:transition-none disabled:opacity-50";
const key = "rounded-sm border border-border-button-default bg-background-secondary-default px-1 text-caption-1-medium text-text-primary";

export function FocusReturnDialog() {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <div className={shell}>
      <div className="flex items-center justify-between gap-2">
        <p className={title}>Workspace legend</p>
        <button type="button" ref={trigger} className={cx(button, focus)} onClick={() => dialog.current?.showModal()}>Open legend</button>
      </div>
      <p className={caption}>Close with Escape or the button. Focus returns to the trigger.</p>
      <dialog ref={dialog} aria-labelledby={id} className="m-auto w-[calc(100%-2rem)] max-w-xs rounded-xl border border-border-button-default bg-background-primary-default p-4 text-text-primary shadow-dropdown backdrop:bg-background-full/70" onClose={() => trigger.current?.focus()}>
        <h3 id={id} className={title}>Workspace legend</h3>
        <p className={cx(caption, "my-2")}>A dotted underline marks an item still awaiting review. A check means it is ready.</p>
        <button autoFocus type="button" className={cx(button, focus)} onClick={() => dialog.current?.close()}><RiCloseLine aria-hidden className="size-4" />Close</button>
      </dialog>
    </div>
  );
}

export function SkipRegionLink() {
  const end = useRef<HTMLDivElement>(null);
  const id = useId();
  return (
    <div className={shell}>
      <a href={"#" + id} className={cx(button, focus, "justify-start justify-self-start")} onClick={(event) => { event.preventDefault(); end.current?.focus(); }}>Skip to preview<RiArrowRightLine aria-hidden className="size-4 rtl:-scale-x-100" /></a>
      <nav aria-label="Preview actions" className="flex flex-wrap gap-1 text-caption-1-medium text-text-secondary">
        <span className="rounded border border-border-button-default px-1">File</span><span className="rounded border border-border-button-default px-1">View</span><span className="rounded border border-border-button-default px-1">Help</span>
      </nav>
      <div ref={end} id={id} tabIndex={-1} className={cx("rounded-lg bg-background-secondary-default p-2 focus:outline-none focus:ring-2 focus:ring-border-focus-ring", title)}>Preview content</div>
    </div>
  );
}

export function RovingAlignmentToolbar() {
  const options = ["Start", "Center", "End"] as const;
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState(0);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const alignments = ["text-start", "text-center", "text-end"];
  return (
    <div className={shell}>
      <div role="toolbar" aria-label="Paragraph alignment" className="flex flex-wrap gap-1" onKeyDown={(event) => {
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const change = event.key === "ArrowLeft" ? (rtl ? 1 : -1) : event.key === "ArrowRight" ? (rtl ? -1 : 1) : 0;
        const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : change ? (tab + change + options.length) % options.length : -1;
        if (next >= 0) { event.preventDefault(); setTab(next); refs.current[next]?.focus(); }
      }}>
        {options.map((option, index) => <button key={option} type="button" ref={(node) => { refs.current[index] = node; }} tabIndex={tab === index ? 0 : -1} aria-pressed={selected === index} className={cx(button, focus, selected === index && "bg-background-secondary-default")} onClick={() => { setTab(index); setSelected(index); }}>{option}</button>)}
      </div>
      <p className={cx("rounded-md bg-background-secondary-default p-2", caption, alignments[selected])}>The selected alignment changes this line.</p>
      <p className={caption}><kbd className={key}>←</kbd> <kbd className={key}>→</kbd> Move focus; <kbd className={key}>Enter</kbd> apply.</p>
    </div>
  );
}

export function TranscriptCueReader() {
  const lines = [
    ["0:00", "Open the lesson workspace."],
    ["0:08", "Select the canvas in the sidebar."],
    ["0:15", "Use Preview to review the lesson."],
  ];
  const [cue, setCue] = useState(0);
  return (
    <figure className={shell}>
      <figcaption className={title}>Transcript · Lesson setup</figcaption>
      <ol className="grid gap-1">
        {lines.map(([time, text], index) => <li key={time}><button type="button" className={cx("flex w-full items-start gap-2 rounded-md px-1 py-1 text-start transition-colors hover:bg-background-secondary-hover motion-reduce:transition-none", focus, index === cue && "bg-background-secondary-default")} aria-current={index === cue ? "time" : undefined} onClick={() => setCue(index)}>
          <span className={cx(caption, "shrink-0 tabular-nums")}><bdi>{time}</bdi></span><span className={index === cue ? title : caption}>{text}</span>
        </button></li>)}
      </ol>
    </figure>
  );
}

export function PointerAlternativeReorder() {
  const [items, setItems] = useState(["Context", "Decision", "Evidence"]);
  const [message, setMessage] = useState("");
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const move = (index: number, offset: number) => {
    const item = items[index];
    const target = index + offset;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    setMessage(item + " moved to position " + (target + 1) + ".");
    requestAnimationFrame(() => triggers.current[item]?.focus());
  };
  return (
    <div className={shell}>
      <p className={title}>Reading order</p>
      <ol className="grid gap-1">
        {items.map((item, index) => <li key={item} className="flex items-center justify-between gap-1 rounded-md bg-background-secondary-default px-2 py-1">
          <span className={caption}>{index + 1}. {item}</span>
          <div className="flex gap-1">
            <button ref={(node) => { if (index > 0) triggers.current[item] = node; }} type="button" disabled={index === 0} className={cx(button, focus)} aria-label={"Move " + item + " up"} onClick={() => move(index, -1)}><RiArrowUpSLine className="size-4" aria-hidden /></button>
            <button ref={(node) => { if (index === 0) triggers.current[item] = node; }} type="button" disabled={index === items.length - 1} className={cx(button, focus)} aria-label={"Move " + item + " down"} onClick={() => move(index, 1)}><RiArrowDownSLine className="size-4" aria-hidden /></button>
          </div>
        </li>)}
      </ol>
      <span className="sr-only" role="status">{message}</span>
    </div>
  );
}

export function TimedNoticePausePanel() {
  const [seconds, setSeconds] = useState(12);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running || seconds === 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [running, seconds]);
  return (
    <div className={shell}>
      <div className="flex items-center justify-between gap-2">
        <span className={title}>Reading timer</span>
        <span className={cx(caption, "tabular-nums")} aria-hidden>{seconds}s</span>
      </div>
      <p className={caption} role="status">{seconds === 0 ? "Time elapsed. Content remains available." : running ? "Timer running. Pause whenever you need." : "Timer paused."}</p>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={cx(button, focus)} disabled={seconds === 0} onClick={() => setRunning(!running)}>{running && seconds > 0 ? <RiPauseLine className="size-4" aria-hidden /> : <RiPlayLine className="size-4" aria-hidden />}{running && seconds > 0 ? "Pause" : "Start"}</button>
        <button type="button" className={cx(button, focus)} onClick={() => { setSeconds(12); setRunning(false); }}>Reset</button>
      </div>
    </div>
  );
}

export function AccessibleReadingMarker() {
  const paragraphs = ["Read the request before opening the workspace.", "Confirm the correction in the current preview.", "Record the confirmed result next to the request."];
  const [line, setLine] = useState(0);
  return (
    <div className={shell}>
      <div className="flex items-center gap-1"><span className={cx(title, "me-auto")}>Guided reading</span>
        <button type="button" className={cx(button, focus)} disabled={!line} aria-label="Previous passage" onClick={() => setLine(line - 1)}>Prev</button>
        <button type="button" className={cx(button, focus)} disabled={line === paragraphs.length - 1} aria-label="Next passage" onClick={() => setLine(line + 1)}>Next</button>
      </div>
      <p aria-live="polite" className={cx("border-s-2 border-accent-600 bg-background-secondary-default px-2 py-1.5", caption)}><strong className={title}>{line + 1}. </strong>{paragraphs[line]}</p>
    </div>
  );
}

export function ExplicitConfirmationControl() {
  const [state, setState] = useState<"ready" | "confirm" | "done">("ready");
  const start = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  const cancel = () => { setState("ready"); requestAnimationFrame(() => start.current?.focus()); };
  return (
    <div className={shell} onKeyDown={(event) => { if (event.key === "Escape" && state === "confirm") { cancel(); event.stopPropagation(); } }}>
      <p className={title}>Clear a local sample note</p>
      <p className={caption} role="status">{state === "done" ? "Sample note cleared." : state === "confirm" ? "This clears only the note in this demo." : "A second press, not a long hold, confirms the change."}</p>
      <div className="flex flex-wrap gap-1">
        {state === "confirm" ? <>
          <button type="button" className={cx(button, focus)} onClick={cancel}>Cancel</button>
          <button type="button" ref={confirm} className={cx(button, focus, "border-border-error-default text-text-error-primary")} onClick={() => { setState("done"); requestAnimationFrame(() => start.current?.focus()); }}>Confirm clear</button>
        </> : <button ref={start} type="button" className={cx(button, focus)} onClick={() => { if (state === "done") setState("ready"); else { setState("confirm"); requestAnimationFrame(() => confirm.current?.focus()); } }}>{state === "done" ? "Reset sample" : "Clear sample"}</button>}
      </div>
    </div>
  );
}

export function LiveRegionAnnouncementLab() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const speak = (urgent: boolean) => {
    const n = version + 1;
    setVersion(n);
    setMessage(urgent ? "" : "Sample saved. Update " + n + ".");
    setError(urgent ? "Sample could not be saved. Update " + n + "." : "");
  };
  return (
    <div className={shell}>
      <div><p className={title}>Announcement priority</p><p className={caption}>Routine success waits; a blocking error interrupts.</p></div>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={cx(button, focus)} onClick={() => speak(false)}>Test success</button>
        <button type="button" className={cx(button, focus)} onClick={() => speak(true)}>Test error</button>
      </div>
      <div className="min-h-7 rounded-md bg-background-secondary-default p-1.5">
        {!message && !error && <p className={caption}>No announcement yet</p>}
        <p role="status" className={caption}>{message}</p>
        <p role="alert" className="text-caption-1-medium text-text-error-primary">{error}</p>
      </div>
    </div>
  );
}

export function NonColorStatusKey() {
  const [filtered, setFiltered] = useState(false);
  const conditions = [{ text: "Ready", icon: RiCheckLine }, { text: "Pending review", icon: RiInformationLine }, { text: "Needs action", icon: RiErrorWarningLine }];
  return (
    <div className={shell}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Status key</p><button type="button" className={cx(button, focus)} aria-pressed={filtered} onClick={() => setFiltered(!filtered)}>Needs action only</button></div>
      <ul className="flex flex-wrap gap-1" aria-label="Statuses">
        {conditions.filter(({ text }) => !filtered || text === "Needs action").map(({ text, icon: Icon }) =>
          <li key={text} className={cx("flex items-center gap-1 rounded-md border border-border-button-default px-1.5 py-1", caption)}><Icon aria-hidden className="size-4 shrink-0 text-foreground-icon-secondary" />{text}</li>
        )}
      </ul>
    </div>
  );
}

export const ACCESS_INTERACTIONS_SECTION: ExtendedSection = {
  id: "access-interactions",
  title: "Access Interactions",
  blurb: "Make orientation, focus, shortcuts, and status work without a pointer or color alone.",
  file: "access-interactions.tsx",
  entries: [
    { name: "Focus Return Dialog", description: "Native dialog with Escape handling and predictable trigger focus.", Demo: FocusReturnDialog },
    { name: "Skip Region Link", description: "Move focus directly past repeated navigation to the content.", Demo: SkipRegionLink },
    { name: "Roving Alignment Toolbar", description: "Move between editing actions with one tab stop and RTL arrows.", Demo: RovingAlignmentToolbar },
    { name: "Transcript Cue Reader", description: "Choose and identify a timestamped text alternative to media.", Demo: TranscriptCueReader },
    { name: "Pointer Alternative Reorder", description: "Reorder without dragging and hear the resulting position.", Demo: PointerAlternativeReorder },
    { name: "Timed Notice Pause Panel", description: "Start, pause, or reset timed work without hiding the text.", Demo: TimedNoticePausePanel },
    { name: "Accessible Reading Marker", description: "Move a text highlight through a short sequence of passages.", Demo: AccessibleReadingMarker },
    { name: "Explicit Confirmation Control", description: "Confirm a local destructive action without a timed gesture.", Demo: ExplicitConfirmationControl },
    { name: "Live Region Announcement Lab", description: "Preview polite completion and urgent errors with separate live regions.", Demo: LiveRegionAnnouncementLab },
    { name: "Non-Color Status Key", description: "Recognize urgent states by icon and text regardless of color.", Demo: NonColorStatusKey },
  ],
};
