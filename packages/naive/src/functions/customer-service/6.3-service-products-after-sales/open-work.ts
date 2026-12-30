// When an activity of 6.3 opens and when it is done. Each one keeps a record for every claim or piece of work that is
// due, so it opens while one is due, and also while a record it wrote has lost what it rests on: a person has to be asked
// about that one even when the last claim is gone. A business that has
// cases and no claim is asked nothing: its records lack no part, so the activity rests.

import { placeOf } from "../../../engine/program/acts.ts";
import { has, type Check, type Facts, type Guard, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { raisedBy, standing, type Due } from "../activity-tasks.ts";

type Lost = (_r: Rec, _f: Facts) => boolean;
/** Whether a request this activity raised is no longer due. */
export const requestLost = (activity: string, due: Due): Lost => (r, f) => raisedBy(r, activity) && !due(f).some((d) => d.id === r.id);
/** Whether a decision this activity opened, known by how its id begins, is no longer due. */
export const decisionLost = (begins: string, due: Due): Lost => (r, f) => r.id.startsWith(begins) && !due(f).some((d) => d.id === r.id);

type Work = {
  /** What there is to do, as a sentence that is true while something is due. */
  readonly says: string;
  /** The types it cannot do without. */
  readonly needs: readonly RecordHandle[];
  readonly due: Due;
  /** The records it wrote and nobody has answered, and when one of them has lost what it rests on. Left out, what it writes stands. */
  readonly lost?: { readonly type: typeof DecisionRecord | typeof Request; readonly gone: Lost };
};

export const opensOn = ({ says, needs, due, lost }: Work): Guard => {
  const there = has(...needs.map(placeOf)), waiting = lost?.type === Request ? "requested" : "open";
  return {
    says: `${there.says}, and ${says}`, reads: there.reads,
    lacks: (f) => (there.holds(f) ? says : there.lacks?.(f) ?? there.says),
    rests: there.holds,
    holds: (f) => due(f).length > 0 || (lost !== undefined && (f.records.get(placeOf(lost.type)) ?? []).some((r) => r.value["status"] === waiting && lost.gone(r, f))),
  };
};

/** Done when each record that is due stands. Once nothing is due any more it is done too, because it opened only to ask a person about what was left. */
export const doneWhen = (says: string, writes: RecordHandle, needs: readonly RecordHandle[], due: Due): Check => {
  const stands = standing(says, writes, needs, due, "nothing is due");
  return { ...stands, check: (f) => (due(f).length ? stands.check(f) : { ok: true, why: "nothing is due any more" }) };
};
