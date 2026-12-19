"use client";

import { useId, useState } from "react";
import { RiArrowRightLine, RiCheckboxCircleLine, RiLock2Line, RiLockUnlockLine, RiPercentLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const card = "grid w-full min-w-0 gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const head = "text-body-2-semibold text-text-primary";
const caption = "text-caption-1-regular text-text-secondary";
const num = "text-caption-1-semibold text-text-primary tabular-nums";
const ok = "text-caption-1-semibold text-state-success-text";
const negative = "text-caption-1-semibold text-text-error-primary";
const action = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring motion-reduce:transition-none disabled:opacity-50";
const box = "min-w-0 rounded-lg bg-background-secondary-default p-2";
const cash = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export function BankFeedMatchReview() {
  const [choice, setChoice] = useState<string | null>(null);
  const suggestions = [{ key: "736", note: "Office supplies · Mar 7" }, { key: "737", note: "Equipment · Mar 9" }];
  return (
    <div className={card}>
      <div className={cx(box, "flex items-center justify-between gap-2")}><div><p className={head}>Sample withdrawal</p><p className={caption}>Mar 7 · Ref 736</p></div><span className={num}>$125</span></div>
      <ul className="grid gap-1">
        {suggestions.map(({ key, note }) => <li key={key} className="flex items-center justify-between gap-2"><span className={caption}>{note}</span><button type="button" aria-label={"Match reference " + key} aria-pressed={choice === key} className={action} onClick={() => setChoice(choice === key ? null : key)}>{choice === key ? "Unmatch" : "Match"}</button></li>)}
      </ul>
      <p className={choice === "736" ? ok : caption} role="status">{choice === "736" ? "Reference and date agree." : choice === "737" ? "Amount agrees; reference and date differ." : "Two entries have the same sample amount."}</p>
    </div>
  );
}

export function AccrualTimingPreview() {
  const [basis, setBasis] = useState<"service" | "cash">("service");
  return (
    <div className={card}>
      <p className={head}>Sample March workshop</p>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={cx(action, basis === "service" && "bg-background-secondary-default")} aria-pressed={basis === "service"} onClick={() => setBasis("service")}>Service month</button>
        <button type="button" className={cx(action, basis === "cash" && "bg-background-secondary-default")} aria-pressed={basis === "cash"} onClick={() => setBasis("cash")}>Payment month</button>
      </div>
      <dl className="grid grid-cols-2 gap-1" aria-live="polite">
        <div className={box}><dt className={caption}>March · work done</dt><dd className={num}>{basis === "service" ? "$840 expense" : "$0 paid"}</dd></div>
        <div className={box}><dt className={caption}>April · bill paid</dt><dd className={num}>{basis === "cash" ? "$840 paid" : "$0 new expense"}</dd></div>
      </dl>
    </div>
  );
}

export function BudgetVarianceBridge() {
  const [details, setDetails] = useState(false);
  const id = useId();
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Training budget variance</p><button type="button" className={action} aria-expanded={details} aria-controls={id} onClick={() => setDetails(!details)}>Drivers</button></div>
      <div className={cx(box, "flex flex-wrap items-center gap-2")}><span className={num}>$1,000 planned</span><RiArrowRightLine className="size-4 text-foreground-icon-secondary rtl:-scale-x-100" aria-hidden /><span className={num}>$1,140 spent</span></div>
      <dl id={id} hidden={!details} className="space-y-1">
        <div className="flex items-center justify-between gap-2"><dt className={caption}>Venue surcharge</dt><dd className={num}>+$180</dd></div>
        <div className="flex items-center justify-between gap-2"><dt className={caption}>Printing saved</dt><dd className={num}>−$40</dd></div>
        <div className="flex items-center justify-between gap-2 border-t border-separator-border pt-1"><dt className={head}>Variance</dt><dd className={negative}>+$140</dd></div>
      </dl>
    </div>
  );
}

