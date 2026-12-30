// The partners who sell with the business, as 3.4.2.3 chooses among them and 3.4.2.7 plans how each one goes on. An
// analyst, a publication or a public body is in the same register and sells nothing, so neither asks about it.
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts } from "../../../../engine/program/program.ts";
import type { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { citing } from "../../reasons-and-choices.ts";
import { all, fileOf } from "../../what-a-run-reads.ts";
import { says } from "../../what-a-text-says.ts";
import { firstOf } from "../what-is-wrong-with-a-draft.ts";

/** The kinds of partner that sell with the business. */
export const SELLS = ["partner", "alliance", "reseller"] as const;
export type Sells = (typeof SELLS)[number];
export const isSalesPartner = (p: Partner): boolean => SELLS.some((k) => k === p.kind);

/** The risks still open that name one of these partners. Pure. */
export const openRisksOn = (f: Facts, partners: readonly Partner[]): readonly Risk[] => {
  const routes = new Set(partners.flatMap((p) => [`${placeOf(Partner)}/${p.id}`, fileOf(Partner, p.id)]));
  return all(f, Risk).filter((r) => r.status !== "closed" && r.related?.some((x) => routes.has(x)));
};
export const riskFile = (r: Risk): string => fileOf(Risk, r.id);
/** What a reason says of a risk that nobody wrote a plan for. */
export const NO_PLAN = "No plan";
/** What is wrong with what the reasons say of these risks: each is named with its plan, or with the words that there is none. Pure. */
export const risksUnsaid = (d: Pick<DecisionRecord, "reasons">, risks: readonly Risk[]): string | null => firstOf(risks.map((r) => {
  const claims = citing(d.reasons, riskFile(r)).map((x) => x.claim).join(" ");
  if (!claims) return null;
  return !says(claims, r.title) ? `the reason that cites ${riskFile(r)} does not say "${r.title}"`
    : r.treatment_plan ? !says(claims, r.treatment_plan) && `the reason that cites ${riskFile(r)} does not say its plan, "${r.treatment_plan}"`
    : !says(claims, NO_PLAN) && `the reason that cites ${riskFile(r)} does not say that no plan is on record`;
}));
