"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { RiAlertLine, RiCheckLine, RiPlayLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { Switch } from "@/components/base/switch/switch";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

function AccessStage({ label, children }: { label: string; children: ReactNode }) {
  return <section aria-label={label} className="flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-body-2-regular text-text-secondary">{children}</section>;
}

export function ReadingScaleLivePreview() {
  const [scale, setScale] = useState("standard");
  const styles: Record<string, string> = { standard: "text-body-2-regular", large: "text-body-regular", extra: "text-headline-medium" };
  return <AccessStage label="Reading scale live preview">
    <RadioGroup aria-label="Reading text size" value={scale} onChange={setScale}><Radio value="standard">Standard</Radio><Radio value="large">Large</Radio><Radio value="extra">Extra large</Radio></RadioGroup>
    <p aria-label="Reading size sample" className={cx("break-words rounded-xl bg-background-tertiary-default p-2 text-text-primary", styles[scale])}>Pick up the kit at the side entrance. Ask at the desk if the ground-level door is closed.</p>
    <p>Preview text wraps rather than clipping as it grows.</p>
  </AccessStage>;
}

export function MotionChoicePreview() {
  const [reduce, setReduce] = useState(false);
  const [open, setOpen] = useState(false);
  return <AccessStage label="Motion choice preview">
    <Switch isSelected={reduce} onChange={setReduce}>Skip decorative motion</Switch>
    <div className="flex min-h-12 items-center rounded-xl bg-background-tertiary-default p-2">
      <span className={cx("rounded-lg bg-background-primary-default p-1 text-body-2-semibold text-text-primary", !reduce && "motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out", open && "translate-x-1 rtl:-translate-x-1")}>{open ? "Sample ready" : "Waiting"}</span>
    </div>
    <Button size="small" leadingIcon={RiPlayLine} className="self-start" onClick={() => setOpen(!open)}>{open ? "Reset motion sample" : "Run motion sample"}</Button>
    <p role="status">{reduce ? "Decorative transition disabled." : "Movement follows your system reduced-motion setting."}</p>
  </AccessStage>;
}

export function StatusCueReadability() {
  const [showWord, setShowWord] = useState(true);
  const [ready, setReady] = useState(false);
  const text = ready ? "Ready" : "Needs attention";
  const Icon = ready ? RiCheckLine : RiAlertLine;
  return <AccessStage label="Status cue readability">
    <Checkbox isSelected={showWord} onChange={setShowWord}>Show visible status words</Checkbox>
    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-background-tertiary-default p-2">
      <span>Import sample</span>
      <span className="inline-flex items-center gap-1 text-body-2-semibold text-text-primary" role="status"><Icon aria-hidden="true" className="size-4" /><span className={cx(!showWord && "sr-only")}>{text}</span></span>
    </div>
    <Button size="small" variant="secondary" className="self-start" onClick={() => setReady(!ready)}>{ready ? "Introduce an issue" : "Resolve sample issue"}</Button>
    <p>Each state has its own shape and a screen-reader label in both modes.</p>
  </AccessStage>;
}

export function TouchTargetSizeSampler() {
  const [large, setLarge] = useState(false);
  const [hits, setHits] = useState(0);
  return <AccessStage label="Touch target size sampler">
    <Switch isSelected={large} onChange={setLarge}>Use roomier tap targets</Switch>
    <div className="flex min-h-12 flex-wrap items-center gap-3">
      <Button size="small" leadingIcon={RiCheckLine} iconOnly aria-label="Activate the sample target" className={cx(large && "size-11")} onClick={() => setHits((count) => count + 1)} />
      <span>{large ? "44 × 44 px target" : "32 × 32 px target"}</span>
    </div>
    <p role="status">Activated {hits} {hits === 1 ? "time" : "times"}.</p>
  </AccessStage>;
}

