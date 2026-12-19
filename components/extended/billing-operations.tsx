"use client";

import { useState } from "react";
import { RiAddLine, RiArrowDownSLine, RiCheckLine, RiFileList3Line, RiSubtractLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const card = "grid w-full min-w-0 gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const head = "text-body-2-semibold text-text-primary";
const label = "text-caption-1-regular text-text-secondary";
const mono = "text-caption-1-semibold text-text-primary tabular-nums";
const ok = "text-caption-1-semibold text-state-success-text";
const box = "rounded-lg bg-background-secondary-default p-2";
const button = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring motion-reduce:transition-none disabled:opacity-50";
const usd = (dollars: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(dollars);

export function PartialInvoiceRemittance() {
  const [second, showSecond] = useState(false);
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Invoice 037 · $240</p><RiFileList3Line className="size-4 text-foreground-icon-secondary" aria-hidden /></div>
      <dl className="grid gap-1" aria-live="polite">
        <div className="flex justify-between gap-2"><dt className={label}>Deposit on Apr 4</dt><dd className={mono}>$80</dd></div>
        {second && <div className="flex justify-between gap-2"><dt className={label}>Matched remittance · Apr 16</dt><dd className={mono}>$50</dd></div>}
        <div className={cx(box, "flex justify-between gap-2")}><dt className={head}>Still due</dt><dd className={mono}>{usd(second ? 110 : 160)}</dd></div>
      </dl>
      <button className={cx(button, "justify-self-start")} type="button" aria-pressed={second} onClick={() => showSecond(!second)}>Include second receipt</button>
    </div>
  );
}

export function GraduatedChargeBreakdown() {
  const [units, setUnits] = useState(120);
  const tier1 = Math.min(units, 100);
  const tier2 = Math.max(0, units - 100);
  return (
    <div className={card}>
      <div className="flex items-center gap-1">
        <p className={cx(head, "me-auto")}>{units} sample units</p>
        <button type="button" className={button} disabled={units === 80} aria-label="Reduce units by 20" onClick={() => setUnits(units - 20)}><RiSubtractLine className="size-4" aria-hidden /></button>
        <button type="button" className={button} disabled={units === 160} aria-label="Increase units by 20" onClick={() => setUnits(units + 20)}><RiAddLine className="size-4" aria-hidden /></button>
      </div>
      <dl className={cx(box, "grid gap-1")}>
        <div className="flex justify-between gap-2"><dt className={label}>{tier1} × $0.40</dt><dd className={mono}>{usd(tier1 * .4)}</dd></div>
        <div className="flex justify-between gap-2"><dt className={label}>{tier2} × $0.25</dt><dd className={mono}>{usd(tier2 * .25)}</dd></div>
        <div className="flex justify-between gap-2 border-t border-separator-border pt-1"><dt className={head}>Estimate</dt><dd className={mono} aria-live="polite">{usd(tier1 * .4 + tier2 * .25)}</dd></div>
      </dl>
    </div>
  );
}

export function InvoiceCoverageCalendar() {
  const [next, setNext] = useState(false);
  const days = [25, 26, 27, 28, 29, 30, 1, 2];
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Service days billed</p><button type="button" className={button} aria-pressed={next} onClick={() => setNext(!next)}>May invoice</button></div>
      <ol className="grid grid-cols-8 gap-0.5">
        {days.map((day, index) => {
          const counted = next ? index >= 6 : index < 6;
          return <li key={day} className={cx("grid min-h-7 place-items-center rounded-sm text-caption-1-medium tabular-nums", counted ? "border border-border-button-default bg-background-secondary-default text-text-primary" : "text-text-tertiary")}>{day}<span className="sr-only">{index < 6 ? " April" : " May"}{counted ? ", included" : ", outside invoice"}</span></li>;
        })}
      </ol>
      <p className={label} role="status">{next ? "May 1 onward appears on the May invoice." : "April 25–30 shown; May starts the next invoice."}</p>
    </div>
  );
}

