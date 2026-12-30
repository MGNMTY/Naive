// 13.4.1.3 "Identify change champion(s)". It does what ./writes.ts says of it.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, asWhen, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";
import { identifyChangeChampionsRule } from "./13.4.1.3-identify-change-champion-s/more-than-one-person.ts";
import { backs, changeIsKnown, changes, DECIDED, entries, holds, listIn, people, show, wordsIn } from "./the-change.ts";

export const prompts = {
  whoSpeaksForIt: {
    id: "whoSpeaksForIt",
    text: "A person is about to choose who speaks for a change among their own colleagues. Write the question they answer in one plain sentence, naming the change. As the options, list the name of each person you are given, once each and nobody else. Do not say whom you would choose.",
  },
  championRole: {
    id: "championRole",
    text: "Say what part champions play in this change. Read what the change alters, and what the people who back it stand to gain. Write what the champions together are there to achieve, what makes a good champion here and how they are chosen, each thing a champion is asked to do, and each thing a champion does not decide. Name no person. Use only what you are given, and promise nobody pay or time.",
  },
  championTraining: {
    id: "championTraining",
    text: "Ask for the training of the champions of a change. For each person who has something to learn, say what it is, that they need it before colleagues come to them, and who helps them when they are stuck. Take the helper from the people you are given, and say plainly that nobody is named yet when no one fits.",
  },
} as const;

const CHAMPIONS = "champions-of-change-", TRAINING = "champions-of-change";
/** The people here who are on the register of a change and back it already. */
const backers = (f: Facts, change: Rec): readonly Rec[] => entries(f, change.value["project"]).filter((r) => backs(r) && people(f).some((p) => p.id === r.value["person"]));
const led = (f: Facts): readonly Rec[] => changes(f).filter((c) => backers(f, c).length > 0);
type Champion = { readonly person: string; readonly leads?: string; readonly stand_in?: string };

export const identifyChampions = activity({
  title: "Identify change champion(s)",
  entry: both(
    holds([People], "more than one person", (f) => people(f).length > 1),
    changeIsKnown,
    holds([ProjectStakeholderRegister, OrganizationalChange, People], "a person here who backs the change", (f) => led(f).length > 0),
  ),
  exit: leftBehind("a person chose who speaks for the change, and the change says what they do, whom they cover and the hours they have", [
    { record: DecisionRecord, which: (r) => r.id.startsWith(CHAMPIONS), fields: DECIDED },
    { record: OrganizationalChange, which: (r, f) => led(f).includes(r), fields: ["champion_role", "champions"] },
    { record: Request, which: requestsFor(TrainingPlan, TRAINING), fields: RAISED, unless: "nobody who backs the change has something to learn first" },
  ]),
  when: [asWhen(identifyChangeChampionsRule)],
  tasks: {
    "13.4.1.3.N1": leaving(task.worker.generate({
      title: "List who could speak for the change", act: create(DecisionRecord, "id", { ids: [CHAMPIONS] }), reads: [People, ProjectStakeholderRegister, OrganizationalChange],
      prompt: prompts.whoSpeaksForIt, fills: ["question", "options"],
      each: (f) => led(f).map((c) => {
        const id = `${CHAMPIONS}${wordsIn(c, "project")}`, who = backers(f, c);
        return { about: id, inputs: { change: c.value["project"], people: who.map((r) => ({ name: r.value["name"], attitude: r.value["attitude"], role: people(f).find((p) => p.id === r.value["person"])?.role })) }, fixed: { id, status: "open" } };
      }),
      refuse: (d, f) => {
        const names = led(f).filter((c) => d.id === `${CHAMPIONS}${wordsIn(c, "project")}`).flatMap((c) => backers(f, c)).map((r) => wordsIn(r, "name")), listed = listIn<string>(d, "options");
        return listed.length === names.length && names.every((n) => listed.includes(n)) ? null : `the options are the people who back the change, each once: ${names.join(", ")}`;
      },
    }), ["answer", "reasons", "decided_by"]),
    "13.4.1.3.N2": task.person({
      title: "Choose who speaks for the change", act: create(DecisionRecord, "id", { ids: [CHAMPIONS] }), reads: [People, ProjectStakeholderRegister, OrganizationalChange],
      only: stillToSay([CHAMPIONS], ["answer", "reasons", "decided_by"]), asks: { id: "champions", text: "Who should colleagues turn to about this change, and have they said yes? Why would colleagues listen to them, what will they put down to make the time, and who made this decision?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.4.1.3.N3": task.worker.generate({
      title: "Say what champions do", act: modify(OrganizationalChange, ["champion_role"]), reads: [OrganizationalChange, ProjectStakeholderRegister, People], prompt: prompts.championRole, fills: ["champion_role"],
      each: (f) => led(f).map((c) => ({ about: c.id, inputs: { alters: listIn(c, "covers"), backers: backers(f, c).map((r) => ({ attitude: r.value["attitude"], interest: r.value["interest"] })) }, fixed: { id: c.id } })),
    }),
    "13.4.1.3.N4": task.person({
      title: "Give each champion their groups and their hours", act: modify(OrganizationalChange, ["champions"]), reads: [OrganizationalChange, ProjectStakeholderRegister, People], mayRead: [DecisionRecord],
      asks: { id: "championHours", text: "For each champion: which groups do they speak for, how many hours a month may it take, on what day did they and their manager agree, and who takes over if they leave?" },
      fill: ["champions"], confirm: () => ({}), only: (r, f) => led(f).some((c) => c.id === r.id),
      shows: (r, f) => `chosen: ${wordsIn(all(f, DecisionRecord).find((d) => d.id === `${CHAMPIONS}${wordsIn(r, "project")}`), "answer")}`,
      refuses: (r, f) => {
        const known = people(f).map((p) => p.id), strange = listIn<Champion>(r, "champions").flatMap((c) => [c.person, c.leads, c.stand_in]).filter((id) => id !== undefined && !known.includes(id));
        return strange.length ? `${strange.join(" and ")} is not the id of anybody who works here` : null;
      },
    }),
    "13.4.1.3.N5": request({
      title: "Ask for what champions have to learn", from: "13.4.1.3", wants: TrainingPlan, subject: TRAINING, reads: [People, ProjectStakeholderRegister, OrganizationalChange], prompt: prompts.championTraining,
      due: (f) => led(f).flatMap((c) => {
        const learn = backers(f, c).filter((r) => wordsIn(r, "needs") !== "");
        return learn.length ? [{ of: wordsIn(c, "project"), inputs: { learners: show(learn, "name", "needs"), people: people(f).map(({ name, role }) => ({ name, role })) }, basis: [...basisOf(People, all(f, People)), ...basisOf(ProjectStakeholderRegister, learn)] }] : [];
      }),
    }),
  },
});
