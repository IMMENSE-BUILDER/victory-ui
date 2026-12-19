"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { RiArrowLeftLine, RiArrowRightLine, RiArrowDownSLine, RiCloseLine, RiExpandDiagonalLine, RiEyeLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const shell = "grid w-full min-w-0 gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const title = "text-body-2-semibold text-text-primary";
const caption = "text-caption-1-regular text-text-secondary";
const control = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring motion-reduce:transition-none disabled:opacity-50";
const surface = "rounded-lg bg-background-secondary-default px-2 py-1.5";
const motionTime = { duration: 0.18, ease: "easeOut" } as const;

export function ExpandingFootnote() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={shell}>
      <p className={title}>Approval takes one day<sup><button type="button" aria-controls={id} aria-expanded={open} className={cx(control, "ms-1 min-h-5 px-1")} onClick={() => setOpen(!open)}><span aria-label="Source footnote 1">1</span></button></sup></p>
      <div id={id} aria-hidden={!open} className={cx("grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="overflow-hidden"><p className={cx(caption, "border-s-2 border-separator-border py-1 ps-2")}>1. Measured across March requests. Weekend submissions start on Monday.</p></div>
      </div>
    </div>
  );
}

export function SnapshotWipeComparator() {
  const [clean, setClean] = useState(false);
  return (
    <div className={shell}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Spacing preview</p><button type="button" aria-pressed={clean} className={control} onClick={() => setClean(!clean)}>Show revised</button></div>
      <div className="relative overflow-hidden rounded-lg border border-border-button-default bg-background-secondary-default p-2" aria-hidden>
        <div className="flex h-14 items-center gap-1"><span className="size-6 shrink-0 rounded-sm bg-chart-2" /><div className="h-2 w-24 rounded-full bg-separator-border" /></div>
        <div className={cx("absolute inset-0 flex h-full items-center gap-3 bg-background-primary-default p-2 transition-[clip-path] duration-200 ease-out motion-reduce:transition-none", clean ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_100%_0_0)]")}>
          <span className="size-8 shrink-0 rounded-lg bg-chart-3" /><div className="grid w-24 gap-1"><span className="h-2 rounded-full bg-separator-border" /><span className="h-2 w-12 rounded-full bg-separator-border" /></div>
        </div>
      </div>
      <p className={caption} role="status">{clean ? "Revised · larger icon, more breathing room" : "Original · tight icon and title"}</p>
    </div>
  );
}

