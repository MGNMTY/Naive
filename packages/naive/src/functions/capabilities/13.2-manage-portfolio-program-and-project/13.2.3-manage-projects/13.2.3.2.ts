// 13.2.3.2 "Identify appropriate project management methodologies": how each proposed project will be worked on. A worker
// makes the case for a few ways, a person picks one and says what it means here, and code sees where it does not fit yet.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";

export const prompts = {
  waysToWork: {
    id: "waysToWork",
    text: "Read what this project is for, the day it must be done, what it will make, what is required of it and who has worked in one of these ways before. As the question, ask how to work on this project, naming what it is for and the day it must be done when it has one. As the candidates, give two or three ways, such as planning it all before starting, planning two weeks at a time, or making a small version first. For each, write in `why` the case for it and the case against it for this project, set `proposed_by` to an object whose `kind` is agent, and give it a short id in lower-case words joined by hyphens. When nothing is required of the project yet, or only a person's opinion can settle whether a requirement is met, what is wanted is still being found out: say so, and count it for short rounds. When nobody holds the skill for a way, count the time to learn it against that way. Do not say which is best, because a person chooses.",
  },
  fixedDay: {
    id: "fixedDay",
    text: "This project has a day it must end, and nothing that can be checked says what it must do by then. No way of working suits that. Ask for a risk: say that the day is fixed and what must be done by then is not, name what is on record about it, say what could come of it, and what would be done about it. State no chance and no cost.",
  },
  learnTheWay: {
    id: "learnTheWay",
    text: "Somebody who runs this project has not worked in the way chosen for it, as far as the records show. Ask for the training they need before the project starts: what each must learn, by which day, and who has done it before and could show them. Say so when nobody is known to have done it. Name only people you are given.",
  },
} as const;

type Work = { readonly name: string; readonly status?: string; readonly deliverables?: readonly string[]; readonly method?: string; readonly ends?: string; readonly sponsor: string; readonly manager?: string; readonly serves?: readonly string[] };
type Need = { readonly status?: string; readonly derives_from: readonly string[]; readonly verified_by?: { readonly kind: string } };
const work = (r: Rec): Work => r.value as Work;
const need = (r: Rec): Need => r.value as Need;
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

const PROJECTS = placeOf(Project), HOW = "how-we-work-on", FIXED = "day-fixed-and-work-not", LEARN = "way-of-working";
const proposed = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => (work(r).status ?? "proposed") === "proposed");
/** The projects not started yet that say what they will make. */
const ready = (f: Facts): readonly Rec[] => proposed(f).filter((r) => (work(r).deliverables ?? []).length > 0);
const toPlan: Guard = {
  says: `${PROJECTS} holds a project that is proposed and says what it will make`, reads: [PROJECTS], holds: (f) => ready(f).length > 0,
  lacks: (f) => { const rs = proposed(f); return rs.length ? `${PROJECTS} does not say what ${rs.map((r) => work(r).name).join(" and ")} will make. What will exist when this project is finished?` : `${PROJECTS} holds a project that is proposed`; },
};
const decision = (f: Facts, p: Rec): Rec | undefined => all(f, DecisionRecord).find((r) => r.id === `${HOW}-${p.id}`);

/** What is required of a project: what comes from a goal it serves, or everything required when it names no goal. */
const needsOf = (f: Facts, p: Rec): readonly Rec[] => {
  const serves = work(p).serves;
  return all(f, Requirement).filter((r) => (need(r).status ?? "active") === "active" && (serves === undefined || need(r).derives_from.some((g) => serves.includes(g) || serves.includes(g.split("/")[0] ?? g))));
};
/** Whether something other than a person's opinion settles that a requirement is met. */
const checkable = (r: Rec): boolean => { const by = need(r).verified_by?.kind; return by !== undefined && by !== "person"; };
/** The skills that are a way of working, which is what the kind `attitude` of a skill means. */
const ways = (f: Facts): readonly Rec[] => all(f, Skill).filter((r) => r.value["kind"] === "attitude" && r.value["status"] !== "retired");
const holders = (f: Facts): ReadonlySet<string> => new Set(ways(f).flatMap((r) => (Array.isArray(r.value["held_by"]) ? r.value["held_by"] as readonly { readonly person: string }[] : []).map((h) => h.person)));
/** Those who run a project and are not known to have worked in one of these ways. */
const untried = (f: Facts, p: Rec): readonly string[] => [work(p).sponsor, work(p).manager].filter((who): who is string => who !== undefined && !holders(f).has(who));

