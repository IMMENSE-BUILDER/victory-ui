"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Select as VictorySelect, SelectItem } from "@/components/base/select/select";
import { Slider } from "@/components/base/slider/slider";
import { Checkbox } from "@/components/base/checkbox/checkbox";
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

const WINDOWS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];

export function WorkingHoursIntersection() {
  const [hour, setHour] = useState(13);
  const teammates = [{ name: "Tess", offset: -4 }, { name: "Dani", offset: 1 }, { name: "Yui", offset: 5 }];
  const spaces = teammates.map(({ name, offset }) => ({ name, hour: (hour + offset + 24) % 24 }));
  return <Surface eyebrow="Scheduling / overlap" title="Find a workable global hour" detail="UTC offsets are held fixed in this example.">
    <Range label="UTC hour" min={0} max={23} value={hour} onChange={setHour} display={String(hour).padStart(2, "0") + ":00"} />
    <dl className="grid grid-cols-3 gap-1.5">{spaces.map((row) => <Metric key={row.name} label={row.name}>{String(row.hour).padStart(2, "0")}:00</Metric>)}</dl>
    <Status>{spaces.filter((space) => space.hour >= 8 && space.hour < 18).length} of 3 teammates are in their workday (08:00–18:00).</Status>
  </Surface>;
}

export function MeetingSlotConsensus() {
  const people = ["Marta", "Jay", "Ellis"];
  const [votes, setVotes] = useState([[true, false, true], [false, true, true], [true, false, false]]);
  const totals = votes[0].map((_, index) => votes.filter((row) => row[index]).length);
  const best = Math.max(...totals);
  return <Surface eyebrow="Scheduling / voting" title="Collect availability by slot">
    <div className="overflow-x-auto"><table className="w-full text-caption-1-regular"><caption className="sr-only">Meeting suitability by person and time</caption><thead><tr><th scope="col" className="text-start">Attendee</th>{WINDOWS.slice(0, 3).map((time) => <th scope="col" key={time}>{time}</th>)}</tr></thead><tbody>{people.map((person, r) => <tr key={person} className="border-t border-border-button-default"><th scope="row" className="text-start">{person}</th>{WINDOWS.slice(0, 3).map((time, c) => <td key={time} className="text-center"><Checkbox className="inline-flex min-h-9 min-w-9 justify-center motion-reduce:[&_*]:animate-none" size="sm" aria-label={person + " available at " + time} isSelected={votes[r][c]} onChange={(checked) => setVotes(votes.map((row, index) => index === r ? row.map((value, i) => i === c ? checked : value) : row))}/></td>)}</tr>)}</tbody></table></div>
    <Status>{best > 0 ? "Best: " + totals.flatMap((count, index) => count === best ? [WINDOWS[index]] : []).join(", ") + " with " + best + " yes." : "Nobody is available at these times."}</Status>
  </Surface>;
}

export function CoverageGapPicker() {
  const [shift, setShift] = useState<boolean[]>([true, true, false, false, false, true]);
  const gaps = shift.flatMap((covered, index) => !covered ? [WINDOWS[index]] : []);
  return <Surface eyebrow="Staffing / coverage" title="Fill an uncovered desk hour" detail="Choose each hour the standby person will cover.">
    <div className="grid grid-cols-3 gap-1">{shift.map((covered, index) => <Action key={WINDOWS[index]} pressed={covered} label={WINDOWS[index] + (covered ? " covered" : " uncovered")} onClick={() => setShift(shift.map((value, at) => at === index ? !value : value))}>{WINDOWS[index]}<span className="sr-only sm:not-sr-only">{covered ? " Covered" : " Open"}</span></Action>)}</div>
    <Status>{gaps.length ? "Still open: " + gaps.join(", ") : "Full desk coverage."}</Status>
  </Surface>;
}

export function ResourceConflictChecker() {
  const [start, setStart] = useState("10:00");
  const [length, setLength] = useState("1 hour");
  const [booked, setBooked] = useState("");
  const hour = Number(start.slice(0, 2));
  const end = hour + (length === "1 hour" ? 1 : 2);
  const conflict = hour < 13 && end > 11;
  return <Surface eyebrow="Scheduling / rooms" title="Reserve the studio" detail="Existing reservation: 11:00–13:00. Room closes at 17:00.">
    <div className="grid grid-cols-2 gap-2"><Select label="Start time" value={start} options={WINDOWS} onChange={setStart}/><Select label="Length" value={length} options={["1 hour", "2 hours"]} onChange={setLength}/></div>
    <Action disabled={conflict || end > 17} onClick={() => setBooked(start + "–" + end + ":00")}>Reserve in demo</Action>
    <Status>{conflict ? "Conflicts with the 11:00 reservation." : end > 17 ? "Ends after studio closes." : booked ? "Demo reservation: " + booked : "Room available at " + start + "."}</Status>
  </Surface>;
}

