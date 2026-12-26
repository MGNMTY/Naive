// What the silent activities of 13.7.3 "Evaluate performance" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.7.3.5": {
    leaves: "Each measure followed has one forecast of where it will stand next period if nothing changes, and when that day comes the real figure shows whether the movement was expected.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one forecast for each measure with enough real readings, for the next period",
        fields: {
          id: { set: "the measure, the word forecast and the day it is for" }, metric: { copied: "metric.id" }, scenario: { set: "forecast" },
          as_of: { computed: ["metric-reading.as_of", "metric.frequency"], by: "the last reading's day, moved on by one period" },
          value: { computed: ["metric-reading.value", "metric-reading.as_of"], by: "the last real reading plus the middle one of the changes from each reading to the next, so that one odd month does not bend it" },
          count: { computed: ["metric-reading.id"], by: "how many real readings the forecast rests on" },
          source: { set: "the readings before it" },
          note: { written: ["metric-reading.value", "metric-reading.note", "metric.target.value", "metric.target.direction"], saying: "which way the figure is going, whether that is the wanted way, and that the forecast takes for granted that nothing changes" },
          inputs: { computed: ["metric-reading.id"], by: "each reading used, with the version read" },
        },
        example: {
          id: "test-late-parcels-forecast-2026-01-31", metric: "test-late-parcels", scenario: "forecast", as_of: "2026-01-31", value: 11, count: 4, source: "the readings before it",
          note: "Test value: it has gone up by about 1 each month, and lower is better. It will miss the target of 5 if nothing changes.", inputs: [{ route: "capabilities/metric-readings/test-late-parcels-2025-12-31", version: "1" }],
        },
        closes: [6, 8],
      },
    ],
    reads: [
      {
        record: MetricReading, for: "the real figures so far, in order of their days", needed: true,
        missing: { wait: "There is no movement to see yet. It opens once a measure has three real readings, since two only make a line." },
        good: { id: "test-late-parcels-2025-12-31", metric: "test-late-parcels", as_of: "2025-12-31", value: 10, unit: "percent", count: 100, scenario: "actual", note: "Test value: a holiday month" },
        poor: { when: "it is itself a forecast", like: { scenario: "forecast" }, then: { wait: "A forecast drawn from forecasts would only repeat itself. It opens once the real figure is in." } },
        changed: { propose_again: "A new real reading gives a new forecast for the period after it. The old forecast is kept, because it says what was expected." },
        taken_back: { mark: "The forecast is marked, and is worked out again from the readings that are left if there are still three." },
      },
      {
        record: Metric, for: "how often it is read, which way is better and the figure to reach", needed: true,
        missing: { wait: "Without the measure nobody knows whether up is good or bad. It opens once 13.7.3.1 has written it." },
        good: { id: "test-late-parcels", status: "active", name: "Test late parcels", information_need: "Test value", kind: "derived", attribute: "arrived late", unit: "percent", frequency: "monthly", target: { value: 5, direction: "down" } },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { wait: "No figure will come to set beside the forecast. It opens for a measure still in use." } },
        changed: { mark: "When it is counted in a new way, the forecast is marked, since the next figure cannot be set beside it. A new target changes only its note." },
        taken_back: { mark: "The forecast is marked and nothing is compared with it." },
      },
    ],
    tries: [],
    left: [
      { contents: [1, 2, 3], why: "They stand already and are read here. 13.7.3.1 writes the measure with its target, and 13.7.3.3 and 13.7.3.4 write the readings." },
      { contents: [4], why: "It is worked out from the readings and the target's direction whenever it is shown. The forecast's note says it in words for that one day." },
      { contents: [5, 7], why: "They wait for performance-assessment, which holds what drives a figure and where it leads. A forecast says where a figure is going and never why." },
    ],
  },
  "13.7.3.6": {
    leaves: "Each measure that missed its target has one open question about the gap, with both figures in it, what the people there say stood in the way, and what the figures cannot show.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one open question for each measure that missed its target. 13.7.3.8 answers the same record. It closes no content, because what stood in the way has no record of its own yet, but without it nobody would write down why the target was missed",
        fields: {
          id: { set: "the measure and the day of the reading that missed" },
          question: { written: ["metric.name", "metric.target.value", "metric-reading.value", "metric-reading.as_of", "benchmark-comparison.median"], saying: "what to do about this gap, with the result, the target and, when there is one, the figure of businesses like this one" },
          reasons: { asked: "What stood in the way, and how do you know? If something was already being done about it, did it help?" },
          note: { written: ["metric-reading.count", "metric-reading.note", "metric.limitations", "corrective-action.title", "corrective-action.status"], saying: "what the figures cannot show, such as too few cases, and which fix was already under way" },
          status: { set: "open" },
        },
        example: {
          id: "test-late-parcels-2025-12-31", question: "10 in 100 parcels were late in December, and we want no more than 5. What do we do about it?",
          reasons: [{ claim: "Test value: eight of the ten late parcels were handed over after three in the afternoon", kind: "context" }],
          note: "Test value: December was a holiday month, so one month proves little. A talk with the carrier about an earlier pick-up is under way.", status: "open",
        },
        closes: [],
      },
    ],
    reads: [
      {
        record: Metric, for: "the figure that was wanted, and what the measure cannot show", needed: true,
        missing: { wait: "Without a target nothing was missed. It opens once 13.7.3.1 has written the measure." },
        good: { id: "test-late-parcels", status: "active", name: "Test late parcels", information_need: "Test value", kind: "derived", attribute: "arrived late", unit: "percent", target: { value: 5, direction: "down" }, limitations: ["Test value: it does not show how late a parcel was"] },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { wait: "Nobody steers by it any more. It opens for a measure still in use." } },
        changed: { mark: "The question is marked when the new target would have been met." },
        taken_back: { mark: "The question is marked, since nothing says any longer what was wanted." },
      },
      {
        record: MetricReading, for: "the result, how many cases it rests on and what was odd about the period", needed: true,
        missing: { wait: "Nobody knows yet whether the target was missed. It opens once 13.7.3.4 has written the reading." },
        good: { id: "test-late-parcels-2025-12-31", metric: "test-late-parcels", as_of: "2025-12-31", value: 10, unit: "percent", count: 100, scenario: "actual", note: "Test value: a holiday month" },
        poor: { when: "the target was reached", like: { value: 4 }, then: { wait: "There is no gap to look into. It opens at the next reading that misses." } },
        changed: { go_on: "A reading is never edited. The next one that misses opens a question of its own, and names this one." },
        taken_back: { mark: "The question is marked at once, since there may have been no miss." },
      },
      {
        record: BenchmarkComparison, for: "whether businesses like this one miss it too", needed: false,
        missing: { go_on: "The question sets the result beside the target alone, and the result says that it was compared with nobody.", leaves: [] },
        good: { id: "test-late-parcels-2025-12-30", metric: "test-late-parcels", as_of: "2025-12-30", our_value: 10, unit: "percent", median: 7, comparable: true },
        poor: { when: "the two figures do not count the same thing", like: { comparable: false }, then: { go_on: "The other figure is left out of the question.", leaves: [] } },
        changed: { go_on: "A comparison is dated and never edited. A newer one is read at the next miss." },
        taken_back: { mark: "The question is marked when it named that figure. The gap to the target is still there." },
      },
      {
        record: CorrectiveAction, for: "what was already being done about it, so a person can say whether it helps", needed: false,
        missing: { go_on: "The note says that nothing was under way.", leaves: [] },
        good: { id: "test-carrier-talk", title: "Test talk with the carrier", owner: "test-founder", status: "active", steps: [{ id: "call", step: "Ask for an earlier pick-up", owner: "test-founder", due: "2026-01-09" }] },
        poor: { when: "nobody has started on it", like: { status: "proposed" }, then: { go_on: "The note says it was planned and not begun, so the miss says nothing about whether it works.", leaves: [] } },
        changed: { mark: "The question is marked while it is still open, because the person may now say something else about whether the fix helps." },
        taken_back: { go_on: "The note says what was under way in that period, which is still true." },
      },
    ],
    tries: [],
    left: [
      { contents: [1, 2, 3, 7, 8], why: "They stand already and are read here. The measure and its target come from 13.7.3.1, the readings and how many cases they rest on from 13.7.3.4, and the comparison from 13.7.2.3. The trend is worked out from the readings whenever it is shown." },
      { contents: [4, 5, 6], why: "They wait for performance-assessment, which holds each cause and how it was found, what could be better, and whether a fix goes on, changes or stops. Until then the reasons hold them in a person's words." },
    ],
  },
  "13.7.3.7": {
    leaves: "Before the report is put together, each goal it speaks of, and each fix that has fallen behind, is brought up to date by the function that owns it. The report itself is built from the records.",
    writes: [
      asks({
        from: "13.7.3.7", wants: Goal, closes: [2], drawn: ["goal.statement", "goal.status", "goal.due", "metric-reading.value", "metric-reading.as_of"], basis: ["goal/test-come-back", "metric-reading/test-orders-again-2025-12-31"],
        saying: "for each goal the figures serve, where it now stands, and for each whose day has passed, that a person says whether it was met or missed",
        about: "Test value: the goal was due on December 31. 38 in 100 customers ordered again, and the aim was 40. Please say whether it was met or missed.",
      }),
      asks({
        from: "13.7.3.7", wants: CorrectiveAction, only_when: "a fix agreed before is past its day, or nobody has said how far it is", closes: [7], drawn: ["corrective-action.title", "corrective-action.status", "corrective-action.steps", "corrective-action.target_date"], basis: ["corrective-action/test-earlier-hand-over"],
        saying: "for each fix agreed before, how far it is and the day it will be finished",
        about: "Test value: the earlier hand-over was to be in use by December 15 and is not marked as done. Is it, and if not, by when?",
      }),
    ],
    reads: [
      {
        record: MetricReading, for: "the result of each key measure in the period, and the forecast for the next one", needed: true,
        missing: { wait: "There is nothing to report. It opens once 13.7.3.4 has worked out a figure for the period." },
        good: { id: "test-orders-again-2025-12-31", metric: "test-orders-again", as_of: "2025-12-31", period_start: "2025-10-01", value: 38, unit: "percent", count: 90, scenario: "actual" },
        poor: { when: "it rests on too few cases to say much", like: { count: 3 }, then: { go_on: "The figure is reported with its count beside it, and is not called a rise or a fall.", leaves: [] } },
        changed: { go_on: "A report shows its period as it was known on its day. A reading added since goes into the next one." },
        taken_back: { mark: "The report is marked, and its readers are told which figure was wrong." },
      },
      {
        record: Goal, for: "what each figure was meant to help reach, and by what day", needed: true,
        missing: { ask: "Which goal should this report be about? Figures with no goal tell a reader nothing." },
        good: { id: "test-come-back", statement: "Test value: 4 in 10 customers order again", kind: "venture", status: "active", due: "2025-12-31" },
        poor: { when: "the goal was only an idea in this period", like: { status: "proposed" }, then: { go_on: "The figures are shown under it, and the report says nobody had agreed to it yet.", leaves: [] } },
        changed: { mark: "A report not yet sent out is marked. One that was sent says which goal it was held against." },
        taken_back: { go_on: "The report says what was aimed for at the time, which is still true." },
      },
      {
        record: Metric, for: "the target each result is set beside, and what the measure cannot show", needed: true,
        missing: { wait: "A result with no target cannot be called good or bad. It opens once the measure is on record." },
        good: { id: "test-orders-again", status: "active", name: "Test orders again", information_need: "Test value: do customers come back?", kind: "derived", attribute: "ordered twice", unit: "percent", target: { value: 40, direction: "up" }, limitations: ["Test value: it cannot show why they came back"] },
        poor: { when: "nobody has said what the measure cannot show", like: { limitations: [] }, then: { go_on: "It is reported, and the report says its limits were never written down.", leaves: [] } },
        changed: { mark: "When it counts something else from now on, the next report shows a break in the line, and this one is marked with the day." },
        taken_back: { mark: "The report is marked, since it held the business against a figure that was never agreed." },
      },
      {
        record: CorrectiveAction, for: "the fixes agreed before, how far each is and the day it was due", needed: false,
        missing: { go_on: "The report says that no fix is on record. Nothing is asked about one.", leaves: [] },
        good: { id: "test-earlier-hand-over", title: "Test earlier hand-over", owner: "test-packer", status: "active", target_date: "2025-12-15", steps: [{ id: "pack-early", step: "Pack before eleven", owner: "test-packer", due: "2025-12-10" }] },
        poor: { when: "nobody ever started on it", like: { status: "proposed" }, then: { go_on: "It is reported as not started, and its owner is asked whether it still will be.", leaves: [] } },
        changed: { go_on: "The report shows how it stood on the day it was made. What moved since is in the next one." },
        taken_back: { mark: "A report not yet sent out is marked, so that it does not promise a fix nobody will make." },
      },
      {
        record: Budget, for: "what was meant to be spent in the period", needed: false,
        missing: { go_on: "The report shows what was spent alone and says there was no budget to set it beside.", leaves: [] },
        good: { id: "test-2025-base", title: "Test budget", currency: "USD", scenario: "base", start: "2025-10", end: "2025-12", opening_cash: { amount: 5000, as_of: "2025-10-01", source: "Test value" }, lines: [{ category: "delivery", period: "2025-12", kind: "spend", amount: 400, source: "Test value" }] },
        poor: { when: "no amount has been planned in it", like: { lines: [] }, then: { go_on: "The same as when there is no budget, and the report says one was started.", leaves: [] } },
        changed: { go_on: "Spending is set beside the budget that held in the period, and not beside a later one." },
        taken_back: { mark: "The part on money is marked. The rest of the report does not rest on it." },
      },
    ],
    tries: [],
    left: [
      { contents: [1], why: "It waits for a period field on artifact. The report is built from the records for its reader, and no function owns that record type, so there is nobody to ask for it." },
      { contents: [3, 5], why: "The results are written by 13.7.3.4 and the forecast by 13.7.3.5. The trend is worked out whenever it is shown." },
      { contents: [4], why: "It waits for performance-assessment, which holds what explains a miss." },
      { contents: [6], why: "13.7.3.8 asks for what will be done about each miss. The report shows it, and does not ask for it a second time." },
      { contents: [8], why: "The budget belongs to finance and is read here. What was spent is worked out from the payments whenever it is shown." },
    ],
  },
  "13.7.3.8": {
    leaves: "For each measure that missed its target, the open question is answered with the way the gap will be closed, and if there is something to do, the steps, who takes each and by what day are asked of risk and compliance.",
    writes: [
      {
        record: DecisionRecord, act: "modify", one: "the open question 13.7.3.6 wrote about this gap, now answered. It closes no content, because the cause and what each way should change wait for records of their own, but nobody can write the steps before a person has chosen the way",
        fields: {
          options: { written: ["metric.drivers", "metric.decision_criteria", "decision-record.reasons", "corrective-action.title", "corrective-action.status"], saying: "each way to close the gap, with what it goes after, and carrying on with what is already under way when there is something" },
          answer: { asked: "Which way will you try first?" },
          reasons: { asked: "Why this way before the others?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          options: ["Hand over to the carrier before noon", "Promise one day more", "Wait a month and see whether it was the holidays"],
          answer: "Hand over to the carrier before noon",
          reasons: [
            { claim: "Test value: eight of the ten late parcels were handed over after three in the afternoon", kind: "context" },
            { claim: "Test value: it goes after most of the late ones and costs nothing", kind: "for" },
          ],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.7.3.8", wants: CorrectiveAction, only_when: "the way chosen is something to do, and not to wait", closes: [4, 6, 7], drawn: ["decision-record.question", "metric.name", "metric.target.value"], basis: ["decision-record/test-late-parcels-2025-12-31", "metric/test-late-parcels"],
        saying: "each step of the way chosen, in order, who takes it, its day, and the day the whole plan is done",
        about: "Test value: the packer packs before eleven from January 12. The founder asks the carrier for an earlier pick-up by January 9. All of it is in use by January 31.",
        asked: "What will be done, in what order? Who does each step and by what day? When is all of it done?",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the question about this gap, with what the people there say stood in the way", needed: true,
        missing: { wait: "Nobody has looked yet at why the target was missed. It opens once 13.7.3.6 has written the question." },
        good: {
          id: "test-late-parcels-2025-12-31", question: "10 in 100 parcels were late in December, and we want no more than 5. What do we do about it?",
          reasons: [{ claim: "Test value: eight of the ten late parcels were handed over after three in the afternoon", kind: "context" }], status: "open",
        },
        poor: { when: "the question was withdrawn", like: { status: "withdrawn" }, then: { wait: "Nobody wants this gap closed any more. It opens at the next miss a person thinks worth a question." } },
        changed: { propose_again: "When what stood in the way turns out to be something else, the ways to close the gap are written again and the person chooses again." },
        taken_back: { mark: "The steps asked for are marked, and a person says whether they go on." },
      },
      {
        record: Metric, for: "the figure to reach, and what is known to move it", needed: true,
        missing: { wait: "Without a target there is no gap to close. It opens once 13.7.3.1 has written the measure." },
        good: { id: "test-late-parcels", status: "active", name: "Test late parcels", information_need: "Test value", kind: "derived", attribute: "arrived late", unit: "percent", target: { value: 5, direction: "down" }, decision_criteria: "Test value: above 8 we change something", drivers: ["The hour of the hand-over"] },
        poor: { when: "the measure is only proposed", like: { status: "proposed" }, then: { ask: "Nobody has agreed to this target yet. Do you want to work towards it?" } },
        changed: { mark: "The decision is marked when the new target is already met, or is so far off that the way chosen cannot reach it." },
        taken_back: { mark: "The decision is marked, and a person says whether the steps go on without a figure to aim at." },
      },
      {
        record: MetricReading, for: "where the figure stands now, and so how wide the gap is", needed: true,
        missing: { wait: "Nobody knows yet whether the target was missed. It opens once the period has its reading." },
        good: { id: "test-late-parcels-2025-12-31", metric: "test-late-parcels", as_of: "2025-12-31", value: 10, unit: "percent", count: 100, scenario: "actual", note: "Test value: a holiday month" },
        poor: { when: "it is a forecast and not a result", like: { scenario: "forecast" }, then: { wait: "It opens once the real figure has missed. A plan is not made for something that has not happened." } },
        changed: { go_on: "The plan started from the figure of that day. Later readings show whether it is working." },
        taken_back: { mark: "The decision is marked at once, so nobody works to close a gap that was a mistake in counting." },
      },
      {
        record: CorrectiveAction, for: "what is already being done about it, so that two plans do not pull at the same work", needed: false,
        missing: { go_on: "The options say nothing is under way.", leaves: [] },
        good: { id: "test-carrier-talk", title: "Test talk with the carrier", owner: "test-founder", status: "active", steps: [{ id: "call", step: "Ask for an earlier pick-up", owner: "test-founder", due: "2026-01-09" }] },
        poor: { when: "it was given up", like: { status: "cancelled" }, then: { go_on: "The options say it was tried and stopped, so that it is not chosen again by accident.", leaves: [] } },
        changed: { go_on: "Its owner keeps its days. The way chosen here does not change because a step moved." },
        taken_back: { mark: "The decision is marked when it was to carry on with that one." },
      },
    ],
    tries: [],
    left: [
      { contents: [1, 3], why: "They wait for performance-assessment, which holds the gap and its cause. Until then the decision 13.7.3.6 opened holds both figures in its question, and in its reasons what is thought to be behind the miss." },
      { contents: [2], why: "The aim is the target the measure already has, set in 13.7.3.1. A plan that wrote its own could close the gap by moving the target." },
      { contents: [5, 8], why: "They wait for process-improvement, which holds what a change should bring, from which day, and whether it did." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
