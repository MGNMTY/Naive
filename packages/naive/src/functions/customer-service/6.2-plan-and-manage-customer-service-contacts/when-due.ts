// When an activity of 6.2 opens and when it is done. It opens only while a record is due or one it raised rests on nothing
// any more, so an ordinary day leaves it waiting with its reason and asks nobody to try again. The last record it rested
// on may be the one that was taken away, so it opens for that too, and a person is asked to withdraw what it raised.

import { placeOf } from "../../../engine/program/acts.ts";
import { has, type Check, type Facts, type Guard, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Request } from "../../../records/types/request.record.ts";
import { held, standing, type Due } from "../activity-tasks.ts";

type Gone = (_r: Rec, _f: Facts) => boolean;

/**
 * The guard of an activity that writes what is due from records it cannot do without. `says` is what it waits on once those
 * are there. It names only those as read, because a person is asked for a record a closed guard names, and nobody should be
 * asked for a recall that never happened. Once they are there it rests: a month without a complaint lacks nothing, and nobody
 * is asked to call a question a complaint.
 */
export const whenDue = (says: string, needs: readonly RecordHandle[], due: Due, raised?: { readonly by: string; readonly gone: Gone }): Guard => {
  const there = has(...needs.map(placeOf));
  const left = (f: Facts): boolean => raised !== undefined && held(f, Request).some((r) => r.from === raised.by && r.status === "requested" && raised.gone({ id: r.id, value: r }, f));
  return {
    says: `${there.says}, and ${says}`, reads: there.reads,
    lacks: (f) => (there.holds(f) ? says : there.lacks?.(f) ?? there.says),
    rests: there.holds,
    holds: (f) => (there.holds(f) && due(f).length > 0) || left(f),
  };
};

/** The check that each record that is due stands. With none due the activity opened only to ask about what it raised before, and it has asked. */
export const eachStands = (says: string, type: RecordHandle, reads: readonly RecordHandle[], due: Due): Check => {
  const each = standing(says, type, reads, due, "nothing is due");
  return { ...each, check: (f) => (due(f).length ? each.check(f) : { ok: true, why: "nothing is due, and a person was asked about each request that rests on nothing any more" }) };
};

/** The ids of the records of one type that a request was raised from. */
export const raisedFrom = (r: Rec, type: RecordHandle): readonly string[] => {
  const basis = r.value["basis"], start = `${type.id}/`;
  return Array.isArray(basis) ? basis.flatMap((x: unknown) => (typeof x === "string" && x.startsWith(start) ? [x.slice(start.length)] : [])) : [];
};