export function CaptionChannelResolver() {
  const [language, setLanguage] = useState("en");
  const [show, setShow] = useState(true);
  const sources: Record<string, string> = { en: "Please keep the side entrance clear.", es: "Deje libre la entrada lateral, por favor." };
  const chosen = sources[language] ? language : "en";
  return <AccessStage label="Caption channel resolver">
    <Switch isSelected={show} onChange={setShow}>Show captions</Switch>
    <RadioGroup aria-label="Preferred caption language" isDisabled={!show} value={language} onChange={setLanguage}><Radio value="en">English</Radio><Radio value="es">Spanish</Radio><Radio value="fr">French (unavailable in this sample)</Radio></RadioGroup>
    <div className="min-h-12 rounded-xl bg-background-tertiary-default p-2" aria-label="Fixed caption preview">{show ? <span lang={chosen}>{sources[chosen]}</span> : "Captions hidden."}</div>
    <p role="status">{show && language !== chosen ? "French captions unavailable. Showing English instead." : show ? "Preferred caption language available." : "Saved language preference retained."}</p>
  </AccessStage>;
}

export function LocaleFormatProof() {
  const [locale, setLocale] = useState("en-IN");
  const day = new Date("2027-02-03T12:00:00Z");
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(day);
  const value = new Intl.NumberFormat(locale).format(1234567.25);
  return <AccessStage label="Locale format proof">
    <RadioGroup aria-label="Number and date display locale" value={locale} onChange={setLocale}><Radio value="en-IN">English (India)</Radio><Radio value="en-US">English (United States)</Radio><Radio value="fr-FR">French (France)</Radio></RadioGroup>
    <dl className="grid gap-1 rounded-xl bg-background-tertiary-default p-2" lang={locale}><div className="flex justify-between gap-2"><dt>2027-02-03</dt><dd><bdi>{date}</bdi></dd></div><div className="flex justify-between gap-2"><dt>1234567.25</dt><dd><bdi>{value}</bdi></dd></div></dl>
  </AccessStage>;
}

export function ScopedKeyboardShortcutHint() {
  const [enabled, setEnabled] = useState(true);
  const [opened, setOpened] = useState(false);
  const help = useRef<HTMLParagraphElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const helpId = useId();
  function toggle(next: boolean) {
    setOpened(next);
    requestAnimationFrame(() => (next ? help.current : trigger.current)?.focus());
  }
  return <AccessStage label="Scoped keyboard shortcut hint">
    <Checkbox isSelected={enabled} onChange={setEnabled}>Enable the question-mark shortcut on the preview</Checkbox>
    <div onKeyDown={(event) => {
      if (enabled && event.currentTarget === event.target && event.key === "?") { event.preventDefault(); toggle(true); }
      else if (opened && event.key === "Escape") { event.stopPropagation(); toggle(false); }
    }} tabIndex={0} aria-label="Shortcut preview area" className="grid gap-2 rounded-lg p-1 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
      <Button ref={trigger} size="small" variant="secondary" aria-expanded={opened} aria-controls={helpId} className="justify-self-start" onClick={() => toggle(!opened)}>{opened ? "Close shortcut hints" : "Open shortcut hints"}</Button>
      {opened && <p ref={help} id={helpId} tabIndex={-1}>Tab moves through controls. Escape closes this hint. The question-mark shortcut is active only on the preview itself.</p>}
    </div>
  </AccessStage>;
}

export function PlainLanguageMode() {
  const [style, setStyle] = useState("plain");
  const texts: Record<string, string> = {
    plain: "Only requests from your team can see this file. If a teammate leaves, their link no longer works.",
    formal: "Workspace authorization gates preview access. Membership revocation invalidates the preview entitlement.",
  };
  return <AccessStage label="Plain language mode">
    <RadioGroup aria-label="Explanation depth" value={style} onChange={setStyle}><Radio value="plain">Plain explanation</Radio><Radio value="formal">Technical wording</Radio></RadioGroup>
    <p className="rounded-xl bg-background-tertiary-default p-2 text-text-primary" aria-label="Sample access explanation">{texts[style]}</p>
    <p>Changing the wording does not change the rule.</p>
  </AccessStage>;
}

