// 13.4.1.4 "Form design team". It does what ./writes.ts says of it.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, asWhen, both, task, type Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { all, leftBehind, stillToSay } from "../../activity-parts.ts";
import { formDesignTeamRule } from "./13.4.1.4-form-design-team/three-or-more-people.ts";
import { changeIsKnown, DECIDED, holds, type Move, moves, NO_TEAM_PLAN, onHold, people, projects, roleName, roles, wordsIn } from "./the-change.ts";

export const prompts = {
  designTeams: {
    id: "designTeams",
    text: "The sponsor of a change is about to choose who designs it. Write the question they answer in one plain sentence: who designs this change, and what may they settle without the sponsor. As the options, give at least two teams that could be made from the people and the digital workers you are given, each in one sentence and each with somebody who does the work today. Say when a member is a digital worker. Do not say which you would choose.",
  },
} as const;

const TEAM = "design-team-of-change-";
/** The changes whose team can be formed now. Nobody's time is taken for one on hold. */
const going = (f: Facts): readonly Move[] => moves(f).filter((m) => !onHold(m.project));
const digital = (f: Facts): readonly string[] => roles(f).filter((r) => r.occupant === "agent" && r.status === "filled").map(roleName);
const digitalNote = (f: Facts): string => {
  if (!all(f, TeamPlan).length) return NO_TEAM_PLAN;
  return digital(f).length ? `Digital workers who can take part: ${digital(f).join(", ")}.` : "No digital worker can take part yet.";
};

export const formDesignTeam = activity({
  title: "Form design team",
  entry: both(
    holds([Project], "a change that is not on hold", (f) => projects(f).some((p) => !onHold(p))),
    holds([People], "more than one person", (f) => people(f).length > 1),
    changeIsKnown,
    holds([OrganizationalChange, Project], "the record of a change that is not on hold", (f) => going(f).length > 0),
  ),
  exit: leftBehind("the sponsor agreed to the team, and the project and the change say who is on it, how it works and what it may settle", [
    { record: Project, which: (r, f) => going(f).some((m) => m.project === r), fields: ["manager", "roles", "milestones", "working_agreement", "decision"] },
    { record: DecisionRecord, which: (r) => r.id.startsWith(TEAM), fields: [...DECIDED, "note"] },
    { record: OrganizationalChange, which: (r, f) => going(f).some((m) => m.change === r), fields: ["design_team"] },
  ], [TeamPlan]),
  when: [asWhen(formDesignTeamRule)],
  tasks: {
    "13.4.1.4.N1": leaving(task.worker.generate({
      title: "List the teams that could design the change", act: create(DecisionRecord, "id", { ids: [TEAM] }), reads: [Project, People, OrganizationalChange], mayRead: [TeamPlan], prompt: prompts.designTeams, fills: ["question", "options"],
      each: (f) => going(f).map(({ project }) => {
        const id = `${TEAM}${project.id}`;
        return { about: id, inputs: { change: project.value["name"], purpose: project.value["purpose"], people: people(f).map(({ name, role, hours_per_week }) => ({ name, role, hours_per_week })), digital_workers: digital(f) }, fixed: { id, status: "open", note: digitalNote(f) } };
      }),
    }), ["answer", "reasons"]),
    "13.4.1.4.N2": task.person({
      title: "Agree to the team as the sponsor", act: create(DecisionRecord, "id", { ids: [TEAM] }), reads: [Project, People],
      only: stillToSay([TEAM], ["answer", "reasons"]), asks: { id: "team", text: "This is for the sponsor of the change to answer, and it is kept as the sponsor's decision. Which team do you choose, and what must it bring back to you before it goes ahead? Why these people, and what will they stop doing to make the time?" },
      fill: ["answer", "reasons"],
      confirm: (r, f) => ({ status: "decided", decided_at: f.today, decided_by: projects(f).find((p) => r.id === `${TEAM}${p.id}`)?.value["sponsor"] }),
    }),
    "13.4.1.4.N3": task.person({
      title: "Say who is on the team and how it works", act: modify(Project, ["manager", "roles", "milestones", "working_agreement", "decision"]), reads: [Project, OrganizationalChange], mayRead: [DecisionRecord],
      asks: { id: "teamAtWork", text: "Who is the one person who leads the design from day to day? Who else is on the team, and what does each answer for? What is handed over first, what comes after it, and by what day is each due? How often does the team meet, where does it talk, and who keeps it moving?" },
      fill: ["manager", "roles", "milestones", "working_agreement"], confirm: (r) => ({ decision: r.value["decision"] ?? `${TEAM}${r.id}` }), only: (r, f) => going(f).some((m) => m.project.id === r.id),
      shows: (r, f) => `the team that was agreed: ${wordsIn(all(f, DecisionRecord).find((d) => d.id === `${TEAM}${r.id}`), "answer")}`,
    }),
    "13.4.1.4.N4": task.person({
      title: "Say what the team may settle", act: modify(OrganizationalChange, ["design_team"]), reads: [OrganizationalChange, Project],
      asks: { id: "teamMay", text: "Which choices may the team make itself, and which must it bring to the sponsor?" }, fill: ["design_team"], confirm: () => ({}), only: (r, f) => going(f).some((m) => m.change.id === r.id),
    }),
  },
});
