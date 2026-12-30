// capabilities 13.8.7 "Create data models". It does what ./writes.ts says of it: the function that keeps the data model is
// asked to define what the answer to a study is made of, and nothing that is defined already.

import { e13_8_7 } from "./element.ts";
import { activity, changed, process, type Rec } from "../../../../engine/program/program.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { aStudy, claims, list, models, show, studies } from "../study.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  partsOfTheAnswer: {
    id: "partsOfTheAnswer",
    text: "Ask for what the data model must describe so that this study can be answered. Name each thing with what tells one from another, each fact about it with its type and the values it may take, how the things relate, and the rules that must always hold. Use what the models in use already define as it is, and ask only for what is missing. Make sure the people or cases a claim is about, and what it measures, can be told apart. When no claim is given, say that no claim was read, so all of this comes from the question alone. When a claim does not say whom it is about or what is measured, say that instead. When no model is given at all, say that the business has no model yet, so all of it is new. When only a replaced model is given, add nothing to it, and ask its keeper to check first which of these the newer one has.",
  },
} as const;

const PARTS = "parts-for-study";
const handsOver = (r: Rec): boolean => list(r, "deliverables").length > 0;
/** Whether a claim says whom it is about and what is measured. */
const exact = (r: Rec): boolean => { const c = r.value["claim"] as { readonly population?: unknown; readonly measure?: unknown } | undefined; return c?.population !== undefined && c.measure !== undefined; };

export const program = process(e13_8_7, {
  title: "Create data models",
  activities: {
    "13.8.7.N1": activity({
      title: "Create data models",
      entry: aStudy(", and says what will be handed over", handsOver),
      exit: leftBehind("what the answer is made of is asked of the function that keeps the data model", [
        { record: Request, which: requestsFor(VentureDataModel, PARTS), fields: RAISED },
      ], [Bet, VentureDataModel]),
      tasks: {
        "13.8.7.N1.N1": request({
          title: "Ask for what the answer is made of", from: "13.8.7", wants: VentureDataModel, subject: PARTS, reads: [Project], mayRead: [Bet, VentureDataModel], prompt: prompts.partsOfTheAnswer,
          due: (f) => {
            const held = claims(f).standing, usable = held.filter(exact), m = models(f);
            return studies(f).filter(handsOver).map((r) => ({
              of: r.id, basis: [...basisOf(Project, [r]), ...basisOf(Bet, usable), ...basisOf(VentureDataModel, m.standing)],
              inputs: {
                study: show([r], "purpose", "problem", "deliverables"), claims: show(usable, "statement", "claim"), claims_that_do_not_say_enough: show(held.filter((c) => !exact(c)), "statement", "claim"),
                data_models: show(m.standing, "name", "entities", "constraints"), replaced_models: show(m.gone, "name", "entities", "constraints"),
              },
            }));
          },
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(Project, ["purpose", "problem", "deliverables"]), changed(Bet, ["claim"]), changed(VentureDataModel, ["entities"])],
});
