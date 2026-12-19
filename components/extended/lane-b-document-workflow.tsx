"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Select as VictorySelect, SelectItem } from "@/components/base/select/select";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const fieldClass = "min-h-9 min-w-0 max-w-full rounded-md border border-border-button-default bg-background-primary-default px-2 text-body-2-regular text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring";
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


export function ParagraphChangeDesk() {
  const [result, setResult] = useState<"pending" | "accept" | "reject">("pending");
  return <Surface eyebrow="Editing / change suggestion" title="Decide a replacement in context">
    <blockquote className="rounded-lg border-s-2 border-border-button-active bg-background-secondary-default p-3 text-body-2-regular">The homepage should launch on {result !== "accept" && <del className={result === "reject" ? "no-underline" : "text-text-destructive"}>October 3</del>}{result !== "reject" && <ins className={result === "accept" ? "no-underline" : "ms-1 bg-status-lime-background text-status-lime-text"}>October 10</ins>} after the mobile QA pass.</blockquote>
    <div className="flex flex-wrap gap-2">{result === "pending" ? <><Action onClick={() => setResult("accept")}>Accept replacement</Action><Action onClick={() => setResult("reject")}>Reject replacement</Action></> : <Action onClick={() => setResult("pending")}>Undo decision</Action>}</div>
    <Status>{result === "pending" ? "One suggested change, awaiting a decision." : result === "accept" ? "New date accepted." : "Original date kept."}</Status>
  </Surface>;
}

export function DocumentRedactionPreview() {
  const [review, setReview] = useState(true);
  const [contact, setContact] = useState(true);
  const [limit, setLimit] = useState(false);
  function mark(hidden: boolean, value: string) { return hidden ? "▧ [hidden]" : value; }
  return <Surface eyebrow="Documents / share preview" title="Preview a public excerpt" detail="Fixture only. Options affect this rendered preview, not stored documents.">
    <div className="flex flex-wrap gap-1.5"><Action pressed={review} onClick={() => setReview(!review)}>Hide reviewer</Action><Action pressed={contact} onClick={() => setContact(!contact)}>Hide contact</Action><Action pressed={limit} onClick={() => setLimit(!limit)}>Summary only</Action></div>
    <article className="space-y-1 rounded-lg bg-background-secondary-default p-3 text-body-2-regular"><p className="text-body-2-semibold">Design review summary</p><p>Mentoring flow is ready for a second pass.</p>{!limit && <><p>Reviewer: {mark(review, "Avery Perry")}</p><p>Contact: {mark(contact, "avery@example.test")}</p></>}</article>
    <Status>{limit ? "Only the summary is visible." : [review, contact].filter(Boolean).length + " fields hidden in this preview."}</Status>
  </Surface>;
}

export function VersionRestorePreview() {
  const versions = { "Today": "Next iteration validates keyboard shortcuts.", "Yesterday": "Validate shortcut defaults with the team.", "Monday": "Explore new shortcuts." };
  const [active, setActive] = useState("Today");
  const [picked, setPicked] = useState("Yesterday");
  const keys = Object.keys(versions);
  return <Surface eyebrow="Documents / revisions" title="Review before restoring a version">
    <Select label="Revision to inspect" options={keys} value={picked} onChange={setPicked}/>
    <div className="grid gap-2 sm:grid-cols-2">{[["Current (" + active + ")", active], ["Selected (" + picked + ")", picked]].map(([label, version]) => <figure key={label} className="rounded-lg bg-background-secondary-default p-2"><figcaption className={mutedClass}>{label}</figcaption><blockquote className="text-body-2-regular">{versions[version as keyof typeof versions]}</blockquote></figure>)}</div>
    <Action disabled={picked === active} onClick={() => setActive(picked)}>Restore selected</Action>
    <Status>{active} is the current text in this demo.</Status>
  </Surface>;
}

export function RequiredMetadataPublisher() {
  const [title, setTitle] = useState("Sprint summary");
  const [owner, setOwner] = useState("");
  const [category, setCategory] = useState("Choose category");
  const [published, setPublished] = useState("");
  const complete = Boolean(title.trim() && owner.trim() && category !== "Choose category");
  return <Surface eyebrow="Documents / publication" title="Fill required details before publishing">
    <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); if (complete) setPublished(title.trim() + " by " + owner.trim() + " · " + category); }}>
      <Input label="Title" size="small" className="min-w-0 motion-reduce:[&_*]:transition-none" isRequired maxLength={60} value={title} onChange={setTitle}/>
      <Input label="Owner" size="small" className="min-w-0 motion-reduce:[&_*]:transition-none" isRequired maxLength={60} value={owner} onChange={setOwner}/>
      <Select label="Category" value={category} onChange={setCategory} options={["Choose category", "Planning", "Research", "Release"]}/>
      <button type="submit" disabled={!complete} className={cx(fieldClass, "justify-self-start disabled:opacity-45")}>Publish in demo</button>
    </form>
    <Status>{published ? "Published locally: " + published : complete ? "Required fields complete." : "Title, owner, and category are required."}</Status>
  </Surface>;
}

