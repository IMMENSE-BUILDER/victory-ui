"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { Switch } from "@/components/base/switch/switch";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

function PreferenceStage({ label, children }: { label: string; children: ReactNode }) {
  return <section aria-label={label} className="flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-body-2-regular text-text-secondary">{children}</section>;
}
function EffectiveSetting({ children, pending = false }: { children: ReactNode; pending?: boolean }) {
  return <p role="status" className={cx("rounded-xl p-2 motion-safe:transition-colors motion-safe:duration-150", pending ? "bg-background-tertiary-default text-text-primary" : "bg-background-secondary-default")}>{children}</p>;
}

export function InheritedReminderDefault() {
  const [workspace, setWorkspace] = useState(true);
  const [choice, setChoice] = useState("inherit");
  const effective = choice === "inherit" ? workspace : choice === "on";
  return <PreferenceStage label="Inherited reminder default">
    <Switch isSelected={workspace} onChange={setWorkspace}>Workspace reminders on</Switch>
    <RadioGroup aria-label="Personal reminder override" value={choice} onChange={setChoice}><Radio value="inherit">Follow workspace</Radio><Radio value="on">Always on</Radio><Radio value="off">Always off</Radio></RadioGroup>
    <EffectiveSetting>Effective: {effective ? "on" : "off"} · {choice === "inherit" ? "from workspace" : "personal override"}.</EffectiveSetting>
  </PreferenceStage>;
}

export function SettingsDiffCommit() {
  const [draft, setDraft] = useState({ comments: true, mentions: true });
  const [saved, setSaved] = useState(draft);
  const fields = [{ key: "comments", label: "Comment notices" }, { key: "mentions", label: "Mention notices" }] as const;
  const changed = fields.filter(({ key }) => saved[key] !== draft[key]);
  return <PreferenceStage label="Settings diff commit">
    {fields.map(({ key, label }) => <Switch key={key} isSelected={draft[key]} onChange={(value) => setDraft((old) => ({ ...old, [key]: value }))}>{label}</Switch>)}
    {changed.length > 0 ? <ul aria-label="Pending setting changes" className="grid gap-1 rounded-xl bg-background-tertiary-default p-2">{changed.map(({ key, label }) => <li key={key}>{label}: {saved[key] ? "on" : "off"} → {draft[key] ? "on" : "off"}</li>)}</ul> : <p role="status">No unsaved changes.</p>}
    <div className="flex gap-2"><Button size="small" disabled={!changed.length} onClick={() => setSaved(draft)}>Apply updates</Button><Button size="small" variant="secondary" disabled={!changed.length} onClick={() => setDraft(saved)}>Discard</Button></div>
  </PreferenceStage>;
}

export function PauseNotificationWindow() {
  const [duration, setDuration] = useState("30");
  const [until, setUntil] = useState("");
  const hour = 14 + Math.floor(Number(duration) / 60);
  const time = `${hour}:${String(Number(duration) % 60).padStart(2, "0")}`;
  return <PreferenceStage label="Pause notification window">
    <p>Sample clock: 14:00.</p>
    <RadioGroup aria-label="Pause duration" value={duration} onChange={setDuration}><Radio value="30">30 minutes</Radio><Radio value="60">1 hour</Radio><Radio value="120">2 hours</Radio></RadioGroup>
    <div className="flex flex-wrap gap-2"><Button size="small" onClick={() => setUntil(time)} disabled={until === time}>Pause until <bdi>{time}</bdi></Button>{until && <Button size="small" variant="secondary" onClick={() => setUntil("")}>Resume now</Button>}</div>
    <EffectiveSetting pending={!!until}>{until ? <>Paused until <bdi>{until}</bdi>.</> : "Notices enabled."}</EffectiveSetting>
  </PreferenceStage>;
}

