// capabilities 13.8.2 "Scope analytics project". It does what ./writes.ts says of it: an accepted study gets its limits, and
// a source that cannot be read yet is asked to be put on the register of risks.

import { e13_8_2 } from "./element.ts";
import { modify } from "../../../../engine/program/acts.ts";
import { activity, changed, process, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { E13_1_1, E13_8_1 } from "../../handles.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { aStudy, models, show, studies } from "../study.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  narrowed: {
    id: "narrowed",
    text: "A study was accepted. Write its purpose again as the same reason, narrowed to the part the data the business holds can answer. Write each thing it will hand over again, exactly enough to know when it is finished, and add none. Use only the study and the data models you are given. With no data model, keep the purpose as it was asked. Take nothing from a model listed as replaced.",
  },
  sourcesNotRead: {
    id: "sourcesNotRead",
    text: "Some outside sources cannot be read yet: one is not connected, is failing, or nothing has been read from it so far. Say what could stop this study because of that, what would make it happen, and what will be done about it. Speak only of the sources this study needs. When a data model shows the business holds a copy of what is needed, say that the copy is used if the source does not come. Do not count on a model listed as replaced.",
  },
} as const;

/** What a person says about a study before work on it starts. */
const LIMITS = ["scope", "roles", "manager", "starts", "ends", "milestones", "budget", "hours_allowed", "acceptance"] as const;
/** The studies that still lack one of their limits. */
const open = (f: Facts): readonly Rec[] => studies(f).filter((r) => LIMITS.some((k) => r.value[k] === undefined));
/** The outside sources that are not connected, or that nothing has been read from yet. */
const notRead = (f: Facts): readonly Rec[] => all(f, Connection).filter((r) => r.value["status"] !== "connected" || ((r.value["external_id"] ?? {}) as { readonly last_synced?: unknown }).last_synced == null);
const SOURCES = "sources-of-study";

export const program = process(e13_8_2, {
  title: "Scope analytics project",
  activities: {
    "13.8.2.N1": activity({
      title: "Scope analytics project",
      entry: aStudy(""),
      exit: leftBehind("the accepted study says what it covers, what it hands over, by when, with what means and what a good enough answer is", [
        { record: Project, which: (r, f) => studies(f).includes(r), fields: ["purpose", "deliverables", ...LIMITS] },
        { record: Request, which: requestsFor(Risk, SOURCES), fields: RAISED, unless: "every source on record can be read" },
      ], [Connection, VentureDataModel]),
      tasks: {
        "13.8.2.N1.N1": task.worker.generate({
          title: "Narrow the study to what the data can answer", act: modify(Project, ["purpose", "deliverables"]), reads: [Project], mayRead: [VentureDataModel], prompt: prompts.narrowed, fills: ["id", "purpose", "deliverables"],
          each: (f) => { const m = models(f); return open(f).map((r) => ({ about: r.id, fixed: { id: r.id }, inputs: { study: show([r], "purpose", "problem", "deliverables"), data_models: show(m.standing, "name", "scope", "entities"), replaced_models: show(m.gone, "name", "scope", "entities") } })); },
        }),
        "13.8.2.N1.N2": task.person({
          title: "Set the limits of the study", act: modify(Project, LIMITS), reads: [Project],
          asks: { id: "limits", text: "What does this study cover, and what does it leave out? Who runs it, who else works on it, and who checks it? When can the work start, by which day must the answer be there to be of use, and by which days should the data and the figures be in? How much money and how many working hours is the answer worth? None is an answer. What would make you say the answer is good enough, and who says so?" },
          fill: LIMITS, confirm: {}, only: (r, f) => open(f).some((x) => x.id === r.id),
        }),
        "13.8.2.N1.N3": request({
          title: "Ask for the risk that a source cannot be read", from: "13.8.2", wants: Risk, subject: SOURCES, reads: [Project], mayRead: [Connection, VentureDataModel], prompt: prompts.sourcesNotRead,
          due: (f) => {
            const late = notRead(f), m = models(f);
            return late.length ? studies(f).map((r) => ({
              of: r.id, basis: [...basisOf(Project, [r]), ...basisOf(Connection, late), ...basisOf(VentureDataModel, m.standing)],
              inputs: { study: show([r], "name", "problem"), sources: show(late, "system", "status", "external_id", "failure"), data_models: show(m.standing, "name", "entities"), replaced_models: show(m.gone, "name", "entities") },
            })) : [];
          },
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(Project, ["sponsor"])],
  requires: { meetings: [E13_1_1, E13_8_1] },
});
