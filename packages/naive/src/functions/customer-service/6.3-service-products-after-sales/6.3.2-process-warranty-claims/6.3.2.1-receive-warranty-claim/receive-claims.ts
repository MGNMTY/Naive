// A customer claims under a warranty by writing in, so a claim arrives as a support case with the reason warranty. Code
// writes a claim beside each such case, with the registered unit it is about where only one can be meant. When the fault
// was found, which part failed, what came with the claim and what the customer wants is theirs to say, so a person is asked.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { ProductRegistration } from "../../../../../records/types/product-registration.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, record } from "../../../activity-tasks.ts";
import { asClaim, caseOf, claimIdFor, claimShown, claimsOf, isClaimed, isSettled, withFields, wrongDay, type Step } from "../claim-steps.ts";

/** The registered units a case can be about: the customer's own of that product, and of those the ones of its order when any is. */
const unitsOf = (f: Facts, x: SupportCase | undefined) => {
  if (!x?.customer || !x.product) return [];
  const theirs = held(f, ProductRegistration).filter((u) => u.customer === x.customer && u.product === x.product && u.status !== "retired"), sold = theirs.filter((u) => x.order !== undefined && u.order === x.order);
  return sold.length ? sold : theirs;
};
/** The one unit a case is about, or undefined when none or several could be, because a unit is never guessed. */
const unitOf = (f: Facts, x: SupportCase | undefined): string | undefined => { const [one, ...more] = unitsOf(f, x); return more.length ? undefined : one?.id; };

/** A claim for each case that is one and has none yet, one a person wrote included. */
export const newClaims = (f: Facts): readonly Rec[] => {
  const there = new Set(claimsOf(f).map((c) => c.case));
  return held(f, SupportCase).filter((x) => isClaimed(x) && !there.has(x.id)).map((x) => record({ id: claimIdFor(x.id), status: "open", case: x.id, registration: unitOf(f, x) }));
};
/** The claims that name no unit though one is registered now. Once a person has answered, the unit is theirs to change. */
export const unitsFound = (f: Facts): readonly Rec[] => claimsOf(f).flatMap((c) => {
  const registration = c.registration === undefined && (c.status ?? "open") === "open" && !isSettled(c, f) ? unitOf(f, caseOf(f, c)) : undefined;
  return registration === undefined ? [] : [withFields(c, { registration })];
});

export const RECEIVE: Step = {
  needs: "the claim is written down", asks: "when it failed and what the customer asks for",
  at: (c, f) => (isSettled(c, f) || (c.failed_on !== undefined && c.asks_for !== undefined) ? "past" : "due"),
};

export const RECEIVED = `What did the customer say went wrong? Say yes once you know, and give in failed_on the day the fault was found, and in asks_for what they want: repair, replacement, refund or credit. Give what else you know: in failed_part the part that failed, in proof what they sent, and in registration the unit when several are registered. Leave out what you do not know. Say no if you have not heard from them yet, and you are asked again.
Typed at the terminal, failed_part is {"name":"the part","number":"its part number"} and proof is {"sent":["photo.jpg"]}.`;
export const receivedShown = (r: Rec, f: Facts): string => {
  const c = asClaim(r), units = unitsOf(f, caseOf(f, c));
  const which = units.map((u) => `${u.id}${u.serial ? ` (serial number ${u.serial})` : ""}`).join(" and ");
  return `${claimShown(c, f)} ${c.registration ? `It is about the registered unit ${c.registration}.` : units.length ? `They have registered ${which}, and nobody said which it is.` : "They have registered no such unit."}`;
};
export const receivedWrong = (r: Rec, f: Facts): string | null => {
  const c = asClaim(r), unit = held(f, ProductRegistration).find((u) => u.id === c.registration);
  if (c.registration !== undefined && !unit && c.registration !== r.asked?.["registration"]) return `registration names ${c.registration}, and no such unit is registered`;
  return wrongDay("failed_on", c.failed_on, f, { day: unit?.bought_on, was: "the unit was bought" });
};