export const wayOfWorking = activity({
  title: "Identify appropriate project management methodologies",
  entry: toPlan,
  exit: leftBehind("each proposed project says how it is worked on, and a risk or training is asked for where that does not fit yet", [
    { record: Project, which: (r, f) => ready(f).some((p) => p.id === r.id), fields: ["method"] },
    { record: DecisionRecord, which: (r) => r.id.startsWith(`${HOW}-`), fields: ["id", "question", "candidates", "answer", "reasons", "decided_by", "decided_at", "status"], unless: "the project named a way of working already" },
    { record: Request, which: requestsFor(Risk, FIXED), fields: RAISED, unless: "something that can be checked says what the project must do" },
    { record: Request, which: requestsFor(TrainingPlan, LEARN), fields: RAISED, unless: "everyone who runs the project has worked this way before" },
  ], [Requirement, Skill]),
  tasks: {
    "13.2.3.2.N1": leaving(task.worker.generate({
      title: "Make the case for a few ways to work on the project", act: create(DecisionRecord, "id", { ids: [HOW] }), reads: [Project], mayRead: [Requirement, Skill], prompt: prompts.waysToWork, fills: ["question", "candidates"],
      each: (f) => ready(f).filter((p) => work(p).method === undefined && !decision(f, p)).map((p) => {
        const id = `${HOW}-${p.id}`;
        return { about: id, inputs: { project: show([p], "name", "purpose", "ends", "deliverables")[0], required: show(needsOf(f, p), "statement", "verified_by"), skills: show(ways(f), "name", "held_by") }, fixed: { id, status: "open" } };
      }),
      refuse: (d) => {
        const cs = Array.isArray(d.value["candidates"]) ? d.value["candidates"] as readonly { readonly proposed_by?: { readonly kind?: string } }[] : [];
        return cs.length < 2 ? "there is no choice with fewer than two candidates" : cs.some((x) => x.proposed_by?.kind !== "agent") ? "a candidate says that somebody other than you proposed it" : null;
      },
    }), ["answer", "reasons", "decided_by"]),
    "13.2.3.2.N2": task.person({
      title: "Choose how to work on the project", act: create(DecisionRecord, "id", { ids: [HOW] }), reads: [Project], mayRead: [Requirement, Skill],
      only: stillToSay([HOW], ["answer", "reasons", "decided_by"]), asks: { id: "way", text: "Which way do you want to work? Can the date move? Do you know yet exactly what it must do? How many hours a week can you give it? Why this way, and who decided it?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.2.3.2.N3": task.person({
      title: "Say what this way of working means for the project", act: modify(Project, ["method"]), reads: [Project], mayRead: [DecisionRecord],
      asks: { id: "method", text: "Working this way, what are the stages, what do you look at before going on to the next, and which papers can you do without?" }, fill: ["method"], confirm: () => ({}),
      // One that has a way and the decision behind it was asked already. One that only named a way is still asked to say it in full.
      only: (r, f) => ready(f).some((p) => p.id === r.id) && !(work(r).method !== undefined && decision(f, r)),
      shows: (r, f) => { const chosen = decision(f, r)?.value["answer"]; return typeof chosen === "string" ? `the way chosen is ${chosen}` : `the way named so far is ${work(r).method ?? "none"}`; },
    }),
    "13.2.3.2.N4": request({
      title: "Ask for the risk of a fixed day with nothing settled", from: "13.2.3.2", wants: Risk, subject: FIXED, reads: [Project], mayRead: [Requirement], prompt: prompts.fixedDay,
      due: (f) => ready(f).filter((p) => work(p).ends !== undefined && !needsOf(f, p).some(checkable)).map((p) => ({
        of: p.id, inputs: { project: show([p], "name", "ends")[0], required: show(needsOf(f, p), "statement", "verified_by") }, basis: [...basisOf(Project, [p]), ...basisOf(Requirement, needsOf(f, p))],
      })),
    }),
    "13.2.3.2.N5": request({
      title: "Ask for the training to work this way", from: "13.2.3.2", wants: TrainingPlan, subject: LEARN, reads: [Project], mayRead: [Skill], prompt: prompts.learnTheWay,
      due: (f) => ready(f).filter((p) => untried(f, p).length > 0).map((p) => ({
        of: p.id, inputs: { project: show([p], "name", "starts", "sponsor", "manager", "method")[0], have_not_done_it: untried(f, p), skills: show(ways(f), "name", "held_by") }, basis: [...basisOf(Project, [p]), ...basisOf(Skill, ways(f))],
      })),
    }),
  },
});
