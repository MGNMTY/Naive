// capabilities 13.4.2.4 "Develop communication plan": how closely each audience is involved, what it must know and do, what
// could upset it, and the words a person signs off. It does what ./writes.ts says of it.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { leftBehind, stillToSay } from "../../activity-parts.ts";
import { changes, changeUnderWay, groupsOf, show, someReady, text } from "./change.ts";

export const prompts = {
  knowAndDo: {
    id: "knowAndDo",
    text: "In needs, write the one thing this group must know and the one thing it must do after hearing about the change. Use what the group needs already, what the change is for and the day it starts. When the group has nothing to do, say so. When its engagement is consult, ask it to say by the start day whether anything speaks against the change. When the change has begun already, say since when, say that they should have heard sooner, and say what to do now. Give no reason or date the records do not hold.",
  },
  wordings: {
    id: "wordings",
    text: "Some of the news about this change could upset people. In options, write two or three wordings a person can choose from. Each says in a few plain sentences what is happening, why, and what is not known yet. Speak to the groups you are given about what they stand to gain and lose. When the change has begun already, say since when and that people should have heard sooner. Promise nothing the records do not say, and do not hide a loss.",
  },
} as const;

/** Names for all people at once, which is no audience: no two groups hear the same news in the same way. */
const EVERYONE: readonly string[] = ["everyone", "everybody", "all", "all staff", "all employees", "the whole team", "the whole business", "the whole company"];
const audiences = (f: Facts, change: Rec): readonly Rec[] => groupsOf(f, change).filter((g) => !EVERYONE.includes(text(g, "name").toLowerCase()));
const withAudience = (f: Facts): readonly Rec[] => changes(f).filter((c) => audiences(f, c).length > 0);
const isAudience = (r: Rec, f: Facts): boolean => withAudience(f).some((c) => audiences(f, c).some((g) => g.id === r.id));
/** How closely a group takes part: what a person said already, or else by what it needs and how far it can help or stop the change. */
const engagementOf = (g: Rec): string => text(g, "engagement") || (text(g, "needs") ? "involve" : g.value["influence"] === "high" ? "consult" : "inform");
const news = (f: Facts, c: Rec) => ({ change: show([c], "name", "purpose", "problem", "starts"), today: f.today, has_begun: text(c, "starts") !== "" && text(c, "starts") < f.today });
const SENSITIVE = "sensitive-messages", QUESTION = "Which words do we use for the part of this change that could upset people?";

export const communication = activity({
  title: "Develop communication plan",
  entry: both(
    changeUnderWay,
    someReady(`${placeOf(ProjectStakeholderRegister)} holds a group the change touches that is not simply everyone at once`, [Project, ProjectStakeholderRegister], withAudience),
  ),
  exit: leftBehind("each audience has how closely it is involved, what it must know or do and what could upset it", [
    { record: ProjectStakeholderRegister, which: isAudience, fields: ["engagement", "needs", "sensitivities"] },
    { record: DecisionRecord, which: (r) => r.id.startsWith(`${SENSITIVE}-`), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"], unless: "no part of the news could upset a group" },
  ]),
  tasks: {
    // Written once for each audience, until it has all three, so a second try does not judge a group by the words of the first.
    "13.4.2.4.N1": task.worker.generate({
      title: "Say how closely each audience is involved, and what it must know and do", act: modify(ProjectStakeholderRegister, ["engagement", "needs"]), reads: [Project, ProjectStakeholderRegister], prompt: prompts.knowAndDo, fills: ["needs"],
      each: (f) => withAudience(f).flatMap((c) => audiences(f, c).filter((g) => ["engagement", "needs", "sensitivities"].some((k) => g.value[k] === undefined)).map((g) => ({
        about: g.id, inputs: { ...news(f, c), group: show([g], "name", "interest", "needs"), engagement: engagementOf(g) }, fixed: { id: g.id, engagement: engagementOf(g) },
      }))),
    }),
    "13.4.2.4.N2": task.person({
      title: "Say what could upset each audience", act: modify(ProjectStakeholderRegister, ["sensitivities"]), reads: [ProjectStakeholderRegister], mayRead: [Project],
      asks: { id: "sensitivities", text: "What could upset or confuse this group, and what happens if they hear it badly? Give an empty list when nothing could." }, only: isAudience, fill: ["sensitivities"], confirm: {},
    }),
    "13.4.2.4.N3": leaving(task.worker.generate({
      title: "Word the part of the news that could upset people", act: create(DecisionRecord, "id", { ids: [`${SENSITIVE}-`] }), reads: [Project, ProjectStakeholderRegister], prompt: prompts.wordings, fills: ["options"],
      each: (f) => withAudience(f).map((c) => {
        const id = `${SENSITIVE}-${c.id}`;
        return { about: id, inputs: { ...news(f, c), groups: show(audiences(f, c), "name", "interest", "sensitivities") }, fixed: { id, question: QUESTION, status: "open" } };
      }),
    }), ["answer", "reasons", "decided_by"]),
    "13.4.2.4.N4": task.person({
      title: "Sign off the words", act: create(DecisionRecord, "id", { ids: [`${SENSITIVE}-`] }), reads: [Project, ProjectStakeholderRegister],
      only: stillToSay([`${SENSITIVE}-`], ["answer", "reasons", "decided_by"]), asks: { id: "signOff", text: "Could some part of this news upset a group? If so, which wording may go out and what would you change in it, why is this the right way to say it, and who signs it off? Say no when no part of it could upset anybody." },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
  },
});