export function RememberedChildPreference() {
  const [digest, setDigest] = useState(true);
  const [preview, setPreview] = useState(true);
  return <PreferenceStage label="Remembered child preference">
    <Switch isSelected={digest} onChange={setDigest}>Weekly digest</Switch>
    <div className="grid gap-1 border-s border-separator-border ps-3"><Switch isSelected={preview} onChange={setPreview} isDisabled={!digest}>Include message previews</Switch><p>{digest ? "Choose how much detail is shown." : "This choice is remembered while the digest is off."}</p></div>
    <EffectiveSetting>{!digest ? "Digest disabled; no previews are generated." : preview ? "Digest includes previews." : "Digest uses titles only."}</EffectiveSetting>
  </PreferenceStage>;
}

export function ExplanatoryReadOnlySetting() {
  const [role, setRole] = useState("member");
  const [shared, setShared] = useState(false);
  return <PreferenceStage label="Explanatory read-only setting">
    <RadioGroup aria-label="Simulated workspace role" value={role} onChange={setRole}><Radio value="member">Member</Radio><Radio value="owner">Owner</Radio></RadioGroup>
    <Switch isSelected={shared} onChange={setShared} isDisabled={role !== "owner"}>Allow public workspace discovery</Switch>
    <EffectiveSetting pending={role !== "owner"}>{role !== "owner" ? "Only a workspace owner can change this sample preference. Its current value remains visible." : shared ? "Sample workspace discoverable." : "Sample workspace hidden from public discovery."}</EffectiveSetting>
  </PreferenceStage>;
}

export function ScheduledPreferenceActivation() {
  const [active, setActive] = useState(false);
  const [queued, setQueued] = useState(false);
  const [cycle, setCycle] = useState(1);
  return <PreferenceStage label="Scheduled preference activation">
    <p>Change the default review reminder for future cycles.</p>
    <div className="flex flex-wrap gap-2"><Button size="small" disabled={active} onClick={() => setQueued(!queued)}>{queued ? "Cancel scheduled update" : "Enable next cycle"}</Button><Button size="small" variant="secondary" onClick={() => { setCycle(cycle + 1); if (queued) { setActive(true); setQueued(false); } }}>Advance sample cycle</Button></div>
    <EffectiveSetting pending={queued}>Cycle {cycle} · {active ? "reminders enabled" : "reminders off"}{queued ? ` · change queued for cycle ${cycle + 1}` : ""}.</EffectiveSetting>
  </PreferenceStage>;
}

export function SeparateWorkspacePreferences() {
  const [space, setSpace] = useState("work");
  const [labels, setLabels] = useState({ work: true, personal: false });
  const key = space === "work" ? "work" : "personal";
  return <PreferenceStage label="Separate workspace preferences">
    <RadioGroup aria-label="Workspace to edit" value={space} onChange={setSpace}><Radio value="work">Work</Radio><Radio value="personal">Personal</Radio></RadioGroup>
    <Switch isSelected={labels[key]} onChange={(value) => setLabels((old) => ({ ...old, [key]: value }))}>Show project labels in {key}</Switch>
    <dl className="grid grid-cols-2 gap-2 rounded-xl bg-background-tertiary-default p-2"><div><dt>Work</dt><dd>{labels.work ? "Labels shown" : "Labels hidden"}</dd></div><div><dt>Personal</dt><dd>{labels.personal ? "Labels shown" : "Labels hidden"}</dd></div></dl>
  </PreferenceStage>;
}

export function PreferenceSectionReset() {
  const [daily, setDaily] = useState(false);
  const [push, setPush] = useState(true);
  const [details, setDetails] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const changed = !daily || push;
  return <PreferenceStage label="Preference section reset">
    <fieldset className="grid gap-2"><legend className="mb-2 text-body-2-semibold text-text-primary">Notifications</legend><Switch isSelected={daily} onChange={setDaily}>Daily summary</Switch><Switch isSelected={push} onChange={setPush}>Urgent push</Switch></fieldset>
    <fieldset className="grid gap-2"><legend className="mb-2 text-body-2-semibold text-text-primary">Display</legend><Switch isSelected={details} onChange={setDetails}>Show card details</Switch></fieldset>
    {confirm ? <><p>Reset notifications to daily summary on and urgent push off. Display settings stay as they are.</p><div className="flex gap-2"><Button size="small" onClick={() => { setDaily(true); setPush(false); setConfirm(false); }}>Reset notifications</Button><Button size="small" variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button></div></> : <Button size="small" variant="secondary" className="self-start" disabled={!changed} onClick={() => setConfirm(true)}>Review notification reset</Button>}
    <EffectiveSetting>{changed ? "Notification settings differ from defaults." : "Notification defaults active."}</EffectiveSetting>
  </PreferenceStage>;
}

