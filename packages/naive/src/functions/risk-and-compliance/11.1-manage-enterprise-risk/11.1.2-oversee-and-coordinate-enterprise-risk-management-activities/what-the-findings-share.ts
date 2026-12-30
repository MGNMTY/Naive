// What the activities of 11.1.2 that look for findings share: the live risks, and the exit check on what they raised.

import { Effect } from "effect";
import { placeOf, type FieldOf } from "../../../../engine/program/acts.ts";
import { every, type Check, type Facts } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { held } from "../../what-the-rules-share.ts";

/** The risks the business still carries. A closed one is owed nothing more. */
export const liveRisks = Effect.fnUntraced(function* (facts: Facts) {
  return (yield* held(facts, Risk)).filter((r) => r.status !== "closed");
});

/** The check that each finding whose id begins with one of these has the named fields. A finding another activity or a person raised is not held to it. None at all is a good result. */
export const findingsSay = (starts: readonly string[], says: string, ...fields: readonly FieldOf<AuditFinding>[]): Check =>
  every(placeOf(AuditFinding), says, (r) => {
    const empty = starts.some((s) => r.id.startsWith(s)) ? fields.filter((k) => !r.value[k]) : [];
    return empty.length ? `it has no ${empty.join(" and no ")}` : null;
  }, 0);