export function CashflowTimingScenario() {
  const [delayed, setDelayed] = useState(false);
  const points = [3400, delayed ? 1200 : 2300, 3200];
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Three-week cash scenario</p><button type="button" className={action} aria-pressed={delayed} onClick={() => setDelayed(!delayed)}>Delay receipt</button></div>
      <ul className="grid grid-cols-3 gap-1" aria-label="Illustrative ending balances" aria-live="polite">
        {points.map((amount, index) => <li key={index} className={cx(box, "grid gap-1")}>
          <span className={caption}>Week {index + 1}</span><span className={num}>{cash(amount)}</span>
          <div className="h-1.5 rounded-full bg-background-tertiary-default" aria-hidden><div className="h-full rounded-full bg-chart-1 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: (amount / 3400 * 100) + "%" }} /></div>
        </li>)}
      </ul>
      <p className={caption}>{delayed ? "The $1,100 receipt moves from week 2 to week 3." : "The $1,100 receipt arrives in week 2."}</p>
    </div>
  );
}

export function JournalBalanceCheck() {
  const [balancing, setBalancing] = useState(false);
  return (
    <div className={card}>
      <p className={head}>Training journal entry</p>
      <table aria-label="Illustrative debits and credits" className="w-full border-separate border-spacing-y-1">
        <thead className={caption}><tr><th scope="col" className="text-start">Entry</th><th scope="col" className="text-end">Debit</th><th scope="col" className="text-end">Credit</th></tr></thead>
        <tbody className={num}>
          <tr className="bg-background-secondary-default"><th scope="row" className="rounded-s ps-1 text-start">Supplies</th><td className="text-end">$80</td><td className="rounded-e pe-1 text-end">—</td></tr>
          {balancing && <tr className="bg-background-secondary-default"><th scope="row" className="rounded-s ps-1 text-start">Payable</th><td className="text-end">—</td><td className="rounded-e pe-1 text-end">$80</td></tr>}
        </tbody>
      </table>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={action} onClick={() => setBalancing(!balancing)}>{balancing ? "Remove offset" : "Add offset"}</button>
        <span className={balancing ? ok : negative} role="status">{balancing ? "Balanced" : "Out of balance by $80"}</span>
      </div>
    </div>
  );
}

export function CloseLockCalendar() {
  const [locked, setLocked] = useState(true);
  const Icon = locked ? RiLock2Line : RiLockUnlockLine;
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Posting period</p><span className={caption}>Sample ledger</span></div>
      <div className={cx(box, "flex items-start gap-2")}>
        <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-foreground-icon-secondary" />
        <div><p className={head}>March 2027</p><p className={caption} role="status">{locked ? "Closed · journal entry disabled" : "Open · sample adjustment can be drafted"}</p></div>
      </div>
      <button type="button" className={cx(action, "justify-self-start")} onClick={() => setLocked(!locked)}>{locked ? "Reopen sample period" : "Close sample period"}</button>
    </div>
  );
}

export function ExpenseReceiptPolicySample() {
  const [attached, setAttached] = useState(false);
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Sample travel meal</p><span className={num}>$48</span></div>
      <p className={caption}>In this example, a receipt is required above $35.</p>
      <div className={cx(box, "flex flex-wrap items-center justify-between gap-2")}><span className={attached ? ok : negative} role="status">{attached ? "Receipt available" : "Missing receipt"}</span>
        <button type="button" className={action} aria-pressed={attached} onClick={() => setAttached(!attached)}>{attached ? "Remove sample" : "Add sample receipt"}</button></div>
    </div>
  );
}

export function ReceivableAgingBands() {
  const bands = [["Current", "$450", "A-203 · due next week"], ["1–30 days", "$220", "A-171 · 18 days late"], ["31+ days", "$180", "A-160 · 41 days late"]];
  const [band, setBand] = useState(0);
  return (
    <div className={card}>
      <p className={head}>Sample receivable aging</p>
      <div className="grid grid-cols-3 gap-1" role="group" aria-label="Aging bands">
        {bands.map(([label, value], index) => <button type="button" key={label} aria-pressed={index === band} className={cx(action, "flex-col px-1 py-1", index === band && "bg-background-secondary-default")} onClick={() => setBand(index)}>
          <span className={caption}>{label}</span><span className={num}>{value}</span>
        </button>)}
      </div>
      <p role="status" className={cx(box, caption)}>{bands[band][2]}</p>
    </div>
  );
}

