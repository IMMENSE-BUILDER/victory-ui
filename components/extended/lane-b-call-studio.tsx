"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Select as VictorySelect, SelectItem } from "@/components/base/select/select";
import { Slider } from "@/components/base/slider/slider";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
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

export function SpeakerFloorQueue() {
  const [queue, setQueue] = useState(["Tess", "Andre"]);
  const [current, setCurrent] = useState("");
  const [guest, setGuest] = useState("Kaya");
  const available = ["Tess", "Andre", "Kaya", "Bo"];
  return <Surface eyebrow="Call / facilitation" title="Pass the floor to the next speaker">
    <div className="flex flex-wrap items-end gap-2"><Select label="Participant" options={available} value={guest} onChange={setGuest}/><Action disabled={queue.includes(guest) || current === guest} onClick={() => setQueue([...queue, guest])}>Raise hand</Action><Action disabled={!queue.length} onClick={() => { setCurrent(queue[0]); setQueue(queue.slice(1)); }}>Give next turn</Action><Action disabled={!current} onClick={() => setCurrent("")}>End turn</Action></div>
    <ol className={listClass}>{queue.map((name) => <li key={name} className={rowClass}><span className="text-body-2-regular">{name}</span><Action label={"Lower " + name + "'s hand"} onClick={() => setQueue(queue.filter((value) => value !== name))}>Lower</Action></li>)}</ol>
    <Status>{current ? current + " has the floor." : "No active speaker."} {queue.length} waiting.</Status>
  </Surface>;
}

export function BreakoutRoomAllocator() {
  const people = ["Asha", "Mina", "Ruth", "Bryn", "Jo"];
  const [rooms, setRooms] = useState(["Room A", "Room A", "Room B", "Unassigned", "Unassigned"]);
  const totals = ["Room A", "Room B"].map((room) => rooms.filter((value) => room === value).length);
  const [open, setOpen] = useState(false);
  const canOpen = !rooms.includes("Unassigned") && !totals.some((count) => count > 3 || count === 0);
  return <Surface eyebrow="Call / breakout" title="Seat participants within capacity" detail="Two rooms, at most three people each. Everyone needs a room.">
    <div className="grid grid-cols-2 gap-2">{people.map((person, index) => <Select key={person} label={person} options={["Room A", "Room B", "Unassigned"]} value={rooms[index]} onChange={(room) => { setOpen(false); setRooms(rooms.map((current, i) => i === index ? room : current)); }}/>)}</div>
    <Action disabled={!canOpen || open} onClick={() => setOpen(true)}>{open ? "Rooms open" : "Open rooms in demo"}</Action>
    <Status>A: {totals[0]}/3 · B: {totals[1]}/3{open ? " · Rooms open" : !canOpen ? " · Check assignments" : " · Ready"}</Status>
  </Surface>;
}

export function CaptionPhraseNavigator() {
  const lines = [{ at: "00:23", text: "We agreed to validate keyboard shortcuts." }, { at: "01:16", text: "Open issue: discoverability on mobile." }, { at: "02:14", text: "Mina will bring screenshots on Thursday." }];
  const [query, setQuery] = useState("");
  const [anchor, setAnchor] = useState("");
  const visible = lines.filter(({ text }) => text.toLowerCase().includes(query.trim().toLowerCase()));
  return <Surface eyebrow="Call / transcript" title="Find and cue a caption line" detail="A local transcript sample; no meeting audio is loaded.">
    <Input label="Find words" size="small" className="min-w-0 motion-reduce:[&_*]:transition-none" type="search" value={query} onChange={setQuery}/>
    <ol className={listClass}>{visible.map((line) => <li key={line.at} className={rowClass}><span className="text-body-2-regular">{line.text}</span><Action pressed={anchor === line.at} label={"Cue caption at " + line.at} onClick={() => setAnchor(line.at)}>{line.at}</Action></li>)}</ol>
    <Status>{visible.length} matching lines. {anchor && "Cue: " + anchor + "."}</Status>
  </Surface>;
}

export function CallLobbyAdmission() {
  const names = ["Brett / verified", "Guest 36 / name unverified", "Nikhil / verified"];
  const [guests, setGuests] = useState(["Waiting", "Waiting", "Waiting"]);
  const [policy, setPolicy] = useState(true);
  function set(index: number, label: string) { setGuests(guests.map((old, at) => at === index ? label : old)); }
  return <Surface eyebrow="Call / entry" title="Review arrivals before admission">
    <Action pressed={policy} onClick={() => setPolicy(!policy)}>Require verified names</Action>
    <ul className={listClass}>{names.map((name, index) => <li className={rowClass} key={name}><div><p className="text-body-2-semibold">{name}</p><p className={mutedClass}>{guests[index]}</p></div>{guests[index] === "Waiting" ? <div className="flex gap-1"><Action label={"Admit " + name} disabled={policy && index === 1} onClick={() => set(index, "Admitted")}>Admit</Action><Action label={"Decline " + name} onClick={() => set(index, "Declined")}>Decline</Action></div> : <Action label={"Reset " + name} onClick={() => set(index, "Waiting")}>Reset</Action>}</li>)}</ul>
    <Status>{guests.filter((guest) => guest === "Waiting").length} waiting in this simulated room.</Status>
  </Surface>;
}

