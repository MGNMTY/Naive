// 13.6.4.4 "Plan content audits", as ./writes.ts says.

import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { addDays } from "../../../../platform/clock.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { basisOf, leftBehind, RAISED, request, requestsFor, yearsBefore } from "../../activity-parts.ts";
import { contentAudits, contentRules, duties, laws, map, mapBasis, NOT_OURS, show, textOf } from "./parts.ts";

export const prompts = {
  planOfTheCheck: {
    id: "planOfTheCheck",
    text: `Plan the next check of the business's content, which has not started. Say the question it must answer, which kinds of content and which months are in and which are out, the rules and laws it uses, and one person to lead it. Take the question from the rules you are given. Cover the months in covers, and say why they begin where they do. When the last check was completed, this one follows on from its last day. When it was called off, this one takes in the months it never covered. When there was none, say that this is the first and that it covers everything kept up to the last day given. Name what the last check looked at when this one looks at more. Drafts are left out. The leader is somebody who looks after none of that content, where the records name one, such as the person who made the rule. When has_map is false, cover the business's own folder as one kind, and say that content kept elsewhere is left out. When there is a map and it lists no kinds, cover the whole folder, and make naming a keeper for each kind the first thing the check does. ${NOT_OURS} Say nothing about a result, because nobody has looked yet.`,
  },
  howOftenToCheck: {
    id: "howOftenToCheck",
    text: "Say how often the content is checked and who makes sure that the next check happens. It is at least as often as the law that comes round most often, and once a year when no law asks for more. Say what made this due: no check was made before, the last one was called off, or a law comes round more often than once a year. The person who looks after the content makes sure it is planned. When no keeper is named, the founder does. Rest nothing on a law that does not apply.",
  },
} as const;

const NEXT = "next-content-check", OFTEN = "how-often-content-is-checked";
/** The last check of content that is over, finished or called off, or nothing. One still planned or under way is not the last. */
const last = (f: Facts): Rec | undefined => contentAudits(f).filter((r) => r.value["status"] === "completed" || r.value["status"] === "cancelled")
  .toSorted((a, b) => (textOf(b, "period_end") ?? "").localeCompare(textOf(a, "period_end") ?? ""))[0];
const finished = (f: Facts): boolean => last(f)?.value["status"] === "completed";
/** The days the next check covers: from where the last one left off, to the end of the last full month, or for a year when that month is covered already. */
const covers = (f: Facts): { readonly from?: string; readonly to: string } => {
  const to = addDays(`${f.today.slice(0, 8)}01`, -1), end = last(f) && textOf(last(f)!, "period_end");
  const from = finished(f) ? end && addDays(end, 1) : last(f) && textOf(last(f)!, "period_start");
  return from === undefined ? { to } : { from, to: from <= to ? to : addDays(yearsBefore(from, -1), -1) };
};
/** Whether a law asks for a check more often than once a year. */
const oftener = (r: Rec): boolean => r.value["recurrence"] === "monthly" || r.value["recurrence"] === "quarterly";
const lastOf = (f: Facts): readonly Rec[] => { const r = last(f); return r ? [r] : []; };

export const planTheCheck = activity({
  title: "Plan content audits",
  entry: { says: `${placeOf(DecisionRecord)} holds a rule on who may reach content or how long it is kept that was decided`, reads: [placeOf(DecisionRecord)], holds: (f) => contentRules(f).length > 0 },
  exit: leftBehind("the next check of the content is planned, with what it must find out, what it covers and who leads it", [
    { record: Request, which: requestsFor(Audit, NEXT), fields: RAISED },
    { record: Request, which: requestsFor(Control, OFTEN), fields: RAISED, unless: "a check was finished before and no law comes round more than once a year" },
  ], [KnowledgeSources, Obligation, Audit]),
  tasks: {
    "13.6.4.4.N1": request({
      title: "Ask for the next check of the content", from: "13.6.4.4", wants: Audit, subject: NEXT, reads: [DecisionRecord], mayRead: [KnowledgeSources, Obligation, Audit], prompt: prompts.planOfTheCheck,
      due: (f) => [{
        of: last(f)?.id,
        inputs: { rules: show(contentRules(f), "question", "answer", "decided_by"), covers: covers(f), last_check: show(lastOf(f), "title", "status", "scope", "period_start", "period_end"), ...map(f), ...laws(f) },
        basis: [...basisOf(DecisionRecord, contentRules(f)), ...basisOf(Obligation, duties(f)), ...mapBasis(f), ...basisOf(Audit, lastOf(f))],
      }],
    }),
    "13.6.4.4.N2": request({
      title: "Ask how often the content is checked", from: "13.6.4.4", wants: Control, subject: OFTEN, reads: [DecisionRecord], mayRead: [KnowledgeSources, Obligation, Audit], prompt: prompts.howOftenToCheck,
      due: (f) => (finished(f) && !duties(f).some(oftener) ? [] : [{
        inputs: { last_check: show(lastOf(f), "title", "status"), ...map(f), ...laws(f, "recurrence") },
        basis: [...(finished(f) ? [] : basisOf(Audit, lastOf(f))), ...basisOf(Obligation, duties(f)), ...mapBasis(f)],
      }]),
    }),
  },
});