export function RecurringExpenseProjection() {
  const [paused, setPaused] = useState(false);
  const values = [120, paused ? 65 : 120, paused ? 65 : 120];
  return (
    <div className={card}>
      <div className="flex items-start justify-between gap-2"><div><p className={head}>Expense projection</p><p className={caption}>Includes a $55 sample monthly tool.</p></div><button type="button" className={action} aria-pressed={paused} onClick={() => setPaused(!paused)}>Pause tool</button></div>
      <dl className="grid grid-cols-3 gap-1" aria-live="polite">{["Apr", "May", "Jun"].map((month, index) => <div key={month} className={box}><dt className={caption}>{month}</dt><dd className={num}>{cash(values[index])}</dd></div>)}</dl>
      <p className={caption} role="status">{paused ? "Sample: next two months decrease by $110 total." : "Sample: the tool resumes every month."}</p>
    </div>
  );
}

export function ConsolidatedFeeReconciliation() {
  const [gross, setGross] = useState(true);
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className={head}>Gross and net collections</p><button type="button" className={action} aria-pressed={gross} onClick={() => setGross(!gross)}><RiPercentLine className="size-4" aria-hidden />Show deductions</button></div>
      <div className={box} aria-live="polite">
        <p className="text-title-3-semibold text-text-primary tabular-nums">{gross ? "$1,206 gross" : "$1,153 net"}</p>
        {gross ? <dl className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
          <div className="flex gap-1"><dt className={caption}>Fees</dt><dd className={num}>−$28</dd></div>
          <div className="flex gap-1"><dt className={caption}>Returns</dt><dd className={num}>−$25</dd></div>
        </dl> : <p className={caption}><RiCheckboxCircleLine className="me-1 inline size-4 text-state-success-text" aria-hidden />Matches the net sample deposit</p>}
      </div>
    </div>
  );
}

export const FINANCE_REVIEW_TOOLS_SECTION: ExtendedSection = {
  id: "finance-review-tools",
  title: "Finance Review Tools",
  blurb: "Trace sample allocations, balance checks and reporting assumptions without moving money.",
  file: "finance-review-tools.tsx",
  entries: [
    { name: "Bank Feed Match Review", description: "Distinguish same-amount candidates using their reference and posting date.", Demo: BankFeedMatchReview },
    { name: "Accrual Timing Preview", description: "Show the difference between when work occurred and when money moved.", Demo: AccrualTimingPreview },
    { name: "Budget Variance Bridge", description: "Explain how surcharges and savings add up to the budget variance.", Demo: BudgetVarianceBridge },
    { name: "Cashflow Timing Scenario", description: "See the interim effect of delaying an expected sample receipt.", Demo: CashflowTimingScenario },
    { name: "Journal Balance Check", description: "Show the balancing effect of a matching credit on a sample debit.", Demo: JournalBalanceCheck },
    { name: "Close Lock Calendar", description: "Mark the period closed and show whether sample entries can be drafted.", Demo: CloseLockCalendar },
    { name: "Expense Receipt Policy Sample", description: "Check a fictional receipt threshold and preview the missing-proof state.", Demo: ExpenseReceiptPolicySample },
    { name: "Receivable Aging Bands", description: "Inspect sample open balances broken out by how late they are.", Demo: ReceivableAgingBands },
    { name: "Recurring Expense Projection", description: "Preview how pausing a sample expense changes later monthly values.", Demo: RecurringExpenseProjection },
    { name: "Consolidated Fee Reconciliation", description: "Trace deductions from gross collections to a sample net deposit.", Demo: ConsolidatedFeeReconciliation },
  ],
};
