// The claims nothing is agreed on yet, the recall each belongs to, and what a person reads before they say what was
// agreed. What the supplier answered and what both agreed is only ever what a person said.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { SupplierRecoveryClaim } from "../../../../../records/types/supplier-recovery-claim.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, record } from "../../../activity-tasks.ts";
import { caseOf, claimedSum, goodsInWords } from "../recovery-claims.ts";

/** The claims that are still open and have no agreement, one a person wrote by hand included. */
export const notAgreed = (f: Facts) => held(f, SupplierRecoveryClaim).filter((c) => c.status !== "settled" && c.status !== "void" && !c.agreed);
export const isNotAgreed = (r: Rec, f: Facts): boolean => notAgreed(f).some((c) => c.id === r.id);

/** The recall the case of a claim names now. */
const recallOf = (f: Facts, claim: string): string | undefined => held(f, SupportCase).find((x) => x.id === caseOf(claim))?.recall;
/** The open claims whose case names a recall they do not name. */
export const recallsToName = (f: Facts): readonly Rec[] => notAgreed(f).flatMap((c) => {
  const recall = recallOf(f, c.id);
  return recall === undefined || recall === c.recall ? [] : [record({ ...c, recall })];
});

/** What a yes writes beside what the person said. An agreement binds the business, so it issues a draft, and a claim in dispute stays so until what settles it shows. The case may have joined a recall while the question stood. */
export const agreedNow = (r: Rec, f: Facts): Readonly<Record<string, unknown>> => {
  const recall = recallOf(f, r.id), { status } = r.value;
  return { ...(status === undefined || status === "draft" ? { status: "issued" } : {}), ...(recall === undefined ? {} : { recall }) };
};

const WANTS: Readonly<Record<SupplierRecoveryClaim["asks_for"], string>> = { money: "money", credit: "credit", "new-parts": "new parts", repair: "a repair" };
export const agreementShown = (r: Rec, f: Facts): string => {
  const c = held(f, SupplierRecoveryClaim).find((x) => x.id === r.id);
  if (!c) return r.id;
  const recall = recallOf(f, c.id) ?? c.recall, name = held(f, Supplier).find((s) => s.id === c.supplier)?.name ?? c.supplier, sum = claimedSum(c.costs);
  return `You claim from ${name}${c.supplier_reference === undefined ? "" : `, under their number ${c.supplier_reference}`}. What was wrong: ${c.fault}. The goods at fault: ${goodsInWords(c.goods)}. You ask for ${WANTS[c.asks_for]}, and ${sum === null ? "no cost is written down yet" : `the costs come to ${sum}`}.${recall === undefined ? "" : ` It belongs to the recall ${recall}.`} What both of you agree in writing is what you can hold them to later.`;
};

/** Why what a person said cannot stand, or null: a day that has not come, or an answer or an agreement from before the claim was sent. */
export const agreementFault = (r: Rec, f: Facts): string | null => {
  const { sent_on: sent, answers = [], agreed } = r.value as Partial<SupplierRecoveryClaim>;
  const later = [["answers", answers.map((a) => a.on)], ["agreed", agreed ? [agreed.on] : []]] as const;
  for (const [field, days] of [["sent_on", sent ? [sent] : []], ...later] as const) for (const on of days) {
    if (on > f.today) return `${field} names ${on}, and that day has not come`;
    if (sent !== undefined && on < sent) return `${field} names ${on}, and the claim was sent after that, on ${sent}`;
  }
  return null;
};