export function DraftConflictMerge() {
  const [mine, setMine] = useState("Add a keyboard shortcuts section");
  const [decision, setDecision] = useState("Combine");
  const [saved, setSaved] = useState("");
  const theirs = "Document the mobile navigation state";
  const choice = decision === "Keep mine" ? mine.trim() : decision === "Keep theirs" ? theirs : [mine.trim(), theirs].filter(Boolean).join("; ");
  return <Surface eyebrow="Documents / editing conflict" title="Resolve concurrent field edits">
    <Input label="Your edit" size="small" className="min-w-0 motion-reduce:[&_*]:transition-none" maxLength={90} value={mine} onChange={setMine}/>
    <div className="rounded-md bg-background-secondary-default p-2 text-body-2-regular"><span className={mutedClass}>Other edit: </span>{theirs}</div>
    <Select label="Resolution" value={decision} options={["Combine", "Keep mine", "Keep theirs"]} onChange={setDecision}/>
    <Action disabled={!choice} onClick={() => setSaved(choice)}>Apply resolution</Action>
    <Status>{saved ? "Resolved field: " + saved : "Preview: " + (choice || "nothing")}</Status>
  </Surface>;
}

export function OutlineHierarchyNudger() {
  const sections = ["Summary", "Screens", "Motion", "Testing"];
  const [levels, setLevels] = useState([0, 0, 1, 0]);
  function change(index: number, delta: number) {
    const next = [...levels];
    next[index] += delta;
    for (let i = index + 1; i < next.length; i += 1) next[i] = Math.min(next[i], next[i - 1] + 1);
    setLevels(next);
  }
  return <Surface eyebrow="Documents / hierarchy" title="Nest sections without skipping levels">
    <ol className={listClass}>{sections.map((label, index) => <li className={rowClass} key={label}><span className="text-body-2-semibold" style={{ paddingInlineStart: levels[index] * 9 }}>{label} <span className={mutedClass}>L{levels[index] + 1}</span></span><div className="flex flex-wrap gap-1"><Action label={"Outdent " + label} disabled={levels[index] === 0} onClick={() => change(index, -1)}>Outdent</Action><Action label={"Indent " + label} disabled={!index || levels[index] >= 2 || levels[index] > levels[index - 1]} onClick={() => change(index, 1)}>Indent</Action></div></li>)}</ol>
    <Status>{levels.filter((level) => level === 0).length} top-level sections.</Status>
  </Surface>;
}

export function SnippetInsertComposer() {
  const templates = { "Key takeaway": "Key takeaway: ", "Open question": "Open question: ", "Next step": "Next step: " };
  const [draft, setDraft] = useState("");
  const [selection, setSelection] = useState("Key takeaway");
  const [prior, setPrior] = useState<string | null>(null);
  return <Surface eyebrow="Editing / reusable snippets" title="Insert a structured phrase">
    <Textarea label="Draft" rows={3} value={draft} onChange={(value) => { setDraft(value); setPrior(null); }} className="motion-reduce:[&_*]:transition-none"/>
    <div className="flex flex-wrap items-end gap-2"><Select label="Phrase" value={selection} onChange={setSelection} options={Object.keys(templates)}/>
    <Action onClick={() => { setPrior(draft); setDraft((draft ? draft + "\n" : "") + templates[selection as keyof typeof templates]); }}>Append phrase</Action><Action disabled={prior === null} onClick={() => { setDraft(prior ?? ""); setPrior(null); }}>Undo insert</Action></div>
    <Status>{draft ? draft.split("\n").length + " lines" : "Draft is empty."}</Status>
  </Surface>;
}

