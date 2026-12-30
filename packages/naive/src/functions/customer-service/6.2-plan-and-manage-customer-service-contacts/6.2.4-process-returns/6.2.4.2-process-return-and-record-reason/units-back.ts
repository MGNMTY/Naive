// What became of each unit of an approved return: whether it arrived, and where it ended up (APQC 6.2.4.2). Pure: the
// days, the numbers on the unit and the place it went are a person's to say. The day the last unit came follows from them,
// and the reason to count the return by from its case. An approved return commits money, so the door takes a change to it
// from nobody but a person: both are written by the same yes that says the unit arrived.

import type { Check, Facts, Guard, Rec } from "../../../../../engine/program/program.ts";
import { placeOf } from "../../../../../engine/program/acts.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../../records/types/returned-item.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, record } from "../../../activity-tasks.ts";
import { approvedReturns, newUnits, unitsOf, type Unit } from "../returned-units.ts";
import { newReturns, unanswered } from "../6.2.4.1-authorize-return/returns-asked-for.ts";

/** The units of approved returns that nobody has finished with. */
const openUnits = (f: Facts): readonly Unit[] => approvedReturns(f).flatMap((r) => unitsOf(f, r)).filter((u) => !u.ended && (u.status === undefined || u.status === "open" || u.status === "in-progress"));
const coming = (f: Facts): readonly Unit[] => openUnits(f).filter((u) => !u.received_on);
const here = (f: Facts): readonly Unit[] => openUnits(f).filter((u) => u.received_on);
/** A question about units gives way to a return or a unit that has no record yet, so one that never comes holds up no new return. */
const givesWay = (f: Facts): boolean => newReturns(f).length > 0 || newUnits(f).length > 0;
export const isComing = (r: Rec, f: Facts): boolean => !givesWay(f) && coming(f).some((u) => u.id === r.id);
export const isHere = (r: Rec, f: Facts): boolean => !givesWay(f) && here(f).some((u) => u.id === r.id);

const find = (r: Rec, f: Facts) => {
  const unit = held(f, ReturnedItem).find((u) => u.id === r.id);
  return { unit, back: held(f, ReturnAuthorisation).find((x) => x.id === unit?.return) };
};
export const comingShown = (r: Rec, f: Facts): string => {
  const { unit, back } = find(r, f);
  if (!unit || !back) return r.id;
  const all = unitsOf(f, back).filter((u) => u.status !== "withdrawn"), came = all.filter((u) => u.received_on).length;
  return `One unit of ${unit.item} that customer ${back.customer} sends back under return ${back.id}. ${came} of ${all.length} arrived so far.${back.valid_until ? ` The last day to send it is ${back.valid_until}.` : ""}`;
};
export const hereShown = (r: Rec, f: Facts): string => {
  const { unit, back } = find(r, f);
  if (!unit || !back) return r.id;
  const marks = [unit.serial ? `serial number ${unit.serial}` : "", unit.lot ? `lot ${unit.lot}` : ""].filter(Boolean).join(", "), last = unit.checks?.at(-1);
  return `One unit of ${unit.item}${marks ? `, ${marks},` : ""} arrived on ${unit.received_on} under return ${back.id}.${back.resolution ? ` The customer gets: ${back.resolution}.` : ""} ${last ? `When it was looked at on ${last.on}, its condition was ${last.condition}.` : "Nobody has written down its condition."}`;
};

export const arrivalRefused = (r: Rec, f: Facts): string | null => {
  const on = r.value["received_on"], serial = r.value["serial"], { back } = find(r, f);
  if (typeof on === "string" && on > f.today) return `received_on is ${on}, and that day has not come`;
  const twin = serial && back ? unitsOf(f, back).find((u) => u.id !== r.id && u.item === r.value["item"] && u.serial === serial) : undefined;
  return twin ? `serial ${String(serial)} is already on ${twin.id}, and no two units have the same one` : null;
};
export const endRefused = (r: Rec, f: Facts): string | null => {
  const { received_on: came, ended } = r.value as Partial<Unit>;
  if (!ended) return null;
  if (ended.on > f.today) return `ended is on ${ended.on}, and that day has not come`;
  return came && ended.on < came ? `ended is on ${ended.on}, and the unit only arrived on ${came}` : null;
};

/** Each approved return whose every unit arrived and that does not say so yet, with the day the last one did. A unit that was withdrawn is not waited for, and a reason code somebody gave stays. */
export const allArrived = (f: Facts): readonly Rec[] => {
  const short = new Set(newUnits(f).map((r) => r.value["return"]));
  return approvedReturns(f).flatMap((r) => {
    const days = unitsOf(f, r).filter((u) => u.status !== "withdrawn").map((u) => u.received_on ?? ""), received = days.toSorted().at(-1);
    if (!received || days.includes("") || short.has(r.id)) return [];
    const reason_code = r.reason_code ?? held(f, SupportCase).find((c) => c.id === r.case)?.reason;
    return r.received === received && r.reason_code === reason_code ? [] : [record({ ...r, received, reason_code })];
  });
};

/** What a yes about one unit makes of its return, with that unit as the person filled it in. */
export const arrivedWith = (r: Rec, f: Facts): readonly Rec[] => {
  const at = placeOf(ReturnedItem), records = new Map(f.records).set(at, (f.records.get(at) ?? []).map((u) => (u.id === r.id ? r : u)));
  return allArrived({ ...f, records }).filter((x) => x.id === r.value["return"]);
};

export const returnApproved: Guard = {
  says: "a person approved a return, or no return waits for one",
  reads: [placeOf(ReturnAuthorisation)],
  lacks: () => "a person's yes to a return",
  holds: (f) => approvedReturns(f).length > 0 || !held(f, ReturnAuthorisation).some(unanswered),
};
/**
 * Each unit was asked about. One that did not come or is not settled is named and does not fail the activity, or it would
 * hold up the next return; the next run asks about it again. A return that no question is left to complete does fail it.
 */
export const unitsFollowed: Check = {
  says: "a person was asked about each unit of an approved return, and a return whose every unit arrived says when the last one did",
  reads: [ReturnAuthorisation, ReturnedItem, SupportCase].map(placeOf),
  check: (f) => {
    const asking = new Set(here(f).map((u) => u.return)), open = allArrived(f).map((r) => r.id), short = open.filter((id) => !asking.has(id));
    if (short.length) return { ok: false, why: `every unit of ${short.join(", ")} arrived, and received and reason_code of the return do not say when and why` };
    const left = [...newUnits(f).map((r) => `${r.id} is not written yet`), ...coming(f).map((u) => `${u.id} has not arrived`), ...here(f).map((u) => `nobody has said where ${u.id} ended up`)];
    return { ok: true, why: left.length ? "each unit that is known was asked about" : "no unit of an approved return is left to follow", ...(left.length ? { lowers: left.join("; ") } : {}) };
  },
};
