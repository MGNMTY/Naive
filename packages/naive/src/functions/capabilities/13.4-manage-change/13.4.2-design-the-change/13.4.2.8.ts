// capabilities 13.4.2.8 "Establish/Clarify new roles": each role the new way of working needs, its seat, its rights and its
// skills, asked of the functions that own them. It does what ./writes.ts says of it.

import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, allOf, both, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { all, basisOf, leftBehind, RAISED, request, called, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { changes, changeUnderWay, list, oneForEach, show, someReady } from "./change.ts";

export const prompts = {
  rolesNeeded: {
    id: "rolesNeeded",
    text: "Read the steps of the new way of working and the roles the business has. Name each role the steps need and no role covers, say why it exists, and say whether a role that is there could take it on. A role that is only planned or open is held by nobody and cannot take on more: ask for the new role, and say which such role is near it. Name any role whose reason has gone. When you are given no team plan, ask for every role as new and say that no team plan was read.",
  },
  seats: {
    id: "seats",
    text: "Each role you are given under roles_without_a_seat does a step of the new way of working and has no seat in a team. Say for each where it sits, who it reports to, who is proposed to hold it and from which day, which is the day the change starts. Propose only a person who holds a seat in a team you are given, and say that nobody is proposed yet when none fits. When the team was retired, say that it has closed and that the role has no team. When you are given no team, say that none is written down and that the role reports to the founder. When the role owns the process, say that it answers for the whole of it. Say plainly when the change has no start day.",
  },
  rights: {
    id: "rights",
    text: "Each role you are given under roles_that_do_not_own_it does a step of this process and does not own it. Say for each what its holder may settle alone while doing the step, and what goes to the owner of the process or to somebody else first. Use only the steps and the owner you are given.",
  },
} as const;

type Step = { readonly by?: string };
type Post = { readonly role?: string };
/** Routines that this process drafts itself, for 13.4.2.5 and 13.4.2.6. They are not the new way of doing the work. */
const OWN_ROUTINES = ["what-we-hear-about-", "choosing-rewards-for-"];
const steps = (p: Rec): readonly Step[] => list<Step>(p, "steps");
/** The new ways of working: processes still in draft, with every step saying who does it. */
const newWays = (f: Facts): readonly Rec[] => all(f, Process).filter((p) =>
  p.value["status"] === "draft" && !OWN_ROUTINES.some((start) => p.id.startsWith(start)) && steps(p).length > 0 && steps(p).every((s) => s.by));
const doers = (p: Rec): readonly string[] => [...new Set(steps(p).flatMap((s) => (s.by ? [s.by] : [])))];
const seated = (f: Facts): readonly (string | undefined)[] => all(f, OrgUnit).filter((u) => u.value["status"] !== "retired").flatMap((u) => list<Post>(u, "posts").map((x) => x.role));
const withoutSeat = (f: Facts, p: Rec): readonly string[] => doers(p).filter((role) => !seated(f).includes(role));
const notOwners = (p: Rec): readonly string[] => doers(p).filter((role) => role !== p.value["owner"]);
const roles = (f: Facts) => all(f, TeamPlan).flatMap((t) => list(t, "roles"));
const ROLES = "roles-in-the-new-way", SEATS = "seats-in-the-new-way", RIGHTS = "rights-in-the-new-way", SKILLS = "skills-in-the-new-way";

export const newRoles = activity({
  title: "Establish/Clarify new roles",
  entry: both(changeUnderWay, someReady(`${placeOf(Process)} holds a new way of working in draft, and each of its steps says who does it`, [Process], newWays)),
  exit: allOf(
    leftBehind("each role the new way of working needs is asked for", [
      { record: Request, which: requestsFor(TeamPlan, ROLES), fields: RAISED },
      { record: Request, which: requestsFor(OrgUnit, SEATS), fields: RAISED, unless: "every role that does a step has a seat" },
      { record: Request, which: requestsFor(DecisionRights, RIGHTS), fields: RAISED, unless: "every step is done by the owner of the process" },
      { record: Request, which: requestsFor(Skill, SKILLS), fields: RAISED, unless: "every skill the roles need is written down" },
    ], [TeamPlan, OrgUnit]),
    oneForEach(Request, newWays, (id) => requestIdFor(TeamPlan, called(TeamPlan, ROLES, id))),
  ),
  tasks: {
    "13.4.2.8.N1": request({
      title: "Ask for the roles the new way of working needs", from: "13.4.2.8", wants: TeamPlan, subject: ROLES, reads: [Process], mayRead: [TeamPlan], prompt: prompts.rolesNeeded,
      due: (f) => newWays(f).map((p) => ({ of: p.id, inputs: { process: show([p], "name", "purpose", "steps"), roles: roles(f) }, basis: [...basisOf(Process, [p]), ...basisOf(TeamPlan, all(f, TeamPlan))] })),
    }),
    "13.4.2.8.N2": request({
      title: "Ask for a seat for each role that has none", from: "13.4.2.8", wants: OrgUnit, subject: SEATS, reads: [Process, Project], mayRead: [OrgUnit], prompt: prompts.seats,
      due: (f) => newWays(f).filter((p) => withoutSeat(f, p).length > 0).map((p) => ({
        of: p.id,
        inputs: { process: show([p], "name", "steps", "owner"), roles_without_a_seat: withoutSeat(f, p), changes: show(changes(f), "name", "starts", "sponsor"), teams: show(all(f, OrgUnit), "name", "status", "head", "posts") },
        basis: [...basisOf(Process, [p]), ...basisOf(Project, changes(f)), ...basisOf(OrgUnit, all(f, OrgUnit))],
      })),
    }),
    "13.4.2.8.N3": request({
      title: "Ask what each role may settle alone", from: "13.4.2.8", wants: DecisionRights, subject: RIGHTS, reads: [Process], prompt: prompts.rights,
      due: (f) => newWays(f).filter((p) => notOwners(p).length > 0).map((p) => ({ of: p.id, inputs: { process: show([p], "name", "steps", "owner"), roles_that_do_not_own_it: notOwners(p) }, basis: basisOf(Process, [p]) })),
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for the skills the roles need", from: "13.4.2.8", wants: Skill, subject: SKILLS, reads: [Process], mayRead: [TeamPlan],
      question: { id: "skills", text: "What must the holder of each role in this process be able to do that nobody has written down for it yet, how well, and for which step? Say no when it is all written down." },
      due: (f) => newWays(f).map((p) => ({ of: p.id, basis: [...basisOf(Process, [p]), ...basisOf(TeamPlan, all(f, TeamPlan))] })),
    }).map((t, n) => [`13.4.2.8.N${4 + n}`, t])),
  },
});
