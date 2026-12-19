"use client";

import { useId, useRef, useState } from "react";
import { RiArrowLeftLine, RiArrowRightLine, RiArrowDownSLine, RiArrowRightSLine, RiArrowGoBackLine, RiCheckLine, RiCloseLine, RiExternalLinkLine, RiFolder3Line, RiHistoryLine, RiHome4Line, RiPushpinLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const panel = "w-full min-w-0 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const label = "text-body-2-semibold text-text-primary";
const meta = "text-caption-1-regular text-text-secondary";
const action = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 ease-out hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring motion-reduce:transition-none disabled:opacity-50";
const link = "min-h-7 rounded-sm px-1 text-caption-1-semibold text-text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring";

export function CollapsedPathNavigator() {
  const [segments, setSegments] = useState(["Workspace", "Knowledge", "Handbook", "Editorial"]);
  const [open, setOpen] = useState(false);
  const disclosure = useRef<HTMLButtonElement>(null);
  const id = useId();
  const go = (index: number) => { setSegments((values) => values.slice(0, index + 1)); setOpen(false); };
  const hidden = segments.length > 3 ? segments.slice(1, -1) : [];
  return (
    <nav aria-label="Document path" className={panel} onKeyDown={(event) => {
      if (event.key === "Escape" && open) { setOpen(false); disclosure.current?.focus(); event.stopPropagation(); }
    }}>
      <ol className="flex flex-wrap items-center gap-1">
        {segments.length > 1 && <li><button type="button" className={link} onClick={() => go(0)}><RiHome4Line aria-hidden className="size-4" /><span className="sr-only">Workspace</span></button></li>}
        {hidden.length > 0 && <li><button ref={disclosure} type="button" className={action} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>…<span className="sr-only">Show hidden path levels</span></button></li>}
        {hidden.length === 0 && segments.slice(1, -1).map((segment, index) => <li key={segment}><button type="button" className={link} onClick={() => go(index + 1)}>{segment}</button></li>)}
        <li aria-current="location" className={label}>{segments[segments.length - 1]}</li>
      </ol>
      {hidden.length > 0 && <ul id={id} hidden={!open} className="mt-2 grid gap-1 border-t border-separator-border pt-2">
        {hidden.map((segment, index) => <li key={segment}><button type="button" className={link} onClick={() => go(index + 1)}>{segment}</button></li>)}
      </ul>}
      {segments.length < 4 && <button type="button" className={link} onClick={() => setSegments(["Workspace", "Knowledge", "Handbook", "Editorial"])}>Reset path</button>}
    </nav>
  );
}

export function BrowserHistoryControls() {
  const root = ["Journal", "March", "March 12"];
  const [position, setPosition] = useState(1);
  return (
    <div className={cx(panel, "grid gap-2")}>
      <div className="flex items-center gap-1">
        <button type="button" className={action} aria-label="Previous history entry" disabled={position === 0} onClick={() => setPosition((value) => value - 1)}><RiArrowLeftLine aria-hidden className="size-4 rtl:-scale-x-100" /></button>
        <button type="button" className={action} aria-label="Next history entry" disabled={position === root.length - 1} onClick={() => setPosition((value) => value + 1)}><RiArrowRightLine aria-hidden className="size-4 rtl:-scale-x-100" /></button>
        <span className={cx(meta, "ms-auto")}>{position + 1} / {root.length}</span>
      </div>
      <div className="flex items-center gap-2 rounded-lg bg-background-secondary-default p-2" aria-live="polite">
        <RiHistoryLine className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
        <span className={label}>{root[position]}</span>
      </div>
    </div>
  );
}

export function DocumentSectionRail() {
  const nodes = [
    ["Overview", "The guide gives every editor one release checklist."],
    ["Content", "Check naming, transcripts and the fallback title."],
    ["Handoff", "Leave the approver a link to the tested revision."],
  ];
  const [active, setActive] = useState(0);
  return (
    <div className={cx(panel, "grid grid-cols-[auto_minmax(0,1fr)] gap-2")}>
      <nav aria-label="Guide sections" className="grid content-start gap-1 border-s border-separator-border">
        {nodes.map(([title], index) => (
          <button key={title} type="button" className={cx(link, "ms-1 text-start", index === active && "border-s-2 border-accent-600 bg-background-secondary-default")} aria-current={index === active ? "location" : undefined} onClick={() => setActive(index)}>{title}</button>
        ))}
      </nav>
      <div aria-live="polite" className="rounded-lg bg-background-secondary-default p-2"><p className={label}>{nodes[active][0]}</p><p className={meta}>{nodes[active][1]}</p></div>
    </div>
  );
}

export function SearchResultJumpRail() {
  const entries = ["Export profile", "Export archive", "Export history"];
  const [match, setMatch] = useState(0);
  const advance = (delta: number) => setMatch((index) => (entries.length + index + delta) % entries.length);
  return (
    <div className={cx(panel, "grid gap-2")}>
      <div className="flex flex-wrap items-center gap-1">
        <span className={cx(meta, "me-auto")} role="status">Match {match + 1} of {entries.length}</span>
        <button type="button" aria-label="Previous match" className={action} onClick={() => advance(-1)}><RiArrowLeftLine aria-hidden className="size-4 rtl:-scale-x-100" /></button>
        <button type="button" aria-label="Next match" className={action} onClick={() => advance(1)}><RiArrowRightLine aria-hidden className="size-4 rtl:-scale-x-100" /></button>
      </div>
      <ol className="grid gap-1">
        {entries.map((entry, index) => <li key={entry} aria-current={index === match ? "location" : undefined} className={cx("rounded-md px-2 py-1", meta, index === match && "bg-background-secondary-default ring-1 ring-border-button-default text-text-primary")}>{entry}</li>)}
      </ol>
    </div>
  );
}

export function CloseableDocumentStrip() {
  const [docs, setDocs] = useState(["Outline", "Research", "First draft"]);
  const [active, setActive] = useState("Research");
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const restore = useRef<HTMLButtonElement>(null);
  const close = (target: string) => {
    const index = docs.indexOf(target);
    const next = docs.filter((doc) => doc !== target);
    const fallback = next[Math.min(index, next.length - 1)];
    setDocs(next);
    if (active === target) setActive(fallback ?? "");
    if (fallback) triggers.current[fallback]?.focus();
    else restore.current?.focus();
  };
  const reset = () => { setDocs(["Outline", "Research", "First draft"]); setActive("Research"); };
  return (
    <div className={cx(panel, "grid gap-2")}>
      <nav className="flex flex-wrap gap-1" aria-label="Open documents">
        {docs.map((doc) => <div key={doc} className={cx("inline-flex items-center rounded-lg border border-border-button-default", doc === active && "bg-background-secondary-default")}>
          <button ref={(node) => { triggers.current[doc] = node; }} type="button" aria-current={doc === active ? "page" : undefined} className={link} onClick={() => setActive(doc)}>{doc}</button>
          <button type="button" aria-label={"Close " + doc} className={link} onClick={() => close(doc)}><RiCloseLine className="size-4" aria-hidden /></button>
        </div>)}
      </nav>
      <div className="flex items-center justify-between gap-1"><span role="status" className={meta}>{active || "No documents open"}</span><button ref={restore} type="button" className={action} onClick={reset}>Restore</button></div>
    </div>
  );
}

export function NestedDestinationDrawer() {
  const [folder, setFolder] = useState(false);
  const [destination, setDestination] = useState("Reading room");
  const subnav = useRef<HTMLButtonElement>(null);
  const folderTrigger = useRef<HTMLButtonElement>(null);
  const group = useId();
  return (
    <nav aria-label="Shelf locations" className={cx(panel, "grid gap-2")}>
      <button ref={folderTrigger} type="button" className={cx(action, "justify-start")} aria-expanded={folder} aria-controls={group}
        onClick={() => { setFolder((value) => !value); if (!folder) requestAnimationFrame(() => subnav.current?.focus()); }}>
        <RiFolder3Line className="size-4" aria-hidden /> Archive
        <RiArrowDownSLine className={cx("ms-auto size-4 transition-transform duration-150 motion-reduce:transition-none", folder && "rotate-180")} aria-hidden />
      </button>
      <div id={group} hidden={!folder} onKeyDown={(event) => {
        if (event.key === "Escape") { setFolder(false); folderTrigger.current?.focus(); event.stopPropagation(); }
      }} className="space-y-1 border-s-2 border-separator-border ps-2">
        <button ref={subnav} type="button" className={link} onClick={() => setDestination("2025 archive")}>2025</button>
        <button type="button" className={link} onClick={() => setDestination("2026 archive")}>2026</button>
      </div>
      <p className={cx(meta, "rounded-md bg-background-secondary-default p-2")} role="status">You are in: {destination}</p>
    </nav>
  );
}

export function PinnedLocationShelf() {
  const [pinned, setPinned] = useState(["Studio"]);
  const [place, setPlace] = useState("Studio");
  const locations = ["Studio", "Press kit", "Archive"];
  const toggle = (value: string) => setPinned((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  return (
    <div className={cx(panel, "grid gap-2")}>
      <nav aria-label="Pinned destinations" className="flex flex-wrap gap-1">
        {pinned.length > 0 ? pinned.map((item) => <button key={item} type="button" className={action} aria-current={place === item ? "page" : undefined} onClick={() => setPlace(item)}>{item}</button>) : <p className={meta}>Nothing pinned</p>}
      </nav>
      <ul className="border-t border-separator-border pt-1">
        {locations.map((item) => <li key={item} className="flex items-center justify-between gap-2"><button className={link} type="button" onClick={() => setPlace(item)}>{item}</button>
          <button type="button" className={action} aria-label={"Pin " + item} aria-pressed={pinned.includes(item)} onClick={() => toggle(item)}><RiPushpinLine aria-hidden className="size-4" />{pinned.includes(item) && <RiCheckLine aria-hidden className="size-3" />}</button></li>)}
      </ul>
      <p role="status" className={meta}>Current location: {place}</p>
    </div>
  );
}

export function NeighborArticleNavigation() {
  const pages = ["Usage", "Shortcuts", "Troubleshooting"];
  const [page, setPage] = useState(1);
  return (
    <nav aria-label="Adjacent articles" className={cx(panel, "grid gap-2")}>
      <p className={label} role="status">{pages[page]}</p>
      <div className="grid grid-cols-2 gap-1">
        <button type="button" className={cx(action, "justify-start text-start")} disabled={page === 0} onClick={() => setPage(page - 1)}><RiArrowLeftLine className="size-3.5 shrink-0 rtl:-scale-x-100" aria-hidden /><span>{pages[page - 1] ?? "First article"}</span></button>
        <button type="button" className={cx(action, "justify-end text-end")} disabled={page === pages.length - 1} onClick={() => setPage(page + 1)}><span>{pages[page + 1] ?? "Last article"}</span><RiArrowRightLine className="size-3.5 shrink-0 rtl:-scale-x-100" aria-hidden /></button>
      </div>
    </nav>
  );
}

export function ExternalDestinationNotice() {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <div className={cx(panel, "grid gap-2")}>
      <div className="flex items-center justify-between gap-2">
        <div><p className={label}>Platform documentation</p><p className={meta}>External destination</p></div>
        <button type="button" className={action} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>{expanded ? "Hide" : "Preview"}<RiExternalLinkLine className="size-4" aria-hidden /></button>
      </div>
      <div id={id} hidden={!expanded} className="rounded-lg bg-background-secondary-default p-2">
        <bdi className={label}>developer.mozilla.org</bdi>
        <p className={meta}>Opens in a new tab. This page stays open.</p>
        <a className={cx(link, "inline-flex items-center")} href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">Open MDN</a>
      </div>
    </div>
  );
}

export function LocationUndoBanner() {
  const [destination, setDestination] = useState("My workspace");
  const [previous, setPrevious] = useState<string | null>(null);
  const go = () => { setPrevious(destination); setDestination(destination === "My workspace" ? "Team workspace" : "My workspace"); };
  const undo = () => { if (previous) setDestination(previous); setPrevious(null); };
  return (
    <div className={cx(panel, "grid gap-2")}>
      <div className="flex items-center justify-between gap-2">
        <span className={label}>{destination}</span>
        <button type="button" className={action} onClick={go}>Switch<RiArrowRightSLine className="size-4 rtl:-scale-x-100" aria-hidden /></button>
      </div>
      <div className="flex min-h-10 items-center justify-between gap-2 rounded-lg bg-background-secondary-default px-2">
        <span className={meta} role="status">{previous ? "Switched from " + previous : "No pending location change"}</span>
        {previous && <button type="button" className={action} onClick={undo}><RiArrowGoBackLine className="size-4 rtl:-scale-x-100" aria-hidden />Undo</button>}
      </div>
    </div>
  );
}

export const NAV_PATTERNS_SECTION: ExtendedSection = {
  id: "nav-patterns",
  title: "Navigation Patterns",
  blurb: "Make destinations, context, and return paths easy to see.",
  file: "nav-patterns.tsx",
  entries: [
    { name: "Collapsed Path Navigator", description: "Reveal hidden ancestors without widening the breadcrumb.", Demo: CollapsedPathNavigator },
    { name: "Browser History Controls", description: "Move backward and forward through a bounded local history.", Demo: BrowserHistoryControls },
    { name: "Document Section Rail", description: "Keep an article's current section visible beside the content.", Demo: DocumentSectionRail },
    { name: "Search Result Jump Rail", description: "Cycle through highlights and announce the current match.", Demo: SearchResultJumpRail },
    { name: "Closeable Document Strip", description: "Close documents and refocus the closest remaining tab.", Demo: CloseableDocumentStrip },
    { name: "Nested Destination Drawer", description: "Disclose nested archive destinations and return focus on Escape.", Demo: NestedDestinationDrawer },
    { name: "Pinned Location Shelf", description: "Pin preferred destinations without hiding the full list.", Demo: PinnedLocationShelf },
    { name: "Neighbor Article Navigation", description: "Show meaningful labels for neighboring articles and bound endpoints.", Demo: NeighborArticleNavigation },
    { name: "External Destination Notice", description: "Disclose the destination host and tab behavior before leaving.", Demo: ExternalDestinationNotice },
    { name: "Location Undo Banner", description: "Reverse an accidental workspace switch without retracing menus.", Demo: LocationUndoBanner },
  ],
};
