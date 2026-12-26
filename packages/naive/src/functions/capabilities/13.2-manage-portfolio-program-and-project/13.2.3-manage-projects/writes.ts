// What the silent activities of 13.2.3 "Manage projects" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Budget } from "../../../../records/types/budget.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.2.3.2": {
    leaves: "One decision says how the project will be worked on and why, the project itself says which stages and checks that means, and where the way does not fit the work or the people, a risk or training is asked for.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each project",
        only_when: "the project does not name a way of working yet. A project that improves a process has one from 13.1.5.2, which 13.1.5.3 put on it",
        fields: {
          id: { set: "how we work on, and the project" },
          question: { written: ["project.name", "project.purpose", "project.ends"], saying: "how to work on this project, naming what it is for and the date it must be done" },
          candidates: {
            written: ["project.ends", "project.deliverables", "requirement.statement", "requirement.status", "skill.held_by"],
            saying: "two or three ways, such as planning it all before starting, planning two weeks at a time, or making a small version first, with the case for and against each one for this project",
          },
          answer: { asked: "Which way do you want to work?" },
          reasons: { asked: "Can the date move? Do you know yet exactly what it must do? How many hours a week can you give it? And why this way?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-we-work-on-test-website", question: "How do we work on the website, which has to be up by March 1 so that clients can find us?",
          candidates: [
            { id: "plan-it-all", label: "Plan it all before starting", why: "For: the date is fixed. Against: we do not know yet what clients look for.", proposed_by: { kind: "agent" } },
            { id: "two-weeks-at-a-time", label: "Plan two weeks at a time", why: "For: we can change course after each round. Against: someone has to look at the result every two weeks.", proposed_by: { kind: "agent" } },
          ],
          answer: "two-weeks-at-a-time",
          reasons: [{ claim: "Test value: the date cannot move, but what is on the pages can", kind: "context" }, { claim: "Test value: the founder can give two hours a week", kind: "context" }, { claim: "Test value: we would sooner show five good pages than twenty half done", kind: "for" }],
          decided_by: "test-founder", decided_at: "2025-11-10", status: "decided",
        },
        closes: [1, 2, 5],
      },
      {
        record: Project, act: "modify", one: "the project the decision is about. Only its way of working is filled in",
        fields: { method: { asked: "Working this way, what are the stages, what do you look at before going on to the next, and which papers can you do without?" } },
        example: {
          method: "Test value: rounds of two weeks. At the end of each we look at the pages together and pick the next ones. No written plan beyond the list of pages, and no report.",
        },
        closes: [6],
      },
      asks({
        from: "13.2.3.2", wants: Risk, closes: [3], only_when: "the way chosen and the project do not suit each other in some point",
        drawn: ["project.name", "project.ends", "requirement.statement"], basis: ["project/test-website", "requirement/test-prices-in-one-place"],
        saying: "where the way of working and the project do not suit each other, what could come of it, and what would be done about it",
        about: "Test value: working two weeks at a time can leave the page with the prices until last. Do that page in the first round.",
      }),
      asks({
        from: "13.2.3.2", wants: TrainingPlan, closes: [4], only_when: "someone on the project has not worked this way before",
        drawn: ["project.name", "project.starts", "skill.held_by"], basis: ["project/test-website", "skill/test-running-short-rounds"],
        saying: "what the people on the project must learn before it starts so that they can work this way, and who has done it before",
        about: "Test value: the helper has run work in short rounds before and the founder has not. The helper shows the founder in one afternoon before November 17.",
      }),
    ],
    reads: [
      {
        record: Project, for: "what is to be made, by when, and who runs it", needed: true,
        missing: { wait: "The way of working depends on the project. It opens once 13.2.3.1 has set one up." },
        good: { id: "test-website", name: "Test value: website", purpose: "Test value: clients can find us", sponsor: "test-founder", status: "proposed", starts: "2025-11-17", ends: "2026-03-01", deliverables: ["A website with twelve pages"] },
        poor: { when: "it does not say what it will make", like: { deliverables: [] }, then: { ask: "What will exist when this project is finished?" } },
        changed: { mark: "A date brought forward or a larger result marks the choice, since the way was picked for the old size. A new name or person does not." },
        taken_back: { mark: "The choice is marked, and the training asked for is marked so that nobody sits through it for nothing." },
      },
      {
        record: Requirement, for: "how firmly it is known what the result must do", needed: false,
        missing: { go_on: "Nothing is fixed yet, which speaks for short rounds, and the case for each way says so.", leaves: [] },
        good: { id: "test-prices-in-one-place", statement: "Test value: a client finds the price in under a minute", derives_from: ["test-goal"], status: "active", weight: 3 },
        poor: { when: "it is so vague that nobody could say whether it is met", like: { statement: "Test value: it should be good" }, then: { go_on: "What is wanted is still being found out. That counts for short rounds and against planning it all at the start.", leaves: [] } },
        changed: { mark: "One change marks nothing under a way that expects change. Under a plan made all at once, the choice is marked." },
        taken_back: { go_on: "One thing less to do rarely changes how the work is best done. The next look at the project will show it." },
      },
      {
        record: Skill, for: "whether anyone has worked in one of these ways before", needed: false,
        missing: { go_on: "The training request says that nobody is known to have done it.", leaves: [] },
        good: { id: "test-running-short-rounds", name: "Test value: running work in short rounds", status: "active", held_by: [{ person: "test-helper", level: 2 }] },
        poor: { when: "nobody has it", like: { held_by: [] }, then: { go_on: "That way stays on offer, with the time to learn it counted against it.", leaves: [] } },
        changed: { go_on: "The person who learned it is taken off the training request. The choice stays." },
        taken_back: { mark: "The training request is marked, since somebody thought to know how to do it may not." },
      },
    ],
    tries: [],
    left: [{ contents: [7], why: "A decision has no field yet for the day it is looked at again. The day a result is due is not the same thing." }],
  },
  "13.2.3.5": {
    leaves: "The project carries today's expected cost, the dates it has met and its open problems, and one reading for each measure says how far off it is. When it is off course, a person has said whether it goes on, changes or stops.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each of the project's measures at each review: how late, how far over its cost, how much of the result is done and how good it is",
        fields: {
          id: { set: "the measure, the project and the day" },
          metric: { copied: "metric.id" },
          entity: { copied: "project.id" },
          as_of: { set: "the day of the review" },
          period_start: { computed: ["metric-reading.as_of", "project.starts"], by: "the day after the last reading, or the day the project started when there is none" },
          value: { computed: ["project.milestones", "project.cost_to_date", "project.budget", "project.acceptance"], by: "the rule in metric.measurement_function, such as the days between when the oldest date not met was due and today" },
          source: { set: "the project record" },
          inputs: { computed: ["project.id"], by: "the project, with the version read" },
        },
        example: {
          id: "test-days-late-test-website-2026-01-02", metric: "test-days-late", entity: "test-website", as_of: "2026-01-02", period_start: "2025-12-03", value: 18, source: "the project record",
          inputs: [{ route: "capabilities/projects/test-website", version: "3" }],
        },
        closes: [1],
      },
      {
        record: Project, act: "modify", one: "the project reviewed. What was agreed at the start stays readable in its earlier version",
        fields: {
          forecast_cost: { asked: "With what you know today, what will the whole project have cost when it is finished?" },
          milestones: { asked: "Which of these dates were met, and on which day?" },
          issues: { asked: "What is holding it up, who is dealing with each of these, by when, and which are settled?" },
        },
        example: {
          forecast_cost: { value: 2600, currency: "USD" },
          milestones: [{ id: "design-chosen", name: "Design chosen", due: "2025-12-01", met: "2025-12-03" }, { id: "pages-written", name: "Pages written", due: "2025-12-15" }],
          issues: [{ id: "no-photos", what: "There are no photos to use", urgency: "medium", owner: "test-helper", due: "2026-01-10" }],
        },
        closes: [2, 4, 6],
      },
      {
        record: DecisionRecord, act: "create", one: "one decision for each review that finds the project off course",
        only_when: "the project is later, dearer or smaller than was agreed, by more than its measures allow",
        fields: {
          id: { set: "the project and the day of the review" },
          question: { written: ["project.name", "project.ends", "project.budget", "project.cost_to_date", "metric-reading.value"], saying: "whether the project goes on as agreed, with how late and how far over it is, and whether that has grown since the last review" },
          options: { written: ["project.deliverables", "project.milestones", "project.issues"], saying: "more time, more money, a smaller result, or stopping, each with what it means for this project" },
          answer: { asked: "What do you agree to: a later date, more money, less to deliver, or stopping?" },
          reasons: { asked: "Why is that better than the other three?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "test-website-review-2026-01-02", question: "The website is 18 days late, up from one day a month ago, and may cost 600 USD more than the 2,000 agreed. Does it go on?",
          options: ["Finish on March 1 with five pages in place of twelve", "Keep all twelve pages and finish on April 15", "Stop, and use a page on a directory site"],
          answer: "Finish on March 1 with five pages in place of twelve", reasons: [{ claim: "Test value: clients ask for the address now, and nobody has asked for the other seven pages", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [7],
      },
      asks({
        from: "13.2.3.5", wants: Risk, closes: [5], only_when: "something new could make the project fail, or a risk on record has become more likely",
        drawn: ["project.issues", "project.dependencies", "project.ends"], basis: ["project/test-website"],
        saying: "what could still make the project fail between now and its end, how likely that has become, and what is being done",
        about: "Test value: the photos may not come at all. It is more likely than a month ago. We have asked a second person.",
      }),
      asks({
        from: "13.2.3.5", wants: CorrectiveAction, closes: [8], only_when: "the project is off course and goes on",
        drawn: ["project.milestones", "project.issues", "project.manager", "metric.decision_criteria"], basis: ["project/test-website", "metric/test-days-late"],
        saying: "the steps that bring the project back to its dates, each with one person and a day",
        about: "Test value: the helper takes the photos by January 10, and the founder writes the last two of the five pages by January 17.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the dates, the money and the result agreed, and how far it has come", needed: true,
        missing: { wait: "There is nothing to review. It opens once a project is running." },
        good: {
          id: "test-website", name: "Test value: website", purpose: "Test value: clients can find us", sponsor: "test-founder", manager: "test-operations", status: "active", starts: "2025-11-17", ends: "2026-03-01", deliverables: ["A website with twelve pages"],
          milestones: [{ id: "design-chosen", name: "Design chosen", due: "2025-12-01" }, { id: "pages-written", name: "Pages written", due: "2025-12-15" }], budget: { value: 2000, currency: "USD" }, cost_to_date: { value: 1500, currency: "USD" },
        },
        poor: { when: "it has not been started", like: { status: "proposed" }, then: { wait: "A project nobody has said yes to cannot be late. It opens when the project is active." } },
        changed: { propose_again: "Dates or money that a person has agreed to change are what the next reading is held against. Readings already taken keep the dates of their day." },
        taken_back: { mark: "Its readings are marked, so they do not count among the business's projects." },
      },
      {
        record: Metric, for: "what is measured on the project, and how far off is too far", needed: true,
        missing: { ask: "How many days late, or how much over its cost, may this project be before you want to be told?" },
        good: {
          id: "test-days-late", name: "Test value: days late", information_need: "How far behind its dates is the project?", kind: "indicator", entity: "project", attribute: "days past the oldest date not met", unit: "days",
          target: { value: 0, direction: "down" }, bands: { warning: 7, breach: 14 }, decision_criteria: "Two weeks late brings the project back for a decision", status: "active",
        },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { ask: "This is no longer measured. What should this project be judged on now?" } },
        changed: { propose_again: "The next review uses the new limits. A project they now call late is put to the person at that review." },
        taken_back: { mark: "The readings under it are marked, because there is nothing left to judge them by." },
      },
      {
        record: MetricReading, for: "how far off the project was at earlier reviews, which shows whether it is catching up or falling behind", needed: false,
        missing: { go_on: "This is the first review. The reading runs from the day the project started, and nothing is said about which way it is going.", leaves: [] },
        good: { id: "test-days-late-test-website-2025-12-02", metric: "test-days-late", entity: "test-website", as_of: "2025-12-02", period_start: "2025-11-17", value: 1, scenario: "actual" },
        poor: { when: "it was a forecast and not taken at a review", like: { scenario: "forecast" }, then: { go_on: "It is left out, since the project is compared with where it was and not with where someone thought it would be.", leaves: [] } },
        changed: { go_on: "A reading is never edited. A second one for the same day is read in its place at the next review." },
        taken_back: { mark: "A decision that said the project was getting worse or better because of it is marked." },
      },
      {
        record: Budget, for: "whether there is money to give when the project needs more", needed: false,
        missing: { go_on: "More money is still offered as an option, with a note that nobody knows whether it is there.", leaves: [] },
        good: {
          id: "test-2026", title: "Test 2026", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 20000, as_of: "2026-01-01", source: "money/_summary" },
          lines: [{ category: "projects", period: "2026-02", kind: "spend", amount: 1000, source: "assumption: test value" }],
        },
        poor: { when: "it is over", like: { start: "2025-01", end: "2025-12" }, then: { go_on: "The same as when there is none, since last year's money is spent.", leaves: [] } },
        changed: { mark: "If the money agreed for this project is no longer there, the decision that gave it is marked." },
        taken_back: { mark: "A decision that gave the project more money is marked." },
      },
    ],
    tries: [],
    left: [{ contents: [3], why: "It waits for a record of how something performed over a period (performance-assessment), which does not exist yet: why the project moved, and what that does to it and its program." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