export function BillingEntityPreview() {
  const [branch, setBranch] = useState<"studio" | "field">("studio");
  const record = branch === "studio" ? ["Northline Studio LLC", "US · Sample ref US-102"] : ["Northline Field Ltd", "UK · Sample ref UK-224"];
  return (
    <div className={card}>
      <p className={head}>Invoice billing entity</p>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Sample entities">
        <button type="button" className={cx(button, branch === "studio" && "bg-background-secondary-default")} aria-pressed={branch === "studio"} onClick={() => setBranch("studio")}>Studio</button>
        <button type="button" className={cx(button, branch === "field" && "bg-background-secondary-default")} aria-pressed={branch === "field"} onClick={() => setBranch("field")}>Field office</button>
      </div>
      <address className={cx(box, "not-italic")} aria-live="polite"><p className={head}>{record[0]}</p><p className={label}>{record[1]}</p></address>
    </div>
  );
}

export function ChargeDisputeEvidence() {
  const [evidence, setEvidence] = useState(false);
  const [ready, setReady] = useState(false);
  return (
    <div className={card}>
      <p className={head}>Review a duplicate charge</p>
      <div className={cx(box, "flex items-center justify-between gap-2")}>
        <div><p className={mono}>Sample · $24</p><p className={label}>{evidence ? "Reference receipt attached" : "Receipt not yet attached"}</p></div>
        <button type="button" className={button} disabled={ready} onClick={() => setEvidence(!evidence)}>{evidence ? "Remove" : "Attach sample"}</button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={button} disabled={!evidence} onClick={() => setReady(!ready)}>{ready ? "Reopen" : "Mark ready"}</button>
        <span role="status" className={ready ? ok : label}>{ready ? "Ready for review. Nothing sent." : "Not submitted"}</span>
      </div>
    </div>
  );
}

export function CreditExpiryLadder() {
  const [soon, setSoon] = useState(false);
  const lots = [
    { date: "Apr 30", amount: 20, soon: true },
    { date: "May 31", amount: 45, soon: false },
    { date: "Jun 30", amount: 15, soon: false },
  ];
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Credit expiry dates</p><button type="button" className={button} aria-pressed={soon} onClick={() => setSoon(!soon)}>This month</button></div>
      <ul className="grid gap-1">
        {lots.filter((lot) => !soon || lot.soon).map(({ date, amount, soon: first }) =>
          <li key={date} className={cx(box, "flex items-center justify-between gap-2")}>
            <span className={label}>{date}{first && " · next to expire"}</span><span className={mono}>{usd(amount)}</span>
          </li>)}
      </ul>
    </div>
  );
}

export function BillingConsolidationPreview() {
  const [combine, setCombine] = useState(false);
  return (
    <div className={card}>
      <div className="flex items-start justify-between gap-2"><div><p className={head}>One statement or two</p><p className={label}>Both options total $180.</p></div><button type="button" className={button} aria-pressed={combine} onClick={() => setCombine(!combine)}>Combine</button></div>
      <ul aria-live="polite" className="grid gap-1">
        {combine ? <li className={cx(box, "flex items-center justify-between gap-2")}><span className={head}>Studio + Field</span><span className={mono}>$180</span></li> : <>
          <li className={cx(box, "flex items-center justify-between gap-2")}><span className={label}>Studio</span><span className={mono}>$125</span></li>
          <li className={cx(box, "flex items-center justify-between gap-2")}><span className={label}>Field</span><span className={mono}>$55</span></li>
        </>}
      </ul>
    </div>
  );
}

export function AllocationCreditBreakdown() {
  const [selection, setSelection] = useState([false, true]);
  const invoices = [{ id: "A-21", amount: 32 }, { id: "B-08", amount: 43 }];
  const allocated = invoices.reduce((sum, item, index) => sum + (selection[index] ? item.amount : 0), 0);
  return (
    <div className={card}>
      <p className={head}>Distribute a $75 sample credit</p>
      <ul className="grid gap-1">
        {invoices.map(({ id, amount }, index) => <li key={id} className={cx(box, "flex items-center justify-between gap-2")}>
          <span className={label}>{id} · {usd(amount)}</span>
          <button type="button" className={button} aria-label={"Allocate to invoice " + id} aria-pressed={selection[index]} onClick={() => setSelection((items) => items.map((value, item) => index === item ? !value : value))}>{selection[index] && <RiCheckLine className="size-4" aria-hidden />}{selection[index] ? "Allocated" : "Allocate"}</button>
        </li>)}
      </ul>
      <p className={label} role="status">{usd(75 - allocated)} left to allocate</p>
    </div>
  );
}

