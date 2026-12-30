// capabilities 13.1.1 "Establish and maintain process management governance". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.1.1.1 and 13.1.1.4 do what ./writes.ts says of them. 13.1.1.2 and 13.1.1.3 are not written yet.

import { e13_1_1 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, process, task, unchecked, unwritten, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { versionOf } from "../../../../store/records.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor, yearsBefore } from "../../activity-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  waysToGovern: {
    id: "waysToGovern",
    text: "Read the active processes, who owns each, and the roles that are filled. List the ways these processes could be governed by the people the business has: who sets the rules, who approves a new process and who approves a change. Give at least two ways, each in one plain sentence. Do not say which is best, because a person chooses.",
  },
  processPolicy: {
    id: "processPolicy",
    text: "Say what a policy on processes must cover for this business: what looking after processes is for, which processes it covers, the standard every process is written to, and how improvement work is put in order when not all of it can be done. Use only the processes you are given. State no rule as already agreed.",
  },
  whoLeads: {
    id: "whoLeads",
    text: "Say which filled role should lead process management and which roles take part. Name only roles and owners you are given. When no role is filled, the founder leads.",
  },
  reviewAim: {
    id: "reviewAim",
    text: "Some active processes were last reviewed more than a year ago, or never. Say how well looked after the processes are meant to become, as one figure and one date. Name the processes that are late.",
  },
  processAudit: {
    id: "processAudit",
    text: "Ask for a review of these active processes: which ones, over what period, and the questions each is held against, such as whether it has one owner, whether its steps are followed and whether staff can raise a problem. Name the rules each is governed by when it names any.",
  },
  lateGap: {
    id: "lateGap",
    text: "Each process you are given is past the day it was due for review. State each gap: what should be so, what is so, why as far as the records show it, and what it costs. Say plainly when the records do not show why.",
  },
  lateRepair: {
    id: "lateRepair",
    text: "Each process you are given is past the day it was due for review. Say what will be done about each, by whom and by when. The owner named on the process is who acts, unless it has none.",
  },
  worthCopying: {
    id: "worthCopying",
    text: "Read the purpose and the steps of these processes. For a practice one of them has that another could copy, write the need it answers and how it is done, so that somebody who does not know the process can do it. Use only what the steps say.",
  },
} as const;

const PROCESSES = placeOf(Process), METRICS = placeOf(Metric);
const active = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "active");
/** At least one process in use, which is what there is to govern and to review. */
const inUse: Guard = { says: `${PROCESSES} holds a process that is active`, reads: [PROCESSES], holds: (f) => active(f).length > 0 };
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

type Role = { readonly status?: unknown; readonly tasks?: readonly { readonly capability?: unknown }[] };
const filled = (f: Facts): readonly Role[] => all(f, TeamPlan).flatMap((p) => (Array.isArray(p.value["roles"]) ? p.value["roles"] as readonly Role[] : [])).filter((r) => r.status === "filled");
/** The team plan as something to rest on: one with a filled role. A plan where nobody has a role yet says no more than none. */
const plans = (f: Facts): readonly Rec[] => (filled(f).length ? all(f, TeamPlan) : []);
const GOVERNED = "how-processes-are-governed", MEASURE = "processes-reviewed-on-time";
/** The active processes nobody has reviewed within the year. */
const notWithinTheYear = (f: Facts): readonly Rec[] => active(f).filter((r) => typeof r.value["last_reviewed"] !== "string" || r.value["last_reviewed"] < yearsBefore(f.today, 1));

/** The active processes past the day they were due for review. */
const late = (f: Facts): readonly Rec[] => active(f).filter((r) => typeof r.value["review_due"] === "string" && r.value["review_due"] < f.today);
const LATE = "processes-late-for-review", PRACTICE = "practice-worth-copying";
/** One ask about the late processes together, or none when no process is late. */
const lateAsked = (f: Facts) => { const rs = late(f); return rs.length ? [{ inputs: { today: f.today, processes: show(rs, "name", "owner", "review_due") }, basis: basisOf(Process, rs) }] : []; };
const REVIEWED = "reviewed by its date";
/** The measure a review reads: the one 13.1.1.1 defines, or another that counts the same thing and took its place. */
const measure = (f: Facts): Rec | undefined => { const live = all(f, Metric).filter((r) => r.value["status"] !== "retired"); return live.find((r) => r.id === MEASURE) ?? live.find((r) => r.value["attribute"] === REVIEWED); };
const measured: Guard = { says: `${METRICS} holds the measure of whether processes are looked after`, reads: [METRICS], holds: (f) => measure(f) !== undefined };

