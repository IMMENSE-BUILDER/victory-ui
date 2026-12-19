"use client";

import { useId, useState } from "react";
import { RiAddLine, RiArrowDownSLine, RiCheckLine, RiErrorWarningLine, RiFileList3Line } from "@remixicon/react";
import { cx } from "@/utils/cx";
import type { ExtendedSection } from "./types";

const card = "grid w-full min-w-0 gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3";
const head = "text-body-2-semibold text-text-primary";
const caption = "text-caption-1-regular text-text-secondary";
const number = "text-caption-1-semibold text-text-primary tabular-nums";
const box = "min-w-0 rounded-lg bg-background-secondary-default p-2";
const action = "inline-flex min-h-7 items-center justify-center gap-1 rounded-md border border-border-button-default px-2 text-caption-1-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring motion-reduce:transition-none disabled:opacity-50";
const active = "bg-background-secondary-default ring-1 ring-inset ring-border-button-default";
const success = "text-caption-1-semibold text-state-success-text";

export function PurchaseRequestEnvelope() {
  const [show, setShow] = useState(false);
  const id = useId();
  return (
    <article className={card}>
      <div className="flex items-start justify-between gap-2"><div><p className={head}>PR-126 · Studio lighting</p><p className={caption}>Dept. 24 · Draft request</p></div><RiFileList3Line aria-hidden className="size-5 shrink-0 text-foreground-icon-secondary" /></div>
      <div className={cx(box, "flex items-center justify-between gap-2")}><span className={number}>$640 requested</span><button type="button" className={action} aria-expanded={show} aria-controls={id} onClick={() => setShow(!show)}>Budget<RiArrowDownSLine className={cx("size-4 transition-transform motion-reduce:transition-none", show && "rotate-180")} aria-hidden /></button></div>
      <dl id={id} hidden={!show} className="space-y-1">
        <div className="flex justify-between gap-2"><dt className={caption}>Available before request</dt><dd className={number}>$900</dd></div>
        <div className="flex justify-between gap-2"><dt className={caption}>Available if approved</dt><dd className={number}>$260</dd></div>
      </dl>
    </article>
  );
}

export function ThreeWayReceiptMatch() {
  const [corrected, setCorrected] = useState(false);
  const received = corrected ? 24 : 18;
  return (
    <div className={card}>
      <p className={head}>Three-way match · Lamps</p>
      <dl className="grid grid-cols-3 gap-1">
        {[["PO", 24], ["Received", received], ["Invoiced", 24]].map(([name, qty]) => <div key={name} className={box}><dt className={caption}>{name}</dt><dd className="text-title-3-semibold text-text-primary tabular-nums">{qty}</dd></div>)}
      </dl>
      <div className="flex flex-wrap items-center gap-2">
        <span className={corrected ? success : caption} role="status">{corrected ? "Quantities match" : "6 billed units not recorded as received"}</span>
        <button type="button" className={action} onClick={() => setCorrected(!corrected)}>{corrected ? "Reset sample" : "Record final receipt"}</button>
      </div>
    </div>
  );
}

export function BidOwnershipCostComparison() {
  const [period, setPeriod] = useState<1 | 3>(1);
  const offers = [{ supplier: "Atlas", upfront: 600, annual: 240 }, { supplier: "Kite", upfront: 880, annual: 100 }];
  const total = (upfront: number, annual: number) => upfront + period * annual;
  const lowest = Math.min(...offers.map(({ upfront, annual }) => total(upfront, annual)));
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-1">
        <p className={cx(head, "me-auto")}>Ownership cost</p>
        {([1, 3] as const).map((year) => <button type="button" className={cx(action, year === period && active)} key={year} aria-pressed={period === year} onClick={() => setPeriod(year)}>{year} yr</button>)}
      </div>
      <ul aria-live="polite" className="grid gap-1">{offers.map(({ supplier, upfront, annual }) => {
        const value = total(upfront, annual);
        return <li key={supplier} className={cx(box, "flex items-center gap-2")}><span className={cx(head, "me-auto")}>{supplier}</span>{value === lowest && <span className={success}>Lower</span>}<span className={number}>{"$" + value.toLocaleString("en-US")}</span></li>;
      })}</ul>
    </div>
  );
}

