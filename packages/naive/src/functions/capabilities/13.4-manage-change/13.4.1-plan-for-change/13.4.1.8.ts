// 13.4.1.8 "Conduct organizational risk analysis". It does what ./writes.ts says of it.

import { activity, both, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { changeIsKnown, holds, type Move, moves, projects, show, touched, touchedBy } from "./the-change.ts";

export const prompts = {
  harm: {
    id: "harm",
    text: "Ask for the risks of making this change to be judged. Read what the change will produce, what customers and staff rely on in the work it touches, and the risks already on the list. For each thing that could go wrong for the business while the change is made, say what would cause it, roughly how likely it is, what it would cost, what to do about it, who does it and when it is looked at again. Say that a figure is a guess when the records do not hold it. Name a risk that is on the list already and do not ask for it twice. For a closed one, say when the change could bring it back. When no list is given, say there was no list of risks to compare with.",
  },
} as const;

const HARM = "harm-while-the-change-is-made", LOSS = "how-big-a-loss-is", CANNOT_STOP = "work-that-cannot-stop";
/** The changes under way that touch work in use, because harm is judged against that. */
const going = (f: Facts): readonly Move[] => moves(f).filter((m) => touched(f, m.change).length > 0);
const work = (f: Facts): readonly Rec[] => touchedBy(f, going(f));

export const analyzeRisk = activity({
  title: "Conduct organizational risk analysis",
  entry: both(
    holds([Project], "a change that has not ended", (f) => projects(f).length > 0),
    changeIsKnown,
    holds([Process, OrganizationalChange, Project], "a process in use that the change covers", (f) => going(f).length > 0),
  ),
  exit: leftBehind("the function that keeps the risks was asked for each thing the change could harm", [
    { record: Request, which: requestsFor(Risk, HARM), fields: RAISED },
    { record: Request, which: requestsFor(Policy, LOSS), fields: RAISED, unless: "a rule says already what a serious loss is" },
    { record: Request, which: requestsFor(ContinuityPlan, CANNOT_STOP), fields: RAISED, unless: "the work can stop, or has a plan" },
  ], [Risk]),
  tasks: {
    "13.4.1.8.N1": request({
      title: "Ask for the risks of the change", from: "13.4.1.8", wants: Risk, subject: HARM, reads: [Project, Process, OrganizationalChange], mayRead: [Risk], prompt: prompts.harm,
      due: (f) => going(f).map(({ change, project }) => {
        const ps = touched(f, change), risks = all(f, Risk);
        return {
          of: project.id, inputs: { change: show([project], "name", "deliverables"), processes: show(ps, "name", "outputs", "critical_to_quality"), risks: show(risks, "title", "cause", "status") },
          basis: [...basisOf(Project, [project]), ...basisOf(Process, ps), ...basisOf(Risk, risks)],
        };
      }),
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for what a serious loss is", from: "13.4.1.8", wants: Policy, subject: LOSS, reads: [Project, Process, OrganizationalChange], mayRead: [Risk],
      question: { id: "seriousLoss", text: "What loss is small for this business, what loss is serious, and which kind matters most? Say no if a rule says it already." },
      due: (f) => (going(f).length ? [{ basis: [...basisOf(Project, going(f).map((m) => m.project)), ...basisOf(Risk, all(f, Risk))] }] : []),
    }).map((t, n) => [`13.4.1.8.N${2 + n}`, t])),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for a plan to keep going", from: "13.4.1.8", wants: ContinuityPlan, subject: CANNOT_STOP, reads: [Process, Project, OrganizationalChange],
      question: { id: "cannotStop", text: "How long could the business do without this work, and what does it need to keep going? Say no if it can stop, or if a plan for it is written." },
      due: (f) => work(f).map((r) => ({ of: r.id, basis: basisOf(Process, [r]) })),
    }).map((t, n) => [`13.4.1.8.N${4 + n}`, t])),
  },
});
