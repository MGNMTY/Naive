// The guard beside the payment's generated table (layer B): never overpaid, the invariant NeverOverpaid of
// docs/master/D2-element-and-record-type-modules-in-effect/models/record-types/InvoicePayment.tla. The table in the
// payment's schema says who approves one and which status follows which. How much its bill still owes sits in other
// records, so a reader fetches them before the door is asked.
//
//   readBill(dir, before, after, file)              the bill and the other payments against it, when the write needs them
//   overpays(before, after, facts)                  why the write would take the bill past what it owes, or null. Pure
//   paymentAdmission(door, before, after, actor, facts)   the table's answer, then the guard's
//
// What counts is approved plus paid. Counting only what is paid lets two approved payments settle one bill twice
// (InvoicePaymentNaive.tla). A refund and a reclaim are money coming back, so they neither count nor give room.

import { basename } from "node:path";
import { Effect } from "effect";
import type { Actor } from "../../../../statechart/src/machine.ts";
import type { IoError, ParseError } from "../../core/effect/errors.ts";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import type { Admission } from "../../platform/graph/admit.ts";
import type { RecordDoor } from "./record-kind.ts";

/** Held by every payment write from the read of the bill until it has written, so of two approvals at once one passes. */
export const PAYMENTS_LOCK = ".naive/payments.lock";
const PAYMENTS = "finance/payments", INVOICES = "finance/invoices";

type Fields = Readonly<Record<string, unknown>>;
interface Money { readonly value: number; readonly currency: string }
/** What an approved or paid payment takes of one bill. */
interface Share { readonly invoice: string; readonly status: "approved" | "fulfilled"; readonly amount: Money }
/** What the guard is measured against: the bill the payment names, null when there is none, and the other payments that take a share of it. */
export interface BillFacts { readonly name: string; readonly bill: Fields | null; readonly others: readonly (Share & { readonly id: string })[] }

const fieldsOf = (x: unknown): Fields | null => (x !== null && typeof x === "object" && !Array.isArray(x) ? x as Fields : null);
const moneyOf = (x: unknown): Money | null => {
  const m = fieldsOf(x);
  return m && typeof m["value"] === "number" && typeof m["currency"] === "string" ? { value: m["value"], currency: m["currency"] } : null;
};

/** The share a payment takes, or null when it names no bill, gives money back, or is neither approved nor paid. */
function shareOf(record: unknown): Share | null {
  const p = fieldsOf(record), amount = moneyOf(p?.["amount"]);
  if (!p || !amount || typeof p["invoice"] !== "string") return null;
  if (p["status"] !== "approved" && p["status"] !== "fulfilled") return null;
  if (p["kind"] !== undefined && p["kind"] !== "payment") return null;
  return { invoice: p["invoice"], status: p["status"], amount };
}

/** What the write asks of the bill: a new or larger share (an approval), the same share now paid, or nothing. */
function asksOf(before: unknown, after: unknown): { readonly share: Share; readonly ask: "approve" | "pay" } | null {
  const was = shareOf(before), share = shareOf(after);
  if (!share) return null;
  if (!was || was.invoice !== share.invoice || was.amount.currency !== share.amount.currency || share.amount.value > was.amount.value) return { share, ask: "approve" };
  return was.status === share.status ? null : { share, ask: "pay" };
}

/** A record as it stands, or null when there is none. */
const stored = (dir: string, file: string) => readJson(ventureFile(dir, file)).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)));

/** Reads the bill and its other payments, or null when the write asks nothing of a bill. A record is named by its file. */
export const readBill = Effect.fnUntraced(function* (dir: string, before: unknown, after: unknown, file: string): Effect.fn.Return<BillFacts | null, IoError | ParseError, "kernel/Files"> {
  const asks = asksOf(before, after);
  if (!asks) return null;
  const { invoice } = asks.share, fs = yield* VentureFs, others: (Share & { id: string })[] = [];
  for (const name of yield* fs.list(ventureFile(dir, PAYMENTS))) {
    if (!name.endsWith(".json") || name.startsWith("_") || name === basename(file)) continue;
    const share = shareOf(yield* stored(dir, `${PAYMENTS}/${name}`));
    if (share?.invoice === invoice) others.push({ ...share, id: basename(name, ".json") });
  }
  return { name: basename(file, ".json"), bill: /^[a-z0-9-]+$/.test(invoice) ? fieldsOf(yield* stored(dir, `${INVOICES}/${invoice}.json`)) : null, others };
});

