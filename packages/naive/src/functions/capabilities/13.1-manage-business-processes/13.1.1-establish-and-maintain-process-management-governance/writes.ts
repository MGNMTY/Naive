// What the silent activities of 13.1.1 "Establish and maintain process management governance" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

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
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.1.1.1": {
    leaves: "One decision says how processes are governed, one measure says how they are watched, and the rules are asked for, with the roles, the rights and an aim where the decision calls for them.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on how processes are governed",
        fields: {
          id: { set: "how-processes-are-governed" },
          question: { set: "How are our processes governed?" },
          options: { written: ["process.name", "process.owner", "team-plan.roles"], saying: "each way of governing the processes the business has, with the people it has" },
          answer: { asked: "Which of these ways do you choose?" },
          reasons: { asked: "Why this one and not the others?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-processes-are-governed", question: "How are our processes governed?",
          options: ["Each owner governs their own processes", "One person approves every process and every change to one"],
          answer: "Each owner governs their own processes", reasons: [{ claim: "Test value: each process has an owner who does the work", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [2],
      },
      {
        record: Metric, act: "create", one: "the one measure of whether processes are looked after",
        fields: {
          id: { set: "processes-reviewed-on-time" }, name: { set: "Processes reviewed on time" },
          information_need: { set: "Is every process owned and read again when it is due?" },
          kind: { set: "derived" }, entity: { set: "process" }, attribute: { set: "reviewed by its date" }, unit: { set: "percent" },
          measurement_function: { set: "processes with an owner whose review_due has not passed, over all active processes" },
          frequency: { asked: "How often do you want to read this?" }, owner: { asked: "Who answers for it?" },
        },
        example: {
          id: "processes-reviewed-on-time", name: "Processes reviewed on time", information_need: "Is every process owned and read again when it is due?",
          kind: "derived", entity: "process", attribute: "reviewed by its date", unit: "percent",
          measurement_function: "processes with an owner whose review_due has not passed, over all active processes", frequency: "monthly", owner: "test-founder",
        },
        closes: [7],
      },
      asks({
        from: "13.1.1.1", wants: Policy, subject: "processes", closes: [1, 5, 6], drawn: ["process.name", "process.purpose"], basis: ["process/test-onboarding"],
        saying: "what process management is for, which processes it covers, the standard every process is written to, and how improvement work is put in order when not all of it can be done",
        about: "Test value: a policy on processes. It covers every active process, each written with an owner, steps and an end, and puts first the work that customers wait on.",
      }),
      asks({
        from: "13.1.1.1", wants: TeamPlan, subject: "process-management", closes: [3], only_when: "no filled role on the team plan has process-management among its tasks", due: { in_order: true, by: "rule" }, drawn: ["team-plan.roles", "process.owner"], basis: ["team-plan/team-plan", "process/test-onboarding"],
        saying: "the role that leads process management, and the roles that take part",
        about: "Test value: the operations role leads process management, and every process owner takes part.",
      }),
      asks({
        from: "13.1.1.1", wants: DecisionRights, subject: "processes", closes: [4], only_when: "a person says that somebody beside the founder may approve a process or a change to one", due: { in_order: true, by: "person" },
        asked: "Who, beside the founder, may approve the framework, a new process or a change to one?", drawn: ["process.owner"], basis: ["process/test-onboarding"],
        saying: "who approves the framework, a new process and a change to one",
        about: "Test value: the founder approves a new process, and its owner approves a change to it.",
      }),
      asks({
        from: "13.1.1.1", wants: Goal, subject: "processes-reviewed-on-time", closes: [8], only_when: "an active process was last reviewed more than a year ago, or never", due: { in_order: true, by: "rule" }, drawn: ["process.status", "process.last_reviewed"], basis: ["process/test-onboarding"],
        saying: "how well looked after the processes are meant to become, as a figure and a date",
        about: "Test value: every active process has an owner and has been read again within the year, by June 30.",
      }),
    ],
    reads: [
      {
        record: Process, for: "which processes there are to govern, and who owns each", needed: true,
        missing: { wait: "With no process there is nothing to govern. It opens once the first one is written." },
        good: { id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active", last_reviewed: "2024-11-20" },
        poor: { when: "every process is retired", like: { status: "retired" }, then: { wait: "It opens once one process is active." } },
        changed: { mark: "A process added or dropped marks the decision to be looked at again. A reworded step does not." },
        taken_back: { mark: "The decision is marked when the process taken back was the only one it covered." },
      },
      {
        record: TeamPlan, for: "the roles that can lead or take part", needed: false,
        missing: { go_on: "The founder is named as the lead, and the result says no team plan was read.", leaves: [{ write: 3, is: { about: "Test value: nobody has a role yet, so the founder leads process management, and every process owner takes part.", basis: ["process/test-onboarding"] } }] },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "no role on it is filled", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "planned" }] }, then: { go_on: "The same as when there is none.", leaves: [{ write: 3, is: { about: "Test value: nobody has a role yet, so the founder leads process management, and every process owner takes part.", basis: ["process/test-onboarding"] } }] } },
        changed: { mark: "A role added or dropped marks the decision when the role leads process management." },
        taken_back: { mark: "The decision is marked, and the founder leads until a new plan stands." },
      },
    ],
    tries: [
      {
        when: "it is another process", reads: { process: { id: "test-packing" } },
        leaves: [
          { write: 2, is: { basis: ["process/test-packing"] } }, { write: 3, is: { basis: ["team-plan/team-plan", "process/test-packing"] } },
          { write: 4, is: { basis: ["process/test-packing"] } }, { write: 5, is: { basis: ["process/test-packing"] } },
        ],
      },
      {
        when: "a filled role already has process management among its tasks",
        reads: { "team-plan": { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled", tasks: [{ capability: "process-management" }] }] } },
        leaves: [{ write: 3, not_written: true }],
      },
      { when: "the process was reviewed within the year", reads: { process: { last_reviewed: "2025-11-20" } }, leaves: [{ write: 5, not_written: true }] },
    ],
    left: [],
  },
  "13.1.1.4": {
    leaves: "One reading says how many processes are owned and up to date, and the review is asked of the function that audits, with any gap found and its repair. A practice worth copying is kept as an article.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each review",
        fields: {
          id: { set: "the measure and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the day of the review" },
          value: { computed: ["process.owner", "process.review_due"], by: "active processes that have an owner and are not late for review, as a percentage of all active processes" },
          count: { computed: ["process.id"], by: "how many active processes were counted" },
          source: { set: "the process records" },
          inputs: { computed: ["process.id"], by: "each process counted, with the version read" },
        },
        example: {
          id: "processes-reviewed-on-time-2026-01-02", metric: "processes-reviewed-on-time", as_of: "2026-01-02", value: 50, count: 2, source: "the process records",
          inputs: [{ route: "capabilities/processes/test-onboarding", version: "1" }, { route: "capabilities/processes/test-invoicing", version: "1" }],
        },
        closes: [4, 5],
      },
      {
        record: KnowledgeArticle, act: "create", one: "one article for each practice worth copying",
        only_when: "a person names something one process does better, which another could copy", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "that it is a practice, and the day of the review" },
          title: { asked: "Does one of these processes do something better, which another should copy? Say it in a few words." },
          issue: { written: ["process.purpose"], saying: "the need it answers" },
          resolution: { written: ["process.steps"], saying: "how it is done, so another process can copy it" },
          status: { set: "draft" },
        },
        example: { id: "practice-worth-copying-2026-01-02", title: "Test value: a checklist before hand-over", issue: "Work comes back because something was missed", resolution: "The one who hands over ticks five points first", status: "draft" },
        closes: [8],
      },
      asks({
        from: "13.1.1.4", wants: Audit, subject: "processes", closes: [1, 2], drawn: ["process.name", "process.governed_by"], basis: ["process/test-onboarding", "process/test-invoicing"],
        saying: "which processes were reviewed, over what period, and the questions each was held against",
        about: "Test value: a review of both processes for December. Is there one owner, are the steps followed, and can staff raise a problem?",
      }),
      asks({
        from: "13.1.1.4", wants: AuditFinding, subject: "processes-late-for-review", closes: [6], only_when: "an active process is late for review", due: { in_order: true, by: "rule" }, drawn: ["process.owner", "process.review_due"], basis: ["process/test-onboarding"],
        saying: "each gap: what should be so, what is so, why, and what it costs",
        about: "Test value: test onboarding was due for review on December 1 and was not read, because nobody was reminded.",
      }),
      asks({
        from: "13.1.1.4", wants: CorrectiveAction, subject: "processes-late-for-review", closes: [7], only_when: "an active process is late for review", due: { in_order: true, by: "rule" }, drawn: ["process.owner", "process.review_due"], basis: ["process/test-onboarding"],
        saying: "what will be done about each gap, by whom and by when",
        about: "Test value: the owner reads test onboarding again by January 15.",
      }),
    ],
    reads: [
      {
        record: Process, for: "every active process, its owner and the day it is due for review", needed: true,
        missing: { wait: "With no process there is nothing to review. It opens once the first one is active." },
        good: {
          id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active", review_due: "2025-12-01",
          steps: [{ id: "hand-over", do: "Tick the five points on the list, then hand over", by: "test-founder" }],
        },
        also: [{ id: "test-invoicing", name: "Test invoicing", purpose: "Test value", trigger: "A job is done", owner: "test-founder", status: "active", review_due: "2026-06-01", steps: [{ id: "send", do: "Send the bill the day the job is done", by: "test-founder" }] }],
        poor: { when: "every process is a draft", like: { status: "draft" }, then: { wait: "A draft is not in use yet. It opens once one process is active." } },
        changed: { propose_again: "The next review reads it as it then stands. The reading already taken is not altered, because it says what was true that day." },
        taken_back: { mark: "The reading is marked, since it counted a process that was never one." },
      },
      {
        record: Metric, for: "the measure this review reads, which 13.1.1.1 defines", needed: true,
        missing: { wait: "It opens once 13.1.1.1 has said how processes are measured." },
        good: { id: "processes-reviewed-on-time", name: "Processes reviewed on time", information_need: "Test value", kind: "derived", attribute: "reviewed by its date", unit: "percent", status: "active" },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { ask: "Which measure takes its place?" } },
        changed: { propose_again: "The next reading uses the new definition. Readings under the old one are not compared with it." },
        taken_back: { mark: "Every reading of it is marked, since what it measured no longer stands." },
      },
    ],
    tries: [
      {
        when: "the process that was late has been read again", reads: { process: { review_due: "2026-12-01" } },
        leaves: [{ write: 0, is: { value: 100 } }, { write: 3, not_written: true }, { write: 4, not_written: true }],
      },
      {
        when: "another process is late, and the measure has another name", reads: { process: { id: "test-packing" }, metric: { id: "test-kept-up-to-date" } },
        leaves: [
          { write: 0, is: { id: "test-kept-up-to-date-2026-01-02", metric: "test-kept-up-to-date", inputs: [{ route: "capabilities/processes/test-packing", version: "1" }, { route: "capabilities/processes/test-invoicing", version: "1" }] } },
          { write: 2, is: { basis: ["process/test-packing", "process/test-invoicing"] } },
          { write: 3, is: { basis: ["process/test-packing"] } },
          { write: 4, is: { basis: ["process/test-packing"] } },
        ],
      },
      {
        when: "the late process is no longer in use", reads: { process: { status: "retired" } },
        leaves: [
          { write: 0, is: { value: 100, count: 1, inputs: [{ route: "capabilities/processes/test-invoicing", version: "1" }] } },
          { write: 2, is: { basis: ["process/test-invoicing"] } }, { write: 3, not_written: true }, { write: 4, not_written: true },
        ],
      },
    ],
    left: [{ contents: [3], why: "The list is worked out from process.owner and process.review_due whenever it is shown. Nothing stores it." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