export function DirectionAwarePageSlide() {
  const screens = [
    ["Collect", "Capture one image, caption and permission."],
    ["Review", "Check fit and make one concrete correction."],
    ["Publish", "Keep the tested revision with the log."],
  ];
  const [step, setStep] = useState(0);
  const [vector, setVector] = useState(1);
  const advance = (delta: number, trigger: HTMLButtonElement) => {
    setVector(delta * (getComputedStyle(trigger).direction === "rtl" ? -1 : 1));
    setStep(step + delta);
  };
  return <MotionConfig reducedMotion="user">
    <div className={shell}>
      <div className="flex items-center gap-1">
        <p className={cx(caption, "me-auto")} role="status">Step {step + 1} of {screens.length}</p>
        <button type="button" className={control} aria-label="Previous walkthrough step" disabled={step === 0} onClick={(event) => advance(-1, event.currentTarget)}><RiArrowLeftLine className="size-4 rtl:-scale-x-100" aria-hidden /></button>
        <button type="button" className={control} aria-label="Next walkthrough step" disabled={step === screens.length - 1} onClick={(event) => advance(1, event.currentTarget)}><RiArrowRightLine className="size-4 rtl:-scale-x-100" aria-hidden /></button>
      </div>
      <div className="overflow-hidden">
        <AnimatePresence initial={false} mode="wait" custom={vector}>
          <motion.div key={step} custom={vector} initial={{ x: 18 * vector, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
            exit="exit" variants={{ exit: (direction: number) => ({ x: -18 * direction, opacity: 0 }) }} transition={motionTime} className={surface}>
            <p className={title}>{screens[step][0]}</p><p className={caption}>{screens[step][1]}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  </MotionConfig>;
}

export function ListInsertionMotion() {
  const [added, setAdded] = useState(0);
  const all = ["Source notes", "Revision log", "Mobile run", "Desktop run"];
  const items = [...all.slice(0, added)].reverse().concat("Original brief");
  return <MotionConfig reducedMotion="user">
    <div className={shell}>
      <div className="flex items-center gap-1"><p className={cx(title, "me-auto")}>Attachment stack</p><button type="button" className={control} disabled={added === all.length} onClick={() => setAdded(added + 1)}>Add sample</button><button type="button" className={control} disabled={!added} onClick={() => setAdded(0)}>Reset</button></div>
      <motion.ul layout className="grid gap-1" aria-label="Attachments">
        <AnimatePresence initial={false}>
          {items.map((item) => <motion.li key={item} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={motionTime} className={cx(surface, caption)}>{item}</motion.li>)}
        </AnimatePresence>
      </motion.ul>
      <span role="status" className="sr-only">{items.length} items in the attachment stack.</span>
    </div>
  </MotionConfig>;
}

export function DensityMorphPreview() {
  const [compact, setCompact] = useState(false);
  return <MotionConfig reducedMotion="user">
    <div className={shell}>
      <div className="flex justify-between gap-1"><p className={title}>Row density</p><button type="button" className={control} aria-pressed={compact} onClick={() => setCompact(!compact)}>Compact rows</button></div>
      <motion.ul layout className={cx("grid", compact ? "gap-1" : "gap-2")}>
        {["Research", "Outline", "Review"].map((line, index) => <motion.li layout key={line} transition={motionTime} className={cx("flex items-center justify-between gap-2 rounded-md bg-background-secondary-default px-2", compact ? "py-1" : "py-2")}>
          <span className={title}>{line}</span><span className={caption}>0{index + 1}</span>
        </motion.li>)}
      </motion.ul>
    </div>
  </MotionConfig>;
}

export function StaleIndicatorClear() {
  const [visible, setVisible] = useState(true);
  return <MotionConfig reducedMotion="user">
    <div className={shell}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Cached and live</p><button type="button" aria-pressed={!visible} className={control} onClick={() => setVisible(!visible)}>{visible ? "Hide stale" : "Show stale"}</button></div>
      <motion.ul layout className="flex flex-wrap gap-1">
        <AnimatePresence initial={false}>
          {visible && <motion.li layout className={cx(surface, caption)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={motionTime}>Last-week sample · stale</motion.li>}
          <motion.li layout className={cx(surface, title)} transition={motionTime}>Today · updated</motion.li>
        </AnimatePresence>
      </motion.ul>
    </div>
  </MotionConfig>;
}

export function ThumbnailExpansionPreview() {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return <MotionConfig reducedMotion="user">
    <motion.div layout className={shell}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Layout proof</p><button type="button" className={control} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>{expanded ? "Fold" : "Expand"}<RiExpandDiagonalLine aria-hidden className="size-4" /></button></div>
      <motion.div layout transition={motionTime} id={id} className={cx("relative overflow-hidden rounded-lg border border-border-button-default bg-background-secondary-default", expanded ? "h-28 w-full" : "h-10 w-16")}>
        <div role="img" aria-label="Diagram of a narrow side column beside a larger content column" className="absolute inset-2 grid grid-cols-[1fr_2fr] gap-1"><span className="rounded-sm bg-chart-2" /><span className="rounded-sm bg-chart-5" /></div>
      </motion.div>
    </motion.div>
  </MotionConfig>;
}

export function NotificationCountTick() {
  const [count, setCount] = useState(2);
  return <MotionConfig reducedMotion="user">
    <div className={shell}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Unread replies</p>
        <div className="grid size-8 place-items-center overflow-hidden rounded-full border border-border-button-default bg-background-secondary-default" aria-hidden>
          <AnimatePresence initial={false} mode="popLayout"><motion.span key={count} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={motionTime} className="text-body-2-semibold text-text-primary tabular-nums">{count}</motion.span></AnimatePresence>
        </div>
      </div>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={control} disabled={count >= 9} onClick={() => setCount(count + 1)}>Add sample reply</button>
        <button type="button" className={control} disabled={count === 0} onClick={() => setCount(count - 1)}>Read one</button>
      </div>
      <span role="status" className="sr-only">{count} unread replies</span>
    </div>
  </MotionConfig>;
}

export function InlineReviewPeek() {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <div className={cx(shell, "relative overflow-hidden")}>
      <div className="flex items-center justify-between gap-2"><div><p className={title}>Release note</p><p className={caption}>Ready to read</p></div><button type="button" aria-expanded={expanded} aria-controls={id} className={control} onClick={() => setExpanded(!expanded)}>{expanded ? <RiCloseLine aria-hidden className="size-4" /> : <RiEyeLine aria-hidden className="size-4" />}{expanded ? "Close" : "Peek"}</button></div>
      <div id={id} aria-hidden={!expanded} className={cx("grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none", expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden"><div className={surface}><p className={title}>Better keyboard navigation</p><p className={caption}>Arrow keys now move through segment labels in reading order.</p></div></div>
      </div>
    </div>
  );
}

export function PriorityResortTransition() {
  const items = [{ name: "Draft brief", level: 1 }, { name: "Close test gap", level: 3 }, { name: "Clean notes", level: 2 }];
  const [sorted, setSorted] = useState(false);
  return <MotionConfig reducedMotion="user">
    <div className={shell}>
      <div className="flex items-center justify-between gap-2"><p className={title}>Review queue</p>
        <button type="button" className={control} aria-pressed={sorted} onClick={() => setSorted(!sorted)}>Sort by priority<RiArrowDownSLine aria-hidden className="size-4" /></button>
      </div>
      <ul className="grid gap-1">
        {(sorted ? [...items].sort((a, b) => b.level - a.level) : items).map(({ name, level }) => <motion.li key={name} layout transition={motionTime} className={cx(surface, "flex items-center justify-between gap-1")}>
          <span className={title}>{name}</span><span className={caption}>P{4 - level}</span>
        </motion.li>)}
      </ul>
    </div>
  </MotionConfig>;
}

export const INTERFACE_TRANSITIONS_SECTION: ExtendedSection = {
  id: "interface-transitions",
  title: "Interface Transitions",
  blurb: "Keep spatial continuity while content reveals, reorders, and changes.",
  file: "interface-transitions.tsx",
  entries: [
    { name: "Expanding Footnote", description: "Reveal a source note inline without losing the sentence it qualifies.", Demo: ExpandingFootnote },
    { name: "Snapshot Wipe Comparator", description: "Compare original and revised spacing in the same viewport.", Demo: SnapshotWipeComparator },
    { name: "Direction-Aware Page Slide", description: "Show walkthrough movement with logical direction and reduced motion.", Demo: DirectionAwarePageSlide },
    { name: "List Insertion Motion", description: "Add items while existing ones retain their identity and position cues.", Demo: ListInsertionMotion },
    { name: "Density Morph Preview", description: "Switch row spacing without reloading or reordering the list.", Demo: DensityMorphPreview },
    { name: "Stale Indicator Clear", description: "Remove stale indicators without obscuring the current signal.", Demo: StaleIndicatorClear },
    { name: "Thumbnail Expansion Preview", description: "Expand a diagram in place rather than navigating away.", Demo: ThumbnailExpansionPreview },
    { name: "Notification Count Tick", description: "Give counter changes a visual cue and announce the settled count.", Demo: NotificationCountTick },
    { name: "Inline Review Peek", description: "Peek at a short release note while staying in its context.", Demo: InlineReviewPeek },
    { name: "Priority Resort Transition", description: "Reorder a live queue and preserve a visual track of each item.", Demo: PriorityResortTransition },
  ],
};
