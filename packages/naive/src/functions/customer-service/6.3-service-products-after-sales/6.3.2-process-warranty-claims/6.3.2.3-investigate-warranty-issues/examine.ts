// What an examination of a claim found, and how each unit that came back for one was looked at. Both are only ever what
// somebody saw. Process 6.2.4 writes that a unit came back and where it ended up. This writes the looks at it.
//
// Not built: asking for the faulty part, and booking a visit to the customer.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../../records/types/returned-item.record.ts";
import { held } from "../../../activity-tasks.ts";
import { asClaim, claimShown, claimsOf, faultShown, isSettled, wrongDay, type Claim, type Step } from "../claim-steps.ts";

type Unit = ReturnedItem & { readonly id: string };
const asUnit = (r: Rec): Unit => ({ ...r.value, id: r.id }) as Unit;
/** The claim a unit came back for, while somebody still works on it: its return names the case the claim is about. */
const claimBehind = (u: Unit, f: Facts): Claim | undefined => {
  const at = u.return === undefined ? undefined : held(f, ReturnAuthorisation).find((x) => x.id === u.return)?.case;
  return at === undefined ? undefined : claimsOf(f).find((c) => c.case === at && !isSettled(c, f));
};
const unexamined = (f: Facts): readonly Unit[] => held(f, ReturnedItem).filter((u) =>
  u.received_on !== undefined && !u.ended && !["resolved", "closed", "withdrawn"].includes(u.status ?? "open") && !u.checks?.length && claimBehind(u, f) !== undefined);
/** A unit that is here, for a claim somebody still works on, and that nobody has looked at. */
export const isUnexamined = (r: Rec, f: Facts): boolean => unexamined(f).some((u) => u.id === r.id);
export const unitsWait = (f: Facts): boolean => unexamined(f).length > 0;
/** The units nobody has looked at yet, as the grade of the run names them. */
export const unitsUnsaid = (f: Facts): readonly string[] => { const left = unexamined(f).map((u) => u.id); return left.length ? [`nobody has said yet how ${left.join(", ")} was examined`] : []; };

export const LOOKED = `Has somebody examined this unit? Say yes once they have, and give in checks each look at it: on is the day, by is who looked, how is what they did, and condition is as-new, used, repairable or beyond-repair. Say no if nobody has looked yet, and you are asked again.
Typed at the terminal, checks is a list such as [{"on":"2026-12-01","by":"who-looked","how":"Opened it and tested the switch","condition":"repairable"}].`;
export const unitShown = (r: Rec, f: Facts): string => {
  const u = asUnit(r), c = claimBehind(u, f);
  return `One unit of ${u.item}${u.serial ? ` with serial number ${u.serial}` : ""} came back on ${u.received_on} under return ${u.return}.${c ? ` ${claimShown(c, f)} ${faultShown(c)}` : ""}`;
};
export const unitWrong = (r: Rec, f: Facts): string | null => {
  const u = asUnit(r), checks = u.checks ?? [];
  if (u.checks && !checks.length) return "checks holds no look at the unit";
  for (const [n, x] of checks.entries()) {
    const which = checks.length > 1 ? `look ${n + 1} at the unit` : "the look at the unit";
    if (!x.how) return `${which} does not say how it was done`;
    if (!x.by) return `${which} does not say by whom`;
    const day = wrongDay(`the day of ${which}`, x.on, f, { day: u.received_on, was: "the unit arrived" });
    if (day) return day;
  }
  return null;
};

export const FINDING: Step = {
  needs: "it says whether a warranty covers it", asks: "what the examination found",
  at: (c, f) => (isSettled(c, f) || c.investigation?.found || c.cover?.covered === "no" ? "past" : c.cover ? "due" : "early"),
};
export const FOUND = `What did the examination find? Say yes once somebody has looked into it, and give in investigation what they found: found is what is wrong and what caused it, by is who looked, and shown_by names what shows it, such as a report or a photo. You may leave out by and shown_by when you do not know them. Say no if nobody has looked yet, and you are asked again.
Typed at the terminal, investigation is {"by":"who-looked","found":"The weld broke under normal use","shown_by":["report.pdf"]}.`;
/** What the looks at the units that came back for a claim say. */
const looksAt = (c: Claim, f: Facts): readonly string[] => {
  const under = new Set(held(f, ReturnAuthorisation).filter((x) => x.case === c.case).map((x) => x.id));
  return held(f, ReturnedItem).filter((u) => u.return !== undefined && under.has(u.return)).flatMap((u) => (u.checks ?? []).map((x) => `Unit ${u.id} was examined on ${x.on}${x.how ? `: ${x.how}` : ""}. Its condition is ${x.condition}.`));
};
export const findingShown = (r: Rec, f: Facts): string => {
  const c = asClaim(r), { by, due } = c.investigation ?? {};
  return [claimShown(c, f), faultShown(c), `${c.cover?.covered === "yes" ? "A warranty covers it" : "Nobody is sure whether a warranty covers it"}: ${c.cover?.why}.`,
    ...(by ? [`${by} looks into it.`] : []), ...(due ? [`It is due on ${due}.`] : []), ...looksAt(c, f)].join(" ");
};
export const findingWrong = (r: Rec): string | null => {
  const i = asClaim(r).investigation;
  return i && !i.found ? "investigation does not say what was found" : null;
};