export function SupplierDocumentChecklist() {
  const requirements = ["Insurance certificate", "Service agreement", "Material declaration"];
  const [evidence, setEvidence] = useState<boolean[]>([true, false, false]);
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Supplier evidence</p><span className={number} role="status">{evidence.filter(Boolean).length} / 3 verified</span></div>
      <ul className="divide-y divide-separator-border">
        {requirements.map((requirement, index) => <li key={requirement} className="flex items-center justify-between gap-2 py-1">
          <span className={caption}>{requirement}</span>
          <button type="button" className={action} aria-pressed={evidence[index]} aria-label={"Mark " + requirement + " verified"} onClick={() => setEvidence((flags) => flags.map((flag, n) => n === index ? !flag : flag))}>
            {evidence[index] && <RiCheckLine className="size-4 text-state-success-text" aria-hidden />}{evidence[index] ? "Verified" : "Check"}
          </button>
        </li>)}
      </ul>
    </div>
  );
}

export function PartialReceiptAllocator() {
  const [receive, setReceive] = useState(8);
  const [quarantine, setQuarantine] = useState(0);
  const remaining = 12 - receive;
  return (
    <div className={card}>
      <p className={head}>Receive 12 sample units</p>
      <div className="flex flex-wrap gap-1"><button type="button" className={action} disabled={!remaining} onClick={() => setReceive(receive + 1)}><RiAddLine aria-hidden className="size-4" />Accept one</button>
        <button type="button" className={action} disabled={!remaining} onClick={() => { setReceive(receive + 1); setQuarantine(quarantine + 1); }}>Hold one</button></div>
      <dl className="grid grid-cols-3 gap-1" aria-live="polite">{[["Accepted", receive - quarantine], ["Held", quarantine], ["Expected", remaining]].map(([label, count]) => <div key={label} className={box}><dt className={caption}>{label}</dt><dd className={number}>{count}</dd></div>)}</dl>
      {!remaining && <button type="button" className={cx(action, "justify-self-start")} onClick={() => { setReceive(8); setQuarantine(0); }}>Reset sample</button>}
    </div>
  );
}

export function BackorderSplitLedger() {
  const [partial, setPartial] = useState(true);
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Backorder · 18 units</p><button type="button" className={action} aria-pressed={partial} onClick={() => setPartial(!partial)}>Split delivery</button></div>
      <ol className="grid gap-1" aria-label="Delivery schedule" aria-live="polite">
        {partial && <li className={cx(box, "flex justify-between gap-2")}><span className={caption}>Apr 18 · Available</span><span className={number}>12</span></li>}
        <li className={cx(box, "flex justify-between gap-2")}><span className={caption}>Apr 25 · {partial ? "Remainder" : "All units"}</span><span className={number}>{partial ? 6 : 18}</span></li>
      </ol>
    </div>
  );
}

export function PreferredVendorException() {
  const [request, setRequest] = useState(false);
  return (
    <article className={card}>
      <div className="flex items-start gap-2"><RiErrorWarningLine className="mt-0.5 size-4 shrink-0 text-foreground-icon-secondary" aria-hidden /><div><p className={head}>Alternate supplier</p><p className={caption}>Preferred supplier is out of stock until the launch has passed.</p></div></div>
      <p className={cx(box, request ? success : caption)} role="status">{request ? "Sample deviation recorded for one order only." : "Exception not yet recorded."}</p>
      <button type="button" className={cx(action, "justify-self-start")} onClick={() => setRequest(!request)}>{request ? "Withdraw sample" : "Record one-order exception"}</button>
    </article>
  );
}

