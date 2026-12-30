// Who answers for the fault. The finding says what went wrong, and who has to stand for it is a person's judgement. When
// it is a supplier, it has to be one the business has. Which supplier is asked to pay back is a question of its own (6.3.3.1).

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { held } from "../../../activity-tasks.ts";
import { asClaim, claimShown, faultShown, isSettled, type Claim, type Step } from "../claim-steps.ts";

export const RESPONSIBLE: Step = {
  needs: "it says what the examination found", asks: "who answers for the fault",
  at: (c, f) => (isSettled(c, f) || c.responsible || c.cover?.covered === "no" ? "past" : c.investigation?.found ? "due" : "early"),
};

export const ANSWERS = `Who answers for this fault? Say yes once you know, and give in responsible who it is: who is business, supplier, carrier or customer, and why is your reason. When it is a supplier, supplier is the id of one of the suppliers shown here. Say no if it is not clear yet, and you are asked again.
Typed at the terminal, responsible is {"who":"supplier","supplier":"supplier-id","why":"The part was faulty when it arrived"}.`;
/** The suppliers a person picks from: the ones who supply the part that failed, and every one when none says so. */
const suppliersFor = (f: Facts, c: Claim): string => {
  const all = held(f, Supplier), part = c.failed_part?.name.toLowerCase(), of = all.filter((s) => s.supplies.some((x) => x.toLowerCase() === part));
  const named = (some: typeof all): string => some.map((s) => `${s.id} (${s.name})`).join(", ");
  if (!all.length) return "The business has no supplier on record.";
  return of.length ? `This part is supplied by ${named(of)}.` : `No supplier is on record for this part. The suppliers are ${named(all)}.`;
};
export const responsibleShown = (r: Rec, f: Facts): string => {
  const c = asClaim(r);
  return `${claimShown(c, f)} ${faultShown(c)} The examination found: ${c.investigation?.found}. ${suppliersFor(f, c)}`;
};
export const responsibleWrong = (r: Rec, f: Facts): string | null => {
  const x = asClaim(r).responsible;
  if (!x) return null;
  if (x.who !== "supplier") return x.supplier ? `it names the supplier ${x.supplier}, and says that the ${x.who} answers for it` : null;
  if (!x.supplier) return "a supplier answers for it, and it does not say which supplier";
  return held(f, Supplier).some((s) => s.id === x.supplier) ? null : `the business has no supplier ${x.supplier}`;
};
