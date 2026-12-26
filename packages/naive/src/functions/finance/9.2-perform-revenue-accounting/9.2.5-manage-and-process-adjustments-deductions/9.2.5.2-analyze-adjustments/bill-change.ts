// The question what to do about a bill a customer says is wrong (9.2.5.2): each way to settle it, with its amount. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { policyOn } from "../../business.ts";
import { currencyOf, inOneOrEach } from "../../money.ts";
import { inWords, sum, type Figures } from "../../../figures-and-words.ts";
import { DRAWN_UP, type Question } from "../../../open-questions.ts";
import { customerOf, fileOf, leftOn, numberOf, type Bill } from "../../receivables.ts";
import { isLetGo, judgeable, nameOf, QUESTIONS, waysFor, type Way } from "../disputes.ts";

/** What the approved policy on changing bills says, and the most it gives back on one bill without asking. */
const policyFor = (f: Facts, currency: string): { readonly rules: readonly string[]; readonly most: string | null } => {
  const p = policyOn(f, /\b(adjust|deduct|disput|refund|credit note)|\b(bill|invoice)s?\b.{0,30}\b(chang|correct)|\b(chang|correct)\w*\b.{0,30}\b(bill|invoice)s?\b/i)?.value;
  const l = p?.limits?.find((x) => x.amount?.currency === currency && /\b(give|given|giving|back|adjust|refund|chang|credit)/i.test(`${x.id} ${x.name} ${x.text ?? ""}`));
  return { rules: p?.rules.map((r) => r.text) ?? [], most: l?.amount ? inWords(l.amount.value, currency) : null };
};
const labelOf = (b: Bill, w: Way): string => w.line === undefined ? `Leave the bill at ${inWords(b.value.payable_amount.value, currencyOf(b))}` : `Take ${w.line} off the bill, ${inWords(-w.change, currencyOf(b))}`;

export const questions = (f: Facts): readonly Question[] => judgeable(f).ready.map((d) => {
  const { bill, said } = d, { rules, most } = policyFor(f, currencyOf(bill)), cause = said.value.root_cause ?? "";
  return {
    id: `${QUESTIONS}${nameOf(f, d)}`,
    opensWith: DRAWN_UP, settled: {
      question: isLetGo(said) ? `Was bill ${numberOf(bill)} wrong all the same, now that ${customerOf(bill)} has let its complaint go?` : `What do we do about bill ${numberOf(bill)}, where ${customerOf(bill)} says: ${said.value.summary.replace(/\.$/, "")}?`,
      decides: { path: fileOf(bill) }, candidates: waysFor(bill).map((w) => ({ id: w.id, label: labelOf(bill, w), proposed_by: { kind: "agent", id: "finance-agent" } })),
    },
    held: { must: [cause, ...(most === null ? [] : [most])], grows: true },
    inputs: { bill: bill.value, complaint: said.value, policy_rules: rules.length ? rules : "no approved policy says", may_give_back_without_asking: most ?? "no approved policy says" },
  };
});
/** What each way does to the bill, and what the customer then owes after what they already paid. Below zero is owed to them. */
export const figures = (f: Facts): Figures => {
  const { ready } = judgeable(f), each = (b: Bill) => Object.fromEntries(waysFor(b).map((w) => [w.id, { change: w.change, owes: sum([leftOn(f, b), w.change]) }]));
  return { "How much the bill would change, and what the customer would then owe": ready.length ? inOneOrEach(ready, (d) => d.bill.id, ([d]) => d ? each(d.bill) : {}) : null };
};