export function ShareSurfaceCheck() {
  const options = ["This tab", "Application window", "Entire screen"];
  const [surface, setSurface] = useState(options[0]);
  const [ack, setAck] = useState(false);
  const [live, setLive] = useState("");
  return <Surface eyebrow="Call / screen preview" title="Review the surface before sharing" detail="No screen capture or permissions are requested.">
    <Select label="Share source" options={options} onChange={(value) => { setSurface(value); setAck(false); }} value={surface}/>
    {surface === "Entire screen" && <Checkbox size="sm" className="min-h-9 motion-reduce:[&_*]:animate-none" isSelected={ack} onChange={setAck}>I checked for private notifications</Checkbox>}
    <div className="flex gap-2"><Action disabled={Boolean(live) || (surface === "Entire screen" && !ack)} onClick={() => setLive(surface)}>Simulate sharing</Action><Action disabled={!live} onClick={() => setLive("")}>Stop</Action></div>
    <Status>{live ? "Demo indicator: " + live + " selected." : "Demo indicator: off."}</Status>
  </Surface>;
}

export function CallRecapActionExtractor() {
  const prompts = ["Asha will send the prototype", "Designer roster is stable", "Mina will confirm scope", "QA meets Thursday"];
  const [marked, setMarked] = useState<number[]>([0]);
  const [compiled, setCompiled] = useState<string[]>([]);
  return <Surface eyebrow="Call / follow-through" title="Pull action items into the recap">
    <fieldset className="space-y-1"><legend className="sr-only">Choose notes that require action</legend>{prompts.map((prompt, index) => <Checkbox key={prompt} size="sm" className="flex min-h-9 rounded bg-background-secondary-default px-2 motion-reduce:[&_*]:animate-none" isSelected={marked.includes(index)} onChange={(checked) => setMarked(checked ? [...marked, index] : marked.filter((at) => at !== index))}>{prompt}</Checkbox>)}</fieldset>
    <Action disabled={!marked.length} onClick={() => setCompiled(prompts.filter((_, index) => marked.includes(index)))}>Save action list</Action>
    {compiled.length > 0 && <ul className="list-inside list-disc text-body-2-regular">{compiled.map((item) => <li key={item}>{item}</li>)}</ul>}
    <Status>{compiled.length ? compiled.length + " saved to local recap." : "Recap has no action items yet."}</Status>
  </Surface>;
}

export function CallbackRoutingStack() {
  const [queue, setQueue] = useState([{ name: "Enterprise review", urgency: 3, owner: "" }, { name: "Workspace tutorial", urgency: 1, owner: "" }, { name: "Pending setup", urgency: 2, owner: "" }]);
  const [first, setFirst] = useState("Oldest");
  const [owner, setOwner] = useState("Lee");
  const sorted = first === "Highest urgency" ? [...queue].sort((a, b) => b.urgency - a.urgency) : queue;
  const next = sorted.find((row) => !row.owner);
  return <Surface eyebrow="Call / callbacks" title="Assign the next callback">
    <div className="grid grid-cols-2 gap-2"><Select label="Route by" value={first} options={["Oldest", "Highest urgency"]} onChange={setFirst}/><Select label="To" value={owner} options={["Lee", "Isha"]} onChange={setOwner}/></div>
    <ol className={listClass}>{sorted.map((row) => <li className={rowClass} key={row.name}><span className="text-body-2-regular">{row.name}</span><span className={mutedClass}>{row.owner ? "Assigned to " + row.owner : "Priority " + row.urgency}</span></li>)}</ol>
    <Action disabled={!next} onClick={() => setQueue(queue.map((row) => row === next ? { ...row, owner } : row))}>Assign {next?.name ?? "next"}</Action>
  </Surface>;
}

export function MeetingWaitingState() {
  const [host, setHost] = useState(false);
  const [lobby, setLobby] = useState(false);
  const [joined, setJoined] = useState(false);
  return <Surface eyebrow="Call / join flow" title="Join a host-started room" detail="Host controls are simulated; the meeting is not connected to a call service.">
    <div className="flex flex-wrap gap-2"><Action pressed={host} onClick={() => { setHost(!host); if (host) { setJoined(false); setLobby(false); } }}>Host online</Action>
    {!joined && !lobby && <Action onClick={() => { if (host) setJoined(true); else setLobby(true); }}>Request to join</Action>}
    {lobby && <><Action disabled={!host} onClick={() => { setLobby(false); setJoined(true); }}>Admit request</Action><Action onClick={() => setLobby(false)}>Cancel request</Action></>}
    {joined && <Action onClick={() => setJoined(false)}>Leave room</Action>}</div>
    <Status>{joined ? "Joined the demo." : lobby ? host ? "Host can admit you." : "Waiting for the host." : host ? "Host is accepting participants." : "Room not started."}</Status>
  </Surface>;
}

