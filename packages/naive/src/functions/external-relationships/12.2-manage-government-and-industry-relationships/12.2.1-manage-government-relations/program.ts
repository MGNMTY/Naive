// external-relationships 12.2.1 "Manage government relations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_2_1 } from "./element.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { live, putsToAPerson, type Question } from "../../calls-for.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";

/** Why neither activity that hears advice is written: every record it writes needs three things only a person can say. */
const PERSON_SAYS = "advice-given needs a question, an advisor and what the advisor stands to gain before the first one can be written, only a person can say them, and a person task asks only about a record that is there already";

export const program = process(e12_2_1, {
  title: "Manage government relations",
  activities: {
    "12.2.1.1": activity({
      title: "Assess relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.1.2": putsToAPerson({
      activity: "12.2.1.2", title: "Appoint responsible executives", named: "who-leads-", optionsFromRecords: true,
      opens: "a duty that is still to be met names an authority, and nobody was asked who leads the dealings with it", reads: [Obligation, People], needs: [People],
      calls: (f) => {
        const [first, ...rest] = live(f, People).flatMap(({ value }) => value.people.map((p) => p.id));
        if (first === undefined) return [];
        return live(f, Obligation).filter(({ value }) => value.status === "upcoming").map(({ id, ref, value }): Question => ({
          id: `who-leads-${id}`, question: `Who leads the dealings with ${value.authority}?`, options: [first, ...rest],
          reasons: [{ kind: "context", claim: `The duty ${id} names ${value.authority}` }], cites: ref,
        }));
      },
    }),
    "12.2.1.3": activity({
      title: "Monitor relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.1.4": activity({
      title: "Receive input from internal advisors",
      entry: unwritten,
      exit: unchecked,
      tasks: { "12.2.1.4.N1": task.hole("Ask a person what they want advice on, whom they ask inside the business and what that person stands to gain", PERSON_SAYS) },
    }),
    "12.2.1.5": activity({
      title: "Receive input from external advisors",
      entry: unwritten,
      exit: unchecked,
      tasks: { "12.2.1.5.N1": task.hole("Ask a person what they want advice on, whom they ask outside the business and what that person stands to gain", PERSON_SAYS) },
    }),
    "12.2.1.6": activity({
      title: "Liaise with authorities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // Who leads turns on a duty or the list of people changing, so it is looked at every day.
  triggers: [{ kind: "schedule", every: "daily" }],
  writes: [Handoff],
});
