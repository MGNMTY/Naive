// What the silent activities of 13.2.3 "Manage projects" are to write.
// Agreed by a person (../../specified.ts). ./program.ts does what it says.

import { Budget } from "../../../../records/types/budget.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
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
        only_when: "the project names no way of working yet. A project that improves a process has one from 13.1.5.2, which 13.1.5.3 put on it", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "how we work on, and the project" },
          question: { written: ["project.name", "project.purpose", "project.ends"], saying: "how to work on this project, naming what it is for and the date it must be done" },
          candidates: {
            written: ["project.ends", "project.deliverables", "requirement.statement", "requirement.verified_by", "skill.held_by"],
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
            { id: "plan-it-all", label: "Plan it all before starting", why: "For: the date is fixed, and we know that a client must find the price fast. Against: we do not know yet what else clients look for.", proposed_by: { kind: "agent" } },
            { id: "two-weeks-at-a-time", label: "Plan two weeks at a time", why: "For: we can change course after each round. Against: someone has to look at the result every two weeks.", proposed_by: { kind: "agent" } },
          ],
          answer: "two-weeks-at-a-time",
          reasons: [{ claim: "Test value: the date cannot move, but what is on the pages can", kind: "context" }, { claim: "Test value: the founder can give two hours a week", kind: "context" }, { claim: "Test value: we would sooner show five good pages than twenty half done", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [1, 2, 5],
      },
      {
        record: Project, act: "modify", one: "the project, each time. Only its way of working is filled in, and one that was only named is said in full",
        fields: { method: { asked: "Working this way, what are the stages, what do you look at before going on to the next, and which papers can you do without?" } },
        example: {
          method: "Test value: rounds of two weeks. At the end of each we look at the pages together and pick the next ones. No written plan beyond the list of pages, and no report.",
        },
        closes: [6],
      },
      asks({
        from: "13.2.3.2", wants: Risk, subject: "day-fixed-and-work-not", of: { field: "project.id", id: "test-website" }, closes: [3], only_when: "the project has a day it must end, and no requirement that a check can settle says what it must do", due: { in_order: false, by: "rule" },
        drawn: ["project.name", "project.ends", "requirement.statement", "requirement.verified_by"], basis: ["project/test-website"],
        saying: "that the day is fixed and what must be done by then is not, which no way of working suits, what could come of it, and what would be done about it",
        about: "Test value: the website must be up by March 1, and nothing on record says what it must do. It may be finished on time and miss what clients need. Agree on that in the first two weeks.",
      }),
      asks({
        from: "13.2.3.2", wants: TrainingPlan, subject: "way-of-working", of: { field: "project.id", id: "test-website" }, closes: [4], only_when: "the sponsor or the manager of the project is not among the people who hold a skill that is a way of working, which is one of the kind attitude", due: { in_order: true, by: "rule" },
        drawn: ["project.name", "project.starts", "project.sponsor", "project.manager", "skill.held_by"], basis: ["project/test-website", "skill/test-running-short-rounds"],
        saying: "what the people on the project must learn before it starts so that they can work this way, and who has done it before",
        about: "Test value: the helper has run work in short rounds before and the founder has not. The helper shows the founder in one afternoon before January 19.",
      }),
    ],
    reads: [
      {
        record: Project, for: "what is to be made, by when, and who runs it", needed: true,
        missing: { wait: "The way of working depends on the project. It opens once 13.2.3.1 has set one up." },
        good: { id: "test-website", name: "Test value: website", purpose: "Test value: clients can find us", sponsor: "test-founder", manager: "test-helper", status: "proposed", starts: "2026-01-19", ends: "2026-03-01", deliverables: ["A website with twelve pages"] },
        poor: { when: "it does not say what it will make", like: { deliverables: [] }, then: { ask: "What will exist when this project is finished?" } },
        changed: { mark: "A date brought forward or a larger result marks the choice, since the way was picked for the old size. A new name or person does not." },
        taken_back: { mark: "The choice is marked, and the training asked for is marked so that nobody sits through it for nothing." },
      },
      {
        record: Requirement, for: "what the result must do, and whether a check can settle that it does", needed: false,
        missing: { go_on: "Nothing is fixed yet, which speaks for short rounds, and the case for each way says so.", leaves: [
          { write: 0, is: { candidates: [
            { id: "plan-it-all", label: "Plan it all before starting", why: "For: the date is fixed. Against: nothing on record says what the website must do, so there is little to plan from.", proposed_by: { kind: "agent" } },
            { id: "two-weeks-at-a-time", label: "Plan two weeks at a time", why: "For: we can find out what clients need as we go. Against: someone has to look at the result every two weeks.", proposed_by: { kind: "agent" } },
          ] } },
          { write: 2, is: {} },
        ] },
        good: { id: "test-prices-in-one-place", statement: "Test value: a client finds the price in under a minute", derives_from: ["test-goal"], status: "active", verified_by: { kind: "check", ref: "Test value: five clients are timed" } },
        poor: { when: "no check can settle it, only what a person thinks of it", like: { verified_by: { kind: "person", ref: "test-founder" } }, then: { go_on: "What is wanted is still being found out. That counts for short rounds and against planning it all at the start.", leaves: [
          { write: 0, is: { candidates: [
            { id: "plan-it-all", label: "Plan it all before starting", why: "For: the date is fixed. Against: whether a client finds the price fast is so far a matter of opinion, and what is wanted may still change.", proposed_by: { kind: "agent" } },
            { id: "two-weeks-at-a-time", label: "Plan two weeks at a time", why: "For: we can find out what clients need as we go. Against: someone has to look at the result every two weeks.", proposed_by: { kind: "agent" } },
          ] } },
          { write: 2, is: { about: "Test value: the website must be up by March 1. That a client finds the price in under a minute is the only thing asked of it, and only the opinion of the founder says whether it does. It may be finished on time and miss what clients need. Agree on that in the first two weeks.", basis: ["project/test-website", "requirement/test-prices-in-one-place"] } },
        ] } },
        changed: { mark: "One change marks nothing under a way that expects change. Under a plan made all at once, the choice is marked." },
        taken_back: { go_on: "One thing less to do rarely changes how the work is best done. The next look at the project will show it." },
      },
      {
        record: Skill, for: "whether anyone has worked in one of these ways before", needed: false,
        missing: { go_on: "The training request says that nobody is known to have done it.", leaves: [{ write: 3, is: { about: "Test value: nobody is known to have run work in short rounds. The founder and the helper learn it together in one afternoon before January 19.", basis: ["project/test-website"] } }] },
        good: { id: "test-running-short-rounds", name: "Test value: running work in short rounds", kind: "attitude", status: "active", held_by: [{ person: "test-helper", level: 2 }] },
        poor: { when: "nobody has it", like: { held_by: [] }, then: { go_on: "That way stays on offer, with the time to learn it counted against it.", leaves: [
          { write: 0, is: { candidates: [
            { id: "plan-it-all", label: "Plan it all before starting", why: "For: the date is fixed, and we know that a client must find the price fast. Against: we do not know yet what else clients look for.", proposed_by: { kind: "agent" } },
            { id: "two-weeks-at-a-time", label: "Plan two weeks at a time", why: "For: we can change course after each round. Against: someone has to look at the result every two weeks. Nobody here has done it, so the first round goes to learning it.", proposed_by: { kind: "agent" } },
          ] } },
          { write: 3, is: { about: "Test value: nobody holds the skill of running work in short rounds. The founder and the helper learn it together in one afternoon before January 19." } },
        ] } },
        changed: { go_on: "The person who learned it is taken off the training request. The choice stays." },
        taken_back: { mark: "The training request is marked, since somebody thought to know how to do it may not." },
      },
    ],
    tries: [
      {
        when: "the project already names a way of working", reads: { project: { method: "Test value: rounds of two weeks" } },
        leaves: [{ write: 0, not_written: true }],
      },
      {
        when: "both people on the project have worked this way before", reads: { skill: { held_by: [{ person: "test-helper", level: 2 }, { person: "test-founder", level: 1 }] } },
        leaves: [{ write: 3, not_written: true }],
      },
      {
        when: "it is another project", reads: { project: { id: "test-second-website" } },
        leaves: [{ write: 0, is: { id: "how-we-work-on-test-second-website" } }, { write: 3, is: { id: "wants-training-plan--training-plan--way-of-working-test-second-website", basis: ["project/test-second-website", "skill/test-running-short-rounds"] } }],
      },
      {
        when: "it is another project, and only the opinion of a person settles what it must do", reads: { project: { id: "test-third-website" }, requirement: { verified_by: { kind: "person", ref: "test-helper" } } },
        leaves: [
          { write: 0, is: { id: "how-we-work-on-test-third-website" } }, { write: 2, is: { id: "wants-risk--risk--day-fixed-and-work-not-test-third-website", basis: ["project/test-third-website", "requirement/test-prices-in-one-place"] } },
          { write: 3, is: { id: "wants-training-plan--training-plan--way-of-working-test-third-website", basis: ["project/test-third-website", "skill/test-running-short-rounds"] } },
        ],
      },
    ],
    left: [{ contents: [7], why: "A decision has no field yet for the day it is looked at again. The day a result is due is not the same thing." }],
  },
  "13.2.3.5": {
    leaves: "The project carries today's expected cost, the dates it has met and its open problems, and one reading for each measure says how far off it is. When it is off course, one dated judgement says why and what that leads to, and when it is far off course, a person has said whether it goes on, changes or stops.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each of the project's measures at each review: how many dates were missed, how far over its budget it is, and how much of the result is not accepted yet",
        fields: {
          id: { set: "the measure, the project and the day" },
          metric: { copied: "metric.id" },
          entity: { copied: "project.id" },
          as_of: { set: "the day of the review" },
          period_start: { computed: ["metric-reading.as_of", "metric-reading.metric", "metric-reading.entity", "metric-reading.scenario", "project.starts"], by: "the day after the last reading taken of this measure on this project, or the day the project started when there is none. A forecast is not one" },
          value: {
            computed: ["metric.unit", "project.milestones", "project.cost_to_date", "project.budget", "project.acceptance"],
            by: "the unit of the measure says which. In dates: how many dates have passed and were not met by the day they were due. In a currency: the cost to date less the budget, and 0 when it is not over. In percent: the tests of the result that nobody has accepted yet, out of all its tests",
          },
          source: { set: "the project record" },
          inputs: { computed: ["project.id"], by: "the project, with the version read" },
        },
        example: {
          id: "test-dates-missed-test-website-2026-01-02", metric: "test-dates-missed", entity: "test-website", as_of: "2026-01-02", period_start: "2025-12-03", value: 2, source: "the project record",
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
          milestones: [{ id: "design-chosen", name: "Design chosen", due: "2025-12-01", met: "2025-12-03" }, { id: "pages-written", name: "Pages written", due: "2025-12-15" }, { id: "address-bought", name: "Address bought", due: "2026-01-20", met: "2025-12-30" }],
          issues: [{ id: "no-photos", what: "There are no photos to use", urgency: "medium", owner: "test-helper", due: "2026-01-10" }],
        },
        closes: [2, 4, 6],
      },
      {
        record: DecisionRecord, act: "create", one: "one decision for each review that finds the project off course",
        only_when: "the reading is above the point where its measure calls for a decision, which is metric.bands.breach", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "project-review, the project and the day of the review" },
          question: { written: ["project.name", "project.budget", "project.milestones", "metric-reading.value"], saying: "whether the project goes on as agreed, with how far off it is by the reading just taken, what it is now expected to cost beside its budget, and whether it has got worse since the last review" },
          options: { written: ["project.deliverables", "project.milestones", "project.ends", "budget.lines"], saying: "more time, more money, a smaller result, or stopping, each with what it means for this project, and for more money whether the budget has it" },
          answer: { asked: "What do you agree to: a later date, more money, less to deliver, or stopping?" },
          reasons: { asked: "Why is that better than the other three?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "project-review-test-website-2026-01-02", question: "The website has missed two of its dates, up from one a month ago, and may cost 600 USD more than the 2,000 agreed. Does it go on?",
          options: ["Finish on March 1 with five pages in place of twelve", "Keep all twelve pages and finish on April 15", "Pay 600 USD more and finish on March 1 with all twelve pages. The budget has 1,000 for projects in February", "Stop, and use a page on a directory site"],
          answer: "Finish on March 1 with five pages in place of twelve", reasons: [{ claim: "Test value: clients ask for the address now, and nobody has asked for the other seven pages", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [7],
      },
      asks({
        from: "13.2.3.5", wants: Risk, subject: "project-waits", of: { field: "project.id", id: "test-website" }, closes: [5], only_when: "the project waits on other work or an outside event, and that is not closed", due: { in_order: true, by: "rule" },
        drawn: ["project.issues", "project.dependencies", "project.ends"], basis: ["project/test-website"],
        saying: "what the project still waits on, what happens to it when that does not come, and what is being done",
        about: "Test value: the project waits on the photographer for photos of the work. If they do not come, it cannot end on March 1. Ask a second person.",
      }),
      asks({
        from: "13.2.3.5", wants: CorrectiveAction, subject: "project-off-course", of: { field: "project.id", id: "test-website" }, closes: [8], only_when: "the reading is above the point where its measure gives a warning, which is metric.bands.warning", due: { in_order: true, by: "rule" },
        drawn: ["project.milestones", "project.issues", "project.cost_to_date", "project.manager", "metric.name"], basis: ["project/test-website", "metric/test-dates-missed"],
        saying: "the steps that bring the project back to what was agreed, or that close it when a person stops it, each with one person and a day",
        about: "Test value: the helper takes the photos by January 10, and the founder writes the last two of the five pages by January 17.",
      }),
      {
        record: PerformanceAssessment, act: "create", one: "one judgement for each review that finds the project off course",
        only_when: "the reading is above the point where its measure gives a warning, which is metric.bands.warning", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "project-review, the project and the day of the review" }, subject: { copied: "project.name" }, record: { computed: ["project.id"], by: "the project, as project/ and its id" }, assessed_on: { set: "the day of the review" },
          causes: { written: ["project.issues", "project.milestones", "project.dependencies", "metric-reading.value"], saying: "why the project moved, each cause as a condition and never a person, with what shows it" },
          leads_to: { written: ["project.ends", "project.deliverables", "project.portfolio"], saying: "what follows if nothing changes, for the project and for the program it belongs to" },
          readings: { set: "the ids of the readings just taken that are above the warning of their measure" },
          judgement: { asked: "How well does this project keep to what was agreed: met, partly met, not met, or unclear?" }, assessed_by: { asked: "Who judged it?" },
        },
        example: {
          id: "project-review-test-website-2026-01-02", subject: "Test value: website", record: "project/test-website", assessed_on: "2026-01-02",
          causes: [{ cause: "Test value: there are no photos to use, so the pages cannot be finished", shown_by: "Test value: the open problem about photos, and the pages due on December 15" }],
          leads_to: "Test value: without photos the website is not up on March 1 with all twelve pages.", readings: ["test-dates-missed-test-website-2026-01-02"], judgement: "not-met", assessed_by: "test-founder",
        },
        closes: [3],
      },
    ],
    reads: [
      {
        record: Project, for: "the dates, the money and the result agreed, and how far it has come", needed: true,
        missing: { wait: "There is nothing to review. It opens once a project is running." },
        good: {
          id: "test-website", name: "Test value: website", purpose: "Test value: clients can find us", sponsor: "test-founder", manager: "test-operations", status: "active", starts: "2025-11-17", ends: "2026-03-01", deliverables: ["A website with twelve pages"],
          milestones: [{ id: "design-chosen", name: "Design chosen", due: "2025-12-01", met: "2025-12-03" }, { id: "pages-written", name: "Pages written", due: "2025-12-15" }, { id: "address-bought", name: "Address bought", due: "2026-01-20" }],
          budget: { value: 2000, currency: "USD" }, cost_to_date: { value: 1500, currency: "USD" },
          dependencies: [{ on: "Test value: the photographer", side: "waits-on", needs: "Test value: photos of the work" }],
        },
        poor: { when: "it has not been started", like: { status: "proposed" }, then: { wait: "A project nobody has said yes to cannot be late. It opens when the project is active." } },
        changed: { propose_again: "Dates or money that a person has agreed to change are what the next reading is held against. Readings already taken keep the dates of their day." },
        taken_back: { mark: "Its readings are marked, so they do not count among the business's projects." },
      },
      {
        record: Metric, for: "what is measured on the project, and how far off is too far", needed: true,
        missing: { ask: "How many dates may this project miss, or how much over its budget may it go, before you want to be told?" },
        good: {
          id: "test-dates-missed", name: "Test value: dates missed", information_need: "How far behind its dates is the project?", kind: "indicator", entity: "project", attribute: "dates not met by the day they were due", unit: "dates",
          target: { value: 0, direction: "down" }, bands: { warning: 0, breach: 1 }, decision_criteria: "More than one date missed brings the project back for a decision", status: "active",
        },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { ask: "This is no longer measured. What should this project be judged on now?" } },
        changed: { propose_again: "The next review uses the new limits. A project they now call late is put to the person at that review." },
        taken_back: { mark: "The readings under it are marked, because there is nothing left to judge them by." },
      },
      {
        record: MetricReading, for: "how far off the project was at earlier reviews, which shows whether it is catching up or falling behind", needed: false,
        missing: { go_on: "This is the first review. The reading runs from the day the project started, and nothing is said about which way it is going.", leaves: [{ write: 0, is: { period_start: "2025-11-17" } }, { write: 2, is: { question: "The website has missed two of its dates, and may cost 600 USD more than the 2,000 agreed. Does it go on?" } }] },
        good: { id: "test-dates-missed-test-website-2025-12-02", metric: "test-dates-missed", entity: "test-website", as_of: "2025-12-02", period_start: "2025-11-17", value: 1, scenario: "actual" },
        poor: { when: "it was a forecast and not taken at a review", like: { scenario: "forecast" }, then: { go_on: "It is left out, since the project is compared with where it was and not with where someone thought it would be. The review is then the first.", leaves: [{ write: 0, is: { period_start: "2025-11-17" } }, { write: 2, is: { question: "The website has missed two of its dates, and may cost 600 USD more than the 2,000 agreed. Does it go on?" } }] } },
        changed: { go_on: "A reading is never edited. A second one for the same day is read in its place at the next review." },
        taken_back: { mark: "A decision that said the project was getting worse or better because of it is marked." },
      },
      {
        record: Budget, for: "whether there is money to give when the project needs more", needed: false,
        missing: { go_on: "More money is still offered as an option, with a note that nobody knows whether it is there.", leaves: [{ write: 2, is: { options: ["Finish on March 1 with five pages in place of twelve", "Keep all twelve pages and finish on April 15", "Pay 600 USD more and finish on March 1 with all twelve pages. Nobody knows whether the money is there", "Stop, and use a page on a directory site"] } }] },
        good: {
          id: "test-2026", title: "Test 2026", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 20000, as_of: "2026-01-01", source: "money/_summary" },
          lines: [{ category: "projects", period: "2026-02", kind: "spend", amount: 1000, source: "assumption: test value" }],
        },
        poor: { when: "it is over", like: { start: "2025-01", end: "2025-12", lines: [{ category: "projects", period: "2025-02", kind: "spend", amount: 1000, source: "assumption: test value" }] }, then: { go_on: "The same as when there is none, since last year's money is spent.", leaves: [{ write: 2, is: { options: ["Finish on March 1 with five pages in place of twelve", "Keep all twelve pages and finish on April 15", "Pay 600 USD more and finish on March 1 with all twelve pages. Nobody knows whether the money is there", "Stop, and use a page on a directory site"] } }] } },
        changed: { mark: "If the money agreed for this project is no longer there, the decision that gave it is marked." },
        taken_back: { mark: "A decision that gave the project more money is marked." },
      },
    ],
    tries: [
      {
        when: "every date so far was met on its day and nothing is waited on any more, on another project",
        reads: { project: {
          id: "test-second-website", milestones: [{ id: "design-chosen", name: "Design chosen", due: "2025-12-01", met: "2025-12-01" }, { id: "address-bought", name: "Address bought", due: "2026-01-20" }],
          dependencies: [{ on: "Test value: the photographer", side: "waits-on", needs: "Test value: photos of the work", closed: "2025-12-20" }],
        } },
        leaves: [
          { write: 0, is: { id: "test-dates-missed-test-second-website-2026-01-02", entity: "test-second-website", period_start: "2025-11-17", value: 0, inputs: [{ route: "capabilities/projects/test-second-website", version: "3" }] } },
          { write: 1, is: { milestones: [{ id: "design-chosen", name: "Design chosen", due: "2025-12-01", met: "2025-12-01" }, { id: "address-bought", name: "Address bought", due: "2026-01-20", met: "2025-12-30" }] } },
          { write: 2, not_written: true }, { write: 3, not_written: true }, { write: 4, not_written: true }, { write: 5, not_written: true },
        ],
      },
      {
        when: "the measure is the cost, and it is another project, over its budget by more than the warning and less than what calls for a decision",
        reads: {
          project: { id: "test-booking-site", name: "Test value: booking site", cost_to_date: { value: 2250, currency: "USD" } },
          metric: { id: "test-over-budget", name: "Test value: over budget", information_need: "How far over its budget is the project?", attribute: "cost to date above the budget", unit: "USD", bands: { warning: 100, breach: 300 }, decision_criteria: "More than 300 over brings the project back for a decision" },
        },
        leaves: [
          { write: 0, is: { id: "test-over-budget-test-booking-site-2026-01-02", metric: "test-over-budget", entity: "test-booking-site", period_start: "2025-11-17", value: 250, inputs: [{ route: "capabilities/projects/test-booking-site", version: "3" }] } },
          { write: 2, not_written: true }, { write: 3, is: { id: "wants-risk--risk--project-waits-test-booking-site", basis: ["project/test-booking-site"] } },
          { write: 4, is: { id: "wants-corrective-action--corrective-action--project-off-course-test-booking-site", about: "Test value: the project has cost 250 USD more than its budget. The helper takes the photos by January 10 without a paid photographer, and the founder asks before anything else is bought.", basis: ["project/test-booking-site", "metric/test-over-budget"] } },
          { write: 5, is: { id: "project-review-test-booking-site-2026-01-02", subject: "Test value: booking site", record: "project/test-booking-site", readings: ["test-over-budget-test-booking-site-2026-01-02"], judgement: "partly-met" } },
        ],
      },
      {
        when: "the measure is how much of the result is not accepted yet, on another project",
        reads: {
          project: { id: "test-booking-page", acceptance: [{ test: "Test value: a client finds the price", accepted_by: "test-founder", accepted_on: "2025-12-20" }, { test: "Test value: a client can write to us", accepted_by: "test-founder" }] },
          metric: { id: "test-not-accepted", name: "Test value: not accepted yet", information_need: "How much of the result is not good enough yet?", attribute: "tests of the result not accepted", unit: "percent", bands: { warning: 60, breach: 80 }, decision_criteria: "More than 80 percent not accepted brings the project back for a decision" },
        },
        leaves: [
          { write: 0, is: { id: "test-not-accepted-test-booking-page-2026-01-02", metric: "test-not-accepted", entity: "test-booking-page", period_start: "2025-11-17", value: 50, inputs: [{ route: "capabilities/projects/test-booking-page", version: "3" }] } },
          { write: 2, not_written: true }, { write: 3, is: { id: "wants-risk--risk--project-waits-test-booking-page", basis: ["project/test-booking-page"] } }, { write: 4, not_written: true }, { write: 5, not_written: true },
        ],
      },
    ],
    left: [],
  },
};

export const unspecified: readonly Unspecified[] = [];
