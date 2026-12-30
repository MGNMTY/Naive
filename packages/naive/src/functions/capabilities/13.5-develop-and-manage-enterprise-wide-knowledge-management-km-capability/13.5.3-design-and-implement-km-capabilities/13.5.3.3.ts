// 13.5.3.3 "Implement new KM approaches", as ./writes.ts says it: the project that brought the way in carries the new one with
// dated stages, somebody speaks for it, it is tried small first, and what a trial showed is asked once the trial is over.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor, stillToSay } from "../../activity-parts.ts";
import { bringsIn, entries, found, last, newWay, newWayChosen, show, some, text, wayOf } from "../kept-knowledge.ts";

export const prompts = {
  thereToSee: {
    id: "thereToSee",
    text: "A project now also brings in a new way of keeping knowledge. Write its list of deliverables again: keep each one it has, in the same words, and add what is there to see once the new way is in use. Take what you add from the steps of the procedure and the choice that was made. Add as few as will do, each something a person could look at and say whether it is there.",
  },
  worksThen: {
    id: "worksThen",
    text: "In future_state, say in two or three short sentences what is true once people keep knowledge in the new way. Write it so that they can repeat it to a colleague. Use the choice that was made and the steps of the procedure, and promise nothing that they do not say.",
  },
  whyTry: {
    id: "whyTry",
    text: "In problem, say in two sentences at most what is not good enough today about how knowledge is kept, and what that costs. Use only the reasons the person gave for the new way, with their figures where they gave any.",
  },
  rulesInForce: {
    id: "rulesInForce",
    text: "Ask for the rules on knowledge to be in force when the new way is. Name each set of rules you are given and say where it stands: a draft that has still to be agreed, or agreed with a first day that is still to come. When there are none, ask for them to be written. Name the procedure they go with, and say the day they must be followed, which is the day of the last stage of the project when it gives one.",
  },
} as const;

const TRY = "try-the-new-way-of-keeping-knowledge-";
const procedure = found(Process, "the procedure for keeping knowledge, with its steps", (f) => (entries(wayOf(f), "steps").length ? wayOf(f) : undefined));
const work = found(Project, "the project that brings in how knowledge is kept, not finished yet", bringsIn);
const chosen = (f: Facts): readonly Rec[] => some(newWay(f));
/** Whether the project does not carry the new way yet. The day the person gives its stages, it names the decision. */
const toCarry = (r: Rec, f: Facts): boolean => r.id === bringsIn(f)?.id && newWay(f) !== undefined && r.value["decision"] !== newWay(f)?.id;
const lastDue = (r: Rec): string => entries(r, "milestones").map((m) => String(m["due"])).toSorted().at(-1) ?? "";
/** The try-out of the new way there is, unless it was put back. */
const tryout = (f: Facts): Rec | undefined => last(all(f, ProcessImprovement).filter((r) => r.id.startsWith(TRY) && r.value["decision"] === newWay(f)?.id && r.value["status"] !== "reverted"), "found_on");
/** The trials that are over and of which nobody has said yet what they showed and what comes next. */
const unsaid = (r: Rec, day: string) => entries(r, "trials").filter((t) => typeof t["until"] === "string" && t["until"] < day && !(t["found"] && t["next"]));
/** The rules on knowledge that nobody has to follow yet, and whether some have to be asked for. */
const rules = (f: Facts): readonly Rec[] => all(f, Policy).filter((r) => r.value["topic"] === "knowledge" && !["retired", "superseded"].includes(text(r, "status")));
const notInForce = (f: Facts): readonly Rec[] => rules(f).filter((r) => r.value["status"] !== "approved" || text(r, "effective_from") > f.today);
/** The change record of the new way. 13.5.1.8 has written the one of the way there is, and that one stays as it was. */
const TAKEN_UP = "taking-up-the-new-way-of-keeping-knowledge";
const IN_FORCE = "knowledge-rules-in-force", LEADING = "leading-the-new-way-of-keeping-knowledge";