export function SeatAssignmentReconciliation() {
  const [verified, setVerified] = useState(false);
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Seat reconciliation</p><button type="button" className={button} aria-pressed={verified} onClick={() => setVerified(!verified)}>Include pending</button></div>
      <div className="grid grid-cols-6 gap-1" aria-hidden>{Array.from({ length: 6 }, (_, index) => <span key={index} className={cx("h-3 rounded-sm border border-border-button-default", index < 3 ? "bg-chart-1" : index < 5 && verified ? "bg-chart-3" : "bg-background-secondary-default")} />)}</div>
      <dl className="grid grid-cols-3 gap-1">
        {[["Active", 3], ["Pending", 2], ["Available", verified ? 1 : 3]].map(([name, value]) => <div key={name} className={box}><dt className={label}>{name}</dt><dd className={mono}>{value}</dd></div>)}
      </dl>
      <p className={label} role="status">{verified ? "Pending invites reserve two seats." : "Capacity counts active seats only."}</p>
    </div>
  );
}

export function RefundDestinationPreview() {
  const [account, setAccount] = useState(false);
  return (
    <div className={card}>
      <div className="flex items-center gap-1"><p className={cx(head, "me-auto")}>Sample return · $58</p><RiArrowDownSLine aria-hidden className="size-4 text-foreground-icon-secondary" /></div>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={cx(button, !account && "bg-background-secondary-default")} aria-pressed={!account} onClick={() => setAccount(false)}>Original card</button>
        <button type="button" className={cx(button, account && "bg-background-secondary-default")} aria-pressed={account} onClick={() => setAccount(true)}>Account credit</button>
      </div>
      <div className={box} role="status"><p className={head}>{account ? "$58 reserved as sample credit" : "$58 back to sample card • 1010"}</p><p className={label}>Preview only. No refund has been issued.</p></div>
    </div>
  );
}

export const BILLING_OPERATIONS_SECTION: ExtendedSection = {
  id: "billing-operations",
  title: "Billing Operations",
  blurb: "Reconcile receipts, credits, usage and invoice scope before they become real charges.",
  file: "billing-operations.tsx",
  entries: [
    { name: "Partial Invoice Remittance", description: "Recalculate what remains due after a matched partial payment.", Demo: PartialInvoiceRemittance },
    { name: "Graduated Charge Breakdown", description: "Price units across consecutive billing tiers instead of one rate.", Demo: GraduatedChargeBreakdown },
    { name: "Invoice Coverage Calendar", description: "See which dates fall inside or outside an invoice period.", Demo: InvoiceCoverageCalendar },
    { name: "Billing Entity Preview", description: "Verify the billing identity that would appear on a sample invoice.", Demo: BillingEntityPreview },
    { name: "Charge Dispute Evidence", description: "Check that a reference receipt is attached before marking a dispute ready.", Demo: ChargeDisputeEvidence },
    { name: "Credit Expiry Ladder", description: "See which credit lots expire first rather than only the total balance.", Demo: CreditExpiryLadder },
    { name: "Billing Consolidation Preview", description: "Preview consolidated or separate statements without changing the total.", Demo: BillingConsolidationPreview },
    { name: "Allocation Credit Breakdown", description: "Allocate a credit pool across selected invoices and see the remainder.", Demo: AllocationCreditBreakdown },
    { name: "Seat Assignment Reconciliation", description: "Separate active and invited seats when estimating remaining capacity.", Demo: SeatAssignmentReconciliation },
    { name: "Refund Destination Preview", description: "Compare a mock original-card refund with an account credit.", Demo: RefundDestinationPreview },
  ],
};