export const program = process(e13_1_1, {
  title: "Establish and maintain process management governance",
  activities: {
    "13.1.1.1": activity({
      title: "Define and manage governance approach",
      entry: inUse,
      exit: leftBehind("a person decided how processes are governed, one measure says how they are watched, and the rules are asked for", [
        { record: DecisionRecord, which: (r) => r.id === GOVERNED, fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
        { record: Metric, which: (r) => r.id === MEASURE, fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function", "frequency", "owner"] },
        { record: Request, which: requestsFor(Policy, "processes"), fields: RAISED },
        { record: Request, which: requestsFor(TeamPlan, "process-management"), fields: RAISED, unless: "a filled role leads process management already" },
        { record: Request, which: requestsFor(DecisionRights, "processes"), fields: RAISED, unless: "only the founder approves" },
        { record: Request, which: requestsFor(Goal, MEASURE), fields: RAISED, unless: "every active process was reviewed within the year" },
      ], [TeamPlan]),
      tasks: {
        "13.1.1.1.N1": leaving(task.worker.generate({
          title: "List the ways the processes could be governed", act: create(DecisionRecord, "id", { ids: [GOVERNED] }), reads: [Process], mayRead: [TeamPlan],
          prompt: prompts.waysToGovern, fills: ["options"],
          each: (f) => [{ about: GOVERNED, inputs: { processes: show(active(f), "name", "owner"), roles: filled(f) }, fixed: { id: GOVERNED, question: "How are our processes governed?", status: "open" } }],
        }), ["answer", "reasons", "decided_by"]),
        "13.1.1.1.N2": task.person({
          title: "Choose how processes are governed", act: create(DecisionRecord, "id", { ids: [GOVERNED] }), reads: [Process], mayRead: [TeamPlan],
          asks: { id: "governance", text: "Which of these ways do you choose to govern your processes, why this one, and who decided it?" },
          only: (r) => r.id === GOVERNED, fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
        "13.1.1.1.N3": leaving(task.code.compute({
          title: "Define the measure of whether processes are looked after", act: create(Metric, "id", { ids: [MEASURE] }), reads: [Process],
          compute: () => [{ id: MEASURE, value: {
            id: MEASURE, name: "Processes reviewed on time", information_need: "Is every process owned and read again when it is due?", kind: "derived", entity: "process", attribute: REVIEWED, unit: "percent",
            measurement_function: "processes with an owner whose review_due has not passed, over all active processes",
          } }],
        }), ["frequency", "owner"]),
        "13.1.1.1.N4": task.person({
          title: "Say who reads the measure and how often", act: create(Metric, "id", { ids: [MEASURE] }), reads: [Process],
          asks: { id: "measure", text: "How often do you want to read this measure, and who answers for it?" }, only: (r) => r.id === MEASURE, fill: ["frequency", "owner"], confirm: {},
        }),
        "13.1.1.1.N5": request({
          title: "Ask for the policy on processes", from: "13.1.1.1", wants: Policy, subject: "processes", reads: [Process], prompt: prompts.processPolicy,
          due: (f) => [{ inputs: { processes: show(active(f), "name", "purpose") }, basis: basisOf(Process, active(f)) }],
        }),
        "13.1.1.1.N6": request({
          title: "Ask for a role that leads process management", from: "13.1.1.1", wants: TeamPlan, subject: "process-management", reads: [Process], mayRead: [TeamPlan], prompt: prompts.whoLeads,
          due: (f) => (filled(f).some((r) => r.tasks?.some((t) => t.capability === "process-management")) ? []
            : [{ inputs: { roles: filled(f), processes: show(active(f), "name", "owner") }, basis: [...basisOf(TeamPlan, plans(f)), ...basisOf(Process, active(f))] }]),
        }),
        ...Object.fromEntries(requestInTheirWords({
          title: "Prepare the ask for decision rights over processes", from: "13.1.1.1", wants: DecisionRights, subject: "processes", reads: [Process],
          question: { id: "approvers", text: "Who, beside the founder, may approve the framework, a new process or a change to one? Say no when nobody else may." },
          due: (f) => [{ basis: basisOf(Process, active(f)) }],
        }).map((t, n) => [`13.1.1.1.N${7 + n}`, t])),
        "13.1.1.1.N9": request({
          title: "Ask for an aim on how well processes are looked after", from: "13.1.1.1", wants: Goal, subject: MEASURE, reads: [Process], prompt: prompts.reviewAim,
          due: (f) => { const rs = notWithinTheYear(f); return rs.length ? [{ inputs: { processes: show(rs, "status", "last_reviewed") }, basis: basisOf(Process, rs) }] : []; },
        }),
      },
    }),
    "13.1.1.2": activity({
      title: "Establish and maintain process tools and templates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.1.3": activity({
      title: "Assign and support process ownership",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.1.4": activity({
      title: "Perform process governance activities",
      entry: both(inUse, measured),
      exit: leftBehind("one reading says how many processes are owned and up to date, and the review is asked of the function that audits", [
        { record: MetricReading, which: (r, f) => r.value["as_of"] === f.today || r.value["as_of"] === undefined, fields: ["id", "metric", "as_of", "value", "count", "source", "inputs"] },
        { record: Request, which: requestsFor(Audit, "processes"), fields: RAISED },
        { record: KnowledgeArticle, which: (r) => r.id.startsWith(PRACTICE), fields: ["id", "title", "issue", "resolution", "status"], unless: "no practice is worth copying" },
        { record: Request, which: requestsFor(AuditFinding, LATE), fields: RAISED, unless: "no process is late for review" },
        { record: Request, which: requestsFor(CorrectiveAction, LATE), fields: RAISED, unless: "no process is late for review" },
      ]),
      tasks: {
        "13.1.1.4.N1": task.code.compute({
          title: "Read how many processes are owned and up to date", act: create(MetricReading), reads: [Process, Metric],
          compute: (f) => {
            const m = measure(f), rs = active(f), kept = rs.filter((r) => r.value["owner"] !== undefined && !late(f).includes(r));
            if (!m || !rs.length) return [];
            const id = `${m.id}-${f.today}`;
            return [{ id, value: {
              id, metric: m.id, as_of: f.today, value: Math.round(kept.length / rs.length * 100), count: rs.length, source: "the process records",
              inputs: rs.map((r) => ({ route: `${PROCESSES}/${r.id}`, version: versionOf(r.value) })),
            } }];
          },
        }),
        "13.1.1.4.N2": request({
          title: "Ask for the review", from: "13.1.1.4", wants: Audit, subject: "processes", reads: [Process], prompt: prompts.processAudit,
          due: (f) => [{ inputs: { processes: show(active(f), "name", "governed_by") }, basis: basisOf(Process, active(f)) }],
        }),
        "13.1.1.4.N3": request({
          title: "Ask for the findings on late processes", from: "13.1.1.4", wants: AuditFinding, subject: LATE, reads: [Process], prompt: prompts.lateGap, due: lateAsked,
        }),
        "13.1.1.4.N4": request({
          title: "Ask for the repair of late processes", from: "13.1.1.4", wants: CorrectiveAction, subject: LATE, reads: [Process], prompt: prompts.lateRepair, due: lateAsked,
        }),
        "13.1.1.4.N5": leaving(task.worker.generate({
          title: "Write down a practice worth copying", act: create(KnowledgeArticle, "id", { ids: [PRACTICE] }), reads: [Process], prompt: prompts.worthCopying, fills: ["issue", "resolution"],
          each: (f) => { const id = `${PRACTICE}-${f.today}`; return [{ about: id, inputs: { processes: show(active(f), "name", "purpose", "steps") }, fixed: { id, status: "draft" } }]; },
        }), ["title"]),
        "13.1.1.4.N6": task.person({
          title: "Name the practice worth copying", act: create(KnowledgeArticle, "id", { ids: [PRACTICE] }), reads: [Process],
          asks: { id: "practice", text: "Does one of these processes do something better, which another should copy? Say it in a few words, or say no." }, only: (r) => r.id.startsWith(PRACTICE), fill: ["title"], confirm: {},
        }),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  writes: [Process],
});
