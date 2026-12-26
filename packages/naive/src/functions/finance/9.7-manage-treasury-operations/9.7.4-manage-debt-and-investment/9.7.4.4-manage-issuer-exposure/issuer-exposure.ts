// How much of the business's money rests with each bank or issuer, and who is over the most the policy allows (9.7.4.4).
// Nothing is stored.
import type { Facts } from "../../../../../engine/program/program.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { amountsIn, limitsOn, policiesInForce, ready, split, wordsOnly, type Limit } from "../../treasury-records.ts";
import { leftOut, rounded, say, sum } from "../../../figures-and-words.ts";
import { kept, todayOf, type Kept } from "../../../records-of-a-run.ts";

const investments = (f: Facts): readonly Kept<FinancialInstrument>[] => kept(f, FinancialInstrument).filter((i) => i.value.status === "active" && i.value.kind === "investment");
interface Holding { readonly borrower: string; readonly value: number; readonly currency: string }
/** Each holding with whom it is placed with. Two names with one legal entity identifier are one borrower. */
const holdings = (f: Facts): readonly Holding[] => {
  const held = investments(f), first = (i: FinancialInstrument): string => held.find((x) => i.counterparty_lei && x.value.counterparty_lei === i.counterparty_lei)?.value.counterparty ?? i.counterparty;
  return held.flatMap(({ value: i }) => i.principal ? [{ borrower: first(i), ...i.principal }] : []);
};
const ONE_BORROWER = /\b(borrower|issuer|counterpart|bank|holding)/i;
const limitsOf = (f: Facts): readonly Limit[] => limitsOn(f, /\b(one|single|each|any)\b/i, ONE_BORROWER);

/** Leave somebody gave to stay over the limit, that has not run out: for the policy as a whole, or for the rule on borrowers. */
const leaveOf = (f: Facts, limits: readonly Limit[]): readonly Kept<PolicyException>[] => kept(f, PolicyException).filter(({ value: e }) => {
  const rule = policiesInForce(f).find((p) => p.id === e.policy)?.value.rules.find((r) => r.id === e.rule);
  return e.status === "approved" && Boolean(e.approver) && e.expires >= todayOf(f) && limits.some((l) => l.policy === e.policy && (!e.rule || e.rule === l.id || (rule !== undefined && ONE_BORROWER.test(rule.text))));
});

export const exposureEntry = ready("investments that say how much was placed", [FinancialInstrument], (f) => !investments(f).length || holdings(f).length > 0);
export const exposureExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const held = holdings(f), limits = limitsOf(f), set = limits.filter((l) => l.amount), currencies = held.length ? held.map((h) => h.currency) : set.flatMap((l) => l.amount ? [l.amount.currency] : []);
  /** One figure for each borrower in a currency, so amounts of two currencies are never added. */
  const each = <T>(c: string, figure: (_held: number, _all: number) => T): Readonly<Record<string, T>> => {
    const here = held.filter((h) => h.currency === c), all = sum(here.map((h) => h.value));
    return Object.fromEntries([...new Set(here.map((h) => h.borrower))].toSorted().map((b) => [b, figure(sum(here.filter((h) => h.borrower === b).map((h) => h.value)), all)]));
  };
  // Where two policies each set a limit, the lower one binds.
  const over = (c: string) => { const most = amountsIn(limits, c); return most.length ? each(c, (value) => rounded(value - Math.min(...most))) : {}; };
  return { ok: true, why: say({
    "How much is held with each borrower, and its share of everything invested": split(currencies, (c) => each(c, (value, all) => ({ held: value, share: all ? Math.round((value / all) * 10_000) / 10_000 : 0 }))),
    "How far each borrower is over or under the limit": set.length ? split(currencies, over) : null,
    "Leave to stay over the limit, and until when": set.length ? Object.fromEntries(leaveOf(f, set).map((e) => [e.id, e.value.expires])) : null,
  }, [
    ...leftOut(investments(f).filter((i) => !i.value.principal).map((i) => i.id), "nothing says how much was placed, so every share is of the rest"),
    ...(limits.length ? wordsOnly(limits) : ["No limit has been set for one borrower."]),
    ...(set.length ? [...new Set(held.map((h) => h.currency))].filter((c) => !amountsIn(limits, c).length).map((c) => `No limit has been set for one borrower in ${c}.`) : []),
  ]) };
};