const PLACES = 6;
/** An amount as a whole number of millionths, so 0.1 and 0.2 make 0.3. */
const exact = (value: number): bigint => (Math.abs(value) < 1e21 ? BigInt(value.toFixed(PLACES).replace(".", "")) : BigInt(value) * 10n ** BigInt(PLACES));
const said = (units: bigint, currency: string): string => {
  const digits = units.toString().padStart(PLACES + 1, "0");
  return `${`${digits.slice(0, -PLACES)}.${digits.slice(-PLACES)}`.replace(/\.?0+$/, "")} ${currency}`;
};
const saidMoney = (m: Money): string => said(exact(m.value), m.currency);

/** Why a write would take its bill past what it owes, or null. A payment of a bill the business holds no record of is not judged. Pure. */
export function overpays(before: unknown, after: unknown, facts: BillFacts | null): string | null {
  const asks = asksOf(before, after);
  if (!asks) return null;
  const { share, ask } = asks;
  if (!facts) return `the bill ${share.invoice} and its other payments were not read, so nothing says what is left to pay on it`;
  if (!facts.bill) return null;
  const noun = `${facts.bill["direction"] === "issued" ? "invoice" : "bill"} ${share.invoice}`;
  const owes = moneyOf(facts.bill["payable_amount"]), status = facts.bill["status"] ?? "draft";
  if (!owes) return `${noun} does not say what it owes, so ${facts.name} is not ${ask === "approve" ? "approved" : "marked as paid"}: fill in its payable amount first`;
  // The model approves only against an issued bill, and nothing is ever paid on a draft or a void one. A payment
  // approved before the bill was disputed or settled may still go out.
  if (ask === "approve" ? status !== "issued" : status === "draft" || status === "void") {
    const way = status === "draft" ? "issue the bill first" : status === "void" ? "nothing is owed on it" : "only an issued one takes a new payment";
    return `${noun} is ${String(status)}, so ${facts.name} is not ${ask === "approve" ? "approved" : "marked as paid"}: ${way}`;
  }
  const taken = facts.others.filter((o) => o.amount.currency === owes.currency).reduce((sum, o) => sum + exact(o.amount.value), 0n);
  const open = exact(owes.value) - taken, left = open > 0n ? open : 0n, asked = exact(share.amount.value);
  // Another currency has no rate here to compare it by, so it is judged only when nothing at all is left.
  if (share.amount.currency === owes.currency ? asked <= left : left > 0n || asked === 0n) return null;
  const by = facts.others.map((o) => `${o.id} (${saidMoney(o.amount)}, ${o.status === "fulfilled" ? "paid" : "approved"})`).join(", ");
  const waiting = facts.others.filter((o) => o.status === "approved").map((o) => o.id);
  return `${facts.name} would pay more than ${noun} owes, so nothing was saved. It is for ${saidMoney(owes)}. `
    + `Already approved or paid: ${by || "nothing"}. Left to pay: ${said(left, owes.currency)}, and ${facts.name} is for ${saidMoney(share.amount)}`
    + (waiting.length ? `. If ${waiting.join(" or ")} will not go out, cancel it first` : "");
}

/** What the door says about one payment write: the table first, then the guard, so an agent's approval that does not fit is refused and never waits as a draft. */
export function paymentAdmission(door: RecordDoor, before: unknown, after: unknown, actor: Actor, facts: unknown): Admission {
  const table = door(before, after, actor);
  if (table.then === "refuse") return table;
  const why = overpays(before, after, facts as BillFacts | null);
  return why === null ? table : { then: "refuse", rule: "guard", why, run: null };
}