export function LiveUpdateAnnouncementTuning() {
  const [mode, setMode] = useState("important");
  const [visible, setVisible] = useState("No sample updates yet.");
  const [spoken, setSpoken] = useState("");
  const [seq, setSeq] = useState(0);
  function emit(importance: "routine" | "important") {
    const next = seq + 1;
    const message = importance === "routine" ? "A row was synced" : "Review required before continuing";
    setVisible(`Update ${next}: ${message}.`);
    setSpoken(mode === "all" || (mode === "important" && importance === "important") ? `Update ${next}: ${message}.` : "");
    setSeq(next);
  }
  return <AccessStage label="Live update announcement tuning">
    <RadioGroup aria-label="Screen-reader update announcement level" value={mode} onChange={(value) => { setMode(value); setSpoken(""); }}><Radio value="important">Important only</Radio><Radio value="all">Every update</Radio><Radio value="off">No live announcements</Radio></RadioGroup>
    <div className="flex flex-wrap gap-2"><Button size="small" variant="secondary" onClick={() => emit("routine")}>Send routine update</Button><Button size="small" variant="secondary" onClick={() => emit("important")}>Send important update</Button></div>
    <p aria-label="Most recent update" className="rounded-xl bg-background-tertiary-default p-2">{visible}</p>
    <div className="sr-only" aria-live={mode === "off" ? "off" : "polite"} aria-atomic="true">{spoken}</div>
  </AccessStage>;
}

export function DataSaverDownloadPolicy() {
  const [metered, setMetered] = useState(true);
  const [preferSmall, setPreferSmall] = useState(true);
  const [decision, setDecision] = useState("");
  const plan = metered && preferSmall ? "320 KB summary" : "12 MB full report";
  return <AccessStage label="Data-saver download policy">
    <Switch isSelected={preferSmall} onChange={(next) => { setPreferSmall(next); setDecision(""); }}>Prefer small files on metered networks</Switch>
    <Checkbox isSelected={metered} onChange={(next) => { setMetered(next); setDecision(""); }}>Simulate a metered connection</Checkbox>
    <p>Current plan: <strong className="text-body-2-semibold text-text-primary">{plan}</strong>.</p>
    <Button size="small" className="self-start" disabled={!!decision} onClick={() => setDecision(`Sample selected the ${plan}; no file was downloaded.`)}>Test current plan</Button>
    <p role="status">{decision || "Change either setting to see which file is selected."}</p>
  </AccessStage>;
}

export const ACCESSIBLE_PREFERENCES_SECTION: ExtendedSection = {
  id: "accessible-preferences", title: "Accessible preferences", blurb: "Preview the effects of accessibility and bandwidth settings in context.", file: "accessible-preferences.tsx",
  entries: [
    { name: "Reading Scale Live Preview", description: "Compare text sizes using a wrapping paragraph at the same measure.", Demo: ReadingScaleLivePreview },
    { name: "Motion Choice Preview", description: "Compare a discrete update with an optional decorative movement.", Demo: MotionChoicePreview },
    { name: "Status Cue Readability", description: "Keep status distinguishable without color or reliance on visible labels.", Demo: StatusCueReadability },
    { name: "Touch Target Size Sampler", description: "Test 32 px and 44 px activation targets.", Demo: TouchTargetSizeSampler },
    { name: "Caption Channel Resolver", description: "Preview language selection and an explicit fallback when unavailable.", Demo: CaptionChannelResolver },
    { name: "Locale Format Proof", description: "Preview date and number formatting without changing stored values.", Demo: LocaleFormatProof },
    { name: "Scoped Keyboard Shortcut Hint", description: "Switch an opt-in character shortcut without binding it globally.", Demo: ScopedKeyboardShortcutHint },
    { name: "Plain Language Mode", description: "Switch how a rule is explained without changing what it does.", Demo: PlainLanguageMode },
    { name: "Live Update Announcement Tuning", description: "Separate visible updates from the live announcements people hear.", Demo: LiveUpdateAnnouncementTuning },
    { name: "Data-Saver Download Policy", description: "Simulate how bandwidth preference changes the chosen file.", Demo: DataSaverDownloadPolicy },
  ],
};
