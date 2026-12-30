// 9.3.4.7: fills the lines of each return a regulator wants from the agreed statements, and asks for it to be signed and filed under the business's number.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";
import { requestOf, type Guarded, type Want } from "../../../asks-for-records.ts";
import { forEachOne, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";
import { dutiesToReport, filingOf, hasFallen, pastDuties, reportsOwed, type Period } from "../reports-owed.ts";

const usable = (f: Facts): readonly Kept<TaxRegistration>[] => kept(f, TaxRegistration).filter((t) => t.value.status === "active" && t.value.company_id && t.value.registration_name);
/** The number the business reports under: the one the authority itself gave, else the one it pays its own tax by. */
const numberFor = (f: Facts, authority: string): string | undefined =>
  (usable(f).find((t) => t.value.authority === authority) ?? usable(f).find((t) => t.value.tax_scheme === "corporate-income") ?? usable(f)[0])?.value.company_id;
const wants = (f: Facts): readonly Want[] => reportsOwed(f).flatMap((owed) => {
  const { title, authority, basis, due_date } = owed.duty.value, number = numberFor(f, authority);
  return number ? [{ ...filingOf(owed), about: `Sign ${title} for the period to ${owed.period.end} and file it with ${authority} by ${due_date}, under the number ${number}. ${basis} requires it.` }] : [];
});
const statementsUsed = (f: Facts): readonly Kept<FinancialStatement>[] => [...new Map(reportsOwed(f).flatMap((o) => o.period.statements).map((s) => [s.id, s])).values()];

export const returnsWanted: Guarded = {
  from: "9.3.4.7", types: [Filing], dated: true, reads: [Obligation, FinancialStatement, TaxRegistration],
  ready: goodEnough({
    says: "a duty to report is still to come, an approved financial-statement answers its lines, and the business has a number to report under", needs: [Obligation, FinancialStatement, TaxRegistration],
    lacking: (f) => [
      ...(!dutiesToReport(f).length ? ["an obligation to report that is still to come"] : reportsOwed(f).length ? [] : ["an approved financial-statement for the period of the obligation"]),
      ...pastDuties(f),
      ...statementsUsed(f).flatMap((s) => s.value.figures.filter((x) => !x.taxonomy_element).map((x) => `the line of the form that ${x.line} fills in financial-statement ${s.id}`)),
      ...(usable(f).length ? [] : ["an active tax-registration with its number and the name it is held under"]),
    ],
  }),
  wants,
  // The statements were taken back, or the duty does not bind or was met.
  over: (r, f) => !wants(f).some((w) => requestOf(w) === r.id) && hasFallen(r, f),
};
/** The lines of the form. A line is an estimate when a note to the statement says the figure rests on judgement. */
const formOf = (p: Period): unknown => Object.fromEntries(p.statements.flatMap((s) => s.value.figures.flatMap((x) => x.taxonomy_element ? [[x.taxonomy_element, {
  amount: x.amount.value, estimate: (s.value.disclosures ?? []).some((d) => d.topic === "estimate-or-judgement" && d.text.toLowerCase().includes(x.line.toLowerCase())),
}]] : [])));
export const formLines = (f: Facts): Figures => {
  const periods = [...new Map(reportsOwed(f).map(({ period }) => [`${period.start} to ${period.end}`, period])).entries()];
  return { "The amount for each line of the form, and which are estimates": forEachOne(periods, ([days]) => days, ([, p]) => formOf(p)) };
};
