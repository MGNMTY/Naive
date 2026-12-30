// What the silent activities of 13.3.4 "Implement and maintain the enterprise quality management system (EQMS)" are to write.
// Agreed by a person (../../specified.ts). ./program.ts does what it says.

import { Audit } from "../../../../records/types/audit.record.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

/** The steps of a process that carries a check. 13.3.4.2 has nothing to plan until more than three do, by its own rule. */
const checked = [{ id: "look-it-over", do: "Test value: look it over before it goes on", by: "test-packer", control_point: true }] as const;

export const writes: Specifications = {
  "13.3.4.1": {
    leaves: "One decision says which way the business has chosen to reach good quality, one process keeps it up, and the promise made to customers is asked for, with the rights and the skills it needs where they are missing.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on the way to quality, which the rest of this activity follows from",
        fields: {
          id: { set: "how-we-reach-good-quality" },
          question: { set: "How will we make sure our work is good?" },
          options: { written: ["goal.statement", "goal.measures", "values.will_not", "process.name", "process.steps"], saying: "each way of getting the work right that serves the goal, fits how the work is done and breaks no value, and the main thing that makes it hard" },
          answer: { asked: "Which way do you choose?" },
          reasons: { asked: "Why should this way work here, and what is the main thing that could stop it?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-we-reach-good-quality", question: "How will we make sure our work is good?",
          options: ["Whoever does the work checks it before it leaves", "A second person checks each packed order before the parcel is closed", "Check one in ten and fix what customers report"],
          answer: "Whoever does the work checks it before it leaves",
          reasons: [
            { claim: "Test value: with three people nobody is free to check all day", kind: "for" },
            { claim: "Test value: people miss their own mistakes when they are in a hurry", kind: "against" },
          ],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [2],
      },
      {
        record: Process, act: "create", one: "the one process that keeps quality up",
        only_when: "no process on record is called keep-quality-up. One that is there already is kept, and 13.3.4.4 writes any change to its steps", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "keep-quality-up" }, name: { set: "Keep quality up" },
          purpose: { written: ["goal.statement"], saying: "what the business gets from looking after quality" },
          owner: { asked: "Who answers for quality?" },
          trigger: { asked: "How often will you sit down and look at quality, and what should make you do it sooner?" },
          steps: { asked: "What is done each time, by whom, and where must somebody stop and check?" },
          outputs: { set: "the quality figures as read, and what will be changed" },
          status: { set: "draft" },
        },
        example: {
          id: "keep-quality-up", name: "Keep quality up", purpose: "Test value: customers get what they ordered the first time", owner: "test-founder", trigger: "The first Monday of the month, or three complaints in a week",
          steps: [
            { id: "read-figures", do: "Read the quality figures and the complaints", by: "test-founder" },
            { id: "pick-one", do: "Pick the one thing that went wrong most often and say who fixes it", by: "test-founder", control_point: true },
          ],
          outputs: ["The quality figures as read", "What will be changed"], status: "draft",
        },
        closes: [6],
      },
      asks({
        from: "13.3.4.1", wants: Policy, subject: "quality-promise", closes: [1], drawn: ["goal.statement", "values.values", "values.will_not"], basis: ["goal/test-right-first-time", "values/values"],
        saying: "what good work means in this business, and the promise made about it to customers",
        about: "Test value: good work is an order that is right. We would rather be late than wrong, and we never send out work we know is wrong.",
      }),
      asks({
        from: "13.3.4.1", wants: DecisionRights, subject: "work-that-is-not-good-enough", closes: [5], only_when: "the owner of the goal, the owners of the processes in use and the people who do their steps are more than one person", due: { in_order: true, by: "rule" }, drawn: ["goal.owner", "process.owner", "process.steps"], basis: ["goal/test-right-first-time", "process/test-packing"],
        saying: "who may stop work that is not good enough, who may let it go out anyway, and who may change the standard",
        asked: "Who may stop work that is not good enough? Who may let it go out anyway? Who may change the standard?",
        about: "Test value: anyone may stop work that looks wrong. Only the founder may let it go out as it is.",
      }),
      asks({
        from: "13.3.4.1", wants: Skill, subject: "way-to-good-quality", closes: [7], only_when: "a person names something the chosen way needs that somebody cannot do yet", due: { in_order: true, by: "person" }, drawn: ["goal.statement", "goal.measures"], basis: ["goal/test-right-first-time"],
        saying: "what each person must be able to do for the chosen way to work, in which role and how well",
        asked: "What must somebody be able to do for the way you chose, who cannot do it yet? Say no when nobody lacks anything.",
        about: "Test value: the packer must be able to check an order against its label without help.",
      }),
    ],
    reads: [
      {
        record: Goal, for: "what the business is trying to reach, which good quality has to serve", needed: true,
        missing: { ask: "What is this business trying to reach? Without that, nobody can say how good is good enough." },
        good: { id: "test-right-first-time", statement: "Test value: customers come back because the order was right", kind: "venture", status: "active", owner: "test-founder", measures: [{ id: "come-back", statement: "customers who order again", target: 40, unit: "percent" }] },
        poor: { when: "the goal was dropped", like: { status: "dropped" }, then: { ask: "This goal was dropped. Which goal should quality serve now?" } },
        changed: { mark: "The decision is marked when the new goal asks for something else, such as speed before care." },
        taken_back: { mark: "The decision is marked, and the process goes on as it is until a new goal stands." },
      },
      {
        record: Values, for: "what the business will not do, so that no way of saving effort breaks it", needed: false,
        missing: {
          go_on: "The options are written from the goal, and the promise says that no values were read.",
          leaves: [
            { write: 0, is: { options: ["Whoever does the work checks it before it leaves", "A second person checks each packed order before the parcel is closed", "Check one in ten and fix what customers report", "Send everything out unchecked and put right what comes back. No values were read, so nothing rules this out"] } },
            { write: 2, is: { about: "Test value: good work is an order that is right. No values were read, so this promise rests on the goal alone.", basis: ["goal/test-right-first-time"] } },
          ],
        },
        good: { values: [{ name: "Test care", meaning: "Test value: we would rather be late than wrong" }], will_not: ["Send out work we know is wrong"] },
        poor: { when: "nothing is named that the business will not do", like: { will_not: [] }, then: {
          go_on: "The values are used as they are, and no option is ruled out by them.",
          leaves: [
            { write: 0, is: { options: ["Whoever does the work checks it before it leaves", "A second person checks each packed order before the parcel is closed", "Check one in ten and fix what customers report", "Send everything out unchecked and put right what comes back"] } },
            { write: 2, is: { about: "Test value: good work is an order that is right. We would rather be late than wrong." } },
          ],
        } },
        changed: { mark: "The decision is marked when the way chosen would now break a value." },
        taken_back: { go_on: "The way chosen still serves the goal. Nothing rested on the value alone." },
      },
      {
        record: Process, for: "how the work is done today, and whether a process already looks after quality", needed: false,
        missing: {
          go_on: "The options are written from the goal, and the process that keeps quality up may be the first one written down. Nobody beside the owner of the goal is known to do the work, so no rights are asked for.",
          leaves: [
            { write: 0, is: { options: ["Whoever does the work checks it before it leaves", "A second person checks every piece", "Check one in ten and fix what customers report"] } },
            { write: 3, not_written: true },
          ],
        },
        good: { id: "test-packing", name: "Test packing", purpose: "Test value", trigger: "An order is paid", owner: "test-packer", status: "active", steps: [{ id: "pack", do: "Pack the order and close the parcel", by: "test-packer" }] },
        poor: { when: "it is retired", like: { status: "retired" }, then: {
          go_on: "Nobody works that way any more, so it shapes no option and names nobody who does the work.",
          leaves: [
            { write: 0, is: { options: ["Whoever does the work checks it before it leaves", "A second person checks every piece", "Check one in ten and fix what customers report"] } },
            { write: 3, not_written: true },
          ],
        } },
        changed: { mark: "The decision is marked when the work is now done in a way the check chosen does not fit, such as by a supplier." },
        taken_back: { go_on: "The way chosen is for all the work, and one process fewer does not change it." },
      },
    ],
    tries: [
      {
        when: "the goal has another name", reads: { goal: { id: "test-come-back" } },
        leaves: [
          { write: 2, is: { basis: ["goal/test-come-back", "values/values"] } }, { write: 3, is: { basis: ["goal/test-come-back", "process/test-packing"] } },
          { write: 4, is: { basis: ["goal/test-come-back"] } },
        ],
      },
      {
        when: "a process keeps quality up already",
        reads: { process: { id: "keep-quality-up", name: "Test keeping quality up", trigger: "The first Monday of the month", steps: [{ id: "read-figures", do: "Read the quality figures", by: "test-packer" }] } },
        leaves: [
          { write: 0, is: { options: ["Whoever does the work checks it before it leaves", "A second person checks every piece", "Check one in ten and read the result with the quality figures each month"] } },
          { write: 1, not_written: true }, { write: 3, is: { basis: ["goal/test-right-first-time", "process/keep-quality-up"] } },
        ],
      },
    ],
    left: [{ contents: [3, 4], why: "The policy on quality holds what is covered and the standards, and 13.3.4.4 asks for those rules once there is work to bind." }],
  },
  "13.3.4.2": {
    leaves: "The quality goals are asked of strategy, and each has a measure and a first figure. A part of looking after quality that is missing is a drafted process, and work too big for daily hours is a proposed project.",
    writes: [
      {
        record: Process, act: "create", one: "one for the part the business needs most and does not have, such as checking that rules are kept. 13.3.1.2 writes how trouble is looked for and 13.3.1.5 how mistakes are put right, so neither is written here again",
        only_when: "a person names a part that is needed and that none of the processes on record covers", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "that it is a part of looking after quality, and the day" },
          name: { asked: "Beside looking for trouble early and putting mistakes right, what else do you need to do about quality, such as checking that the rules are kept?" },
          purpose: { written: ["goal.statement"], saying: "what this part does for the goal" },
          functions: { computed: ["process.functions"], by: "every function that a process in use runs through, each once, in the order the processes name them" },
          trigger: { asked: "What should set it off in a normal week?" },
          owner: { asked: "Who runs it?" },
          status: { set: "draft" },
        },
        example: {
          id: "part-of-quality-work-2026-01-02", name: "Check that the rules are kept", purpose: "Test value: what we agreed about good work is still done on a busy day", functions: ["supply-chain", "customer-service"],
          trigger: "The last Friday of the month", owner: "test-founder", status: "draft",
        },
        closes: [2],
      },
      asks({
        from: "13.3.4.2", wants: Goal, subject: "quality-of-our-work", closes: [3, 4], drawn: ["goal.statement", "goal.measures", "metric-reading.value"], basis: ["goal/test-right-first-time", "metric-reading/test-late-parcels-2025-12-31"],
        saying: "each quality goal, with the figure it is measured by, the figure to reach, the day and the one who answers for it",
        asked: "What should be better about your work, how good is it today, how good must it get and by what day? Who answers for it?",
        about: "Test value: 98 in 100 orders are right the first time by June 30. The founder answers for it. It is 95 in 100 today.",
      }),
      {
        record: Project, act: "create", one: "one project for getting the parts into use and reaching the goals",
        only_when: "a person says that reaching the goals takes more than can be done within daily work", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "get-quality-work-going" },
          name: { set: "Get quality work going" },
          purpose: { written: ["goal.statement"], saying: "what the business gets from it" },
          sponsor: { asked: "Who answers for whether this pays off?" },
          deliverables: { asked: "What will exist when it is done?" },
          milestones: { asked: "Which two or three days will show whether it is on course?" },
          ends: { asked: "By what day should it be finished?" },
          budget: { asked: "How much money may it cost, even if that is nothing?" },
          serves: { copied: "goal.id" },
          status: { set: "proposed" },
        },
        example: {
          id: "get-quality-work-going", name: "Get quality work going", purpose: "Test value: orders are right the first time", sponsor: "test-founder", deliverables: ["A packing check in use", "A look each month at whether the rules are kept"],
          milestones: [{ id: "check-in-use", name: "The packing check is in use", due: "2026-02-01" }], ends: "2026-06-30", budget: { value: 200, currency: "USD" }, serves: ["test-right-first-time"], status: "proposed",
        },
        closes: [5],
      },
      {
        record: Metric, act: "create", one: "one measure for each quality goal",
        only_when: "no reading on record, counted or forecast, is of this measure of the goal, so nobody has defined it yet", due: { in_order: true, by: "rule" },
        fields: {
          id: { copied: "goal.measures[].id" }, name: { written: ["goal.measures"], saying: "what is measured, in a few words" },
          information_need: { written: ["goal.statement"], saying: "the question a reading answers" },
          kind: { set: "derived" }, attribute: { written: ["goal.measures"], saying: "the one thing about the work that is counted" }, unit: { copied: "goal.measures[].unit" },
          measurement_function: { asked: "What do you count, and out of how many?" },
          frequency: { asked: "How often should it be read?" },
          decision_criteria: { asked: "At what figure would you stop and do something?" },
          goal: { copied: "goal.id" }, owner: { asked: "Who reads it?" },
        },
        example: {
          id: "orders-right-first-time", name: "Orders right first time", information_need: "Do customers get the right order without having to ask again?", kind: "derived", attribute: "orders with nothing to put right", unit: "percent",
          measurement_function: "orders nobody had to put right, over all orders sent in the month", frequency: "monthly", decision_criteria: "Below 95 we stop and look at every mistake of the month", goal: "test-right-first-time", owner: "test-founder",
        },
        closes: [6],
      },
      {
        record: MetricReading, act: "create", one: "the first reading of each measure, before anything is changed",
        only_when: "no counted reading on record is of this measure. A forecast is not counted", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "the measure and the day" }, metric: { copied: "goal.measures[].id" }, as_of: { set: "the last day of the last full month" },
          value: { asked: "What was this figure last month? Count it from what you have, and do not guess." },
          count: { asked: "How many did you count?" }, source: { asked: "Where did you count it from?" },
          note: { set: "The first figure, taken before anything was changed" },
        },
        example: { id: "orders-right-first-time-2025-12-31", metric: "orders-right-first-time", as_of: "2025-12-31", value: 95, count: 40, source: "Test value: the orders and the messages of December", note: "The first figure, taken before anything was changed" },
        closes: [7],
      },
    ],
    reads: [
      {
        record: Goal, for: "the larger goal the quality goals must serve", needed: true,
        missing: { wait: "A target for quality would serve nothing. It opens once the business has a goal." },
        good: { id: "test-right-first-time", statement: "Test value: customers come back because the order was right", kind: "venture", status: "active", measures: [{ id: "orders-right-first-time", statement: "orders right the first time", target: 98, unit: "percent" }] },
        poor: { when: "the goal is only proposed", like: { status: "proposed" }, then: { wait: "It opens once a person has said the goal stands, since money and days are planned on it." } },
        changed: { propose_again: "The quality goals and the project's days are worked out again from the new goal, and a person agrees them." },
        taken_back: { mark: "The project is marked so that a person can say whether it still has a reason." },
      },
      {
        record: Process, for: "where work is done today, so each part of looking after quality has a place in it", needed: true,
        missing: { wait: "With no work written down there is nothing to build quality into. It opens once one process is active, and has work to do once more than three carry a check." },
        good: { id: "test-packing", name: "Test packing", purpose: "Test value", trigger: "An order is paid", owner: "test-packer", status: "active", functions: ["supply-chain", "customer-service"], steps: checked },
        also: ["test-returns", "test-sorting", "test-wrapping"].map((id) => ({ id, name: `Test value: ${id}`, purpose: "Test value", trigger: "An order is paid", owner: "test-packer", status: "active", functions: ["customer-service"], steps: checked })),
        poor: { when: "it is not said which functions the process runs through", like: { functions: [] }, then: { ask: "Which parts of the business take part in this process?" } },
        changed: { go_on: "The parts are set off by what goes wrong and not by a step, so they hold when a step changes." },
        taken_back: { mark: "A part whose only place was in this process is marked." },
      },
      {
        record: MetricReading, for: "figures about the work that are there already, so the goals start from what is known and nothing is counted a second time", needed: false,
        missing: {
          go_on: "No figure is known, so the first one is counted for every quality goal before its target is agreed. The request rests on no figure.",
          leaves: [{ write: 1, is: { basis: ["goal/test-right-first-time"] } }],
        },
        good: { id: "test-late-parcels-2025-12-31", metric: "test-late-parcels", as_of: "2025-12-31", value: 8, count: 40, scenario: "actual" },
        poor: { when: "it is a forecast and not a count", like: { id: "orders-right-first-time-2026-01-31", metric: "orders-right-first-time", as_of: "2026-01-31", value: 97, scenario: "forecast" }, then: {
            go_on: "It does not count as a first figure, so one is taken from what really happened, and the request does not rest on it. The measure it is a forecast of is there already and is not written again.",
            leaves: [{ write: 1, is: { basis: ["goal/test-right-first-time"] } }, { write: 3, not_written: true }],
          } },
        changed: { go_on: "The first figure stays the first. A newer one shows how far things have come since." },
        taken_back: { mark: "A goal that started from this figure is marked, because its target may now be too easy or out of reach." },
      },
    ],
    tries: [
      {
        when: "the goal is about another thing, and the work runs through another function",
        reads: {
          goal: { id: "test-on-the-day", statement: "Test value: customers come back because the order came on the day", measures: [{ id: "orders-on-the-day", statement: "orders that arrive on the day", target: 98, unit: "orders in 100" }] },
          process: { functions: ["service-delivery"] },
        },
        leaves: [
          { write: 0, is: { functions: ["service-delivery", "customer-service"] } },
          { write: 1, is: { about: "Test value: 98 in 100 orders arrive on the day by June 30. The founder answers for it. It is 95 in 100 today.", basis: ["goal/test-on-the-day", "metric-reading/test-late-parcels-2025-12-31"] } },
          { write: 2, is: { purpose: "Test value: orders arrive on the day", serves: ["test-on-the-day"] } },
          {
            write: 3,
            is: {
              id: "orders-on-the-day", name: "Orders on the day", information_need: "Do customers get the order on the day we said?", attribute: "orders that arrive on the day", unit: "orders in 100",
              measurement_function: "orders that arrived on the day, over all orders sent in the month", decision_criteria: "Below 95 we stop and look at every late order of the month", goal: "test-on-the-day",
            },
          },
          { write: 4, is: { id: "orders-on-the-day-2025-12-31", metric: "orders-on-the-day" } },
        ],
      },
      {
        when: "the measure of the goal has been counted already", reads: { "metric-reading": { id: "test-right-in-november", metric: "orders-right-first-time", as_of: "2025-11-30", value: 95 } },
        leaves: [{ write: 1, is: { basis: ["goal/test-right-first-time", "metric-reading/test-right-in-november"] } }, { write: 3, not_written: true }, { write: 4, not_written: true }],
      },
    ],
    left: [{ contents: [1], why: "The policy on quality holds what is covered and what is left out, and 13.3.4.4 asks for it. The functions named on each process show where the work reaches." }],
  },
  "13.3.4.3": {
    leaves: "Every process that quality depends on says why, what it takes in and hands on and who does each step, and has one measure. A failure that no one has on record yet is asked of risk and compliance, with what stops it.",
    writes: [
      {
        record: Process, act: "modify", one: "each active process whose outputs no other process takes in, so that a mistake in it reaches a customer. The others are left as they are",
        fields: {
          critical_to_quality: { asked: "What would a customer notice if this went wrong?" },
          requirements: { written: ["process.inputs", "process.outputs", "process.suppliers", "process.customers"], saying: "each thing taken in or handed on, the other party, and what it must meet in terms somebody could check" },
          links: { computed: ["process.inputs", "process.outputs"], by: "for each input that another process names, word for word, among its outputs: that process, from, and the input" },
          owner: { asked: "Who is the one person who answers for this process?" },
          steps: { asked: "Who does each step?" },
        },
        example: {
          critical_to_quality: "Test value: the parcel comes late or not at all",
          requirements: [{ what: "The packed parcel", side: "input", party: "test-packer", must_meet: "The label matches the order" }, { what: "The delivered parcel", side: "output", party: "The customer", must_meet: "It arrives on the day promised" }],
          links: [{ process: "test-packing", side: "from", passes: "The packed parcel" }],
          owner: "test-packer",
          steps: [{ id: "hand-over", do: "Hand the parcel to the carrier", by: "test-packer" }],
        },
        closes: [1, 2, 3],
      },
      {
        record: Metric, act: "create", one: "one measure for each of these processes",
        only_when: "the process holds no figures about its own runs yet", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["process.id"], by: "came-out-right, then the id" }, name: { written: ["process.name", "process.outputs"], saying: "what is measured, in a few words" },
          information_need: { written: ["process.purpose"], saying: "the question that shows whether the process does what it is for" },
          kind: { set: "derived" }, entity: { copied: "process.id" }, attribute: { written: ["process.outputs"], saying: "the one thing about what comes out that is counted" }, unit: { set: "percent" },
          measurement_function: { written: ["process.outputs", "process.ends_when"], saying: "runs that came out as they should, over all runs" },
          target: { asked: "What figure would you be content with?" }, bands: { asked: "At what figure should you be warned, and at what figure must something be done?" },
          owner: { copied: "process.owner" },
        },
        example: {
          id: "came-out-right-test-delivery", name: "Test delivered on the day promised", information_need: "Do parcels arrive when we said they would?", kind: "derived", entity: "test-delivery", attribute: "arrived on the day promised", unit: "percent",
          measurement_function: "parcels that arrived on the day promised, over all parcels sent", target: { value: 95, direction: "up" }, bands: { warning: 92, breach: 85 }, owner: "test-packer",
        },
        closes: [6],
      },
      asks({
        from: "13.3.4.3", wants: Risk, subject: "how-work-can-fail", of: { field: "process.id", id: "test-delivery" }, closes: [4], only_when: "a person names a way the process can fail that no risk on record covers", due: { in_order: true, by: "person" }, drawn: ["process.steps", "postmortem.contributing_causes"], basis: ["process/test-delivery", "postmortem/test-lost-parcel"],
        saying: "each way the process can fail, why, how often that is likely and what one failure would cost",
        asked: "How could this process go wrong? What would cause it, how often might it happen in a year, and what would it cost you?",
        about: "Test value: the carrier loses a parcel and nobody can show it was handed over, as in December, when no receipt was asked for. Perhaps twice a year, at 50 to 200 dollars each.",
      }),
      asks({
        from: "13.3.4.3", wants: Control, subject: "how-failures-are-caught", of: { field: "process.id", id: "test-delivery" }, closes: [5], only_when: "a person names what stops or catches a failure, and it is not on record", due: { in_order: true, by: "person" }, drawn: ["process.steps", "postmortem.actions"], basis: ["process/test-delivery", "postmortem/test-lost-parcel"],
        saying: "what stops or catches each failure, who does it, how often and what shows that it was done",
        asked: "What do you do today to stop or catch each of these? Who does it, how often, and what shows that it was done?",
        about: "Test value: since the parcel lost in December, the packer asks for a receipt for every parcel and keeps it with the order.",
      }),
    ],
    reads: [
      {
        record: Process, for: "the work itself: what goes in, what comes out, for whom and by whom", needed: true,
        missing: { wait: "It opens once one process is active, since the choice is made among those the business has." },
        good: {
          id: "test-delivery", name: "Test delivery", purpose: "Test value: the customer has the parcel on the day we promised", trigger: "A parcel is packed", owner: "test-packer", status: "active",
          suppliers: ["test-packer"], inputs: ["The packed parcel"], outputs: ["The delivered parcel"], customers: ["The customer"], steps: [{ id: "hand-over", do: "Hand the parcel to the carrier" }], ends_when: "The customer has the parcel",
        },
        also: [{ id: "test-packing", name: "Test packing", purpose: "Test value", trigger: "An order is paid", owner: "test-packer", status: "active", inputs: ["The paid order"], outputs: ["The packed parcel", "The delivery note"] }],
        poor: { when: "it is not said what comes out of the process", like: { outputs: [] }, then: { ask: "What does this process hand over when it is done, and to whom?" } },
        changed: { propose_again: "When what goes in or comes out has changed, the requirements and the links are written again for that process alone." },
        taken_back: { mark: "The measure is marked, since the process it reads is no longer one. Any process linked to it is marked too." },
      },
      {
        record: Postmortem, for: "what has gone wrong before, which shows better than a guess what can fail", needed: false,
        missing: {
          go_on: "The failures are what the people who do the work can think of, and the requests rest on the process alone, since nothing that went wrong has been looked into yet.",
          leaves: [
            { write: 2, is: { about: "Test value: the carrier loses a parcel and nobody can show it was handed over. Perhaps twice a year, at 50 to 200 dollars each.", basis: ["process/test-delivery"] } },
            { write: 3, is: { about: "Test value: the packer counts the parcels before the carrier takes them, and writes the number down each day.", basis: ["process/test-delivery"] } },
          ],
        },
        good: { id: "test-lost-parcel", title: "Test lost parcel", date: "2025-12-01", trigger: "customer-visible-failure", summary: "Test value", contributing_causes: ["No receipt was asked for"], actions: [{ action: "Ask for a receipt", kind: "preventive", owner: "test-packer", due: null, status: "done" }], status: "reviewed" },
        poor: { when: "it is a draft nobody has read", like: { status: "draft" }, then: { go_on: "It is used as it is, and both requests name it. What it says did happen, and its own status shows that nobody has read it through yet.", leaves: [] } },
        changed: { mark: "A new cause marks the request for risks when no failure named there covers it." },
        taken_back: { go_on: "A failure that did not happen could still happen. The risk is left for its owner to judge." },
      },
    ],
    tries: [
      {
        when: "the process and the account have other names, and somebody else owns the process",
        reads: { process: { id: "test-parcel-round", owner: "test-driver" }, postmortem: { id: "test-parcel-gone" } },
        leaves: [
          { write: 0, is: { owner: "test-driver" } }, { write: 1, is: { id: "came-out-right-test-parcel-round", entity: "test-parcel-round", owner: "test-driver" } },
          { write: 2, is: { id: "wants-risk--risk--how-work-can-fail-test-parcel-round", basis: ["process/test-parcel-round", "postmortem/test-parcel-gone"] } },
          { write: 3, is: { id: "wants-control--control--how-failures-are-caught-test-parcel-round", basis: ["process/test-parcel-round", "postmortem/test-parcel-gone"] } },
        ],
      },
      {
        when: "the process takes in two things from another one, and has figures already",
        reads: { process: { inputs: ["The packed parcel", "The delivery note"], measures: { runs: 40, first_pass_yield: 0.9 } } },
        leaves: [
          {
            write: 0,
            is: {
              requirements: [
                { what: "The packed parcel", side: "input", party: "test-packer", must_meet: "The label matches the order" }, { what: "The delivery note", side: "input", party: "test-packer", must_meet: "It names every thing in the parcel" },
                { what: "The delivered parcel", side: "output", party: "The customer", must_meet: "It arrives on the day promised" },
              ],
              links: [{ process: "test-packing", side: "from", passes: "The packed parcel" }, { process: "test-packing", side: "from", passes: "The delivery note" }],
            },
          },
          { write: 1, not_written: true },
        ],
      },
    ],
    left: [],
  },
  "13.3.4.4": {
    leaves: "Each area of work has a written procedure that names the rules it follows, one process keeps documents current and one measure shows whether procedures are followed. Rules or roles that are missing are asked for.",
    writes: [
      {
        record: Process, act: "modify", one: "each active process that does not hold both its steps and the rules it follows",
        fields: {
          steps: { asked: "Tell me how this is done, in order. Who does each step, and where does somebody check before going on?" },
          governed_by: { computed: ["policy.id", "policy.status", "obligation.id", "obligation.status"], by: "the place of every policy that is approved, then of every duty that applies to the business" },
        },
        example: {
          steps: [{ id: "check-address", do: "Read the address back against the order", by: "test-packer", control_point: true }, { id: "close-it", do: "Close the parcel and put it on the shelf for the carrier", by: "test-packer" }],
          governed_by: ["legal/policies/test-quality", "legal/obligations/test-delivery-notice"],
        },
        closes: [4, 5],
      },
      {
        record: Process, act: "create", one: "the one process by which a document is agreed, changed and kept",
        only_when: "no process on record is called keep-documents-current. It serves every document, so it is written once", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "keep-documents-current" }, name: { set: "Keep documents current" },
          purpose: { set: "Everyone works from the wording that holds today, and an older one can still be found" },
          trigger: { set: "Someone wants to write, change or drop a procedure or a policy" },
          owner: { asked: "Who looks after the documents?" },
          steps: { asked: "Who reads a change before it counts, how do the others hear of it, and where is the old one kept?" },
          outputs: { set: "the agreed wording, with its day, and the one it replaces" },
          status: { set: "draft" },
        },
        example: {
          id: "keep-documents-current", name: "Keep documents current", purpose: "Everyone works from the wording that holds today, and an older one can still be found", trigger: "Someone wants to write, change or drop a procedure or a policy", owner: "test-founder",
          steps: [{ id: "read-it", do: "Read the change and say yes or no", by: "test-founder", control_point: true }, { id: "tell", do: "Tell the others the same day", by: "test-founder" }],
          outputs: ["The agreed wording, with its day", "The one it replaces"], status: "draft",
        },
        closes: [8],
      },
      {
        record: Metric, act: "create", one: "the one measure of whether the written way is the way work is done",
        only_when: "no process in use holds its steps yet, so this is the first procedure. The same measure serves the ones after it", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "procedures-followed" }, name: { set: "Procedures followed" },
          information_need: { set: "Is the work done the way we wrote it down?" },
          kind: { set: "derived" }, entity: { set: "process" }, attribute: { set: "done with every step that is a check" }, unit: { set: "percent" },
          measurement_function: { set: "runs looked at where every check was done, over all runs looked at" },
          frequency: { asked: "How often will somebody look at a few pieces of work and see whether each check was done?" }, owner: { asked: "Who will look?" },
        },
        example: {
          id: "procedures-followed", name: "Procedures followed", information_need: "Is the work done the way we wrote it down?", kind: "derived", entity: "process", attribute: "done with every step that is a check", unit: "percent",
          measurement_function: "runs looked at where every check was done, over all runs looked at", frequency: "monthly", owner: "test-founder",
        },
        closes: [7],
      },
      asks({
        from: "13.3.4.4", wants: Policy, subject: "rules-for-good-work", closes: [1, 2], only_when: "a person names a rule the work needs that no policy on record holds", due: { in_order: true, by: "person" }, drawn: ["policy.purpose", "policy.rules", "obligation.title", "process.name"], basis: ["policy/test-quality", "obligation/test-delivery-notice", "process/test-packing"],
        saying: "the rules everyone keeps to that are not in the policy yet, whom and what they bind and what they leave out, and that it needs a person's yes and the day it starts",
        asked: "Which rules must everyone keep to that no policy says yet? Whom do they bind, what do they leave out, and from what day? Say no when nothing is missing.",
        about: "Test value: the policy says we put mistakes right at our own cost. Two rules are missing: nothing leaves without its check, and a mistake is told the same day. They bind everyone who touches an order and leave out samples. The founder says yes before February 1.",
      }),
      asks({
        from: "13.3.4.4", wants: OrgUnit, subject: "quality-roles", closes: [3], only_when: "the processes, policies and duties on record have more than one owner between them", due: { in_order: true, by: "rule" }, drawn: ["process.owner", "policy.owner", "obligation.owner"], basis: ["process/test-packing", "policy/test-quality", "obligation/test-delivery-notice"],
        saying: "who holds each quality role, where one person may hold several",
        asked: "Who looks after the documents, who reads the figures and who checks the work? One person may do all three.",
        about: "Test value: the founder looks after the documents and the figures. The packer does the packing check.",
      }),
    ],
    reads: [
      {
        record: Process, for: "each area of work and what is already written about it", needed: true,
        missing: { wait: "It opens once one process is active. A manual about no work helps nobody." },
        good: { id: "test-packing", name: "Test packing", purpose: "Test value", trigger: "An order is paid", owner: "test-packer", status: "active" },
        poor: { when: "the process is still a draft", like: { status: "draft" }, then: { wait: "Its steps are still being worked out. It opens once people work that way." } },
        changed: { propose_again: "The one who does the work is asked again for the steps of that process, and a person agrees the new wording." },
        taken_back: { go_on: "Its procedure goes with it. The policy and the other procedures are not touched." },
      },
      {
        record: Policy, for: "the promise on quality that 13.3.4.1 asked for, and any other rules that bind the work", needed: false,
        missing: {
          go_on: "The procedures name the duties alone, and the person is asked for the whole policy, since none holds any rule.",
          leaves: [
            { write: 0, is: { governed_by: ["legal/obligations/test-delivery-notice"] } },
            { write: 3, is: { about: "Test value: there is no policy yet. It says that mistakes are put right at our own cost, nothing leaves without its check, and a mistake is told the same day. It binds everyone who touches an order and leaves out samples. The founder says yes before February 1.", basis: ["obligation/test-delivery-notice", "process/test-packing"] } },
            { write: 4, is: { basis: ["process/test-packing", "obligation/test-delivery-notice"] } },
          ],
        },
        good: { id: "test-quality", status: "approved", title: "Test quality", topic: "other", purpose: "Test value: work is right the first time", scope: "Everyone who touches an order", owner: "test-founder", rules: [{ id: "put-right", text: "We put our mistakes right at our own cost" }], effective_from: "2026-01-01", review_date: "2027-01-01" },
        poor: { when: "it is a draft nobody has approved", like: { status: "draft" }, then: {
          go_on: "No procedure names it yet, because a draft binds nobody. The requests still read what it says and who owns it.",
          leaves: [{ write: 0, is: { governed_by: ["legal/obligations/test-delivery-notice"] } }],
        } },
        changed: { mark: "Each procedure that names it is marked, so its owner can see whether a step now breaks a rule." },
        taken_back: { mark: "Each procedure that names it is marked, since it points at a rule that no longer holds." },
      },
      {
        record: Obligation, for: "the duties set from outside that a procedure has to meet", needed: false,
        missing: {
          go_on: "The procedures name the business's own rules, and the result says no outside duty was on record.",
          leaves: [
            { write: 0, is: { governed_by: ["legal/policies/test-quality"] } }, { write: 3, is: { basis: ["policy/test-quality", "process/test-packing"] } },
            { write: 4, is: { basis: ["process/test-packing", "policy/test-quality"] } },
          ],
        },
        good: { id: "test-delivery-notice", title: "Test notice of delivery times", kind: "notice", authority: "Test authority", basis: "Test rule 1", recurrence: "annual", due_date: "2026-06-30", prep_days: 5, owner: "test-founder", status: "upcoming" },
        poor: { when: "the duty does not apply to this business", like: { status: "not-applicable" }, then: {
          go_on: "It is left out of every procedure and of both requests.",
          leaves: [
            { write: 0, is: { governed_by: ["legal/policies/test-quality"] } }, { write: 3, is: { basis: ["policy/test-quality", "process/test-packing"] } },
            { write: 4, is: { basis: ["process/test-packing", "policy/test-quality"] } },
          ],
        } },
        changed: { mark: "The procedures that carry it out are marked at once, because the duty holds whether or not they are rewritten." },
        taken_back: { mark: "The procedures are marked, since a step may be there for a duty that was never owed." },
      },
    ],
    tries: [
      {
        when: "the process, the policy and the duty have other names", reads: { process: { id: "test-wrapping" }, policy: { id: "test-good-work" }, obligation: { id: "test-notice-of-days" } },
        leaves: [
          { write: 0, is: { governed_by: ["legal/policies/test-good-work", "legal/obligations/test-notice-of-days"] } },
          { write: 3, is: { basis: ["policy/test-good-work", "obligation/test-notice-of-days", "process/test-wrapping"] } },
          { write: 4, is: { basis: ["process/test-wrapping", "policy/test-good-work", "obligation/test-notice-of-days"] } },
        ],
      },
      {
        when: "the way documents are kept is on record already, and one person owns everything",
        reads: { process: { id: "keep-documents-current", name: "Test keeping documents current", trigger: "Someone wants to change a document", owner: "test-founder" } },
        leaves: [
          { write: 0, is: { steps: [{ id: "read-change", do: "Read the change and say yes or no", by: "test-founder", control_point: true }, { id: "put-away", do: "Put the old wording away with its day", by: "test-founder" }] } },
          { write: 1, not_written: true }, { write: 3, is: { basis: ["policy/test-quality", "obligation/test-delivery-notice", "process/keep-documents-current"] } }, { write: 4, not_written: true },
        ],
      },
      {
        when: "the steps are written already, and only the rules they follow are not", reads: { process: { steps: [{ id: "close-it", do: "Close the parcel", by: "test-packer" }] } },
        leaves: [{ write: 2, not_written: true }],
      },
    ],
    left: [{ contents: [6], why: "It waits for process-baseline, which holds the lowest and the highest reading that still count as normal. A measure's bands warn in one direction only." }],
  },
  "13.3.4.5": {
    leaves: "Every quality measure that was due has a reading, one judgement says whether looking after quality works well enough, one decision says what changes, and an improvement agreed, if any, is a project with an owner and a day.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one for each quality measure that is due",
        only_when: "no reading on record of the measure is for the last day of the last full month", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "the measure and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the last day of the last full month" },
          value: { asked: "What was this figure for the period, counted the way the measure says?" },
          count: { asked: "How many did you count?" }, source: { asked: "Where did you count it from?" },
          definition_version: { copied: "metric.defined_on" },
        },
        example: { id: "test-right-first-time-2025-12-31", metric: "test-right-first-time", as_of: "2025-12-31", value: 96, count: 120, source: "Test value: the orders of December", definition_version: "2025-10-01" },
        closes: [3],
      },
      {
        record: DecisionRecord, act: "create", one: "one for each review, due every time. It closes no content, because the judgement has a record of its own below, and the project below names the decision that started it",
        fields: {
          id: { set: "the review and its day" },
          question: { set: "Does the way we look after quality work well enough, and what do we change?" },
          options: {
            written: ["metric-reading.value", "metric-reading.count", "metric.target.value", "goal.statement", "audit.conclusion", "corrective-action.status", "corrective-action.steps", "benchmark-comparison.our_position", "postmortem.contributing_causes", "postmortem.lessons"],
            saying: "keep it as it is, or each change the facts point to, with the facts beside it",
          },
          answer: { asked: "Is it good enough? What will you change, if anything?" },
          reasons: { asked: "Which of these facts settled it for you?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "quality-review-2026-01-02", question: "Does the way we look after quality work well enough, and what do we change?",
          options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "See whether a receipt is asked for every time, which nobody has looked at"],
          answer: "Good enough but for addresses. We change how they are read.", reasons: [{ claim: "Test value: the same mistake came back after we thought it was fixed", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      {
        record: Project, act: "create", one: "one for the improvement agreed in the review",
        only_when: "a person says there is something to change, and that it is too big for daily work", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "that it is a quality improvement, and the day of the review" }, name: { asked: "What will you call this piece of work?" },
          purpose: { asked: "What will be better once it is done?" },
          kind: { set: "process" }, sponsor: { asked: "Who answers for whether it helps?" }, manager: { asked: "Who does it?" }, ends: { asked: "By what day?" },
          decision: { set: "the decision above" }, status: { set: "proposed" },
        },
        example: { id: "quality-improvement-2026-01-02", name: "Read addresses back", purpose: "Test value: no parcel goes to the wrong door", kind: "process", sponsor: "test-founder", manager: "test-packer", ends: "2026-02-15", decision: "quality-review-2026-01-02", status: "proposed" },
        closes: [8],
      },
      asks({
        from: "13.3.4.5", wants: Meeting, subject: "quality-review", closes: [1], only_when: "a person says the review is held with someone else. A founder alone needs no sitting, and the decision holds the day", due: { in_order: true, by: "person" }, drawn: ["metric.name", "goal.statement"], basis: ["metric/test-right-first-time", "goal/test-quality-goal"],
        saying: "a sitting on how quality stands, who takes part, on what day, and the facts to read first",
        asked: "On what day will you go through this, and who should be there?",
        about: "Test value: the founder and the packer sit down on January 2 for an hour, with the figures and the complaints of the last three months.",
      }),
      asks({
        from: "13.3.4.5", wants: CorrectiveAction, subject: "fix-late-or-not-checked", of: { field: "corrective-action.id", id: "test-receipts" }, closes: [5], only_when: "a step of a fix is past its day and not done, or every step is done and there is no day on which somebody checked that it worked", due: { in_order: true, by: "rule" }, drawn: ["corrective-action.title", "corrective-action.status", "corrective-action.steps"], basis: ["corrective-action/test-receipts"],
        saying: "for each fix that is said to be done, that somebody who did not do it looks whether it worked, and for each that is late, a new day",
        about: "Test value: the packer has asked for a receipt every time since December 12, and nobody has looked whether that worked. Who looks, other than the packer, and by what day?",
      }),
      asks({
        from: "13.3.4.5", wants: Risk, subject: "changes-that-could-harm-quality", closes: [6], only_when: "a person names something about to change that could make the work worse", due: { in_order: true, by: "person" }, drawn: ["postmortem.contributing_causes", "postmortem.lessons"], basis: ["postmortem/test-lost-parcel"],
        saying: "each change that is coming and could make the work worse, why, and what it could lead to",
        asked: "What is about to change that could make your work worse, such as new people, a new supplier or a busy season? What could it lead to?",
        about: "Test value: a new packer starts in March and has never used the check, so mistakes may go up for a month.",
      }),
      {
        record: PerformanceAssessment, act: "create", one: "one judgement for each review, due every time, made by whoever made the decision above",
        fields: {
          id: { set: "that it is the judgement of the quality review, and its day" }, subject: { set: "How we look after quality" },
          period_start: { set: "the first day of the last full month" }, period_end: { set: "the last day of the last full month" }, assessed_on: { set: "the day the person answered" },
          assessed_by: { set: "who made the decision above" },
          judgement: { asked: "Taken as a whole, is the way you look after quality good enough? Say met, partly met or not met, or unclear when the facts do not settle it." },
          readings: { computed: ["metric-reading.id", "metric-reading.metric", "metric-reading.as_of"], by: "the two newest counted readings of each measure, the newest first" },
        },
        example: {
          id: "quality-judgement-2026-01-02", subject: "How we look after quality", period_start: "2025-12-01", period_end: "2025-12-31", assessed_on: "2026-01-02", assessed_by: "test-founder", judgement: "partly-met",
          readings: ["test-right-first-time-2025-12-31", "test-right-first-time-2025-11-30"],
        },
        closes: [7],
      },
    ],
    reads: [
      {
        record: Metric, for: "what is measured about quality, how, and the figure to reach", needed: true,
        missing: { wait: "With no measure a review is only an opinion. It opens once 13.3.4.2 has written one." },
        good: { id: "test-right-first-time", status: "active", name: "Test right first time", information_need: "Test value", kind: "derived", attribute: "orders with nothing to put right", unit: "percent", target: { value: 98, direction: "up" }, defined_on: "2025-10-01" },
        poor: { when: "the measure is not agreed yet", like: { status: "proposed" }, then: { ask: "This measure was never agreed. Do you want to be judged by it?" } },
        changed: { go_on: "The review says how things stood under the definition of that day. The next one uses the new definition." },
        taken_back: { mark: "The decision is marked if this figure was one of its reasons." },
      },
      {
        record: MetricReading, for: "the readings already taken, so the review sees which way each figure went", needed: true,
        missing: { wait: "One figure alone does not show whether things got better. It opens once the first figure from 13.3.4.2 is there to set it beside." },
        good: { id: "test-right-first-time-2025-11-30", metric: "test-right-first-time", as_of: "2025-11-30", value: 95, count: 40, scenario: "actual" },
        poor: { when: "it rests on a handful of cases", like: { count: 2 }, then: {
          go_on: "It is shown with its count, and the options say it proves little.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95 the month before. That was from 2 orders and proves little. The goal is 98 by June 30, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "See whether a receipt is asked for every time, which nobody has looked at"] } }],
        } },
        changed: { go_on: "A reading is never edited. One added later belongs to the next review." },
        taken_back: { mark: "The decision is marked if the figure would have pointed the other way." },
      },
      {
        record: Goal, for: "what looking after quality was meant to reach, and by when", needed: false,
        missing: {
          go_on: "The review holds the figures against each measure's own target, and says no quality goal was read. A sitting is asked for on the measure alone.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. No quality goal was read. The measure itself aims at 98, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "See whether a receipt is asked for every time, which nobody has looked at"] } }, { write: 3, is: { basis: ["metric/test-right-first-time"] } }],
        },
        good: { id: "test-quality-goal", statement: "Test value: 98 in 100 orders right by June 30", kind: "function", status: "active", due: "2026-06-30" },
        poor: { when: "the goal was dropped", like: { status: "dropped" }, then: {
          go_on: "It is not held against anybody. The review uses each measure's own target and says why. A sitting is asked for on the measure alone.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The quality goal was dropped. The measure itself aims at 98, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "See whether a receipt is asked for every time, which nobody has looked at"] } }, { write: 3, is: { basis: ["metric/test-right-first-time"] } }],
        } },
        changed: { mark: "Good enough for the old goal may not be for the new one, so the decision is marked." },
        taken_back: { go_on: "The figures and what was agreed on them still stand. The next review has one thing fewer to be held against." },
      },
      {
        record: Postmortem, for: "what went wrong since the last review and what was learned", needed: false,
        missing: {
          go_on: "The options say nothing was looked into in the period, which is not the same as nothing going wrong. A change that is coming is asked about all the same, and the request rests on no record.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30, and we stand above the middle of our kind", "Look into the next thing that goes wrong. Nothing was looked into this time, which does not mean nothing went wrong", "Do the check on busy days too, where the audit found it is not done", "See whether a receipt is asked for every time, which nobody has looked at"] } }, { write: 5, is: { basis: [] } }],
        },
        good: { id: "test-lost-parcel", title: "Test lost parcel", date: "2025-12-01", trigger: "customer-visible-failure", summary: "Test value", contributing_causes: ["No receipt was asked for"], actions: [], lessons: ["Ask for proof at every hand-over"], status: "reviewed" },
        poor: { when: "nothing was learned from it", like: { lessons: [] }, then: {
          go_on: "The review reads its causes and says no lesson was drawn.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30, and we stand above the middle of our kind", "Find out what the lost parcel teaches. No receipt was asked for, and no lesson was drawn", "Do the check on busy days too, where the audit found it is not done", "See whether a receipt is asked for every time, which nobody has looked at"] } }],
        } },
        changed: { go_on: "A fuller account is read at the next review. The improvement already agreed goes on." },
        taken_back: { mark: "Each project that was started because of it is marked." },
      },
      {
        record: Audit, for: "what a check of the rules found since the last review", needed: false,
        missing: {
          go_on: "Small businesses often have none. The options say nobody has checked from the outside.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Have somebody check whether the rules are kept, as nobody has checked from the outside", "See whether a receipt is asked for every time, which nobody has looked at"] } }],
        },
        good: { id: "test-audit", title: "Test audit", kind: "internal", objective: "Test value", scope: "Test value: packing", status: "completed", conclusion: "Test value: the check is done, but not on busy days" },
        poor: { when: "the audit was called off", like: { status: "cancelled" }, then: {
          go_on: "It is left out, and the review says so.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Hold the audit that was called off, as nothing was found out by it", "See whether a receipt is asked for every time, which nobody has looked at"] } }],
        } },
        changed: { mark: "A conclusion that has turned from good to bad marks the decision." },
        taken_back: { mark: "The decision is marked if it trusted that audit instead of looking for itself." },
      },
      {
        record: CorrectiveAction, for: "which fixes are open, late or not yet proved to work", needed: false,
        missing: {
          go_on: "No request is made, and the options say that no fix is on record.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "Agree on a fix, as none is on record"] } }, { write: 4, not_written: true }],
        },
        good: { id: "test-receipts", title: "Test receipts", owner: "test-packer", status: "active", steps: [{ id: "ask", step: "Ask for a receipt every time", owner: "test-packer", due: "2025-12-15", done: "2025-12-12" }] },
        poor: { when: "nobody has started on it", like: { status: "proposed", steps: [{ id: "ask", step: "Ask for a receipt every time", owner: "test-packer", due: "2026-02-01" }] }, then: {
          go_on: "It is shown as not started, which is itself something for the review to settle. It is not late yet and there is nothing to check, so no request is made.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "Start on the receipts, which are due by February 1 and not begun"] } }, { write: 4, not_written: true }],
        } },
        changed: { go_on: "Its own record says how it stands. The review does not have to be held again." },
        taken_back: { go_on: "It is no longer followed, and the improvements agreed do not depend on it." },
      },
      {
        record: BenchmarkComparison, for: "how the business stands beside others of its kind", needed: false,
        missing: {
          go_on: "The review looks only at the business itself and says nobody was compared.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30, and we were compared with nobody", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "See whether a receipt is asked for every time, which nobody has looked at"] } }],
        },
        good: { id: "test-right-first-time-peers", metric: "test-right-first-time", as_of: "2025-12-01", our_value: 95, median: 93, our_position: "above-median", comparable: true },
        poor: { when: "the two figures are not measured the same way", like: { comparable: false }, then: {
          go_on: "It is left out, because it would mislead.",
          leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "See whether a receipt is asked for every time, which nobody has looked at"] } }],
        } },
        changed: { go_on: "A comparison is dated and never edited. A new one is read at the next review." },
        taken_back: { mark: "The decision is marked only if being ahead of others was a reason to change nothing." },
      },
    ],
    tries: [
      {
        when: "every input has another name, and the measure another day it was defined on",
        reads: {
          metric: { id: "test-right-at-once", defined_on: "2025-11-01" }, "metric-reading": { id: "test-right-at-once-2025-11-30", metric: "test-right-at-once" }, goal: { id: "test-fewer-mistakes" },
          postmortem: { id: "test-parcel-gone" }, "corrective-action": { id: "test-ask-for-proof" }, "benchmark-comparison": { id: "test-right-at-once-peers", metric: "test-right-at-once" },
        },
        leaves: [
          { write: 0, is: { id: "test-right-at-once-2025-12-31", metric: "test-right-at-once", definition_version: "2025-11-01" } }, { write: 3, is: { basis: ["metric/test-right-at-once", "goal/test-fewer-mistakes"] } },
          { write: 4, is: { id: "wants-corrective-action--corrective-action--fix-late-or-not-checked-test-ask-for-proof", basis: ["corrective-action/test-ask-for-proof"] } }, { write: 5, is: { basis: ["postmortem/test-parcel-gone"] } },
          { write: 6, is: { readings: ["test-right-at-once-2025-12-31", "test-right-at-once-2025-11-30"] } },
        ],
      },
      {
        when: "the figure for the month was counted already", reads: { "metric-reading": { id: "test-december-count", as_of: "2025-12-31", value: 96, count: 120 } },
        leaves: [{ write: 0, not_written: true }, { write: 6, is: { readings: ["test-december-count"] } }, { write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right. The goal is 98 by June 30, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "See whether a receipt is asked for every time, which nobody has looked at"] } }],
      },
      {
        when: "somebody has checked that the fix worked", reads: { "corrective-action": { verified_on: "2025-12-20" } },
        leaves: [{ write: 1, is: { options: ["Keep it as it is: 96 in 100 orders were right, up from 95. The goal is 98 by June 30, and we stand above the middle of our kind", "Ask for proof at every hand-over, as the lost parcel taught us", "Do the check on busy days too, where the audit found it is not done", "Keep asking for receipts, which are asked for every time since December 12"] } }, { write: 4, not_written: true }],
      },
    ],
    left: [
      { contents: [2, 4], why: "The review reads them and writes neither. An audit belongs to risk and compliance, and 13.7.2.3 writes the comparison. A second copy could come to disagree with the first." },
    ],
  },
  "13.3.4.6": {
    leaves: "Everyone who should hear about quality work is on a list with how and how often, and a method that worked is written so others can use it. An aim, a lead, learning or outside help is asked for where it is missing.",
    writes: [
      {
        record: ProjectStakeholderRegister, act: "create", one: "one for each improvement, naming everyone who has to hear about it, and the only record due every time. Somebody always has to hear, if only the customers",
        fields: {
          id: { computed: ["project.id"], by: "hears-about, then the id" }, name: { asked: "Who has to know how quality work is going, inside and outside?" }, project: { copied: "project.id" },
          interest: { asked: "What do they gain from it, or lose?" }, engagement: { asked: "Should they only be told, or asked, or take part?" },
          frequency: { asked: "How often should they hear?" }, channel: { asked: "How do you reach them: in person, in a call, in a message?" }, owner: { asked: "Who tells them?" },
        },
        example: {
          id: "hears-about-test-read-addresses-back", name: "Test packers", project: "test-read-addresses-back", interest: "Test value: fewer parcels come back, but each takes a minute longer", engagement: "involve",
          frequency: "every Monday", channel: "in person, before the first order", owner: "test-founder",
        },
        closes: [6],
      },
      {
        record: KnowledgeArticle, act: "create", one: "one for each method that worked and could work elsewhere",
        only_when: "an account of something put right is closed, says what went well, and has every fix in it done", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["postmortem.id"], by: "method-that-worked, then the id" }, title: { written: ["postmortem.lessons", "postmortem.went_well"], saying: "the method, as somebody would look for it" },
          issue: { written: ["postmortem.summary", "postmortem.contributing_causes"], saying: "what kept going wrong before" },
          environment: { asked: "In which other work could this be used, and where would it not fit?" },
          resolution: { written: ["postmortem.actions", "postmortem.lessons", "postmortem.went_well"], saying: "what to do, in order, so that somebody who was not there can do it" },
          audience: { set: "internal" }, status: { set: "draft" },
        },
        example: {
          id: "method-that-worked-test-lost-parcel", title: "Read it back before it leaves", issue: "Test value: parcels went to the wrong door because an address was copied by hand", environment: "Test value: anywhere a name, an address or an amount is copied. Not where it is filled in by itself",
          resolution: "One reads it aloud from the parcel. The other follows on the order. If one word differs, both stop.", audience: "internal", status: "draft",
        },
        closes: [7],
      },
      asks({
        from: "13.3.4.6", wants: Goal, subject: "how-people-treat-mistakes", closes: [2], only_when: "a person says how people here are to look after quality, and no goal says it yet", due: { in_order: true, by: "person" }, drawn: ["project.purpose", "metric-reading.value"], basis: ["project/test-read-addresses-back", "metric-reading/test-right-first-time-2025-12-31"],
        saying: "how people here will look after quality once it is a habit, and by what day",
        asked: "How should people here treat a mistake a year from now, without you in the room? By what day should that be true?",
        about: "Test value: by the end of the year anyone here finds and fixes a mistake without being told to. Today that waits for the founder.",
      }),
      asks({
        from: "13.3.4.6", wants: OrgUnit, subject: "who-leads-quality-work", of: { field: "project.id", id: "test-read-addresses-back" }, closes: [3], only_when: "the improvement is managed by somebody other than the one who answers for it", due: { in_order: true, by: "rule" }, drawn: ["project.sponsor", "project.manager"], basis: ["project/test-read-addresses-back"],
        saying: "who leads getting better at this work, who helps, and that the lead may come straight to the one in charge",
        asked: "Who leads the work of getting better, and who helps? May they come straight to you when something is wrong?",
        about: "Test value: the packer leads, the founder helps for an hour a week, and the packer may stop work and say why.",
      }),
      asks({
        from: "13.3.4.6", wants: TrainingPlan, subject: "quality-improvement", of: { field: "project.id", id: "test-read-addresses-back" }, closes: [4], only_when: "a person names something the improvement needs that somebody cannot do yet", due: { in_order: true, by: "person" }, drawn: ["project.purpose", "project.deliverables", "postmortem.contributing_causes"], basis: ["project/test-read-addresses-back", "postmortem/test-lost-parcel"],
        saying: "what each person cannot do yet that the improvements need, and the real work they will learn it on",
        asked: "What does this improvement need that somebody cannot do yet, and on what real work will they learn it? Say no when nobody lacks anything.",
        about: "Test value: the new packer learns the check on ten real orders next to someone who knows it.",
      }),
      asks({
        from: "13.3.4.6", wants: Partner, subject: "help-with-quality", closes: [8], only_when: "a person names somebody outside who helps with quality, or help from outside that is wanted", due: { in_order: true, by: "person" }, drawn: ["project.purpose"], basis: ["project/test-read-addresses-back"],
        saying: "each outside body that helps with quality, or should, and what it is for",
        asked: "Who outside the business helps you do good work, and with what? If nobody does, is there help you want?",
        about: "Test value: the carrier's help desk, for finding parcels that did not arrive. Nobody else is needed now.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the improvements agreed in 13.3.4.5, which say what people will have to be able to do", needed: true,
        missing: { wait: "Until something is to be improved there is nothing to learn for or to tell people about. It opens once 13.3.4.5 has agreed one." },
        good: { id: "test-read-addresses-back", name: "Test read addresses back", purpose: "Test value: no parcel goes to the wrong door", status: "active", sponsor: "test-founder", manager: "test-packer", deliverables: ["A check in use at the packing table"], decision: "quality-review-2025-12-01" },
        poor: { when: "the work was called off", like: { status: "cancelled" }, then: { wait: "It opens for the next improvement that is agreed." } },
        changed: { mark: "When the work now needs other people or another skill, the list of who hears and the request for learning are marked." },
        taken_back: { mark: "The people on the list are marked, so that somebody tells them it is off." },
      },
      {
        record: Postmortem, for: "what worked when something was put right, and what people did not know how to do", needed: false,
        missing: {
          go_on: "No article is written, since there is no account of a method that worked. The request for learning rests on the improvement alone.",
          leaves: [{ write: 1, not_written: true }, { write: 4, is: { basis: ["project/test-read-addresses-back"] } }],
        },
        good: {
          id: "test-lost-parcel", title: "Test lost parcel", date: "2025-12-01", trigger: "customer-visible-failure", summary: "Test value: a parcel went to the wrong door", contributing_causes: ["The address was copied by hand"],
          actions: [{ action: "Read the address back", kind: "preventive", owner: "test-packer", due: null, status: "done" }], lessons: ["Two people see what one misses"], went_well: ["The customer was called the same day"], status: "closed",
        },
        poor: { when: "its fixes are not done yet, so nobody knows that they work", like: { status: "draft", actions: [{ action: "Read the address back", kind: "preventive", owner: "test-packer", due: null, status: "open" }] }, then: {
            go_on: "No article is drawn from it until its fixes are done. Its causes still show what people did not know how to do, so the request for learning names it.",
            leaves: [{ write: 1, not_written: true }],
          } },
        changed: { mark: "The article is marked when the fix it describes turned out not to hold." },
        taken_back: { mark: "The article is marked, because its story is gone. The method may still be sound, and a person says." },
      },
      {
        record: MetricReading, for: "how good the work is today, so that the aim is neither out of reach nor already met", needed: false,
        missing: {
          go_on: "The aim is put in words, and the request rests on no figure.",
          leaves: [{ write: 2, is: { basis: ["project/test-read-addresses-back"] } }],
        },
        good: { id: "test-right-first-time-2025-12-31", metric: "test-right-first-time", as_of: "2025-12-31", value: 96, count: 120 },
        poor: { when: "too few were counted to say", like: { count: 3 }, then: { go_on: "The request still names it. It is a sign and not proof, and its own count shows how little it rests on.", leaves: [] } },
        changed: { go_on: "The aim is about how people work. A new figure does not move it." },
        taken_back: { go_on: "The aim stands without it, since it describes what people do and not a number." },
      },
    ],
    tries: [
      {
        when: "every input has another name", reads: { project: { id: "test-check-labels" }, postmortem: { id: "test-parcel-gone" }, "metric-reading": { id: "test-december-count" } },
        leaves: [
          { write: 0, is: { id: "hears-about-test-check-labels", project: "test-check-labels" } }, { write: 1, is: { id: "method-that-worked-test-parcel-gone" } }, { write: 2, is: { basis: ["project/test-check-labels", "metric-reading/test-december-count"] } },
          { write: 3, is: { id: "wants-org-unit--org-unit--who-leads-quality-work-test-check-labels", basis: ["project/test-check-labels"] } },
          { write: 4, is: { id: "wants-training-plan--training-plan--quality-improvement-test-check-labels", basis: ["project/test-check-labels", "postmortem/test-parcel-gone"] } }, { write: 5, is: { basis: ["project/test-check-labels"] } },
        ],
      },
      { when: "the founder leads the improvement alone", reads: { project: { manager: "test-founder" } }, leaves: [{ write: 3, not_written: true }] },
    ],
    left: [
      { contents: [1], why: "A measure can now say what each of its levels looks like, and nobody has agreed those levels for quality. A level read with no agreed scale could not be read again." },
      { contents: [5], why: "No record type can hold it yet. A reward plan is only a draft, and it would say what is rewarded, who can earn it and what is given." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
