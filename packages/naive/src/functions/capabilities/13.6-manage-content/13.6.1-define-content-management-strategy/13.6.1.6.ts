// 13.6.1.6 "Develop content management training and communication plans": whose work the content rules change, what they
// must learn, and what is different once they work that way.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { contentProject, listOf, PROCEDURE, settled, show, strategy } from "./content-parts.ts";

export const prompts = {
  whoMustLearn: {
    id: "whoMustLearn",
    text: "The content procedure changes the work of the group named under group. Write its name with the part it has in the procedure, and as needs what it must know and be able to do before the rules bind it, so that the content does what it is for. Use only the steps you are given. When no roles are on record, count the founder in the group. When the group does none of the steps, because agents do them, it answers for the procedure: say what it must know about what the agents check.",
  },
  teachTheProcedure: {
    id: "teachTheProcedure",
    text: "Ask for a plan to teach these people the steps of the content procedure that fall to them. Say the skill each group lacks and how good it must be, how and when it is taught and on which real piece of content, that the owner of the procedure answers for the plan, the money and hours it may take, and the figure read before and after to see whether it worked. Ask nothing for an agent. When no roles are on record, count the founder in each group. Leave open what the records do not say, and say that it is open.",
  },
  whoPassed: {
    id: "whoPassed",
    text: "Ask for one record to be kept for each person who is taught the steps you are given: the day, the piece of content they practised on, and whether they can now do it alone. Ask nothing for an agent. When no roles are on record, count the founder in each group.",
  },
  oncePeopleDo: {
    id: "oncePeopleDo",
    text: "Say what is true once people work by the content procedure, and what the business gets from it, in two or three plain sentences they could repeat. Rest on what the content is for and on the purpose and the steps of the procedure. Promise nothing the steps do not bring about.",
  },
} as const;

type Step = { readonly do?: unknown; readonly by?: unknown };
type Role = { readonly id?: unknown; readonly name?: unknown; readonly occupant?: unknown; readonly status?: unknown };
/** The content procedure once it is in use. People are taught the steps they will really follow. */
const procedure = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.id === PROCEDURE && r.value["status"] === "active");
const followed: Guard = { says: `${placeOf(Process)} holds ${PROCEDURE}, active`, reads: [placeOf(Process)], holds: (f) => procedure(f).length > 0 };
const roles = (f: Facts): readonly Role[] => all(f, TeamPlan).flatMap((p) => listOf<Role>(p, "roles"));
const byAgent = (f: Facts, who: unknown): boolean => roles(f).some((r) => r.occupant === "agent" && r.status === "filled" && (r.id === who || r.name === who));
const steps = (f: Facts): readonly Step[] => listOf<Step>(procedure(f)[0], "steps");
/** The steps that fall to people: every one that names who does it, and that the team plan does not show an agent doing. */
const byPeople = (f: Facts): readonly Step[] => steps(f).filter((s) => typeof s.by === "string" && !byAgent(f, s.by));
/** Whose work the rules change: whoever does those steps, or the owner of the procedure when agents do them all. */
const groups = (f: Facts): readonly string[] => { const by = [...new Set(byPeople(f).map((s) => String(s.by)))]; return by.length ? by : procedure(f).map((r) => String(r.value["owner"])); };
/** Words as an id can hold them. */
const asId = (words: string): string => words.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const RULES = "content-rules-", CHANGE = "work-by-the-content-rules";
/** What an ask about teaching is written from, or none when no step falls to a person. */
const taught = (f: Facts) => (byPeople(f).length ? { steps: byPeople(f), roles: roles(f) } : null);

