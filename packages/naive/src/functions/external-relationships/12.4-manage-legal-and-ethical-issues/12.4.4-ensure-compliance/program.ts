// external-relationships 12.4.4 "Ensure compliance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source, and the generator never writes it again.

import { e12_4_4 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asksFor, live } from "../../calls-for.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";

export const program = process(e12_4_4, {
  title: "Ensure compliance",
  activities: {
    "12.4.4.1": asksFor({
      activity: "12.4.4.1", title: "Plan and initiate compliance program",
      opens: "a duty owed to somebody outside was missed", reads: [Obligation],
      calls: (f) => live(f, Obligation).filter(({ value }) => value.status === "missed").map(({ id, ref, value }) => ({
        wants: CorrectiveAction, subject: { type: Obligation, id }, due: value.due_date, about: `Put right ${value.title}, owed to ${value.authority} and missed on ${value.due_date}`, basis: [ref],
      })),
    }),
    "12.4.4.2": activity({
      title: "Execute compliance program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // The rule turns on somebody saying a duty was missed, so it is looked at every day and nothing else starts it.
  triggers: [{ kind: "schedule", every: "daily" }],
});