export function AgendaBudgetEditor() {
  const [intro, setIntro] = useState(5);
  const [discussion, setDiscussion] = useState(15);
  const [limit, setLimit] = useState("30 minutes");
  const remaining = Number.parseInt(limit, 10) - intro - discussion - 5;
  return <Surface eyebrow="Meeting / agenda" title="Give discussion a time budget">
    <Select label="Meeting length" value={limit} options={["20 minutes", "30 minutes", "45 minutes"]} onChange={setLimit}/>
    <Range label="Opening" value={intro} onChange={setIntro} max={15} display={intro + " min"} />
    <Range label="Discussion" value={discussion} onChange={setDiscussion} max={35} display={discussion + " min"} />
    <Status>{remaining >= 0 ? remaining + " minutes left after five minutes of wrap-up." : "Agenda runs " + -remaining + " minutes over after wrap-up."}</Status>
  </Surface>;
}

export function ScheduledSeriesException() {
  const dates = ["Apr 3", "Apr 10", "Apr 17", "Apr 24"];
  const [except, setExcept] = useState<string[]>([]);
  const [original, setOriginal] = useState("Thursday");
  const [reschedule, setReschedule] = useState("No substitute");
  return <Surface eyebrow="Scheduling / recurrence" title="Replace a single weekly occurrence">
    <div className="grid grid-cols-2 gap-2"><Select label="Every" value={original} onChange={setOriginal} options={["Thursday", "Friday"]}/><Select label="Exception policy" value={reschedule} onChange={setReschedule} options={["No substitute", "Move by one day"]}/></div>
    <ul className={listClass}>{dates.map((date, index) => <li className={rowClass} key={date}><div><p className="text-body-2-semibold">Week {index + 1}</p><p className={mutedClass}>{!except.includes(date) ? original : reschedule === "Move by one day" ? original === "Thursday" ? "Friday only this week" : "Saturday only this week" : "Skipped this week"}</p></div><Action pressed={except.includes(date)} label={"Toggle exception for week " + (index + 1)} onClick={() => setExcept(except.includes(date) ? except.filter((value) => value !== date) : [...except, date])}>Exception</Action></li>)}</ul>
    <Status>{dates.length - except.length} regular occurrences · {except.length} exceptions.</Status>
  </Surface>;
}

export function PairingRotationDesk() {
  const [round, setRound] = useState(0);
  const names = ["Fran", "Niko", "Sana", "Owen"];
  const match = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]][round];
  return <Surface eyebrow="Staffing / pair rotations" title="Rotate partners without repeats" detail="The three rounds give everyone one session with each teammate.">
    <dl className="grid grid-cols-2 gap-2"><Metric label="Pair one">{names[match[0]]} + {names[match[1]]}</Metric><Metric label="Pair two">{names[match[2]]} + {names[match[3]]}</Metric></dl>
    <div className="flex flex-wrap gap-2"><Action disabled={!round} onClick={() => setRound(round - 1)}>Previous round</Action><Action disabled={round === 2} onClick={() => setRound(round + 1)}>Next round</Action></div>
    <Status>Round {round + 1} of 3.</Status>
  </Surface>;
}

export function MeetingQuorumCheck({ minimum = 3 }: { minimum?: number }) {
  const [presence, setPresence] = useState([true, false, true, false]);
  const [opened, setOpened] = useState(false);
  const count = presence.filter(Boolean).length;
  return <Surface eyebrow="Meeting / quorum" title="Open once a quorum is present" detail={"At least " + minimum + " participants are required."}>
    <fieldset className="grid grid-cols-2 gap-1"><legend className="sr-only">Attendance</legend>{["Ada", "Ari", "Eve", "Leo"].map((name, index) => <Checkbox key={name} size="sm" className="min-h-9 rounded-md bg-background-secondary-default px-2 motion-reduce:[&_*]:animate-none" isSelected={presence[index]} onChange={(checked) => { const next = presence.map((value, i) => i === index ? checked : value); setPresence(next); if (next.filter(Boolean).length < minimum) setOpened(false); }}>{name}</Checkbox>)}</fieldset>
    <Action disabled={count < minimum || opened} onClick={() => setOpened(true)}>{opened ? "Session open" : "Open session"}</Action>
    <Status>{count} present. {opened ? "Session in progress." : count >= minimum ? "Quorum reached." : "Waiting for " + (minimum - count) + "."}</Status>
  </Surface>;
}