export function SubstituteSpecificationCheck() {
  const [sku, setSku] = useState<"a" | "b">("a");
  const passes = sku === "b";
  return (
    <div className={card}>
      <p className={head}>Sample replacement filter</p>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={cx(action, !passes && active)} aria-pressed={!passes} onClick={() => setSku("a")}>S-80</button>
        <button type="button" className={cx(action, passes && active)} aria-pressed={passes} onClick={() => setSku("b")}>S-100</button>
      </div>
      <dl className={cx(box, "grid gap-1")} aria-live="polite">
        <div className="flex justify-between gap-2"><dt className={caption}>Mount required</dt><dd className={number}>100 mm</dd></div>
        <div className="flex justify-between gap-2"><dt className={caption}>Proposed mount</dt><dd className={number}>{passes ? 100 : 80} mm</dd></div>
        <div className="flex justify-between gap-2"><dt className={caption}>Clearance check</dt><dd className={passes ? success : "text-caption-1-semibold text-text-error-primary"}>{passes ? "Fits" : "Too narrow"}</dd></div>
      </dl>
    </div>
  );
}

export function BlanketOrderRelease() {
  const [remaining, setRemaining] = useState(800);
  const release = 320;
  return (
    <div className={card}>
      <p className={head}>Blanket purchase order</p>
      <div className={cx(box, "flex justify-between gap-2")} aria-live="polite"><span className={caption}>Unreleased balance</span><span className={number}>{"$" + remaining}</span></div>
      <p className={caption}>{remaining < release ? "The next $320 exceeds the sample ceiling." : "Release $320 of the preapproved balance."}</p>
      <div className="flex flex-wrap gap-1"><button type="button" className={action} disabled={remaining < release} onClick={() => setRemaining(remaining - release)}>Record sample release</button>
        <button type="button" className={action} disabled={remaining === 800} onClick={() => setRemaining(800)}>Reset</button></div>
    </div>
  );
}

export function SupplierScheduleMargin() {
  const [expedited, setExpedited] = useState(false);
  const margin = expedited ? 4 : -2;
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2"><p className={head}>Delivery vs. due date</p><button type="button" className={action} aria-pressed={expedited} onClick={() => setExpedited(!expedited)}>Expedited</button></div>
      <dl className="grid grid-cols-2 gap-1">
        <div className={box}><dt className={caption}>Needed</dt><dd className={number}>Jun 20</dd></div>
        <div className={box}><dt className={caption}>Arrives</dt><dd className={number}>{expedited ? "Jun 16" : "Jun 22"}</dd></div>
      </dl>
      <p className={expedited ? success : "text-caption-1-medium text-text-error-primary"} role="status">{margin > 0 ? margin + " days of buffer" : Math.abs(margin) + " days late"}</p>
    </div>
  );
}

export const PROCUREMENT_OPERATIONS_SECTION: ExtendedSection = {
  id: "procurement-operations",
  title: "Procurement Operations",
  blurb: "Review quantities, supplier commitments and purchase controls before ordering.",
  file: "procurement-operations.tsx",
  entries: [
    { name: "Purchase Request Envelope", description: "See the purchasing request and the budget balance it would leave.", Demo: PurchaseRequestEnvelope },
    { name: "Three-Way Receipt Match", description: "Compare ordered, received and billed units before paying.", Demo: ThreeWayReceiptMatch },
    { name: "Bid Ownership Cost Comparison", description: "Compare fictional supplier offers including recurring cost.", Demo: BidOwnershipCostComparison },
    { name: "Supplier Document Checklist", description: "Track which supplier evidence items are verified for review.", Demo: SupplierDocumentChecklist },
    { name: "Partial Receipt Allocator", description: "Separate received units that passed inspection from held and missing units.", Demo: PartialReceiptAllocator },
    { name: "Backorder Split Ledger", description: "Compare a partial shipment with receiving all units together.", Demo: BackorderSplitLedger },
    { name: "Preferred Vendor Exception", description: "Explain and record a local one-order exception to sourcing policy.", Demo: PreferredVendorException },
    { name: "Substitute Specification Check", description: "Check a proposed substitute against a required mount dimension.", Demo: SubstituteSpecificationCheck },
    { name: "Blanket Order Release", description: "Simulate a call-off against a fixed purchasing ceiling.", Demo: BlanketOrderRelease },
    { name: "Supplier Schedule Margin", description: "Expose lateness or a delivery buffer relative to a required date.", Demo: SupplierScheduleMargin },
  ],
};