export function CitationHealthWorkbench() {
  const sections = ["Overview brief", "Interview notes", "Data sampling"];
  const options = ["Missing", "Needs review", "Verified"];
  const [status, setStatus] = useState(["Verified", "Needs review", "Missing"]);
  const [filter, setFilter] = useState(false);
  const partial = status.filter((value) => value !== "Verified").length;
  return <Surface eyebrow="Documents / verification" title="Track open citation work">
    <Action pressed={filter} onClick={() => setFilter(!filter)}>Unverified only</Action>
    <div className="grid gap-2">{sections.map((section, index) => !filter || status[index] !== "Verified" ? <Select key={section} label={section} options={options} value={status[index]} onChange={(next) => setStatus(status.map((value, i) => i === index ? next : value))}/> : null)}</div>
    <Status>{partial ? partial + " citations still unverified." : "All citations are verified."}</Status>
  </Surface>;
}

export function PackagePagePicker() {
  const pages = [{ name: "Executive brief", size: 1 }, { name: "Interview notes", size: 5 }, { name: "Design appendix", size: 4 }];
  const [selected, setSelected] = useState([true, false, false]);
  const [prepared, setPrepared] = useState(0);
  const count = pages.reduce((sum, page, index) => sum + (selected[index] ? page.size : 0), 0);
  return <Surface eyebrow="Documents / export scope" title="Prepare a partial document pack" detail="The cover brief is required; optional documents add their full page count.">
    <ul className={listClass}>{pages.map((page, index) => <li className={rowClass} key={page.name}><Checkbox size="sm" className="min-h-9 motion-reduce:[&_*]:animate-none" isSelected={selected[index]} isDisabled={index === 0} onChange={(checked) => { setSelected(selected.map((value, at) => at === index ? checked : value)); setPrepared(0); }}>{page.name}</Checkbox><span className={mutedClass}>{page.size} p.</span></li>)}</ul>
    <Action onClick={() => setPrepared(count)}>Prepare {count}-page pack</Action>
    <Status>{prepared ? "Export plan recorded for " + prepared + " pages; no file is created." : count + " pages in the selected pack."}</Status>
  </Surface>;
}

export function DocumentFreezeGate() {
  const [mode, setMode] = useState("Open");
  const [proposal, setProposal] = useState("Release overview ready for QA");
  const [snapshot, setSnapshot] = useState("");
  return <Surface eyebrow="Documents / edit lock" title="Freeze or reopen a review draft">
    <Input label="Review draft" size="small" className="min-w-0 motion-reduce:[&_*]:transition-none" isReadOnly={mode === "Frozen"} maxLength={100} value={proposal} onChange={setProposal}/>
    <div className="flex flex-wrap gap-2"><Action disabled={mode === "Frozen" || !proposal.trim()} onClick={() => { setMode("Frozen"); setSnapshot(proposal); }}>Freeze snapshot</Action><Action disabled={mode === "Open"} onClick={() => setMode("Open")}>Reopen edits</Action></div>
    <Status>{mode === "Frozen" ? "Frozen; editing is locked." : "Draft open for editing."}</Status>
    {snapshot && <p className="break-words rounded-lg bg-background-secondary-default p-2 text-body-2-regular">Last frozen snapshot: {snapshot}</p>}
  </Surface>;
}

export const LANE_B_DOCUMENT_WORKFLOW_SECTION: ExtendedSection = {
  id: "lane-b-document-workflow",
  title: "Document workflow",
  blurb: "Edit shared documents with review gates, structured metadata, and version choices.",
  file: "lane-b-document-workflow.tsx",
  entries: [
    { name: "Paragraph change desk", description: "Accept or reject an inline change suggestion and undo the decision.", Demo: ParagraphChangeDesk },
    { name: "Document redaction preview", description: "Toggle field-level hiding and excerpt scope before a local share preview.", Demo: DocumentRedactionPreview },
    { name: "Version restore preview", description: "Compare current text with a selected revision before restoring it.", Demo: VersionRestorePreview },
    { name: "Required metadata publisher", description: "Validate metadata and capture it in a local publication record.", Demo: RequiredMetadataPublisher },
    { name: "Draft conflict merge", description: "Combine two concurrent edits or retain just one before saving the field.", Demo: DraftConflictMerge },
    { name: "Outline hierarchy nudger", description: "Indent and outdent with level constraints and automatic descendant correction.", Demo: OutlineHierarchyNudger },
    { name: "Snippet insert composer", description: "Append a chosen structural phrase to a draft and undo the last insertion.", Demo: SnippetInsertComposer },
    { name: "Citation health workbench", description: "Update citation status and surface unresolved references.", Demo: CitationHealthWorkbench },
    { name: "Package page picker", description: "Compose an export plan while keeping the required cover document.", Demo: PackagePagePicker },
    { name: "Document freeze gate", description: "Freeze a read-only snapshot, reopen editing, and retain the last frozen value.", Demo: DocumentFreezeGate },
  ],
};
