// What the silent activities of 13.10.2 "Manage sustainability capability" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

/** The people of a business, as test values. Each activity below reads them for a different reason. */
const testPeople = { venture: "test-business", mode: "team", people: [{ id: "test-buyer", name: "Test buyer", role: "test-operations", hours_per_week: 20 }] };

export const writes: Specifications = {
  "13.10.2.1": {
    leaves: "The people function is asked to plan how those whose work can keep or break the promises on people and the environment learn to keep them, and, once somebody has, to record it.",
    writes: [
      asks({
        from: "13.10.2.1", wants: TrainingPlan, closes: [1, 3, 4, 6, 8],
        drawn: ["policy.title", "policy.rules[].text", "people.people[].id", "people.people[].role", "process.steps[].do", "process.steps[].by", "supplier.supplies"], basis: ["policy/test-people-and-environment-policy", "people/people"],
        saying: "for each rule of the policy, who must be able to keep it, new staff and contractors on site included; who teaches it and how; the day it starts and the hours it takes; the change at work that shows it was learned; and who keeps the plan up to date",
        about: "Test value: the test buyer must be able to tell which packaging can be recycled. The box maker shows it in one hour in February. It worked if the next three orders are right. The founder keeps the plan. Everyone else needs only to read the policy.",
      }),
      asks({
        from: "13.10.2.1", wants: TrainingRecord, only_when: "somebody has been taught", closes: [7], drawn: ["people.people[].id", "policy.rules[].text"], basis: ["policy/test-people-and-environment-policy", "people/people"],
        saying: "one dated entry for each person and what they learned, so a customer who asks can be shown it",
        about: "Test value: one entry for the test buyer on telling which packaging can be recycled, with the day and the first order done right.",
      }),
    ],
    reads: [
      {
        record: Policy, for: "what the business has promised, since people are taught to keep that and nothing wider", needed: true,
        missing: { wait: "It opens once the policy asked for by 13.10.1.3 stands. Until then there is nothing settled to teach." },
        good: {
          id: "test-people-and-environment-policy", title: "Test policy on people and the environment", topic: "other", purpose: "Test value: we leave less waste", scope: "Test value: staff and subcontractors", owner: "test-founder",
          rules: [{ id: "packaging", text: "No packaging that cannot be recycled" }], effective_from: "2026-01-15", review_date: "2027-01-15", status: "approved",
        },
        poor: { when: "nobody has approved it yet", like: { status: "draft" }, then: { wait: "It opens when a person approves it, so nobody learns a rule that then changes." } },
        changed: { propose_again: "A new request names only the rule that changed and the people it touches." },
        taken_back: { mark: "The request is marked, and sessions not yet held wait for a person to say whether they go on." },
      },
      {
        record: People, for: "who there is to teach, and what each one does", needed: true,
        missing: { wait: "It opens once the people of the business are on record." },
        good: testPeople,
        poor: {
          when: "nobody on it gives the business any time yet", like: { people: [{ id: "test-buyer", name: "Test buyer", role: "test-operations", hours_per_week: 0 }] },
          then: { wait: "There is nobody to teach until one person starts work." },
        },
        changed: { propose_again: "A new person is asked for. One who leaves is dropped from sessions still to come." },
        taken_back: { mark: "What was asked for that person is marked, and their past sessions stay on record." },
      },
      {
        record: Process, for: "which steps keep or break a promise, and who does them, so the rest are spared the hour", needed: false,
        missing: { go_on: "Everyone is taught the same, because nothing says whose work it touches. The request says so.", leaves: [] },
        good: {
          id: "keep-our-promises", name: "Keep our promises on people and the environment", purpose: "What we promise is what we do", trigger: "Test value: before any new packaging is ordered", owner: "test-founder",
          steps: [{ id: "check-label", do: "Check that the packaging can be recycled", by: "test-operations" }], status: "active",
        },
        poor: { when: "the process is no longer used", like: { status: "retired" }, then: { go_on: "Nobody is taught its steps.", leaves: [] } },
        changed: { propose_again: "Those who do a changed step are shown the new way. Nobody else is called back." },
        taken_back: { mark: "The part of the plan on its steps is marked." },
      },
      {
        record: Supplier, for: "whose people work on site and must keep the promises too", needed: false,
        missing: { go_on: "Only the business's own people are named, and the request says that no contractor was read.", leaves: [] },
        good: { id: "test-cleaning-firm", name: "Test cleaning firm", supplies: ["cleaning on site"], kind: "service", status: "approved" },
        poor: { when: "they no longer work for the business", like: { status: "retired" }, then: { go_on: "Their people are left out.", leaves: [] } },
        changed: { go_on: "What they learned still holds. They are read again when the next plan is asked for." },
        taken_back: { mark: "The part of the request about their people is marked." },
      },
    ],
    tries: [],
    left: [{ contents: [2, 5], why: "They wait for a record of a course that says which roles must take it and how often it is held again. The request says in words who needs what." }],
  },
  "13.10.2.2": {
    leaves: "A team that asks for help to reach a goal on people or the environment has one small project with a purpose, a limit in hours and money and a sign that it worked, and it is known who helps whom.",
    writes: [
      {
        record: Project, act: "create", one: "one project for each team helped. A question answered on the spot does not open this activity",
        fields: {
          id: { set: "help-with, the goal and the team" }, name: { written: ["goal.statement"], saying: "what the team is helped with, in a few words" },
          purpose: { asked: "What should this team be able to do on its own once the help ends?" },
          serves: { computed: ["goal.id"], by: "the goal the help is for" },
          sponsor: { copied: "goal.owner" },
          hours_allowed: { asked: "How many hours of anyone's time may this take?" }, budget: { asked: "How much money may it take? None is a good answer." },
          deliverables: { asked: "What will be there to see when the help has been given?" },
          benefits: { computed: ["goal.measures", "goal.due", "metric.id"], by: "the figure of the goal that the help should move, by the goal's own day, with the metric that shows it when there is one" },
          status: { set: "proposed" },
        },
        example: {
          id: "help-with-test-packaging-goal-purchasing", name: "Help to buy packaging that can be recycled", purpose: "Test value: whoever buys can judge a new box without asking", serves: ["test-packaging-goal"], sponsor: "test-founder",
          hours_allowed: 6, budget: { value: 0, currency: "USD" }, deliverables: ["Test value: a one page list of what to look for on a box"],
          benefits: [{ what: "Half of our packaging can be recycled", metric: "packaging-recycled", target: 50, due: "2026-12-31" }], status: "proposed",
        },
        closes: [1, 2, 6, 7, 8],
      },
      {
        record: ProjectStakeholderRegister, act: "create", one: "one entry for each person who gives the help, works with the helper or advises from outside",
        fields: {
          id: { set: "the project and the person" }, name: { copied: "people.people[].name" }, person: { copied: "people.people[].id" }, project: { set: "the project written above" },
          role: { asked: "Do they give the help, receive it, or advise from outside?" },
          interest: { asked: "What do they get out of it, as they would say it?" }, status: { set: "proposed" },
        },
        example: {
          id: "help-with-test-packaging-goal-purchasing-test-buyer", name: "Test buyer", person: "test-buyer", project: "help-with-test-packaging-goal-purchasing", role: "Receives the help", interest: "Test value: fewer boxes to send back", status: "proposed",
        },
        closes: [4],
      },
    ],
    reads: [
      {
        record: Goal, for: "the goal the team is trying to reach, and who answers for it", needed: true,
        missing: { wait: "It opens once a goal on people or the environment stands. A question that belongs to no goal is simply answered." },
        good: {
          id: "test-packaging-goal", statement: "Test value: half of our packaging can be recycled", kind: "function", status: "active", due: "2026-12-31", owner: "test-founder",
          measures: [{ id: "share", statement: "Share of packaging that can be recycled", target: 50, unit: "percent" }],
        },
        poor: { when: "the goal was dropped", like: { status: "dropped" }, then: { wait: "Nobody spends hours on a goal the business gave up. It opens for the next goal." } },
        changed: { mark: "The project is marked when the figure it should move is a new one. Help already promised goes on meanwhile." },
        taken_back: { mark: "The project is marked, and the helper is told before giving more hours." },
      },
      {
        record: People, for: "who is in the team and who could help them", needed: true,
        missing: { wait: "It opens once the people of the business are on record, since help needs one who gives it and one who takes it." },
        good: { ...testPeople, people: [...testPeople.people, { id: "test-founder", name: "Test founder", role: "founder", hours_per_week: 50 }] },
        poor: {
          when: "only one person works here", like: { mode: "solo", people: [{ id: "test-founder", name: "Test founder", role: "founder", hours_per_week: 50 }] },
          then: { ask: "Nobody else here can help you. Which adviser from outside will, or do you go on alone?" },
        },
        changed: { mark: "The entry is marked when the helper or the one helped has left or changed role." },
        taken_back: { mark: "The entry of that person is marked, and the project waits for another helper." },
      },
      {
        record: Metric, for: "the measure that shows whether the help worked", needed: false,
        missing: { go_on: "The project names the goal's figure without a measure, and the result says that nothing on record will show whether the help worked.", leaves: [] },
        good: { id: "packaging-recycled", name: "Packaging that can be recycled", information_need: "Test value: how much of our packaging can be recycled?", kind: "derived", attribute: "share by weight", unit: "percent", status: "active" },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { go_on: "It is not named, the same as when there is none.", leaves: [] } },
        changed: { go_on: "The help is the same however the figure is worked out. The project names the measure, and reads it as it then stands." },
        taken_back: { mark: "The project is marked, because the sign that it worked is gone." },
      },
    ],
    tries: [],
    left: [{ contents: [3, 5], why: "They wait for a record of a project's plan, with each session and its day, and the materials and who brings them." }],
  },
  "13.10.2.3": {
    leaves: "Each figure on the environment and on the people who work here has one reading for the period, with its source, so the statement can be put together from the records and set beside the year before.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each environment measure and period: energy, emissions, pollution, land, water or waste. Each year adds one, so last year's stands beside it and the comparison needs no field",
        fields: {
          id: { set: "the measure and the last day of the period" }, metric: { copied: "metric.id" }, unit: { copied: "metric.unit" }, definition_version: { copied: "metric.defined_on" },
          period_start: { set: "the first day of the period" }, as_of: { set: "the last day of the period" },
          value: { asked: "What does the bill or the meter say for the whole period?" },
          source: { asked: "Which bill, meter or note is that from?" },
          note: { asked: "Is any month missing or guessed? Here is last year's figure too: did anything change since then that moved it?" },
        },
        example: {
          id: "energy-used-2025-12-31", metric: "energy-used", unit: "kWh", definition_version: "2024-01-01", period_start: "2025-01-01", as_of: "2025-12-31", value: 8400,
          source: "Test value: twelve electricity bills", note: "Test value: the December bill is an estimate. A new heater came in May, and we used 700 kWh less than the year before",
        },
        closes: [4, 8],
      },
      {
        record: MetricReading, act: "create", one: "one reading of training hours for each person who works here, which also holds the other counts of the workforce for the period",
        fields: {
          id: { set: "the measure and the last day of the period" }, metric: { set: "training-hours-per-person, one of the measures 13.10.1.4 defines" },
          period_start: { set: "the first day of the period" }, as_of: { set: "the last day of the period" },
          value: { computed: ["training-record.hours", "training-record.completed_on", "people.people"], by: "the training hours of the period, added up and divided by the people who work here" },
          count: { computed: ["people.people"], by: "how many people work here" },
          components: { asked: "How many of you have a lasting contract and how many a short one, how many are women and how many men, and what is the lowest hourly pay? Leave out any figure that would show what one person earns." },
          source: { set: "the people and training records, and for contracts, gender and pay the person who answered" },
        },
        example: {
          id: "training-hours-per-person-2025-12-31", metric: "training-hours-per-person", period_start: "2025-01-01", as_of: "2025-12-31", value: 6, count: 3,
          components: [{ name: "Test value: people with a lasting contract", value: 2 }, { name: "Test value: people with a short contract", value: 1 }],
          source: "the people and training records, and for contracts, gender and pay the person who answered",
        },
        closes: [5],
      },
    ],
    reads: [
      {
        record: Metric, for: "each measure to be read, its unit and how it is worked out, which 13.10.1.4 defines", needed: true,
        missing: { wait: "It opens once 13.10.1.4 has defined the measures. A figure nobody has defined cannot be compared next year." },
        good: {
          id: "energy-used", name: "Energy used", information_need: "Test value: do we use less energy than last year?", kind: "base", attribute: "energy bought in a year", unit: "kWh", defined_on: "2024-01-01",
          target: { value: 8000, direction: "down" }, status: "active",
        },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { wait: "Nothing is read under it. It opens for the measure that takes its place." } },
        changed: { propose_again: "The period is read again by the new definition when the bills are still there. Otherwise the statement says that the two years cannot be compared." },
        taken_back: { mark: "Its readings are marked, and are left out of the next statement until a person says otherwise." },
      },
      {
        record: People, for: "how many people work here", needed: true,
        missing: { wait: "It opens once the people of the business are on record. The founder counts as one." },
        good: testPeople,
        poor: { when: "nobody knows who works here", like: { mode: null }, then: { ask: "Who worked here during the period, and are they all on the list?" } },
        changed: { go_on: "The reading says who was there in that period. Someone who joins later is counted in the next one." },
        taken_back: { mark: "The workforce reading is marked, because it counted someone who was never there." },
      },
      {
        record: TrainingRecord, for: "the hours of training held in the period", needed: false,
        missing: { go_on: "The hours are shown as zero, and the result says that no training is on record, which is not the same as none held.", leaves: [] },
        good: { id: "test-training", person: "test-buyer", title: "Test training: which packaging can be recycled", verb: "completed", completed_on: "2025-02-10", hours: 6 },
        poor: { when: "it lies outside the period", like: { completed_on: "2024-02-10" }, then: { go_on: "Its hours are not counted, since they belong to another period.", leaves: [] } },
        changed: { mark: "The workforce reading is marked when the hours it added up have moved." },
        taken_back: { mark: "The workforce reading is marked, since it counts hours that were not held." },
      },
      {
        record: MetricReading, for: "last year's figure, which this year's is set beside", needed: false,
        missing: { go_on: "This is the first year. The figure stands alone, and the result says there is nothing to compare it with.", leaves: [] },
        good: { id: "energy-used-2024-12-31", metric: "energy-used", period_start: "2024-01-01", as_of: "2024-12-31", value: 9100, unit: "kWh", definition_version: "2024-01-01", scenario: "actual" },
        poor: { when: "it was worked out by an older definition", like: { definition_version: "2023-01-01" }, then: { go_on: "The two are not set side by side, and the note says why.", leaves: [] } },
        changed: { go_on: "A reading is never edited. Where last year's was corrected by a new one, the comparison uses that." },
        taken_back: { mark: "The comparison is marked. This year's figure does not rest on last year's." },
      },
    ],
    tries: [],
    left: [
      { contents: [1], why: "The record of what was sent has no field yet for the standard followed, who is covered and what was left out." },
      { contents: [2], why: "The legal form, trade and country already stand in the business's own record, which only the founder changes. The statement shows them from there." },
      { contents: [3], why: "It waits for a record of each sustainability subject that holds the policies, practices and planned work on it." },
      { contents: [6], why: "It waits for a record of injuries and incidents, from which accidents and deaths are counted." },
      { contents: [7], why: "Each letter from a court or regulator is filed by risk and compliance on the day it comes. The statement counts those of the period and nothing is asked for." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
