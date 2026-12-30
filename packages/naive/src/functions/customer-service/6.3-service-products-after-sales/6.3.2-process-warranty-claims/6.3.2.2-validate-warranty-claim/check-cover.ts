// Whether a warranty covers what a customer claims. It is a finding a person makes from the warranty's own words, so they
// are shown when the unit was sold and when it failed, and nothing is worked out for them: no record holds the terms.
// One who was not sure is asked again once an examination has found something.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { ProductRegistration } from "../../../../../records/types/product-registration.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { held } from "../../../activity-tasks.ts";
import { asClaim, caseOf, claimShown, faultShown, isSettled, type Claim, type Step } from "../claim-steps.ts";

export const COVER: Step = {
  needs: "it says when the product failed", asks: "whether a warranty covers it",
  at: (c, f) => {
    if (isSettled(c, f) || (c.cover && !(c.cover.covered === "unsure" && c.investigation?.found))) return "past";
    return c.failed_on === undefined ? "early" : "due";
  },
};

export const COVERED = `Does a warranty cover this? Look at what the warranty says and at the dates, then say yes and give in cover what you found: covered is yes, no or unsure, term is the words of the warranty it rests on, and why is your reason. Leave out term only when no words of a warranty speak of it. This is what you found, and the claim is decided later. Say no if nobody has looked yet, and you are asked again.
Typed at the terminal, cover is {"covered":"yes","term":"Parts are covered for two years","why":"It failed after seven months"}.`;
/** When the unit came to the customer, by its registration and else by the order. */
const soldShown = (c: Claim, f: Facts): string => {
  const unit = held(f, ProductRegistration).find((u) => u.id === c.registration), order = held(f, SalesOrder).find((o) => o.id === caseOf(f, c)?.order);
  if (unit?.bought_on) return `Unit ${unit.id} was bought on ${unit.bought_on}.`;
  if (order) return `It was sold on ${order.issue_date} as order ${order.id}${order.status === "void" ? ", and that sale is void" : ""}.`;
  return unit ? `Unit ${unit.id} was registered on ${unit.registered_on}, and no record says when it was bought.` : "No record says when it was bought, so ask for proof.";
};
export const coverShown = (r: Rec, f: Facts): string => {
  const c = asClaim(r), sent = c.proof?.sent ?? [];
  return [claimShown(c, f), faultShown(c), soldShown(c, f), sent.length ? `They sent ${sent.join(", ")}.` : "They sent no proof.",
    ...(c.investigation?.found ? [`Nobody was sure before. The examination has found since: ${c.investigation.found}.`] : [])].join(" ");
};
export const coverWrong = (r: Rec): string | null => {
  const cover = asClaim(r).cover;
  return cover?.covered === "yes" && !cover.term ? "it says that a warranty covers it, and gives no term that says so" : null;
};