export function CallBookmarkSampler() {
  const [time, setTime] = useState(32);
  const [name, setName] = useState("");
  const [markers, setMarkers] = useState<{ time: number; name: string }[]>([]);
  const hasMarker = markers.some((marker) => marker.time === time);
  return <Surface eyebrow="Call / recording review" title="Bookmark moments on a call timeline">
    <Range label="Playback second" value={time} onChange={setTime} max={120}/>
    <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); if (name.trim() && !hasMarker) { setMarkers([...markers, { time, name: name.trim() }].sort((a,b) => a.time - b.time)); setName(""); } }}>
      <Input label="Moment label" size="small" className="min-w-0 motion-reduce:[&_*]:transition-none" isRequired maxLength={50} value={name} onChange={setName}/><button type="submit" disabled={!name.trim() || hasMarker} className={cx(fieldClass, "disabled:opacity-45")}>Save marker</button>
    </form>
    <ul className={listClass}>{markers.map((marker) => <li key={marker.time} className={rowClass}><span className="text-body-2-regular">{marker.name}</span><Action pressed={time === marker.time} label={"Jump to " + marker.name} onClick={() => setTime(marker.time)}>{marker.time}s</Action></li>)}</ul>
    <Status>{hasMarker ? "There is a bookmark at this second." : markers.length + " saved bookmarks."}</Status>
  </Surface>;
}

export function MeetingQuestionPublisher() {
  const [questions, setQuestions] = useState([{ name: "Does the workspace work offline?", state: "Queued" }, { name: "When is mobile support?", state: "Queued" }]);
  const [archive, setArchive] = useState(false);
  const current = questions.find((question) => question.state === "Live");
  return <Surface eyebrow="Call / moderated Q&A" title="Present one question at a time">
    <Action pressed={archive} onClick={() => setArchive(!archive)}>Show answered questions</Action>
    <ul className={listClass}>{questions.filter((question) => archive || question.state !== "Answered").map((question) => <li key={question.name} className={rowClass}><div><p className="text-body-2-semibold">{question.name}</p><p className={mutedClass}>{question.state}</p></div>
      {question.state !== "Answered" && <Action disabled={Boolean(current && current !== question)} label={(question.state === "Live" ? "Resolve " : "Present ") + question.name} onClick={() => setQuestions(questions.map((row) => row === question ? { ...row, state: row.state === "Live" ? "Answered" : "Live" } : row))}>{question.state === "Live" ? "Resolve" : "Present"}</Action>}
    </li>)}</ul><Status>{current ? "On floor: " + current.name : questions.filter((question) => question.state === "Queued").length + " queued."}</Status>
  </Surface>;
}

export const LANE_B_CALL_STUDIO_SECTION: ExtendedSection = {
  id: "lane-b-call-studio",
  title: "Call studio",
  blurb: "Coordinate a call with fair turns, room assignment, accessible notes, and meeting safeguards.",
  file: "lane-b-call-studio.tsx",
  entries: [
    { name: "Speaker floor queue", description: "Raise and lower hands, then grant and release the floor in queue order.", Demo: SpeakerFloorQueue },
    { name: "Breakout room allocator", description: "Allocate every participant to a capacity-limited room before simulated opening.", Demo: BreakoutRoomAllocator },
    { name: "Caption phrase navigator", description: "Search specific words in a transcript and cue their timestamps.", Demo: CaptionPhraseNavigator },
    { name: "Call lobby admission", description: "Admit or decline individual arrivals under a verified-name policy.", Demo: CallLobbyAdmission },
    { name: "Share surface check", description: "Confirm private notification checks before simulating a fully shared screen.", Demo: ShareSurfaceCheck },
    { name: "Call recap action extractor", description: "Choose meeting notes with commitments and compile a recorded action list.", Demo: CallRecapActionExtractor },
    { name: "Callback routing stack", description: "Sort callbacks by age or urgency and route the next one to the selected owner.", Demo: CallbackRoutingStack },
    { name: "Meeting waiting state", description: "Request, cancel, admit, and leave a host-started meeting in a local example.", Demo: MeetingWaitingState },
    { name: "Call bookmark sampler", description: "Label moments at unique timestamps and jump back to the saved point.", Demo: CallBookmarkSampler },
    { name: "Meeting question publisher", description: "Promote, present, then resolve audience questions one at a time.", Demo: MeetingQuestionPublisher },
  ],
};
