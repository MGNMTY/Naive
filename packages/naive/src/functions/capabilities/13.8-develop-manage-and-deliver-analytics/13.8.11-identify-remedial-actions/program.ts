// capabilities 13.8.11 "Identify remedial actions". It does what ./writes.ts says of it: a person judges what a study found
// wanting and chooses what to do about it, and the plan and the risk are asked of the functions that keep them.

import { e13_8_11 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { list, show } from "../study.ts";

/** The one option that is always there, in the words that say no plan is wanted. */
const LEAVE = "Leave it as it is";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  whatFallsShort: {
    id: "whatFallsShort",
    text: "A study shows that something the business does falls short. Say in the subject what falls short, in a few words. Say in the summary the shortcoming in exact terms, how large it is and which finding shows it. Use only the findings and the conclusion. When they do not say how large it is, say so. Do not judge how well it did, because a person does that.",
  },
  remedies: {
    id: "remedies",
    text: `Put what to do about this finding as a question. Then list the options: each remedy that would remove a cause, one short sentence each, and last of all, in these very words, "${LEAVE}". Take the causes from the finding and from the look backs. A cause from a look back marked draft is possible and not found. Say which step a remedy changes when a process in use is given. Offer no remedy in work listed as no longer done. Do not say which option is best.`,
  },
  thePlan: {
    id: "thePlan",
    text: "A person chose a remedy. Ask for the plan that carries it out: the condition that causes the shortcoming, never a person, each step with one owner and a date, who answers for the whole and by when, and who checks that it worked and when. The checker is not the one who did the work. The owner of the process acts, and the founder acts when no process is given, which you then say. When no look back is given, say that the study alone shows the cause. When a look back is marked draft, say that no person has confirmed its cause. Name nothing from work listed as no longer done.",
  },
  theRisk: {
    id: "theRisk",
    text: "This shortcoming has already hurt somebody. Ask for it to be put on the register of risks: what happens if nothing is done, and whom or what it has hurt already. Do not judge how likely it is or what it would cost. Ask a person for both, so that this remedy can be ranked beside others. Speak only of look backs on the same thing as the study.",
  },
} as const;

const TODO = "what-to-do-about", SHORT = "shortfall-shown-by", CHOSEN = "remedy-for", HURT = "hurt-shown-by";
type Finding = { readonly id: string; readonly statement: string; readonly confidence?: string };
/** The findings of a study that are held strongly enough to act on. */
const heldIn = (r: Rec): readonly Finding[] => (list(r, "findings") as readonly Finding[]).filter((x) => x.confidence !== "very-low");
/** The studies in force with something to act on. */
const reports = (f: Facts): readonly Rec[] => all(f, ResearchSynthesis).filter((r) => r.value["status"] !== "superseded" && r.value["status"] !== "retired" && heldIn(r).length > 0);
const inUse = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "active");
const noLongerDone = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "retired");
const hurt = (f: Facts): readonly Rec[] => all(f, Postmortem).filter((r) => r.value["impact"] !== undefined);
/** Each finding to decide on, with the study that holds it. */
const findings = (f: Facts) => reports(f).flatMap((report) => heldIn(report).map((finding) => ({ report, finding, key: `${report.id}-${finding.id}` })));
/** The look backs and the work a remedy may come from, as a worker is shown them. */
const around = (f: Facts) => ({ look_backs: show(all(f, Postmortem), "title", "status", "contributing_causes"), processes: show(inUse(f), "name", "owner", "steps"), work_no_longer_done: show(noLongerDone(f), "name", "owner", "steps") });
const resting = (f: Facts, report: Rec): readonly string[] => [...basisOf(ResearchSynthesis, [report]), ...basisOf(Postmortem, all(f, Postmortem)), ...basisOf(Process, inUse(f))];

const findingHeld: Guard = { says: `${placeOf(ResearchSynthesis)} holds a study in force with a finding that is more than a very weak sign`, reads: [placeOf(ResearchSynthesis)], holds: (f) => reports(f).length > 0 };

