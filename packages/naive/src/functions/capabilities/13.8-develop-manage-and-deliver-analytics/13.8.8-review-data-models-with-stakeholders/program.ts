// capabilities 13.8.8 "Review data models with stakeholders". It does what ./writes.ts says of it: a person accepts the model
// or sends it back, and a meeting is asked for when more than one person has to look at it.

import { e13_8_8 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, changed, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { ACCEPT, aStudy, list, modelFile, SEND_BACK, show, studies } from "../study.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  canItAnswer: {
    id: "canItAnswer",
    text: "A data model is about to be reviewed. Ask in one sentence whether this model can answer the question the study is for. Name the model, and use the study's own reason. When several studies are given, ask about the one whose question this model describes. Do not say whether it can, because a person judges that.",
  },
  whoLooks: {
    id: "whoLooks",
    text: "Ask for a meeting to look at this data model. Say who should be there and in which part: whoever backs the study, who runs it and who keeps the model. Say what they must settle, which is whether the model can answer the question. Say how long is enough: ten minutes for a small model. Name only the people you are given.",
  },
} as const;

const REVIEW = "review-of-model", ACCEPTED = "model-accepted";
/** The models put up for review that name each thing with at least one fact about it. */
const toReview = (f: Facts): readonly Rec[] => all(f, VentureDataModel).filter((r) => r.value["status"] === "in-review" && list(r, "entities").every((e) => ((e as { readonly attributes?: readonly unknown[] }).attributes ?? []).length > 0));
const modelReady: Guard = { says: `${placeOf(VentureDataModel)} holds a data model in review, and each thing it names has its facts`, reads: [placeOf(VentureDataModel)], holds: (f) => toReview(f).length > 0 };
/** The class of decision that lets somebody accept a model: the first one that names a model and lets its owner decide. */
const right = (f: Facts): string | undefined => {
  const classes = all(f, DecisionRights).flatMap((r) => list(r, "classes")) as readonly { readonly id: string; readonly description?: string; readonly level: string }[];
  return classes.find((c) => c.level.startsWith("decide") && /\bmodels?\b/i.test(`${c.id.replaceAll("-", " ")} ${c.description ?? ""}`))?.id;
};
/** Everybody who backs or runs a study or keeps this model, each once. */
const people = (f: Facts, model: Rec): ReadonlySet<unknown> => new Set([...studies(f).flatMap((r) => [r.value["sponsor"], r.value["manager"]]), model.value["steward"]].filter((x) => x !== undefined));
const isReview = (r: Rec): boolean => r.id.startsWith(`${ACCEPTED}-`);

export const program = process(e13_8_8, {
  title: "Review data models with stakeholders",
  activities: {
    "13.8.8.N1": activity({
      title: "Review data models with stakeholders",
      entry: both(modelReady, aStudy("")),
      exit: leftBehind("a person has accepted the model or sent it back, and everybody who has to look at it is asked for", [
        { record: DecisionRecord, which: (r, f) => all(f, VentureDataModel).some((m) => r.id === `${ACCEPTED}-${m.id}`), fields: ["id", "question", "decides", "options", "answer", "reasons", "decided_by", "decided_at", "provenance", "status"] },
        { record: Request, which: requestsFor(Meeting, REVIEW), fields: RAISED, unless: "one person backs the study, runs it and keeps the model" },
      ], [DecisionRights]),
      tasks: {
        "13.8.8.N1.N1": request({
          title: "Ask for a meeting on the model", from: "13.8.8", wants: Meeting, subject: REVIEW, reads: [VentureDataModel, Project], prompt: prompts.whoLooks,
          due: (f) => toReview(f).filter((m) => people(f, m).size > 1).map((m) => ({
            of: m.id, basis: [...basisOf(Project, studies(f)), ...basisOf(VentureDataModel, [m])], inputs: { studies: show(studies(f), "name", "sponsor", "manager"), data_model: show([m], "name", "steward", "entities") },
          })),
        }),
        "13.8.8.N1.N2": leaving(task.worker.generate({
          title: "Put the question about the model", act: create(DecisionRecord, "id", { ids: [ACCEPTED] }), reads: [VentureDataModel, Project], mayRead: [DecisionRights], prompt: prompts.canItAnswer, fills: ["question"],
          each: (f) => toReview(f).map((m) => {
            const id = `${ACCEPTED}-${m.id}`, authority = right(f);
            return { about: id, fixed: { id, decides: { record: VentureDataModel.id, path: modelFile(m) }, options: [ACCEPT, SEND_BACK], status: "open", provenance: { drafted_by: { kind: "agent", id: "capabilities-agent" }, ...(authority === undefined ? {} : { authority }) } }, inputs: { data_model: show([m], "name", "scope", "entities"), studies: show(studies(f), "purpose", "problem") } };
          }),
        }), ["answer", "reasons", "decided_by"]),
        "13.8.8.N1.N3": task.person({
          title: "Accept the model or send it back", act: create(DecisionRecord, "id", { ids: [ACCEPTED] }), reads: [VentureDataModel, Project],
          asks: { id: "accepted", text: `Do you accept this model, or send it back? Answer "${ACCEPT}" or "${SEND_BACK}". What can it answer, and what can it not? If you send it back, what must change? Name the copy of the model you read. Who made this decision?` },
          fill: ["answer", "reasons", "decided_by"], only: (r) => isReview(r) && r.value["status"] === "open",
          refuses: (r) => (r.value["answer"] === ACCEPT || r.value["answer"] === SEND_BACK ? null : `the answer has to be "${ACCEPT}" or "${SEND_BACK}"`),
          // Who approved it and when is written by the door, beside who worded it and by what right.
          confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(VentureDataModel, ["entities"]), changed(Project, ["purpose"])],
});
