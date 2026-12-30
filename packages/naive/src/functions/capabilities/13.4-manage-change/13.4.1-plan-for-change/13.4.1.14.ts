// 13.4.1.14 "Determine change enablers". It does what ./writes.ts says of it.

import { modify } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { backs, changeIsKnown, entries, type Force, forces, holds, keepsWhatIsThere, listIn, type Move, moves, projects } from "./the-change.ts";

const CHOICES = "choices-passed-to-those-who-work-the-new-way";
const backers = (f: Facts, project: Rec): readonly Rec[] => entries(f, project.id).filter(backs);
/** The changes somebody already backs. */
const backed = (f: Facts): readonly Move[] => moves(f).filter((m) => backers(f, m.project).length > 0);
const isBacker = (r: Rec, f: Facts): boolean => backed(f).some((m) => backers(f, m.project).some((b) => b.id === r.id));
const helps = (change: Rec): readonly Force[] => forces(change).filter((x) => x.side === "helps" && x.strength_needed !== undefined);

export const determineEnablers = activity({
  title: "Determine change enablers",
  entry: both(
    holds([Project], "a change that was not called off", (f) => projects(f).length > 0),
    changeIsKnown,
    holds([ProjectStakeholderRegister, OrganizationalChange, Project], "somebody who backs the change", (f) => backed(f).length > 0),
  ),
  exit: leftBehind("everybody who backs the change is down with who follows them and what they agreed to do", [
    { record: ProjectStakeholderRegister, which: isBacker, fields: ["influence", "agreed"] },
    { record: Request, which: requestsFor(DecisionRights, CHOICES), fields: RAISED, unless: "no choice passes to the people who work the new way" },
  ]),
  tasks: {
    "13.4.1.14.N1": task.person({
      title: "Say who others follow and what each agreed to do", act: modify(ProjectStakeholderRegister, ["influence", "agreed"]), reads: [ProjectStakeholderRegister, OrganizationalChange, Project],
      asks: { id: "whoHelps", text: "When this person says something is worth doing, do others follow? What have they said they will do to help, and on what day did they say it?" }, fill: ["influence", "agreed"], confirm: () => ({}), only: isBacker,
    }),
    "13.4.1.14.N2": task.person({
      title: "Name the other work the change leans on", act: modify(Project, ["dependencies"]), reads: [Project, OrganizationalChange, ProjectStakeholderRegister],
      asks: { id: "otherWork", text: "What other work has to be ready before this change can succeed, and what is waiting for this one? Say no when there is none, or when the list is right as it stands." },
      fill: ["dependencies"], confirm: () => ({}), only: (r, f) => backed(f).some((m) => m.project.id === r.id), shows: (r) => `it will produce: ${listIn<string>(r, "deliverables").join("; ") || "nothing is listed yet"}`,
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for the choices that pass to the people who work the new way", from: "13.4.1.14", wants: DecisionRights, subject: CHOICES, reads: [Project, ProjectStakeholderRegister, OrganizationalChange],
      question: { id: "choicesPassed", text: "Which everyday choices may the people who work the new way make without asking, and where does that stop? Say no when every choice stays where it is." },
      due: (f) => backed(f).map(({ project }) => ({ of: project.id, basis: [...basisOf(Project, [project]), ...basisOf(ProjectStakeholderRegister, backers(f, project))] })),
    }).map((t, n) => [`13.4.1.14.N${3 + n}`, t])),
    "13.4.1.14.N5": task.person({
      title: "Say what helps the change and how strong it has to be", act: modify(OrganizationalChange, ["forces"]), reads: [OrganizationalChange, Project, ProjectStakeholderRegister],
      asks: { id: "helpsIt", text: "What helps this change along: a person, a tool, money, time or a rule? For each, how strong is it today, and how strong does it have to be? Leave what is on the list and add yours to it. Say no when nothing does." },
      fill: ["forces"], confirm: () => ({}), only: (r, f) => backed(f).some((m) => m.change.id === r.id), shows: (r) => `on the list already: ${forces(r).map((x) => x.what).join("; ") || "nothing"}`,
      refuses: (r, f) => keepsWhatIsThere("forces")(r, f) ?? (helps(r).length ? null : "none of these is down as helping the change, with how strong it has to be. Say no when nothing helps it"),
    }),
  },
});