export const program = process(e13_8_11, {
  title: "Identify remedial actions",
  activities: {
    "13.8.11.N1": activity({
      title: "Identify remedial actions",
      entry: findingHeld,
      exit: leftBehind("the shortcoming is judged, a person has chosen what to do about it, and the plan and the risk are asked for", [
        { record: PerformanceAssessment, which: (r) => r.id.startsWith(`${SHORT}-`), fields: ["id", "subject", "assessed_on", "assessed_by", "judgement", "summary", "facts"] },
        { record: DecisionRecord, which: (r) => r.id.startsWith(`${TODO}-`), fields: ["id", "question", "options", "answer", "reasons", "outcomes", "decided_by", "decided_at", "status"] },
        { record: Request, which: requestsFor(CorrectiveAction, CHOSEN), fields: RAISED, unless: "a person chose to leave it as it is" },
        { record: Request, which: requestsFor(Risk, HURT), fields: RAISED, unless: "no look back says whom it has hurt" },
      ], [Process, Postmortem]),
      tasks: {
        "13.8.11.N1.N1": leaving(task.worker.generate({
          title: "State what falls short", act: create(PerformanceAssessment, "id", { ids: [SHORT] }), reads: [ResearchSynthesis], mayRead: [Process], prompt: prompts.whatFallsShort, fills: ["subject", "summary"],
          each: (f) => reports(f).map((r) => {
            const id = `${SHORT}-${r.id}`;
            return { about: id, fixed: { id, assessed_on: f.today, facts: [...basisOf(ResearchSynthesis, [r]), ...basisOf(Process, inUse(f))] }, inputs: { question: r.value["question"], findings: heldIn(r), conclusion: r.value["conclusion"], processes: show(inUse(f), "name", "purpose") } };
          }),
        }), ["assessed_by", "judgement"]),
        "13.8.11.N1.N2": task.person({
          title: "Judge what falls short", act: create(PerformanceAssessment, "id", { ids: [SHORT] }), reads: [ResearchSynthesis],
          asks: { id: "judged", text: "How well does this do today: was it met, partly met, not met, or is it unclear? Who judged it?" },
          fill: ["assessed_by", "judgement"], confirm: (_r, f) => ({ assessed_on: f.today }), only: (r) => r.id.startsWith(`${SHORT}-`) && r.value["judgement"] === undefined,
        }),
        "13.8.11.N1.N3": leaving(task.worker.generate({
          title: "List what could be done about it", act: create(DecisionRecord, "id", { ids: [TODO] }), reads: [ResearchSynthesis], mayRead: [Postmortem, Process], prompt: prompts.remedies, fills: ["question", "options"],
          each: (f) => findings(f).map(({ report, finding, key }) => ({ about: `${TODO}-${key}`, fixed: { id: `${TODO}-${key}`, status: "open" }, inputs: { finding, conclusion: report.value["conclusion"], ...around(f) } })),
          refuse: (d) => (list(d, "options").at(-1) === LEAVE ? null : `the last option has to be "${LEAVE}"`),
        }), ["answer", "reasons", "outcomes", "decided_by"]),
        "13.8.11.N1.N4": task.person({
          title: "Choose what to do about it", act: create(DecisionRecord, "id", { ids: [TODO] }), reads: [ResearchSynthesis], mayRead: [Postmortem, Process],
          asks: { id: "remedy", text: `Which of these do you want to do, in the words of the option? Why this one, and why not the others? What will show that it worked, and by when? Nothing is an answer when you leave it as it is. Who made this decision? Say no to a finding that shows no shortcoming.` },
          fill: ["answer", "reasons", "outcomes", "decided_by"], only: (r) => r.id.startsWith(`${TODO}-`) && r.value["status"] === "open", confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
          refuses: (r) => (list(r, "options").includes(r.value["answer"]) ? null : "the answer is none of the options"),
        }),
        "13.8.11.N1.N5": request({
          title: "Ask for the plan", from: "13.8.11", wants: CorrectiveAction, subject: CHOSEN, reads: [ResearchSynthesis, DecisionRecord], mayRead: [Postmortem, Process], prompt: prompts.thePlan,
          due: (f) => findings(f).flatMap(({ report, finding, key }) => {
            const chosen = all(f, DecisionRecord).find((d) => d.id === `${TODO}-${key}` && d.value["status"] === "decided" && d.value["answer"] !== LEAVE);
            return chosen ? [{ of: key, basis: resting(f, report), inputs: { today: f.today, finding, conclusion: report.value["conclusion"], decision: show([chosen], "question", "answer", "reasons", "outcomes"), ...around(f) } }] : [];
          }),
        }),
        "13.8.11.N1.N6": request({
          title: "Ask for the risk to be put on the register", from: "13.8.11", wants: Risk, subject: HURT, reads: [ResearchSynthesis], mayRead: [Postmortem, Process], prompt: prompts.theRisk,
          due: (f) => (hurt(f).length ? reports(f).map((r) => ({
            of: r.id, basis: [...basisOf(ResearchSynthesis, [r]), ...basisOf(Postmortem, hurt(f)), ...basisOf(Process, inUse(f))],
            inputs: { findings: heldIn(r), conclusion: r.value["conclusion"], look_backs: show(hurt(f), "title", "impact"), processes: show(inUse(f), "name"), work_no_longer_done: show(noLongerDone(f), "name") },
          })) : []),
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
});