export const training = activity({
  title: "Develop content management training and communication plans",
  entry: both(settled, followed),
  exit: leftBehind("each group whose work the content rules change is on record, and what people must learn is asked for", [
    { record: ProjectStakeholderRegister, which: (r) => r.id.startsWith(RULES), fields: ["id", "name", "interest", "needs", "influence", "attitude", "status"] },
    { record: Request, which: requestsFor(TrainingPlan, "content-procedure"), fields: RAISED, unless: "agents do every step" },
    { record: Request, which: requestsFor(TrainingRecord, "content-procedure"), fields: RAISED, unless: "agents do every step" },
    { record: OrganizationalChange, which: (r) => r.id === CHANGE, fields: ["id", "project", "current_state", "future_state", "if_not", "covers", "status"], unless: "no project carries the change" },
  ], [TeamPlan, Project]),
  tasks: {
    "13.6.1.6.N1": leaving(task.worker.generate({
      title: "Name each group whose work changes", act: create(ProjectStakeholderRegister, "id", { ids: [RULES] }), reads: [DecisionRecord, Process], mayRead: [TeamPlan], prompt: prompts.whoMustLearn, fills: ["name", "needs"],
      each: (f) => groups(f).map((group) => {
        const id = `${RULES}${asId(group)}`, own = steps(f).filter((s) => s.by === group);
        return { about: id, inputs: { group, content_is_for: strategy(f)[0]?.value["answer"], steps: own.length ? own : steps(f), owner: procedure(f)[0]?.value["owner"], roles: roles(f) }, fixed: { id, status: "proposed" } };
      }),
    }), ["interest", "influence", "attitude"]),
    "13.6.1.6.N2": task.person({
      title: "Say where each group stands", act: create(ProjectStakeholderRegister, "id", { ids: [RULES] }), reads: [Process],
      asks: { id: "groups", text: "What gets easier or harder for each of these groups under the new rules, how much can it help or stop them, and where does it stand today: for them, against them or neither?" },
      only: (r) => r.id.startsWith(RULES), fill: ["interest", "influence", "attitude"], confirm: {},
    }),
    "13.6.1.6.N3": request({
      title: "Ask for a plan to teach the procedure", from: "13.6.1.6", wants: TrainingPlan, subject: "content-procedure", reads: [DecisionRecord, Process], mayRead: [TeamPlan], prompt: prompts.teachTheProcedure,
      due: (f) => { const t = taught(f); return t ? [{ inputs: { today: f.today, content_is_for: strategy(f)[0]?.value["answer"], owner: procedure(f)[0]?.value["owner"], ...t }, basis: [...basisOf(DecisionRecord, strategy(f)), ...basisOf(Process, procedure(f)), ...basisOf(TeamPlan, all(f, TeamPlan))] }] : []; },
    }),
    "13.6.1.6.N4": request({
      title: "Ask for a record of who was taught", from: "13.6.1.6", wants: TrainingRecord, subject: "content-procedure", reads: [Process], mayRead: [TeamPlan], prompt: prompts.whoPassed,
      due: (f) => { const t = taught(f); return t ? [{ inputs: t, basis: [...basisOf(Process, procedure(f)), ...basisOf(TeamPlan, all(f, TeamPlan))] }] : []; },
    }),
    "13.6.1.6.N5": leaving(task.worker.generate({
      title: "Say what is different under the content rules", act: create(OrganizationalChange, "id", { ids: [CHANGE] }), reads: [DecisionRecord, Process], mayRead: [Project], prompt: prompts.oncePeopleDo, fills: ["future_state"],
      each: (f) => contentProject(f).map((p) => ({
        about: CHANGE, inputs: { content_is_for: strategy(f)[0]?.value["answer"], procedure: show(procedure(f), "purpose", "steps") },
        fixed: { id: CHANGE, project: p.id, covers: [{ what: `${placeOf(Process)}/${PROCEDURE}` }], status: "proposed" },
      })),
    }), ["current_state", "if_not"]),
    "13.6.1.6.N6": task.person({
      title: "Say how it goes today", act: create(OrganizationalChange, "id", { ids: [CHANGE] }), reads: [Process],
      asks: { id: "today", text: "How is our content looked after today, before these rules, and what happens to the business if nothing changes?" },
      only: (r) => r.id === CHANGE, fill: ["current_state", "if_not"], confirm: {},
    }),
  },
});
