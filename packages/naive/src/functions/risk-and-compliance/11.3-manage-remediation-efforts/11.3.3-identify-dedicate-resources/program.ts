// risk-and-compliance 11.3.3 "Identify/dedicate resources". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { Effect } from "effect";
import { e11_3_3 } from "./element.ts";
import { create, placeOf, ownRaised } from "../../../../engine/program/acts.ts";
import { activity, changed, has, process, reaches, task } from "../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { nothingOwed, valuesOf } from "../../what-is-still-owed.ts";
import { askForWhatARepairNeeds, standing } from "./what-it-writes.ts";

/** True while the question waits for a person, after a no, and after a yes once both requests are there. */
const askedAndAnswered = nothingOwed(
  "each live repair that can be weighed has its question, and each one a person said yes to has its request for the budget line and for the hours",
  [CorrectiveAction, DecisionRecord, Request],
  (f) => {
    const decisions = valuesOf(f, DecisionRecord), requested = new Set(valuesOf(f, Request).map((r) => r.id));
    const all = valuesOf(f, CorrectiveAction).map((repair) => ({ repair, stands: standing(repair, decisions) }));
    return {
      owed: all.flatMap(({ repair, stands }) => stands.at === "to-ask" ? [`Nobody has been asked what to set aside for the repair "${repair.title}".`]
        : stands.at === "asked" && stands.yes ? [Budget, People].filter((wants) => !requested.has(requestIdFor(wants, { type: CorrectiveAction, id: repair.id }))).map(({ id: wants }) => `The repair "${repair.title}" has a yes and no request for ${wants}.`) : []),
      waits: all.flatMap(({ stands }) => stands.at === "no-plan" ? [stands.waits] : []),
    };
  },
);

export const program = process(e11_3_3, {
  title: "Identify/dedicate resources",
  activities: {
    "11.3.3.N1": activity({
      title: "Identify/dedicate resources",
      entry: has(placeOf(CorrectiveAction)),
      exit: askedAndAnswered,
      tasks: {
        "11.3.3.N1.N1": task.code.compute({
          title: "Put the question of what to set aside for each repair", act: create(DecisionRecord, "id", { ids: ["set-aside-for-"] }), reads: [], mayRead: [CorrectiveAction, MoneySummary, DecisionRecord, ownRaised(Request)],
          compute: (f) => Effect.map(askForWhatARepairNeeds.work(f), ({ records }) => records.filter((r) => "question" in r.value)),
        }),
        "11.3.3.N1.N2": task.code.compute({
          title: "Ask for the budget line and the hours of each repair a person said yes to", act: create(Request, "id", { ids: ["wants-budget--corrective-action--", "wants-people--corrective-action--"] }), reads: [], mayRead: [CorrectiveAction, MoneySummary, DecisionRecord, ownRaised(Request)],
          compute: (f) => Effect.map(askForWhatARepairNeeds.work(f), ({ records }) => records.filter((r) => "wants" in r.value)),
        }),
      },
    }),
  },
  triggers: [reaches(CorrectiveAction, "created", {}), reaches(CorrectiveAction, "active", {}), changed(CorrectiveAction, ["steps"]), changed(DecisionRecord, ["answer"], { ids: ["set-aside-for-"] }), { kind: "request" }],
});
