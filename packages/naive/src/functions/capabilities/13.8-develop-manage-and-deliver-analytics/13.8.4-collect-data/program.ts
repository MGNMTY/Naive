// capabilities 13.8.4 "Collect data". It does what ./writes.ts says of it: each figure a study needs gets a named source, the
// right to read it and a day for deleting the copy, and a set that was gathered is put on record.

import { e13_8_4 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, changed, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DataSet } from "../../../../records/types/data-set.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { aStudy, list, models, plans, show, studies } from "../study.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  whereFrom: {
    id: "whereFrom",
    text: "Say for this study which claim and which measure each set of data is for, and where each value will be read from. Take the measures from the plans that say what is measured. When there is none, choose the sources from the question alone, and say that no plan says yet which figures are needed. Name an outside source only when it is listed as connected. When access to a source was taken away, say which figures are lost without it. When a plan is already fixed, ask for this as a new version of it. Use only the plans and sources that bear on this study.",
  },
  leastAccess: {
    id: "leastAccess",
    text: "Ask for the access to outside sources that this study needs and no more. Name each source, the least that must be read from it for what the study hands over, and any right that is not needed, such as the right to change something, so that it is taken away. When no source is connected, say so, and ask for the one that holds what is needed to be connected for reading only. When access was taken away, say what is lost, and ask for the right to read and nothing else.",
  },
  whenDeleted: {
    id: "whenDeleted",
    text: "No rule on record says when this data is deleted. Ask for one: the store the data gathered for this study sits in, and the day or event after which it is deleted, counted from the day the study ends. Say what the business holds on this today. When no data model is on record, say that this is the first such rule.",
  },
} as const;

const SOURCES = "sources-of-study", READING = "reading-for-study", DELETING = "deletion-for-study", GATHERED = "gathered-for";
const measuring = (f: Facts): readonly Rec[] => plans(f).standing.filter((r) => list(r, "measures").length > 0);
const connected = (r: Rec): boolean => r.value["status"] === "connected";
const mayChange = (r: Rec): boolean => (((r.value["access"] ?? {}) as { readonly writes?: readonly unknown[] }).writes ?? []).length > 0;
/** The sources whose access has to be put right: the ones that may also be changed, or every one when none is connected. Null when nothing has to be. */
const toPutRight = (f: Facts): readonly Rec[] | null => {
  const on = all(f, Connection), live = on.filter(connected), wide = live.filter(mayChange);
  return !live.length ? on : wide.length ? wide : null;
};
const ruled = (r: Rec): boolean => list(r, "constraints").some((c) => (c as { readonly kind?: unknown }).kind === "retention");
const aboutPeople = (r: Rec): boolean => list(r, "entities").some((e) => (e as { readonly personal_data?: unknown }).personal_data === true);
/** Closed while the business holds data about people and nothing says when it is deleted. */
const deletionSettled: Guard = {
  says: `every record in ${placeOf(VentureDataModel)} that holds data about people says how long it is needed and when it is deleted`, reads: [placeOf(VentureDataModel)],
  holds: (f) => models(f).standing.every((r) => ruled(r) || !aboutPeople(r)),
};
const isGathered = (r: Rec): boolean => r.id.startsWith(`${GATHERED}-`);

export const program = process(e13_8_4, {
  title: "Collect data",
  activities: {
    "13.8.4.N1": activity({
      title: "Collect data",
      entry: both(aStudy(""), deletionSettled),
      exit: leftBehind("each figure has a named source, only what is needed may be read, and a set that was gathered is on record", [
        { record: Request, which: requestsFor(PreRegistration, SOURCES), fields: RAISED },
        { record: Request, which: requestsFor(Connection, READING), fields: RAISED, unless: "a source is connected, and none may be changed" },
        { record: Request, which: requestsFor(VentureDataModel, DELETING), fields: RAISED, unless: "a rule for deleting data is on record" },
        { record: DataSet, which: isGathered, fields: ["id", "status", "title", "covers", "period", "about_people", "wanted", "rows", "gathered", "steps"], unless: "nothing has been gathered yet" },
      ], [PreRegistration, Connection, VentureDataModel]),
      tasks: {
        "13.8.4.N1.N1": request({
          title: "Ask where each value is read from", from: "13.8.4", wants: PreRegistration, subject: SOURCES, reads: [Project], mayRead: [PreRegistration, Connection], prompt: prompts.whereFrom,
          due: (f) => {
            const ps = measuring(f), on = all(f, Connection), live = on.filter(connected);
            return studies(f).map((r) => ({
              of: r.id, basis: [...basisOf(Project, [r]), ...basisOf(PreRegistration, ps), ...basisOf(Connection, live)],
              inputs: { study: show([r], "purpose", "problem", "deliverables"), plans: show(ps, "status", "thesis", "measures"), connected_sources: show(live, "system", "access"), sources_not_to_be_read: show(on.filter((c) => !connected(c)), "system", "status", "access") },
            }));
          },
        }),
        "13.8.4.N1.N2": request({
          title: "Ask for the least access that is enough", from: "13.8.4", wants: Connection, subject: READING, reads: [Project], mayRead: [Connection], prompt: prompts.leastAccess,
          due: (f) => {
            const wrong = toPutRight(f);
            return wrong === null ? [] : studies(f).map((r) => ({
              of: r.id, basis: [...basisOf(Project, [r]), ...basisOf(Connection, wrong)], inputs: { study: show([r], "problem", "deliverables"), sources: show(wrong, "system", "status", "access") },
            }));
          },
        }),
        "13.8.4.N1.N3": request({
          title: "Ask for a rule on deleting the data", from: "13.8.4", wants: VentureDataModel, subject: DELETING, reads: [Project], mayRead: [VentureDataModel], prompt: prompts.whenDeleted,
          due: (f) => {
            const ms = models(f).standing;
            return ms.some(ruled) ? [] : studies(f).map((r) => ({
              of: r.id, basis: [...basisOf(Project, [r]), ...basisOf(VentureDataModel, ms)], inputs: { study: show([r], "name", "ends"), data_models: show(ms, "name", "systems", "constraints", "entities") },
            }));
          },
        }),
        "13.8.4.N1.N4": leaving(task.code.compute({
          title: "Prepare the entry for a set that was gathered", act: create(DataSet, "id", { ids: [GATHERED] }), reads: [Project],
          compute: (f) => studies(f).map((r) => { const id = `${GATHERED}-${r.id}-${f.today}`; return { id, value: { id, status: "proposed", title: `Data gathered for: ${String(r.value["name"])}` } }; }),
        }), ["covers", "period", "about_people", "wanted", "rows", "gathered", "steps"]),
        "13.8.4.N1.N5": task.person({
          title: "Say what was gathered", act: create(DataSet, "id", { ids: [GATHERED] }), reads: [Project],
          asks: { id: "gathered", text: "Was a set of data gathered for this study that is not on record yet? Say no when there is none. Otherwise, which people or cases does it cover, and from which day to which? How many rows were wanted, and how many came? How was it gathered, by whom and on what day? How were the sources joined, which duplicates came out and what was put into one format? Could somebody work out who a row is about, and what did those people agree to or what law allows it? When nobody can tell, say that they could." },
          fill: ["covers", "period", "about_people", "wanted", "rows", "gathered", "steps"], confirm: {}, only: isGathered,
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(Project, ["purpose", "problem", "deliverables"]), changed(PreRegistration, ["measures"]), changed(VentureDataModel, ["constraints"])],
});
