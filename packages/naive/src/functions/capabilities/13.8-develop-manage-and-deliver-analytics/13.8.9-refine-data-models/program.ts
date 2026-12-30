// capabilities 13.8.9 "Refine data models". It does what ./writes.ts says of it: the change a review asked for is requested
// from the function that makes changes, with how to go back and which reports it touches.

import { e13_8_9 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, changed, process, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { ACCEPTED, list, modelFile, models, reviewed, SEND_BACK, settledWith, show } from "../study.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  changeTheModel: {
    id: "changeTheModel",
    text: "A review sent this data model back. Ask for the change: what changes in the model and why the review wanted it, by its own reasons, leaving out what the model already has. Name each finished report that rests on this model, or say that none was found. Never name a report listed as built from something else. Say how to go back to the model as it was and until when, that a person approves the change, and that they say how it went. Ask for nothing the review did not ask for.",
  },
} as const;

const SENT_BACK = "model-sent-back";
const sentBack = (f: Facts): readonly Rec[] => all(f, DecisionRecord).filter((d) => settledWith(d, SEND_BACK));
/** Each model that still stands and that a review sent back, with that review. */
const toChange = (f: Facts): readonly { readonly review: Rec; readonly model: Rec }[] => sentBack(f).flatMap((review) => models(f).standing.filter((m) => modelFile(m) === reviewed(review)).map((model) => ({ review, model })));
const restsOn = (report: Rec, model: Rec): boolean => list(report, "built_from").some((b) => (b as { readonly record?: unknown }).record === modelFile(model));

const reviewSentBack: Guard = { says: `${placeOf(DecisionRecord)} holds a review that sent a data model back`, reads: [placeOf(DecisionRecord)], holds: (f) => sentBack(f).length > 0 };
const modelStands: Guard = { says: `${placeOf(VentureDataModel)} holds the model that was sent back, and no newer one has taken its place`, reads: [placeOf(VentureDataModel), placeOf(DecisionRecord)], holds: (f) => toChange(f).length > 0 };

export const program = process(e13_8_9, {
  title: "Refine data models",
  activities: {
    "13.8.9.N1": activity({
      title: "Refine data models",
      entry: both(reviewSentBack, modelStands),
      exit: leftBehind("the change the review wanted is asked for, with how to go back and the reports it touches", [
        { record: Request, which: requestsFor(ChangeRequest, SENT_BACK), fields: RAISED },
      ], [Artifact]),
      tasks: {
        "13.8.9.N1.N1": request({
          title: "Ask for the change the review wanted", from: "13.8.9", wants: ChangeRequest, subject: SENT_BACK, reads: [DecisionRecord, VentureDataModel], mayRead: [Artifact], prompt: prompts.changeTheModel,
          due: (f) => toChange(f).map(({ review, model }) => {
            const reports = all(f, Artifact), resting = reports.filter((r) => restsOn(r, model));
            return {
              of: model.id, basis: [...basisOf(DecisionRecord, [review]), ...basisOf(VentureDataModel, [model]), ...basisOf(Artifact, resting)],
              inputs: { review: show([review], "question", "answer", "reasons"), data_model: show([model], "name", "entities", "constraints"), reports_that_rest_on_it: show(resting, "title", "built_at", "built_from"), reports_built_from_something_else: show(reports.filter((r) => !resting.includes(r)), "title", "built_from") },
            };
          }),
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(DecisionRecord, ["answer", "reasons"], { ids: [`${ACCEPTED}-`] }), changed(VentureDataModel, ["entities"])],
});