export function RestartRequiredSetting() {
  const [chosen, setChosen] = useState(false);
  const [session, setSession] = useState(false);
  return <PreferenceStage label="Restart required setting">
    <Switch isSelected={chosen} onChange={setChosen}>Use a compact toolbar next session</Switch>
    <dl className="grid grid-cols-2 gap-2 rounded-xl bg-background-tertiary-default p-2"><div><dt>Saved preference</dt><dd>{chosen ? "Compact" : "Comfortable"}</dd></div><div><dt>Current session</dt><dd>{session ? "Compact" : "Comfortable"}</dd></div></dl>
    <Button size="small" className="self-start" disabled={chosen === session} onClick={() => setSession(chosen)}>Restart sample session</Button>
    <EffectiveSetting pending={chosen !== session}>{chosen === session ? "Preference is active." : "Saved, but the running session has not changed."}</EffectiveSetting>
  </PreferenceStage>;
}

export function WorkdayExceptionPreferences() {
  const [weekdays, setWeekdays] = useState(true);
  const [override, setOverride] = useState<string[]>([]);
  const days = ["Monday", "Friday", "Saturday"];
  return <PreferenceStage label="Workday exception preferences">
    <Switch isSelected={weekdays} onChange={setWeekdays}>Enable on weekdays by default</Switch>
    <fieldset className="grid gap-1"><legend className="mb-1 text-body-2-semibold text-text-primary">Reverse the default for selected days</legend>
      {days.map((day) => {
        const selected = override.includes(day);
        const enabled = (day !== "Saturday" && weekdays) !== selected;
        return <div key={day} className="flex items-center justify-between gap-2 border-b border-separator-border py-1">
          <Checkbox isSelected={selected} onChange={(checked) => setOverride((old) => checked ? [...old, day] : old.filter((name) => day !== name))}>{day} exception</Checkbox><span>{enabled ? "On" : "Off"}</span>
        </div>;
      })}
    </fieldset>
    <EffectiveSetting>{override.length} explicit exception{override.length === 1 ? "" : "s"}.</EffectiveSetting>
  </PreferenceStage>;
}

export const PREFERENCE_WORKFLOWS_SECTION: ExtendedSection = {
  id: "preference-workflows", title: "Preference workflows", blurb: "Show how a preference becomes effective across scopes and time.", file: "preference-workflows.tsx",
  entries: [
    { name: "Inherited Reminder Default", description: "Show the effective value and whether it is inherited or overridden.", Demo: InheritedReminderDefault },
    { name: "Settings Diff Commit", description: "Review changed preferences before committing or discarding a draft.", Demo: SettingsDiffCommit },
    { name: "Pause Notification Window", description: "Pause notices until an explicit local time and resume early.", Demo: PauseNotificationWindow },
    { name: "Remembered Child Preference", description: "Keep a child setting's saved choice through parent on/off changes.", Demo: RememberedChildPreference },
    { name: "Explanatory Read-Only Setting", description: "Keep a setting visible while explaining why its role cannot edit it.", Demo: ExplanatoryReadOnlySetting },
    { name: "Scheduled Preference Activation", description: "Queue a setting change for a later cycle, with cancellation.", Demo: ScheduledPreferenceActivation },
    { name: "Separate Workspace Preferences", description: "Switch between independent preference scopes without losing edits.", Demo: SeparateWorkspacePreferences },
    { name: "Preference Section Reset", description: "Reset one named group without changing unrelated settings.", Demo: PreferenceSectionReset },
    { name: "Restart Required Setting", description: "Distinguish a saved preference from what the running session uses.", Demo: RestartRequiredSetting },
    { name: "Workday Exception Preferences", description: "Override default weekday behavior on individually labeled days.", Demo: WorkdayExceptionPreferences },
  ],
};
