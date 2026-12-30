// 13.6.4.6 "Track content non-compliance resolution", as ./writes.ts says.

import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { addDays } from "../../../../platform/clock.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { all, basisOf, leftBehind, RAISED, request, called, requestsFor } from "../../activity-parts.ts";
import { listOf, map, mapBasis, ofContent, show, textOf } from "./parts.ts";

export const prompts = {
  planForTheBreach: {
    id: "planForTheBreach",
    text: "Ask for the plan that puts this breach right. Say who answers for it, what let it happen, the steps with one name and one day each, what will show that each step was done, and somebody else who looks afterwards whether it worked. The person who looks after that content answers for it. When has_map is false or no keeper of it is named, the founder answers, and you say that no keeper is on record or named yet. Take the cause from the breach, and ask for it when the breach does not say. When a plan is running, keep its steps and their days, and say what it is late with and what it does not say. When there is no plan yet, say that this is the first. When an earlier plan was dropped or finished while the breach is still open, ask for a new one that says first what stopped the other or why it did not work. New steps are due on wanted_by, and somebody looks again on look_again. The person who looks again is not the one who did the work.",
  },
  whatIsMissing: {
    id: "whatIsMissing",
    text: "Say what this breach on file already says and what it does not, and ask for what is missing. When it names no rule, ask which rule it breaks. When it does not say what it harmed, ask whom it harmed or could harm, and say where to look for that from what was found. Do not guess the harm.",
  },
} as const;

/** How long somebody gets to put a breach right, and how long after that somebody looks whether it worked. */
const DAYS_TO_CLOSE = 14, DAYS_TO_LOOK_AGAIN = 31;
const PLAN = "content-that-breaks-a-rule", UNSAID = "what-the-file-does-not-say";
/** Whether a breach may be one in the content. It is not when the check it came from is on file and was of something else. */
const inContent = (r: Rec, f: Facts): boolean => { const from = all(f, Audit).find((a) => a.id === r.value["audit"]); return from === undefined || ofContent(from); };
const breaches = (f: Facts): readonly Rec[] => all(f, AuditFinding).filter((r) => (r.value["status"] === "open" || r.value["status"] === "in-progress") && inContent(r, f));
type Step = { readonly due?: string; readonly done?: string };
const plans = (breach: Rec, f: Facts): readonly Rec[] => all(f, CorrectiveAction).filter((r) => r.value["finding"] === breach.id);
const running = (r: Rec): boolean => r.value["status"] !== "cancelled" && r.value["status"] !== "completed";
const isLate = (r: Rec, today: string): boolean => (textOf(r, "target_date") ?? today) < today || listOf<Step>(r, "steps").some((s) => s.done === undefined && s.due !== undefined && s.due < today);
const unsaid = (r: Rec): readonly string[] => ["root_cause", "steps", "verified_by"].filter((k) => r.value[k] === undefined);
/** Whether a breach has no running plan that is on time and says everything. */
const needsPlan = (breach: Rec, f: Facts): boolean => !plans(breach, f).some((r) => running(r) && !isLate(r, f.today) && !unsaid(r).length);
const lacks = (r: Rec): readonly string[] => ["criterion", "effect"].filter((k) => r.value[k] === undefined);
export const followUpEachBreach = activity({
  title: "Track content non-compliance resolution",
  entry: { says: `${placeOf(AuditFinding)} holds a breach in the content that is still open`, reads: [AuditFinding, Audit].map(placeOf), holds: (f) => breaches(f).length > 0 },
  exit: leftBehind("each breach still open has a plan that says everything, or one is asked for, and what the file does not say is asked for", [
    { record: Request, which: requestsFor(CorrectiveAction, PLAN), fields: RAISED, unless: "every breach has a plan that is on time and says everything" },
    { record: Request, which: requestsFor(AuditFinding, UNSAID), fields: RAISED, unless: "the file says which rule each breach breaks and what it harmed" },
    {
      record: AuditFinding, which: (r, f) => breaches(f).includes(r), fields: ["id"], unless: "no breach is open any more",
      wrong: (r, f) => (needsPlan(r, f) && !all(f, Request).some((x) => x.id === requestIdFor(CorrectiveAction, called(CorrectiveAction, PLAN, r.id))) ? "has no plan that is on time and says everything, and none is asked for" : null),
    },
  ], [CorrectiveAction, KnowledgeSources, Audit]),
  tasks: {
    "13.6.4.6.N1": request({
      title: "Ask for a plan for each breach that needs one", from: "13.6.4.6", wants: CorrectiveAction, subject: PLAN, reads: [AuditFinding], mayRead: [Audit, CorrectiveAction, KnowledgeSources], prompt: prompts.planForTheBreach,
      due: (f) => breaches(f).filter((b) => needsPlan(b, f)).map((b) => ({
        of: b.id,
        inputs: {
          today: f.today, wanted_by: addDays(f.today, DAYS_TO_CLOSE), look_again: addDays(f.today, DAYS_TO_CLOSE + DAYS_TO_LOOK_AGAIN), breach: show([b], "title", "criterion", "condition", "cause", "effect", "grade", "owner"),
          plans: plans(b, f).map((r) => ({ ...show([r], "title", "status", "root_cause", "owner", "target_date", "steps", "verified_by")[0], late: isLate(r, f.today), does_not_say: unsaid(r) })), ...map(f),
        },
        basis: [...basisOf(AuditFinding, [b]), ...basisOf(CorrectiveAction, plans(b, f)), ...mapBasis(f)],
      })),
    }),
    "13.6.4.6.N2": request({
      title: "Ask for what the file does not say of a breach", from: "13.6.4.6", wants: AuditFinding, subject: UNSAID, reads: [AuditFinding], mayRead: [Audit], prompt: prompts.whatIsMissing,
      due: (f) => breaches(f).filter((b) => lacks(b).length).map((b) => ({ of: b.id, inputs: { breach: show([b], "title", "criterion", "condition", "cause", "effect"), does_not_say: lacks(b) }, basis: basisOf(AuditFinding, [b]) })),
    }),
  },
});
