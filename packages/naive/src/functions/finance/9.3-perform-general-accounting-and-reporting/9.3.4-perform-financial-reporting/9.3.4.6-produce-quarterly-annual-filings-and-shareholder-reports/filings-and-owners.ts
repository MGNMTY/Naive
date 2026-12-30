// 9.3.4.6: asks for the yearly or quarterly report to be signed and filed with each authority that wants one, and sent to the people who own shares.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { StakeholderUpdate } from "../../../../../records/types/stakeholder-update.record.ts";
import { requestOf, type Guarded, type Want } from "../../../asks-for-records.ts";
import { forEachOne, listed, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";
import { gapBetween } from "../../../the-books.ts";
import { filingOf, forTheOwners, hasFallen, movesOf, pastDuties, reportsOwed, type Owed } from "../reports-owed.ts";

/** Every holding, with who holds it and the name of what they hold, where the list says both. */
const holdings = (f: Facts) => kept(f, Ownership).flatMap((o) => o.value.grants.map((g) => {
  const held = o.value.classes.find((c) => c.id === g.class);
  return { grant: g, kind: o.value.holders.find((h) => h.id === g.holder)?.kind, held: held && (held.name ?? held.id) };
}));
/** Who is owed a copy, in words such as "each investor who holds Ordinary shares". A founder has it already, and a pool is nobody yet. */
const recipients = (f: Facts): readonly string[] => {
  const owed = holdings(f).filter((h) => h.kind !== "founder" && h.kind !== "pool" && h.grant.amount > 0), kinds = [...new Set(owed.map((h) => h.kind))];
  return kinds.map((kind) => `each ${kind === "other" || !kind ? "holder" : kind} who holds ${listed([...new Set(owed.flatMap((h) => h.kind === kind ? h.held ?? [] : []))])}`);
};
const openRisks = (f: Facts): readonly Kept<Risk>[] => kept(f, Risk).filter((r) => r.value.status !== "closed");

const file = (f: Facts, owed: Owed): Want => {
  const { title, authority, due_date } = owed.duty.value, risks = openRisks(f).map((r) => r.value.title);
  return { ...filingOf(owed), about: [`Sign ${title} for the period to ${owed.period.end} and file it with ${authority} by ${due_date}.`, ...(risks.length ? [`It names ${risks.length > 1 ? "these risks" : "this risk"}: ${listed(risks)}.`] : [])].join(" ") };
};
const send = (f: Facts): readonly Want[] => {
  const period = forTheOwners(f), to = recipients(f), [shares] = kept(f, Ownership);
  return period && shares && to.length ? [{ type: StakeholderUpdate, subject: { type: Ownership, id: shares.id }, due: period.end, basis: period.statements.map((s) => s.id), about: `Approve the report for ${period.start} to ${period.end} and send it to ${listed(to)}.` }] : [];
};
const wants = (f: Facts): readonly Want[] => [...reportsOwed(f).map((owed) => file(f, owed)), ...send(f)];

export const reportsWanted: Guarded = {
  from: "9.3.4.6", types: [Filing, StakeholderUpdate], dated: true, reads: [FinancialStatement, Obligation, Ownership, Risk],
  ready: goodEnough({
    says: "an approved financial-statement covers a quarter or a year, and the duties, the holdings and the risks are up to date", needs: [FinancialStatement, Obligation, Ownership, Risk],
    lacking: (f) => [
      ...(forTheOwners(f) ? [] : ["an approved financial-statement for a quarter or a year that has ended"]),
      ...pastDuties(f),
      ...holdings(f).flatMap((h) => h.kind && h.held ? [] : [`the holder ${h.grant.holder} and the class ${h.grant.class} of a holding in ownership`]),
      ...openRisks(f).filter((r) => r.value.review_date < f.today).map((r) => `a new look at risk ${r.id}, whose review day was ${r.value.review_date}`),
    ],
  }),
  wants,
  // The statements or the duty no longer stand, or nobody is left who is owed a copy.
  over: (r, f) => !wants(f).some((w) => requestOf(w) === r.id) && (hasFallen(r, f) || r.value.wants === StakeholderUpdate.id && !recipients(f).length),
};
export const reportFigures = (f: Facts): Figures => {
  const used = new Map([...reportsOwed(f).map((owed) => owed.period), forTheOwners(f)].flatMap((p) => p?.statements ?? []).map((s) => [s.id, s]));
  return { "How the main figures moved from the earlier period": forEachOne([...used.values()], (s) => s.id, (s) => movesOf(s.value.figures, gapBetween)) };
};
