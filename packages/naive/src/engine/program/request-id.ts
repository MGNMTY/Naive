// How a request is named (docs/master/B8-inputs-import-fail-request/README.md, section 4.3): after the record type
// wanted and, when the want is about a record, after that record. Never after the activity that asks, so two activities
// with one want name one request, and one activity with two wants names two.
//
//   requestIdFor(PolicyException)                                      wants-policy-exception
//   requestIdFor(PolicyException, { type: Policy, id: "expenses" })    wants-policy-exception--policy--expenses
//   requestIdFor(IpAsset, { type: IpAsset, id: "mark" }, "2027-03-31")  wants-ip-asset--2027-03-31--ip-asset--mark
//
// The day is for what falls due again. A request is written once under its name and an answered one is never opened
// again, so without the day a right renewed once would not be asked about the next time (EE-600).
//
// When something a record rests on changes after the record was handed on, a new look at it is wanted (EE-654), and that
// stands last, never in words of its own:
//
//   requestIdFor(DecisionRecord, { type: DecisionRecord, id: "mail", for: "changed-since" })    wants-decision-record--decision-record--mail--for-changed-since
//
// A record may change under another more than once. While a request for a look at the change is open, the next change is
// said in it. Once it is settled, the next one has a number, from 2: ...--for-changed-since--2

import { Refused } from "../../core/effect/errors.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { People } from "../../records/types/people.record.ts";
import type { Rec } from "./program.ts";
import { ownersOf } from "./subject.ts";

/** A record type, by the one part of its handle that is read here. */
type Named = Pick<RecordHandle, "id">;
/** What may be wanted of a record that is there already. `changed-since`: a new look, because something it rests on changed. The list is closed: a new kind is added here. */
export const WANT_KINDS = ["changed-since"] as const;
export type WantKind = (typeof WANT_KINDS)[number];
/** The record a want is about, as a program names its own subject: its type and its id, and what is wanted of it when that is one of the kinds. `nth` counts the requests for a new look at one record, each after the one before was settled. */
export type About = { readonly type: Named; readonly id: string; readonly for?: WantKind; readonly nth?: number };
/** What a request's name says: the record type wanted, and the record it is about, or null when any record of the type will do, and the day it falls due when it falls due again. */
export type Want = { readonly wants: string; readonly about: { readonly type: string; readonly id: string; readonly for?: WantKind; readonly nth?: number } | null; readonly due?: string };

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

/** Stands between the record's id and the kind. No id may hold it, so the kind is never read as part of an id. */
const FOR = `${BETWEEN}for-`;
/** The kind that may be wanted of one record more than once. */
const AGAIN: WantKind = "changed-since";
const NTH = new RegExp(`^${AGAIN}${BETWEEN}([2-9]|[1-9][0-9]+)$`);
const isKind = (text: string): text is WantKind => (WANT_KINDS as readonly string[]).includes(text);

/** The id of the one request for a record type, about a record when one is named. A person is never named: a request about somebody names the record that is about them. `due` is the day it falls due, given only for what falls due again. Pure.
 * It throws the tagged error, as `placeOf` in acts.ts and `process` in program.ts do, when the subject is a person, the kind is not on the list, the number is none, the due day is no day or the id would read as a kind: each is a fault in the program and not a failure of a run. */
export const requestIdFor = (type: Named, about?: About, due?: string | null): string => {
  if (about?.type.id === People.id) throw new Refused({ rule: "program-definition", message: `a request for ${type.id} is about a person, and a person's id may be their name: name the record that is about them` });
  if (about?.id.includes(FOR)) throw new Refused({ rule: "program-definition", message: `a request for ${type.id} is about ${about.type.id} ${about.id}, and ${FOR} in an id would be read as what is wanted of it` });
  if (about?.for !== undefined && !isKind(about.for)) throw new Refused({ rule: "program-definition", message: `a request for ${type.id} wants "${String(about.for)}" of ${about.type.id} ${about.id}, and it can want only ${WANT_KINDS.join(", ")}` });
  if (about?.nth !== undefined && about.for !== AGAIN) throw new Refused({ rule: "program-definition", message: `a request for ${type.id} has a number, and only a request for a change since has one` });
  if (about?.nth !== undefined && !(Number.isInteger(about.nth) && about.nth > 0)) throw new Refused({ rule: "program-definition", message: `a request for ${type.id} has the number ${about.nth}, and they count from 1` });
  if (due && !about) throw new Refused({ rule: "program-definition", message: `a request for ${type.id} has the due day ${due} and names no record that falls due: name it` });
  if (due && !isDay(due)) throw new Refused({ rule: "program-definition", message: `the due day of a request for ${type.id} is ${due}, and that is not a day: write it as 2027-03-31` });
  return [`wants-${type.id}`, ...(due ? [due] : []), ...(about ? [about.type.id, about.id] : [])].join(BETWEEN) + (about?.for === undefined ? "" : FOR + about.for) + ((about?.nth ?? 1) > 1 ? BETWEEN + about!.nth : "");
};

/** The record a name is about and the kind of the want, or null when what stands after the id is no kind. Pure. */
const aboutIn = (type: string, text: string): Want["about"] => {
  const at = text.lastIndexOf(FOR);
  if (at < 0) return { type, id: text };
  const id = text.slice(0, at), kind = text.slice(at + FOR.length), nth = NTH.exec(kind)?.[1];
  if (nth !== undefined) return id && !id.includes(FOR) ? { type, id, for: AGAIN, nth: Number(nth) } : null;
  return id && !id.includes(FOR) && isKind(kind) ? { type, id, for: kind } : null;
};

/** What a request's name says it wants, or null for a name `requestIdFor` did not make. Pure. */
export const wantIn = (id: string): Want | null => {
  const [, wants, due, type, about] = NAME.exec(id) ?? [];
  if (wants === undefined) return null;
  if (type === undefined || about === undefined) return { wants, about: null };
  const read = aboutIn(type, about);
  return read && { wants, about: read, ...(due === undefined ? {} : { due }) };
};

/** Whether a new record of a type answers the request with this name: it asks for any record of the type, or for one about a record that this one names.
 * A want of a kind stays open until a person settles it: the record it is about was there when it was asked for, and one that is stated says nothing of whether the change was looked at. One that falls due again stays open too, because a record stated today does not say that the thing was done by its day. Pure. */
export const isAnsweredBy = (request: string, type: Named, record: Rec): boolean => {
  const want = wantIn(request);
  return want?.wants === type.id && want.due === undefined && want.about?.for === undefined && (want.about === null || ownersOf({ id: want.about.type }, type.id, record).has(want.about.id));
};
