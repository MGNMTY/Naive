// How a request is named (docs/master/B8-inputs-import-fail-request/README.md, section 4.3): after the record type
// wanted and, when the want is about a record, after that record. Never after the activity that asks, so two activities
// with one want name one request, and one activity with two wants names two.
//
//   requestIdFor(PolicyException)                                      wants-policy-exception
//   requestIdFor(PolicyException, { type: Policy, id: "expenses" })    wants-policy-exception--policy--expenses
//   requestIdFor(IpAsset, { type: IpAsset, id: "mark" }, "2027-03-31")  wants-ip-asset--2027-03-31--ip-asset--mark
//
// The last is for what falls due again. A request is written once under its name and an answered one is never opened
// again, so without the day a right renewed once would not be asked about the next time (EE-600).

import { Refused } from "../../core/effect/errors.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { People } from "../../records/types/people.record.ts";
import type { Rec } from "./program.ts";
import { ownersOf } from "./subject.ts";

/** A record type, by the one part of its handle that is read here. */
type Named = Pick<RecordHandle, "id">;
/** The record a want is about, as a program names its own subject: its type and its id. */
export type About = { readonly type: Named; readonly id: string };
/** What a request's name says: the record type wanted, and the record it is about, or null when any record of the type will do, and the day it falls due when it falls due again. */
export type Want = { readonly wants: string; readonly about: { readonly type: string; readonly id: string } | null; readonly due?: string };

/**
 * The parts of a name are held apart by two hyphens. A record type's id never has two together, and one alone would not do:
 * with it, a `policy` about a record called `exception` and any `policy-exception` are one name.
 */
const BETWEEN = "--";
const TYPE = "[a-z][a-z0-9]*(?:-[a-z0-9]+)*";
const DAY = "\\d{4}-\\d{2}-\\d{2}";
/** The day stands before the subject, where a type's first letter keeps the two apart. After the id it could be read as part of it. */
const NAME = new RegExp(`^wants-(${TYPE})(?:(?:${BETWEEN}(${DAY}))?${BETWEEN}(${TYPE})${BETWEEN}(.+))?$`);

/** Whether a text is a day of the calendar, written 2027-03-31. Pure. */
const isDay = (text: string): boolean => {
  const at = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === text;
};

/** The id of the one request for a record type, about a record when one is named. A person is never named: a request about somebody names the record that is about them. `due` is the day it falls due, given only for what falls due again. Pure.
 * Asking for one is a fault in the program and not a failure of a run, so it throws the tagged error, as `placeOf` in acts.ts and `process` in program.ts do. The same goes for a due day that is no day. */
export const requestIdFor = (type: Named, about?: About, due?: string | null): string => {
  if (about?.type.id === People.id) throw new Refused({ rule: "program-definition", message: `a request for ${type.id} is about a person, and a person's id may be their name: name the record that is about them` });
  if (due && !about) throw new Refused({ rule: "program-definition", message: `a request for ${type.id} has the due day ${due} and names no record that falls due: name it` });
  if (due && !isDay(due)) throw new Refused({ rule: "program-definition", message: `the due day of a request for ${type.id} is ${due}, and that is not a day: write it as 2027-03-31` });
  return [`wants-${type.id}`, ...(due ? [due] : []), ...(about ? [about.type.id, about.id] : [])].join(BETWEEN);
};

/** What a request's name says it wants, or null for a name `requestIdFor` did not make. Pure. */
export const wantIn = (id: string): Want | null => {
  const [, wants, due, type, about] = NAME.exec(id) ?? [];
  return wants === undefined ? null : { wants, about: type === undefined || about === undefined ? null : { type, id: about }, ...(due === undefined ? {} : { due }) };
};

/** Whether a new record of a type answers the request with this name: it asks for any record of the type, or for one about a record that this one names. One that falls due again stays open, because a record stated today does not say that the thing was done by its day. Pure. */
export const isAnsweredBy = (request: string, type: Named, record: Rec): boolean => {
  const want = wantIn(request);
  return want?.wants === type.id && want.due === undefined && (want.about === null || ownersOf({ id: want.about.type }, type.id, record).has(want.about.id));
};