export const a13_5_3_3 = activity({
  title: "Implement new KM approaches",
  entry: both(newWayChosen, procedure, work),
  exit: leftBehind("the project carries the new way with dated stages, and it is tried before everyone takes it up", [
    { record: Project, which: (r, f) => r.id === bringsIn(f)?.id, fields: ["decision", "milestones", "deliverables", "ends"] },
    { record: OrganizationalChange, which: (r) => r.id === TAKEN_UP, fields: ["id", "status", "project", "future_state", "champions"], unless: "nobody has to speak for it" },
    { record: ProcessImprovement, which: (r) => r.id.startsWith(TRY), fields: ["id", "status", "title", "process", "problem", "change", "found_on", "decision", "project", "trials"], unless: "a person did not want it tried first" },
    { record: Request, which: requestsFor(Policy, IN_FORCE), fields: RAISED, unless: "the rules on knowledge are in force" },
    { record: Request, which: requestsFor(TrainingPlan, LEADING), fields: RAISED, unless: "whoever shows the others can do the steps alone" },
  ], [Policy]),
  tasks: {
    "13.5.3.3.N1": task.worker.generate({
      title: "Say what is there to see once the new way is in use", act: modify(Project, ["deliverables"]), reads: [DecisionRecord, Process, Project], prompt: prompts.thereToSee, fills: ["deliverables"],
      each: (f) => some(bringsIn(f)).filter((p) => toCarry(p, f)).map((p) => ({ about: p.id, inputs: { new_way: show(chosen(f), "answer"), procedure: show(some(wayOf(f)), "name", "steps"), project: show([p], "name", "deliverables") }, fixed: { id: p.id } })),
    }),
    "13.5.3.3.N2": task.person({
      title: "Date the stages of the new way", act: modify(Project, ["milestones", "decision", "ends"]), reads: [DecisionRecord, Project],
      asks: { id: "stages", text: "By what day has the new way been tried, decided on and taken up by everyone? Add these stages to the ones there are, and keep every stage that is met." },
      only: toCarry, fill: ["milestones"], confirm: (r, f) => ({ decision: newWay(f)?.id, ends: lastDue(r) }),
      refuses: (r) => {
        const now = entries(r, "milestones"), before = entries(r.asked ? { id: r.id, value: r.asked } : r, "milestones");
        const lost = before.filter((m) => m["met"] && !now.some((x) => x["id"] === m["id"]));
        return lost.length ? `${lost.map((m) => String(m["name"])).join(" and ")} is met already and has to stay` : now.some((m) => !m["met"]) ? null : "no stage of the new way is given yet";
      },
    }),
    "13.5.3.3.N3": leaving(task.worker.generate({
      title: "Say what is true once people work the new way", act: create(OrganizationalChange, "id", { ids: [TAKEN_UP] }), reads: [DecisionRecord, Process, Project], prompt: prompts.worksThen, fills: ["future_state"],
      each: (f) => some(bringsIn(f)).map((p) => ({ about: TAKEN_UP, inputs: { new_way: show(chosen(f), "answer"), procedure: show(some(wayOf(f)), "name", "steps") }, fixed: { id: TAKEN_UP, status: "proposed", project: p.id } })),
    }), ["champions"]),
    "13.5.3.3.N4": task.person({
      title: "Name who speaks for the new way", act: create(OrganizationalChange, "id", { ids: [TAKEN_UP] }), reads: [DecisionRecord, Process, Project],
      only: stillToSay([TAKEN_UP], ["champions"]), asks: { id: "champions", text: "Who speaks for the new way among their own colleagues, and who leads it in each area? Say no when there is nobody to win over." }, fill: ["champions"], confirm: {},
    }),
    "13.5.3.3.N5": leaving(task.worker.generate({
      title: "Prepare a small trial of the new way", act: create(ProcessImprovement, "id", { ids: [TRY] }), reads: [DecisionRecord, Process, Project], prompt: prompts.whyTry, fills: ["problem"],
      each: (f) => {
        const d = newWay(f), way = wayOf(f), p = bringsIn(f);
        if (!d || !way || !p || tryout(f)) return [];
        const id = `${TRY}${f.today}`;
        return [{ about: id, inputs: { new_way: show([d], "answer", "reasons") }, fixed: { id, status: "proposed", title: "Try the new way of keeping knowledge", process: way.id, change: d.value["answer"], found_on: f.today, decision: d.id, project: p.id } }];
      },
    }), ["trials"]),
    "13.5.3.3.N6": task.person({
      title: "Say where the new way is tried first", act: create(ProcessImprovement, "id", { ids: [TRY] }), reads: [DecisionRecord, Process, Project],
      only: stillToSay([TRY], ["trials"]), asks: { id: "tryFirst", text: "Where is the new way tried first, before everyone takes it up: what should the trial answer, on which part of the work and with whom, who does it, and from which day until which day?" }, fill: ["trials"], confirm: {},
    }),
    "13.5.3.3.N7": task.person({
      title: "Say what the trial showed", act: modify(ProcessImprovement, ["trials"], { ids: [TRY] }), reads: [DecisionRecord], mayRead: [ProcessImprovement],
      asks: { id: "trialShowed", text: "The trial of the new way is over. What happened, beside what was expected, and do you keep the new way, alter it or drop it?" },
      only: (r, f) => r.id === tryout(f)?.id && unsaid(r, f.today).length > 0, fill: ["trials"], confirm: () => ({}),
      refuses: (r, f) => (unsaid(r, f.today).length ? "a trial that is over still lacks what it showed or what comes next" : null),
    }),
    "13.5.3.3.N8": request({
      title: "Ask for the rules to be in force with the new way", from: "13.5.3.3", wants: Policy, subject: IN_FORCE, reads: [Process, Project], mayRead: [Policy], prompt: prompts.rulesInForce,
      due: (f) => (rules(f).length && !notInForce(f).length ? [] : [{
        inputs: { today: f.today, rules: show(notInForce(f), "title", "status", "effective_from"), procedure: show(some(wayOf(f)), "name"), stages: some(bringsIn(f)).flatMap((p) => entries(p, "milestones")) },
        basis: [...basisOf(Policy, notInForce(f)), ...basisOf(Process, some(wayOf(f)))],
      }]),
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for training for whoever leads", from: "13.5.3.3", wants: TrainingPlan, subject: LEADING, reads: [Process],
      question: { id: "leads", text: "Who will show the others the new way, what can they not do alone yet, and by what day must they? Say no when they can do every step already." },
      due: (f) => [{ basis: basisOf(Process, some(wayOf(f))) }],
    }).map((t, n) => [`13.5.3.3.N${9 + n}`, t])),
  },
});
