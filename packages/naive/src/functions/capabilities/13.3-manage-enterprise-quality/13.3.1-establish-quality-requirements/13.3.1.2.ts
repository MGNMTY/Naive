// 13.3.1.2 "Define preventive quality activities": what could make the business miss a requirement is asked of the function
// that keeps risks, and what must not be missed gets something that prevents it and a count of how often it still happens.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { named, show, standing } from "./parts.ts";

export const prompts = {
  countTheFailure: {
    id: "countTheFailure",
    text: "Say how to count how often this requirement is still missed, now that something is done to prevent it. In name, write the failure as something that can be counted. In information_need, ask in one question whether it still happens. In attribute, describe the one event that counts as this failure, so exactly that two people would count the same.",
  },
  couldBeMissed: {
    id: "couldBeMissed",
    text: "Ask for the risk that this requirement is missed to be written down. Say what would go wrong and what would cause it, as far as the cases and the faults show. Use only the ones that bear on this requirement. Say how many customers have met it. When no case shows why, say so, and say that how likely it is is a guess. When a case shows the failure and nobody has said why it happened, say that the cause is not known. Say what it costs, or that this is not known yet. When there is no fault on the list, say nothing about faults. Never count a fault listed as a double. End with what is to be done: prevent it when the weight is 3, and accept it for now when the weight is less, with the weight as the reason. When there is no weight, say that nobody has ranked it.",
  },
  preventIt: {
    id: "preventIt",
    text: "This requirement must not be missed. Ask for one thing that is done to stop the failure before it happens: what is done, when and how often, and that it is done so that the requirement is kept. When causes are given, choose what stops the cause. When none is given, choose a check that notices the failure while there is still time to act. Say that the owner you are given sees to it. When no owner is given, say that somebody has to be named.",
  },
} as const;

const FIND = "find-what-could-go-wrong", HOW_OFTEN = "how-often-missed", MISSED = "a-requirement-that-is-missed", MUST_NOT = 3;
/** The requirements that can be seen to be missed: each says how it is checked. */
const checkable = (f: Facts): readonly Rec[] => standing(f).filter((r) => r.value["verified_by"] !== undefined);
/** The ones that weigh the most, whose failure is prevented and not accepted. */
const prevented = (f: Facts): readonly Rec[] => checkable(f).filter((r) => r.value["weight"] === MUST_NOT);
/** What went wrong for a customer. A question or a request is no failure. */
const failures = (f: Facts): readonly Rec[] => all(f, SupportCase).filter((r) => r.value["kind"] === "problem" || r.value["kind"] === "complaint");
/** The failures somebody has said the cause of. */
const explained = (f: Facts): readonly Rec[] => failures(f).filter((r) => Boolean(r.value["root_cause"]));
const isDouble = (r: Rec): boolean => r.value["status"] === "duplicate";
const faults = (f: Facts): readonly Rec[] => all(f, Bug).filter((r) => !isDouble(r));

const canBeMissed: Guard = {
  says: `${placeOf(Requirement)} holds a requirement that says how anybody would know it was missed, in verified_by`,
  reads: [placeOf(Requirement)], holds: (f) => checkable(f).length > 0,
};

export const preventFailures = activity({
  title: "Define preventive quality activities",
  entry: canBeMissed,
  exit: leftBehind("each requirement that could be missed is asked about as a risk, and one that must not be missed is prevented and counted", [
    { record: Process, which: (r) => r.id === FIND, fields: ["id", "name", "purpose", "trigger", "owner", "steps", "ends_when", "status"], unless: "the way of looking for failures is not written down" },
    { record: Metric, which: (r) => named(r, HOW_OFTEN), fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "owner", "status"], unless: "no requirement weighs 3" },
    { record: Request, which: requestsFor(Risk, MISSED), fields: RAISED },
    { record: Request, which: requestsFor(Control, MISSED), fields: RAISED, unless: "no requirement weighs 3" },
  ], [SupportCase, Bug]),
  tasks: {
    "13.3.1.2.N1": leaving(task.code.compute({
      title: "Write down how failures are looked for", act: create(Process, "id", { ids: [FIND] }), reads: [Requirement], mayRead: [Process],
      compute: (f) => (all(f, Process).some((r) => r.id === FIND) ? [] : [{ id: FIND, value: {
        id: FIND, name: "Find what could go wrong", purpose: "Stop a failure before a customer meets it", trigger: "Something we sell or do is new or changed, or the same complaint comes twice",
        steps: [
          { id: "walk-through", do: "Walk through the work step by step with whoever does it, and ask at each step what could go wrong and why" },
          { id: "rate", do: "Say for each one how likely it is and how bad it would be for the customer: low, medium or high" },
          { id: "decide", do: "For the ones high on both, agree what prevents it and who does that. For the rest, write down that they are accepted", control_point: true },
        ],
        ends_when: "Every failure rated high on both is prevented, or a person has accepted it", status: "draft",
      } }]),
    }), ["owner"]),
    "13.3.1.2.N2": task.person({
      title: "Say who looks for failures", act: create(Process, "id", { ids: [FIND] }), reads: [Requirement],
      asks: { id: "who-looks", text: "Who will bring people together to do this?" }, fill: ["owner"], confirm: {}, only: (r) => r.id === FIND,
    }),
    "13.3.1.2.N3": leaving(task.worker.generate({
      title: "Say how the failure is counted", act: create(Metric, "id", { ids: [HOW_OFTEN] }), reads: [Requirement], prompt: prompts.countTheFailure, fills: ["name", "information_need", "attribute"],
      each: (f) => prevented(f).map((r) => {
        const id = `${HOW_OFTEN}-${r.id}`;
        return { about: id, inputs: { requirement: show([r], "statement") }, fixed: { id, kind: "base", entity: r.id, unit: "count", status: "proposed" } };
      }),
    }), ["owner"]),
    "13.3.1.2.N4": task.person({
      title: "Say who keeps the count", act: create(Metric, "id", { ids: [HOW_OFTEN] }), reads: [Requirement],
      asks: { id: "who-counts", text: "Who would notice first if this happened, and can keep the count?" }, fill: ["owner"], confirm: {}, only: (r) => named(r, HOW_OFTEN),
    }),
    "13.3.1.2.N5": request({
      title: "Ask for the risk of missing each requirement", from: "13.3.1.2", wants: Risk, subject: MISSED, reads: [Requirement], mayRead: [SupportCase, Bug], prompt: prompts.couldBeMissed,
      due: (f) => checkable(f).map((r) => ({
        of: r.id,
        inputs: { requirement: show([r], "statement", "weight"), cases: show(failures(f), "summary", "root_cause"), faults: show(faults(f), "title", "severity", "status"), doubles: show(all(f, Bug).filter(isDouble), "title") },
        basis: [...basisOf(Requirement, [r]), ...basisOf(SupportCase, failures(f)), ...basisOf(Bug, faults(f))],
      })),
    }),
    "13.3.1.2.N6": request({
      title: "Ask for what prevents each failure that must not happen", from: "13.3.1.2", wants: Control, subject: MISSED, reads: [Requirement], mayRead: [SupportCase], prompt: prompts.preventIt,
      due: (f) => prevented(f).map((r) => ({
        of: r.id, inputs: { requirement: show([r], "statement", "owner"), causes: show(explained(f), "summary", "root_cause") }, basis: [...basisOf(Requirement, [r]), ...basisOf(SupportCase, explained(f))],
      })),
    }),
  },
});
