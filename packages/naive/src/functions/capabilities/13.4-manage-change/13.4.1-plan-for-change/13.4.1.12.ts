// 13.4.1.12 "Establish accountability for change management". It does what ./writes.ts says of it.

import { modify } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { agree, entries, holds, listIn, people, projects, show, wordsIn } from "./the-change.ts";

export const prompts = {
  stageByStage: {
    id: "stageByStage",
    text: "Say how closely this person or group takes part at each stage of the change. The stages are the milestones you are given. For each, say whether they are told, asked, or do the work with the team. They are never told about a stage only afterwards when they have to be asked before something is settled there. Somebody with much influence is asked early. When no milestones are given, use two stages: before the change starts, and once it is in.",
  },
  whoDecides: {
    id: "whoDecides",
    text: "Ask for it to be written down who may decide what about a change. Read who the sponsor is, who leads the change, and the kinds of decision already given to somebody. Say what the sponsor alone decides, such as stopping the change or spending more, and what the one who leads it decides without asking. Name roles. Do not ask again for a right that is written down, and say that it is. When none are written down, say so.",
  },
} as const;

const RIGHTS = "sponsor-and-leader-of-the-change";
/** The changes that list what they will produce, because nobody can answer for work that is not listed. */
const listed = (f: Facts): readonly Rec[] => projects(f).filter((p) => listIn(p, "deliverables").length > 0);
const isListed = (r: Rec, f: Facts): boolean => listed(f).some((p) => p.id === r.id);
const hasStake = (r: Rec, f: Facts): boolean => listed(f).some((p) => entries(f, p.id).some((e) => e.id === r.id));

type Right = { readonly id: string; readonly description?: string; readonly owner: string; readonly level: string };
/** The decision rights that name at least one kind of decision. An empty list says no more than none. */
const rightsKept = (f: Facts): readonly Rec[] => all(f, DecisionRights).filter((r) => listIn(r, "classes").length > 0);
const rights = (f: Facts): readonly Right[] => rightsKept(f).flatMap((r) => listIn<Right>(r, "classes"));
/** The role a project's sponsor or manager has, who may be named by id, by name or by role. */
const roleOf = (f: Facts, who: string): string => people(f).find((p) => p.id === who || p.name === who)?.role ?? who;
const rightless = (f: Facts, project: Rec): boolean => ["sponsor", "manager"].some((k) => { const who = wordsIn(project, k); return who === "" || !rights(f).some((c) => c.owner === roleOf(f, who)); });

export const establishAccountability = activity({
  title: "Establish accountability for change management",
  entry: both(
    holds([Project], "a change that lists what it will produce", (f) => listed(f).length > 0),
    holds([People], "somebody with hours to give", (f) => people(f).some((p) => p.hours_per_week === undefined || p.hours_per_week > 0)),
    holds([ProjectStakeholderRegister, Project], "somebody with a stake in the change", (f) => listed(f).some((p) => entries(f, p.id).length > 0)),
  ),
  exit: leftBehind("one person answers for the change, and everybody with a stake is down as asked or told at each stage", [
    { record: Project, which: isListed, fields: ["sponsor"] },
    { record: ProjectStakeholderRegister, which: hasStake, fields: ["engagement", "involvement"] },
    { record: Request, which: requestsFor(DecisionRights, RIGHTS), fields: RAISED, unless: "the rights of the sponsor and of the one who leads are written down" },
  ], [DecisionRights]),
  tasks: {
    "13.4.1.12.N1": task.person({
      title: "Say who answers for the change", act: modify(Project, ["sponsor"]), reads: [Project, People],
      asks: { id: "whoAnswers", text: "If this change fails, who answers for it? One person, who knows it and has said yes. Say no if it is still the sponsor the project names." }, fill: ["sponsor"], confirm: () => ({}), only: isListed,
    }),
    "13.4.1.12.N2": task.person({
      title: "Say who must be asked and who is told", act: modify(ProjectStakeholderRegister, ["engagement"]), reads: [ProjectStakeholderRegister, Project],
      asks: { id: "askedOrTold", text: "Must this person be asked before something is settled, or is it enough to tell them after?" }, fill: ["engagement"], confirm: () => ({}), only: hasStake,
    }),
    "13.4.1.12.N3": task.worker.generate({
      title: "Say how closely each takes part at each stage", act: modify(ProjectStakeholderRegister, ["involvement"]), reads: [ProjectStakeholderRegister, Project], prompt: prompts.stageByStage, fills: ["involvement"],
      each: (f) => listed(f).flatMap((p) => entries(f, p.id).map((e) => ({ about: e.id, inputs: { who: show([e], "name", "role", "influence", "engagement"), milestones: listIn(p, "milestones") }, fixed: { id: e.id } }))),
    }),
    "13.4.1.12.N4": agree(modify(ProjectStakeholderRegister, ["involvement"]), "involvementIsRight", "Agree to how closely each takes part", "how closely this person takes part at each stage"),
    "13.4.1.12.N5": request({
      title: "Ask for what the sponsor and the leader may decide", from: "13.4.1.12", wants: DecisionRights, subject: RIGHTS, reads: [Project, People], mayRead: [DecisionRights], prompt: prompts.whoDecides,
      due: (f) => listed(f).filter((p) => rightless(f, p)).map((p) => ({
        of: p.id, inputs: { change: show([p], "name", "sponsor", "manager"), people: people(f).map(({ id, name, role }) => ({ id, name, role })), written_down: rights(f) },
        basis: [...basisOf(Project, [p]), ...basisOf(People, all(f, People)), ...basisOf(DecisionRights, rightsKept(f))],
      })),
    }),
  },
});