export function InterviewLoopAllocator() {
  const [first, setFirst] = useState("Mira");
  const [second, setSecond] = useState("Bo");
  const [third, setThird] = useState("Bo");
  const all = new Set([first, second, third]);
  const [saved, setSaved] = useState(false);
  const options = ["Mira", "Bo", "Nel"];
  return <Surface eyebrow="Hiring / interviews" title="Assign an independent panel" detail="Each interview stage needs a different interviewer.">
    <div className="grid gap-1.5"><Select label="Portfolio" options={options} value={first} onChange={(next) => { setFirst(next); setSaved(false); }}/><Select label="Problem solving" options={options} value={second} onChange={(next) => { setSecond(next); setSaved(false); }}/><Select label="Collaboration" options={options} value={third} onChange={(next) => { setThird(next); setSaved(false); }}/></div>
    <Action disabled={all.size < 3 || saved} onClick={() => setSaved(true)}>{saved ? "Panel assigned" : "Assign panel"}</Action><Status>{all.size < 3 ? "Assign distinct people to the repeated stages." : saved ? "Panel recorded locally." : "Ready to assign."}</Status>
  </Surface>;
}

export function DeadlineSnoozeLedger() {
  const [due, setDue] = useState(2);
  const [used, setUsed] = useState(false);
  const [finished, setFinished] = useState(false);
  return <Surface eyebrow="Planning / follow-through" title="Track a one-time deadline extension" detail="This task has one three-day extension available. No reminder is sent.">
    <dl className="grid grid-cols-2 gap-2"><Metric label="Due in">{finished ? "Complete" : due + " days"}</Metric><Metric label="Extensions left">{used ? 0 : 1}</Metric></dl>
    <div className="flex flex-wrap gap-2"><Action disabled={used || finished} onClick={() => { setDue(due + 3); setUsed(true); }}>Extend by 3 days</Action><Action pressed={finished} onClick={() => setFinished(!finished)}>{finished ? "Reopen task" : "Mark complete"}</Action></div>
    <Status>{finished ? "Task closed." : used ? "Revised due date is recorded." : "Original due date."}</Status>
  </Surface>;
}

export const LANE_B_TEAM_SCHEDULING_SECTION: ExtendedSection = {
  id: "lane-b-team-scheduling",
  title: "Team scheduling",
  blurb: "Find workable meeting windows, split coverage, and communicate schedule changes.",
  file: "lane-b-team-scheduling.tsx",
  entries: [
    { name: "Working-hours intersection", description: "Move one UTC time across fixed local offsets and count who is in working hours.", Demo: WorkingHoursIntersection },
    { name: "Meeting slot consensus", description: "Collect attendee availability by slot and surface the best times including ties.", Demo: MeetingSlotConsensus },
    { name: "Coverage gap picker", description: "Pick covered desk hours and identify the ones still unstaffed.", Demo: CoverageGapPicker },
    { name: "Resource conflict checker", description: "Check an interval against a room reservation and closing time before booking.", Demo: ResourceConflictChecker },
    { name: "Agenda budget editor", description: "Allocate meeting time while protecting a fixed five-minute wrap-up.", Demo: AgendaBudgetEditor },
    { name: "Scheduled series exception", description: "Skip or move chosen weekly occurrences without changing the rest of the series.", Demo: ScheduledSeriesException },
    { name: "Pairing rotation desk", description: "Advance through a round-robin pairing sequence without repeating teammates.", Demo: PairingRotationDesk },
    { name: "Meeting quorum check", description: "Open a simulated meeting only when attendance clears its quorum threshold.", Demo: MeetingQuorumCheck },
    { name: "Interview loop allocator", description: "Assign three independent interviewers and catch double allocation.", Demo: InterviewLoopAllocator },
    { name: "Deadline snooze ledger", description: "Apply one explicit extension and preserve its usage when reopening a task.", Demo: DeadlineSnoozeLedger },
  ],
};
