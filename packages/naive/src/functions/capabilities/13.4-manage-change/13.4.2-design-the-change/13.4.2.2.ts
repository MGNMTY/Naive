// capabilities 13.4.2.2 "Develop change management plans": why the change, what it brings, who has a part in it, what each
// group gains, loses and needs, and what could go wrong. It does what ./writes.ts says of it.

import { modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { changes, changeUnderWay, groupsOf, isRecordOfChange, isTouched, list, show, someReady, text } from "./change.ts";

export const prompts = {
  gainsAndNeeds: {
    id: "gainsAndNeeds",
    text: "Read what the change is for and what it will produce, and what this group is to the work. In interest, say in one or two plain sentences what the group gains and what it loses now that the result is known, in its own terms and not the business's. Keep what is already written there and is still true. In needs, say what the group must know and be able to do on the first day, and keep what is already written there and is still true. Use only what you are given. When the records do not show a loss, say that none is known yet.",
  },
} as const;

/** The changes a plan can be written for: they say what they will produce, and somebody is listed for them. */
const planned = (f: Facts): readonly Rec[] => changes(f).filter((c) => list(c, "deliverables").length > 0 && groupsOf(f, c).length > 0);
const isPlanned = (r: Rec, f: Facts): boolean => planned(f).some((c) => c.id === r.id);
const NOT_WATCHED = "change-not-watched-yet";

export const plan = activity({
  title: "Develop change management plans",
  entry: both(
    changeUnderWay,
    someReady(`${placeOf(Project)} holds a change that says what it will produce, and ${placeOf(ProjectStakeholderRegister)} holds somebody it touches`, [Project, ProjectStakeholderRegister], planned),
  ),
  exit: leftBehind("each change says why it is needed, what it brings and who has a part in it, and each group it touches has its gain, its loss and its needs written down", [
    { record: Project, which: isPlanned, fields: ["problem", "benefits", "roles"] },
    { record: ProjectStakeholderRegister, which: isTouched, fields: ["interest", "attitude", "needs"] },
    { record: OrganizationalChange, which: (r, f) => isRecordOfChange(r, f) && r.value["current_state"] !== undefined, fields: ["current_state", "future_state"], unless: "there is no change record, or nobody said how the work goes today" },
    { record: Request, which: requestsFor(Risk, NOT_WATCHED), fields: RAISED, unless: "nobody named a risk that is not watched yet" },
  ]),
  tasks: {
    "13.4.2.2.N1": task.worker.generate({
      title: "Write what each group gains, loses and needs", act: modify(ProjectStakeholderRegister, ["interest", "needs"]), reads: [Project, ProjectStakeholderRegister], prompt: prompts.gainsAndNeeds, fills: ["interest", "needs"],
      each: (f) => planned(f).flatMap((c) => groupsOf(f, c).filter((g) => !text(g, "needs") || g.value["attitude"] === undefined).map((g) => ({
        about: g.id, inputs: { change: show([c], "name", "purpose", "deliverables"), group: show([g], "name", "role", "interest", "needs", "work_changes") }, fixed: { id: g.id },
      }))),
    }),
    "13.4.2.2.N2": task.person({
      title: "Say why the change is needed, what it brings and who has a part in it", act: modify(Project, ["problem", "benefits", "roles"]), reads: [Project], mayRead: [ProjectStakeholderRegister],
      asks: { id: "case", text: "What is wrong today, since when, and why can it not wait? What should be better once this is done, by how much and by when? And who works on it beside the one who sponsors it and the one who runs it, and what does each answer for? Give an empty list of roles when nobody else does." },
      only: isPlanned, fill: ["problem", "benefits", "roles"], confirm: {},
    }),
    "13.4.2.2.N3": task.person({
      title: "Say where each group stands", act: modify(ProjectStakeholderRegister, ["attitude"]), reads: [ProjectStakeholderRegister], mayRead: [Project],
      asks: { id: "attitude", text: "Where does this group stand today, judged by what they have done and not by what you hope?" }, only: isTouched, fill: ["attitude"], confirm: {},
    }),
    "13.4.2.2.N4": task.person({
      title: "Say how the work goes today", act: modify(OrganizationalChange, ["current_state", "future_state"]), reads: [Project], mayRead: [OrganizationalChange],
      asks: { id: "today", text: "How does the work go today, in the words of those who do it? And what is true once people work the new way? What is already written about the new way stands unless you change it. Say no to leave both as they are." },
      only: isRecordOfChange, fill: ["current_state", "future_state"], confirm: {},
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for a risk nobody watches yet", from: "13.4.2.2", wants: Risk, subject: NOT_WATCHED, reads: [Project, ProjectStakeholderRegister],
      question: { id: "risk", text: "What could go wrong because of this change that nobody is watching yet, what would it do to the business, and what is already planned to stop it? Say no when there is nothing." },
      due: (f) => planned(f).map((c) => ({ of: c.id, basis: [...basisOf(Project, [c]), ...basisOf(ProjectStakeholderRegister, groupsOf(f, c))] })),
    }).map((t, n) => [`13.4.2.2.N${5 + n}`, t])),
  },
});
