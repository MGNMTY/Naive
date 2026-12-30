// The monthly statement of each account a subsidiary keeps with its parent (9.7.3.7), added up from the books and the
// payments. Nothing is stored. An account whose payments and entries do not agree gets no statement until they do.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { monthStart, ready, split } from "../../treasury-records.ts";
import { leftOut, say, sum, type Money } from "../../../figures-and-words.ts";
import { kept, todayOf, type Kept } from "../../../records-of-a-run.ts";

type Account = Kept<MoneyAccount>;
/** The month a statement covers is the last whole one. */
const lastMonth = (f: Facts): { readonly from: string; readonly before: string } => ({ from: monthStart(todayOf(f), -1), before: monthStart(todayOf(f)) });
const within = (day: string | undefined, { from, before }: { readonly from: string; readonly before: string }): boolean => day !== undefined && day >= from && day < before;

/** The ledger accounts in use that stand for a money account. */
const ledgers = (f: Facts, a: Account): readonly Kept<LedgerAccount>[] => kept(f, LedgerAccount).filter(({ value: l }) => l.money_account === a.id && l.status !== "retired" && l.status !== "proposed");
/** A bank account is money the business holds, so its ledger account is an asset. What a parent keeps for a subsidiary is owed to it, and is not. */
const isBank = (f: Facts, a: Account): boolean => ledgers(f, a).some((l) => l.value.account_type === "asset");

const paymentsOf = (f: Facts, a: Account): readonly Kept<Payment>[] => kept(f, Payment).filter((p) => p.value.money_account === a.id);
const settled = (f: Facts, a: Account): readonly Kept<Payment>[] => paymentsOf(f, a).filter((p) => p.value.status === "fulfilled");
const booked = (f: Facts): readonly Kept<JournalEntry>[] => kept(f, JournalEntry).filter((e) => e.value.status !== "draft" && e.value.status !== "void");
/** What an entry moves on an account, in the subsidiary's favour when it is above nothing. */
const movesOn = (f: Facts, a: Account, e: Kept<JournalEntry>): readonly Money[] => {
  const on = new Set(ledgers(f, a).map((l) => l.id));
  return e.value.lines.filter((l) => on.has(l.account)).flatMap((l) => [...(l.credit ? [l.credit] : []), ...(l.debit ? [{ value: -l.debit.value, currency: l.debit.currency }] : [])]);
};
const added = (moves: readonly Money[]): number | Readonly<Record<string, number>> => split(moves.map((m) => m.currency), (c) => sum(moves.filter((m) => m.currency === c).map((m) => m.value)));

/** Whether last month's payments come to the same as the entries made for them. A payment the bank sent back counts for nothing, so the books have to say so too. */
const agree = (f: Facts, a: Account): boolean => {
  const month = lastMonth(f), paid = settled(f, a).filter((p) => !p.value.returned && within(p.value.value_date, month)).map(({ value: p }): Money => ({ value: p.direction === "incoming" ? p.amount.value : -p.amount.value, currency: p.amount.currency }));
  const entered = booked(f).filter((e) => within(e.value.entry_date, month) && (e.value.source === "payment" || e.value.source === "bank-statement")).flatMap((e) => movesOn(f, a, e));
  return [...new Set([...paid, ...entered].map((m) => m.currency))].every((c) => sum(paid.filter((m) => m.currency === c).map((m) => m.value)) === sum(entered.filter((m) => m.currency === c).map((m) => m.value)));
};
/** Why an account gets no statement yet, or null when it does. */
const heldBack = (f: Facts, a: Account): string | null => !a.value.party ? "nobody is named as its owner"
  : !ledgers(f, a).length ? "no ledger account in use stands for it"
  : settled(f, a).some((p) => !p.value.value_date) ? "a settled payment has no date"
  : !agree(f, a) ? "its payments and its entries do not agree" : null;
const inHouse = (f: Facts): readonly Account[] => kept(f, MoneyAccount).filter((a) => !isBank(f, a));
const toState = (f: Facts): readonly Account[] => inHouse(f).filter((a) => heldBack(f, a) === null);

/** The entries that add interest or a fee: what the bank side of the house books itself, and not a payment, an opening balance or a correction. */
const isAdded = ({ source, adjustment_kind: kind }: JournalEntry): boolean => source === "financial-instrument" || (source === "adjustment" && !["reclassification", "correction", "elimination"].includes(kind ?? ""));
/** The terms that say how a mistake is questioned. */
const onMistakes = (c: Contract): string => (c.terms ?? []).map((t) => t.text).filter((t) => /\b(question|dispute|challenge|contest|object)\b/i.test(t) && /mistake|error|statement|entry|balance|charge/i.test(t)).join(" ");

export const statementEntry = ready("a subsidiary's account with its owner and its ledger account, and payments that agree with the entries booked for them", [MoneyAccount, LedgerAccount, Payment, JournalEntry], (f) => booked(f).length > 0 && toState(f).length > 0);
export const statementExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const accounts = toState(f), month = lastMonth(f), entries = booked(f), ids = accounts.map((a) => a.id);
  /** One account's own figures, never another's beside them unless each is named. */
  const forEach = <T>(figure: (_a: Account) => Readonly<Record<string, T>>) => split(ids, (id) => Object.assign({}, ...accounts.filter((a) => a.id === id).map(figure)) as Readonly<Record<string, T>>);
  const upTo = (a: Account, before: string) => added(entries.filter((e) => e.value.entry_date < before).flatMap((e) => movesOn(f, a, e)));
  const terms = accounts.flatMap((a) => kept(f, Contract).filter(({ value: c }) => c.counterparty === a.value.party && c.status === "issued").flatMap((c) => { const said = onMistakes(c.value); return said ? [[c.id, said]] : []; }));
  return { ok: true, why: say({
    "The balance at the start and at the end of last month, credits less debits": Object.fromEntries(accounts.map((a) => [a.id, { start: upTo(a, month.from), end: upTo(a, month.before) }])),
    "The interest and fees added last month": forEach((a) => Object.fromEntries(entries.filter((e) => within(e.value.entry_date, month) && isAdded(e.value)).flatMap((e) => { const m = movesOn(f, a, e); return m.length ? [[e.id, added(m)]] : []; }))),
    "Payments sent and not yet settled": forEach((a) => Object.fromEntries(paymentsOf(f, a).filter(({ value: p }) => p.direction === "outgoing" && (p.status === "approved" || p.status === "submitted")).map((p) => [p.id, p.value.amount.value]))),
    "What the agreement says about questioning a mistake": terms.length ? Object.fromEntries(terms) : null,
  }, [
    ...inHouse(f).flatMap((a) => { const why = heldBack(f, a); return why ? [`No statement for ${a.id}: ${why}.`] : []; }),
    ...leftOut(kept(f, JournalEntry).filter((e) => e.value.status === "draft").map((e) => e.id), "the entry is still a draft"),
  ]) };
};
