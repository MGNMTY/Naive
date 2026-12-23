import { Effect } from "effect";
import type { StepContext } from "../../../../engine/program/code.ts";
import { readRecord } from "../../../../engine/workflow-facts.ts";
import type { People } from "../../../../records/types/records.d.ts";

/** At least `least` people work in the venture, counted from the people record. */
export const atLeastPeople = (least: number) => Effect.fnUntraced(function* (ctx: StepContext) {
  const people = (yield* readRecord<People>(ctx.dir, "people/people.json"))?.people ?? [];
  if (people.length >= least) return { holds: true, why: `the venture records ${people.length} people: ${people.map((p) => p.id).join(", ")}` };
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"}, so no change touches the work of ${least}` };
});
