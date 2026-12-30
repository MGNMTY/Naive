// What to do about a customer who broke an arrangement to pay (9.2.4.7): which bills are in default, the four routes to
// choose from and what the debt comes to. A bill that names no arrangement is only overdue, and 9.2.4.2 chases it. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import type { Work } from "../../business.ts";
import { currencyOf, inEach, inOneOrEach, sumIn } from "../../money.ts";
import { inWords, sum, type Figures } from "../../../figures-and-words.ts";
import { DRAWN_UP, type Question } from "../../../open-questions.ts";
import { kept, one, type Kept } from "../../../records-of-a-run.ts";
import { billsOf, customerOf, dueOf, fileOf, lateToday, leftInWords, leftOn, mayBePaid, numberOf, receiptsOf, type Bill } from "../../receivables.ts";
import { mostGivenUp } from "../late-policy.ts";

/** One bill in default. `missed` is the arrangement and the last day it gave, or null once no arrangement stands. */
interface Default { readonly bill: Bill; readonly missed: { readonly deal: Kept<Contract>; readonly due: string } | null }
/** The last day an arrangement gave the customer for something that is past. */
const missedOn = (f: Facts, deal: Kept<Contract>): string | undefined => (deal.value.terms ?? []).flatMap((t) => t.on === "them" && t.due !== undefined && t.due < f.today ? [t.due] : []).toSorted().at(-1);
export const defaults = (f: Facts): Work<Default> => {
  const ready: Default[] = [], blocked: string[] = [];
  for (const b of billsOf(f).filter((x) => x.value.contract !== undefined && leftOn(f, x) > 0)) {
    const deal = one(f, Contract, b.value.contract), due = deal ? missedOn(f, deal) : undefined, isVoid = deal?.value.status === "void", paid = mayBePaid(f, b);
    if (b.value.status === "disputed") { blocked.push(`the invoice ${numberOf(b)} is in dispute, which is settled before anybody is called in default`); continue; }
    if (!deal) { blocked.push(`nobody recorded the contract ${b.value.contract} that the invoice ${numberOf(b)} rests on`); continue; }
    if (lateToday(f, b).amount <= 0 || !(isVoid || (deal.value.status === "issued" && due !== undefined))) continue;
    if (paid) blocked.push(paid);
    else ready.push({ bill: b, missed: isVoid || due === undefined ? null : { deal, due } });
  }
  return { ready, blocked };
};

export const questions = (f: Facts): readonly Question[] => defaults(f).ready.map(({ bill: b, missed }) => {
  const most = mostGivenUp(f, currencyOf(b)), receipts = receiptsOf(f).filter((p) => p.value.invoice === b.id).map((p) => p.value), paid = sumIn(currencyOf(b), receipts.map((p) => p.amount));
  return {
    id: `default-${b.id}`,
    opensWith: DRAWN_UP, settled: {
      question: missed ? `What do we do about ${missed.deal.value.title}, which ${customerOf(b)} did not keep?` : `What do we do about bill ${numberOf(b)}, which ${customerOf(b)} did not pay?`,
      decides: { path: fileOf(b) }, options: ["Agree new terms", "Use a lawyer or agency", `Settle for less${most === null ? "" : `, giving up at most ${most}`}`, "Give up the debt"],
    },
    held: { must: [leftInWords(f, b), missed?.due ?? dueOf(f, b) ?? "", ...(paid > 0 ? [inWords(paid, currencyOf(b))] : []), ...(missed?.deal.value.document ? [missed.deal.value.document] : [])].filter(Boolean), grows: true },
    inputs: { bill: b.value, still_owed: leftInWords(f, b), paid_so_far: inWords(paid, currencyOf(b)), receipts, arrangement: missed?.deal.value ?? "none stands", last_day_missed: missed?.due ?? dueOf(f, b) ?? "none named", signed_copy: missed ? missed.deal.value.document ?? "nobody says where it is" : "none" },
  };
});

export const figures = (f: Facts): Figures => {
  const owed = defaults(f).ready.map((d) => d.bill), sent = kept(f, Invoice).filter(({ value: b }) => b.direction === "issued" && b.status !== undefined && b.status !== "draft" && b.contract !== undefined);
  const paid = (own: readonly Bill[]) => {
    const ids = new Set(own.map((b) => b.id)), got = receiptsOf(f).map((p) => p.value).filter((p) => ids.has(p.invoice ?? "")), last = got.flatMap((p) => p.value_date ?? []).toSorted().at(-1) ?? null;
    return { paid: inEach(got.map((p) => p.amount.currency), (c) => sumIn(c, got.map((p) => p.amount))), last };
  };
  return {
    "What is still owed, before interest and charges": inEach(owed.map(currencyOf), (c) => Object.fromEntries(owed.filter((b) => currencyOf(b) === c).map((b) => [b.id, sum([leftOn(f, b)])]))),
    "What the customer has paid so far and when they last paid": sent.length ? inOneOrEach(sent, customerOf, paid) : null,
  };
};
