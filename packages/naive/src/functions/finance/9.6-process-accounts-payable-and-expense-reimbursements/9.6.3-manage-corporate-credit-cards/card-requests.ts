// A company card somebody asked for: who it is for, what the rules allow, what such spending costs now, and the credit left.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { holds, inWords, oneOrEach, rounded, total } from "../../figures-and-words.ts";
import type { Question } from "../../open-questions.ts";
import { inForce } from "../../policies-in-force.ts";
import { fileOf, readerOf, sortedBy, type Sorted } from "../../records-of-a-run.ts";

const instruments = readerOf(FinancialInstrument), lists = readerOf(People), charges = readerOf(SpendRegister), asked = readerOf(DecisionRecord, "card-");
type Person = People["people"][number];
type Card = FinancialInstrument & { readonly limit: NonNullable<FinancialInstrument["limit"]>; readonly purpose: string };
const hasLimit = (c: FinancialInstrument): c is Card => c.limit !== undefined && c.purpose !== undefined;
const cards = (f: Facts, status: FinancialInstrument["status"]): readonly FinancialInstrument[] => instruments(f).map((c) => c.value).filter((c) => c.kind === "credit-card" && c.status === status);

/** The person on the people list a card is for: the one its purpose names, by their whole name. */
const holderOf = (f: Facts, c: FinancialInstrument): Person | undefined => lists(f).flatMap((l) => l.value.people).filter((p) => holds(c.purpose ?? "", p.name)).toSorted((a, b) => b.name.length - a.name.length)[0];
/** A card that can be put to a person, with whoever it is for. */
export type CardAsked = { readonly card: Card; readonly person: Person };
export const nothingAsked = (f: Facts): boolean => cards(f, "proposed").length === 0;
export const noLimitWritten = (f: Facts): readonly string[] => [...cards(f, "active"), ...cards(f, "proposed")].filter((c) => c.limit === undefined).map((c) => `the financial instrument ${c.id} has no limit written`);
export const cardsAsked = (f: Facts): Sorted<CardAsked> => {
  const each = cards(f, "proposed").map((card) => ({ card, person: holderOf(f, card) }));
  const sorted = sortedBy(each, ({ card, person }) => (!person ? [`the card ${card.id} names nobody on the people list as the one it is for`] : person.role.trim() ? [] : [`the people list gives no role for ${person.id}`]));
  return { waits: sorted.waits, ready: sorted.ready.flatMap(({ card, person }) => (person && hasLimit(card) ? [{ card, person }] : [])) };
};

/** The most the rules allow, on one card and on all cards together, in the currency of a card. */
const cardPolicies = (f: Facts): readonly Policy[] => inForce(f, "treasury").filter((p) => /\bcards?\b/i.test([p.title, p.scope, ...p.rules.map((r) => r.text), ...(p.limits ?? []).map((l) => l.name)].join(" ")));
const isForAll = (name: string): boolean => /\b(all|together|total)\b/i.test(name);
const mostOn = (f: Facts, currency: string, which: "one" | "all"): number | null =>
  cardPolicies(f).flatMap((p) => p.limits ?? []).find((l) => /\bcards?\b/i.test(l.name) && l.amount?.currency === currency && isForAll(l.name) === (which === "all"))?.amount?.value ?? null;

const MONTHS: Partial<Record<SpendRegister["cadence"], number>> = { monthly: 1, quarterly: 3, annual: 12 };
const PLAIN = new Set(["company", "business", "card", "cards", "with", "that", "this", "from", "their", "when", "will", "month", "monthly", "purchases", "costs"]);
const tellingWords = (text: string): readonly string[] => (text.toLowerCase().match(/[\p{L}]{4,}/gu) ?? []).filter((w) => !PLAIN.has(w));
type Charge = { readonly id: string; readonly what: string; readonly vendor: string; readonly cadence: string; readonly aMonth: number | null; readonly currency: string };
/** What the business already pays for the same thing, by the month. A charge paid once or by use has no monthly cost. */
const chargesLike = (f: Facts, { card, person }: CardAsked): readonly Charge[] => {
  const about = new Set(tellingWords(card.purpose.replace(person.name, "")));
  return charges(f).filter((c) => c.value.status !== "cancelled" && tellingWords(`${c.value.purpose} ${c.value.vendor}`).some((w) => about.has(w))).map(({ id, value: c }) => {
    const months = MONTHS[c.cadence];
    return { id, what: c.purpose, vendor: c.vendor, cadence: c.cadence, aMonth: months === undefined ? null : rounded(c.amount / months), currency: c.currency };
  });
};

/** The question of each card somebody asked for, as it should be put now. */
export const cardQuestions = (f: Facts): readonly Question[] => cardsAsked(f).ready.map((a) => {
  const { card, person } = a, cur = card.limit.currency, id = `card-${card.id}`, standing = asked(f).find((d) => d.id === id), most = mostOn(f, cur, "one"), above = most !== null && most < card.limit.value;
  const like = chargesLike(f, a), known = like.filter((c) => c.aMonth !== null), rules = cardPolicies(f), left = creditLeft(f, a);
  const must = [person.role, ...(above ? [inWords(card.limit.value, cur), inWords(most, cur)] : []), ...known.map((c) => inWords(c.aMonth ?? 0, c.currency))];
  return {
    id, ...(standing ? { standing } : {}),
    settled: { question: `Does ${person.name} get a company card? It is asked for so that ${card.purpose}.`, options: [`${inWords(card.limit.value, cur)} a month, as asked`, ...(above ? [`${inWords(most, cur)} a month, the most the rules allow without asking`] : []), "No card"] },
    inputs: {
      person: { name: person.name, role: person.role, file: fileOf(People, "people") }, "asked for": { purpose: card.purpose, limit: `${inWords(card.limit.value, cur)} a month` },
      rules: rules.map((p) => ({ file: fileOf(Policy, p.id), rules: p.rules.map((r) => r.text), limits: (p.limits ?? []).map((l) => ({ name: l.name, amount: l.amount, text: l.text })) })),
      "what such spending costs now": like.length ? like.map((c) => ({ file: fileOf(SpendRegister, c.id), vendor: c.vendor, purpose: c.what, cadence: c.cadence, cost: c.aMonth === null ? "paid once or by use, so what a month costs is not known" : `${inWords(c.aMonth, c.currency)} a month` })) : "no such charge is on record, so past spending was not checked",
      "must say": must,
    },
    held: { must, may: [inWords(card.limit.value, cur), ...(most === null ? [] : [inWords(most, cur)]), ...[mostOn(f, cur, "all"), left].flatMap((n) => (n === null ? [] : [inWords(n, cur)]))] },
    cites: [fileOf(People, "people"), ...rules.map((p) => fileOf(Policy, p.id)), ...like.map((c) => fileOf(SpendRegister, c.id))],
  };
});
/** What the limit on all cards leaves once this one is granted, or null where the rules set none in its currency. */
const creditLeft = (f: Facts, { card }: CardAsked): number | null => {
  const all = mostOn(f, card.limit.currency, "all");
  return all === null ? null : rounded(all - total(cards(f, "active").filter((c) => c.limit?.currency === card.limit.currency), (c) => c.limit?.value ?? 0) - card.limit.value);
};
export const creditLeftIfGranted = (f: Facts): unknown => oneOrEach(Object.fromEntries(cardsAsked(f).ready.flatMap((a) => { const left = creditLeft(f, a); return left === null ? [] : [[a.card.id, left]]; })));
