// What the silent activities of 13.3.1 "Establish quality requirements" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Bug } from "../../../../records/types/bug.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Inspection } from "../../../../records/types/inspection.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.3.1.1": {
    leaves: "Each thing customers care about most can be measured, and where no requirement says it yet, or nobody has ranked it or answers for it, the function that owns requirements is asked to put that right.",
    writes: [
      {
        record: Metric, act: "create", one: "one measure for each of the few things a customer would leave over. Its target and how often it is read come in 13.3.1.5",
        fields: {
          id: { set: "the product and what is measured" },
          name: { written: ["support-case.summary", "requirement.statement"], saying: "what is measured, in the customer's words" },
          information_need: { written: ["support-case.summary"], saying: "the customer's need, as a question a figure can answer" },
          kind: { set: "indicator" },
          entity: { copied: "product.id" },
          attribute: { written: ["support-case.summary", "product.description"], saying: "the one thing about the product that can be counted or timed and that shows the need is met" },
          unit: { written: ["support-case.summary"], saying: "what it is counted in, such as minutes, days or a share" },
          measurement_function: { asked: "How would you count or time this without extra work?" },
          status: { set: "proposed" },
        },
        example: {
          id: "test-repair-days-to-return", name: "Test value: days until it is back", information_need: "Does the customer have their item back when they need it?", kind: "indicator", entity: "test-repair",
          attribute: "days from hand-in to return", unit: "days", measurement_function: "the day it is handed back, less the day it was handed in", status: "proposed",
        },
        closes: [4],
      },
      asks({
        from: "13.3.1.1", wants: Requirement, closes: [6, 7], only_when: "no requirement says this yet, or the one that does has no rank or no owner", drawn: ["support-case.summary", "requirement.statement", "product.name", "obligation.title"], basis: ["support-case/test-case-1", "product/test-repair"],
        saying: "what the product must do for the customer, how much it matters from 1 to 3 beside the others, and the one person who answers for it",
        about: "Test value: a repaired item is back within five days. It matters most, so 3, because customers complain about it. Whoever runs the workshop answers for it.",
      }),
    ],
    reads: [
      {
        record: SupportCase, for: "what customers said they need, in their own words", needed: true,
        missing: { ask: "What has a customer, or someone who might become one, told you they would not put up with?" },
        good: { id: "test-case-1", opened: "2025-12-10T09:00:00Z", channel: "email", kind: "complaint", summary: "Needs the item back before the weekend and was told nothing", reason: "late-return", status: "open", capability: "test-repairs" },
        poor: { when: "it is only a question and shows no need", like: { kind: "question", summary: "Asked what the opening hours are" }, then: { ask: "None of these cases says what matters most to customers. What do they praise, and what do they complain about?" } },
        changed: { propose_again: "When the same need turns up in more cases, the requirement is asked to rank higher. One case more or less does not alter the measure." },
        taken_back: { mark: "The measure is marked when no other case shows the same need." },
      },
      {
        record: Product, for: "the product or service that has to meet the need", needed: true,
        missing: { ask: "What do you sell that this customer was talking about?" },
        good: { id: "test-repair", name: "Test value: repair", description: "Test value: we repair an item and bring it back", status: "live" },
        poor: { when: "it is no longer sold", like: { status: "retired" }, then: { wait: "It opens for a product customers can still buy." } },
        changed: { mark: "When the product works differently, its measures are marked, since what mattered may no longer be the thing to watch." },
        taken_back: { mark: "Its measures are marked, so nobody keeps counting for a product that is gone." },
      },
      {
        record: Requirement, for: "what has been promised or required of the product already", needed: false,
        missing: { go_on: "The need is taken from what customers said, and the request is for a first requirement.", leaves: [] },
        good: { id: "test-back-in-five-days", statement: "Test value: a repaired item is back within five days", derives_from: ["test-goal"], status: "active" },
        poor: { when: "it is so vague that nobody could say whether it is met", like: { statement: "Test value: returns should be quick" }, then: { go_on: "What customers said decides what is counted, and the request asks for the requirement to be put in those terms.", leaves: [] } },
        changed: { propose_again: "A requirement worded differently may need another measure, so one is proposed beside the one in use." },
        taken_back: { mark: "Its measure is marked, because no one asks for it any more." },
      },
      {
        record: Obligation, for: "what the law or a contract asks of the product, whether customers mention it or not", needed: false,
        missing: { go_on: "Only what customers say is used, and the request says no legal duty was looked at.", leaves: [] },
        good: { id: "test-safety-report", title: "Test value: safety report", kind: "report", authority: "Test authority", basis: "Test value", recurrence: "annual", due_date: "2026-06-30", prep_days: 14, owner: "test-founder", status: "upcoming" },
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is left out.", leaves: [] } },
        changed: { propose_again: "A stricter duty leads to a new request, ranked 3, because it is not for us to weigh." },
        taken_back: { mark: "A requirement that rested only on this duty is marked, and its owner may drop it." },
      },
    ],
    tries: [],
    left: [
      { contents: [1], why: "What the customer said stands in the support case, which the function that answers customers writes. This activity reads it and does not put it in other words of its own." },
      { contents: [2, 3, 5], why: "They wait for a quality plan (quality-plan), which does not exist yet: the need each requirement comes from, the product or process that must meet it, and the lowest and highest figure a customer accepts." },
    ],
  },
  "13.3.1.2": {
    leaves: "Each failure is asked of the function that keeps risks, with what prevents it when it is not accepted, and a measure says whether it still happens. The first time, how failures are looked for is written down too.",
    writes: [
      {
        record: Process, act: "create", one: "the one way of looking for failures before they happen",
        only_when: "it is the first time. After that the way already written is used again",
        fields: {
          id: { set: "find-what-could-go-wrong" }, name: { set: "Find what could go wrong" }, purpose: { set: "Stop a failure before a customer meets it" },
          trigger: { set: "Something we sell or do is new or changed, or the same complaint comes twice" },
          owner: { asked: "Who will bring people together to do this?" },
          steps: { set: "walk through the work, name each failure and its cause, rate how likely and how bad it is, then prevent the worst or accept it" },
          ends_when: { set: "Every failure rated high on both is prevented, or a person has accepted it" },
          status: { set: "draft" },
        },
        example: {
          id: "find-what-could-go-wrong", name: "Find what could go wrong", purpose: "Stop a failure before a customer meets it", trigger: "Something we sell or do is new or changed, or the same complaint comes twice", owner: "test-operations",
          steps: [
            { id: "walk-through", do: "Walk through the work step by step with whoever does it, and ask at each step what could go wrong and why" },
            { id: "rate", do: "Say for each one how likely it is and how bad it would be for the customer: low, medium or high" },
            { id: "decide", do: "For the ones high on both, agree what prevents it and who does that. For the rest, write down that they are accepted", control_point: true },
          ],
          ends_when: "Every failure rated high on both is prevented, or a person has accepted it", status: "draft",
        },
        closes: [8],
      },
      {
        record: Metric, act: "create", one: "one measure for each failure worth preventing: how often it still happens",
        only_when: "a failure is prevented and not accepted, and nothing counts it yet",
        fields: {
          id: { set: "how often, and the failure" },
          name: { written: ["requirement.statement"], saying: "the failure, counted" },
          information_need: { written: ["requirement.statement"], saying: "whether the failure still happens now that something is done to prevent it" },
          kind: { set: "base" },
          entity: { copied: "requirement.id" },
          attribute: { written: ["requirement.statement"], saying: "the one event that counts as this failure" },
          unit: { set: "count" },
          owner: { asked: "Who would notice first if this happened, and can keep the count?" },
          status: { set: "proposed" },
        },
        example: {
          id: "how-often-test-item-lost", name: "Test value: items mislaid", information_need: "Do we still mislay items now that each one gets a label?", kind: "base", entity: "test-back-in-five-days",
          attribute: "an item that could not be found on the day it was due", unit: "count", owner: "test-operations", status: "proposed",
        },
        closes: [7],
      },
      asks({
        from: "13.3.1.2", wants: Risk, closes: [1, 2, 3, 4], drawn: ["requirement.id", "requirement.statement", "requirement.weight", "support-case.root_cause", "support-case.summary", "bug.title"], basis: ["requirement/test-back-in-five-days", "support-case/test-case-1"],
        saying: "which requirement could be missed, what would go wrong and why, how likely and how costly that is, and whether it is prevented or accepted and for what reason",
        about: "Test value: an item is not back within five days because it was mislaid. It may happen once or twice a year and cost up to 300 USD each time. Prevent it, since being back in time matters most to customers.",
      }),
      asks({
        from: "13.3.1.2", wants: Control, closes: [5], only_when: "a failure is to be prevented and not accepted", drawn: ["requirement.statement", "requirement.owner", "support-case.root_cause"], basis: ["requirement/test-back-in-five-days"],
        saying: "what is done to stop the failure before it happens, who does it, how often, and which risk it is for",
        about: "Test value: whoever takes an item in puts a label with the name and the day on it, every time.",
      }),
    ],
    reads: [
      {
        record: Requirement, for: "what must not be missed, and how much each one matters", needed: true,
        missing: { ask: "What must never go wrong for a customer?" },
        good: { id: "test-back-in-five-days", statement: "Test value: a repaired item is back within five days", derives_from: ["test-goal"], status: "active", weight: 3, owner: "Test Person" },
        poor: { when: "it is so vague that nobody could say whether it was missed", like: { statement: "Test value: returns should be quick" }, then: { ask: "How would you notice that this had gone wrong for a customer?" } },
        changed: { propose_again: "A tighter requirement can fail in new ways, so the walk through the work is done again for it." },
        taken_back: { mark: "The prevention asked for is marked, so that someone can stop doing work that protects nothing." },
      },
      {
        record: SupportCase, for: "failures customers have met already, and why they happened", needed: false,
        missing: { go_on: "The people who do the work say what nearly went wrong. The request marks how likely each failure is as a guess.", leaves: [] },
        good: { id: "test-case-1", opened: "2025-12-10T09:00:00Z", channel: "email", kind: "complaint", summary: "Item was ready but nobody could find it", status: "resolved", root_cause: "Items on the shelf carry no name" },
        poor: { when: "nobody has said why it happened", like: { root_cause: "" }, then: { go_on: "It counts toward how often the failure happens, and its cause is worked out in the walk through the work.", leaves: [] } },
        changed: { propose_again: "A cause found later leads to a new request if what was agreed does not prevent it." },
        taken_back: { mark: "How likely the failure was said to be is marked, as it rested on this case." },
      },
      {
        record: Bug, for: "faults found in software the business makes", needed: false,
        missing: { go_on: "A business that makes no software has none, and nothing is said about it.", leaves: [] },
        good: { id: "test-reminder-not-sent", title: "Test value: the reminder was not sent", severity: "P1", status: "fixed", found_in: "test-1.0" },
        poor: { when: "it was a double of another", like: { status: "duplicate" }, then: { go_on: "Only the first one counts, so the failure does not look more frequent than it is.", leaves: [] } },
        changed: { go_on: "A fix cures this one fault. What prevents the next of its kind stays in place." },
        taken_back: { mark: "The risk is marked if this fault was the only sign of it." },
      },
    ],
    tries: [],
    left: [{ contents: [6], why: "It waits for a quality plan (quality-plan), which does not exist yet: the day each preventive activity must be in place. A control says only whether it is active." }],
  },
  "13.3.1.4": {
    leaves: "One figure says how often a quality check gives the same answer twice, and a second one how much room the results leave where there is a limit. The study behind them is asked for, and a repair when the check cannot be relied on.",
    writes: [
      {
        record: Metric, act: "create", one: "the first of two measures, which are about the check and not about the product. A figure has to name what it measures, so this record comes first and holds no part of the study by itself",
        only_when: "it is the first check ever studied. Later studies use the same measure",
        fields: {
          id: { set: "same-answer-twice" }, name: { set: "Same answer twice" }, information_need: { set: "If we check the same thing again, do we get the same answer?" },
          kind: { set: "derived" }, attribute: { set: "repeat checks that agree with the first" }, unit: { set: "percent" },
          measurement_function: { set: "repeat checks that gave the same answer as the first, over all repeat checks" },
          target: { asked: "Out of ten things checked twice, how many must come out the same before you trust the check?" }, status: { set: "proposed" },
        },
        example: {
          id: "same-answer-twice", name: "Same answer twice", information_need: "If we check the same thing again, do we get the same answer?", kind: "derived", attribute: "repeat checks that agree with the first", unit: "percent",
          measurement_function: "repeat checks that gave the same answer as the first, over all repeat checks", target: { value: 90, direction: "up" }, status: "proposed",
        },
        closes: [],
      },
      {
        record: Metric, act: "create", one: "the second of the two: how near the usual results come to the limit. It holds no part of the study by itself either",
        only_when: "it is the first study of a check whose results are figures with a limit",
        fields: {
          id: { set: "room-before-the-limit" }, name: { set: "Room before the limit" }, information_need: { set: "Do our usual results stay clear of the limit, or only just make it?" },
          kind: { set: "derived" }, attribute: { set: "distance from the average result to the limit, against the usual spread" }, unit: { set: "ratio" },
          measurement_function: { set: "the distance from the average to the nearer limit, over three standard deviations of the results" }, target: { set: "1 or more, which means that nearly every result is inside the limit" }, status: { set: "proposed" },
        },
        example: {
          id: "room-before-the-limit", name: "Room before the limit", information_need: "Do our usual results stay clear of the limit, or only just make it?", kind: "derived", attribute: "distance from the average result to the limit, against the usual spread", unit: "ratio",
          measurement_function: "the distance from the average to the nearer limit, over three standard deviations of the results", target: { value: 1, direction: "up" }, status: "proposed",
        },
        closes: [],
      },
      {
        record: MetricReading, act: "create", one: "one figure for each check studied: how often it agrees with itself, and with the true value where that is known",
        fields: {
          id: { set: "same answer twice, the check and the day" }, metric: { set: "same-answer-twice" }, entity: { copied: "metric.id" }, as_of: { set: "the day of the study" },
          value: { computed: ["metric-reading.value"], by: "repeat checks that gave the same answer as the first, as a percentage of all repeat checks" },
          count: { computed: ["metric-reading.count"], by: "how many things were checked twice" },
          components: { computed: ["metric-reading.value"], by: "how many agreed when the same person checked again, when another person did, and with the true value where it is known" },
          source: { set: "the repeated checks" },
        },
        example: {
          id: "same-answer-twice-test-repair-days-to-return-2026-01-02", metric: "same-answer-twice", entity: "test-repair-days-to-return", as_of: "2026-01-02", value: 80, count: 10, source: "the repeated checks",
          components: [{ name: "Agreed when the same person checked again", value: 5 }, { name: "Agreed when another person checked", value: 3 }],
        },
        closes: [3],
      },
      {
        record: MetricReading, act: "create", one: "one figure for each check studied: how much room its results leave",
        only_when: "the results are figures and the measure has a limit to hold them against. A plain yes or no has no room to work out",
        fields: {
          id: { set: "room before the limit, the check and the day" }, metric: { set: "room-before-the-limit" }, entity: { copied: "metric.id" }, as_of: { set: "the day of the study" },
          value: { computed: ["metric-reading.value", "metric.target"], by: "the distance from the average of the results to the limit, over three standard deviations of those results" },
          count: { computed: ["metric-reading.count"], by: "how many results it rests on" },
          note: { computed: ["metric-reading.count"], by: "a line that says the figure is a first sign only, whenever it rests on fewer than thirty results" },
          source: { set: "the readings of the measure" },
        },
        example: {
          id: "room-before-the-limit-test-repair-days-to-return-2026-01-02", metric: "room-before-the-limit", entity: "test-repair-days-to-return", as_of: "2026-01-02", value: 0.7, count: 12, source: "the readings of the measure",
          note: "A first sign only: it rests on 12 results, and thirty are needed for a firm one.",
        },
        closes: [5],
      },
      asks({
        from: "13.3.1.4", wants: Inspection, closes: [2, 4, 6], drawn: ["metric.name", "metric.collection_method", "metric-reading.count", "requirement.statement"], basis: ["metric/test-repair-days-to-return", "metric-reading/test-repair-days-to-return-2025-12"],
        saying: "how the check was tried out: who checked, how many things and how many times, whether any tool was compared with a known standard and when that is due again, and the verdict with the name of whoever gave it",
        about: "Test value: two people read the hand-in and return dates of ten items, twice each. No tool is used, so nothing needs calibrating. Say whether this check can be relied on.",
      }),
      asks({
        from: "13.3.1.4", wants: CorrectiveAction, closes: [7], only_when: "the check cannot be relied on as it is made today", drawn: ["metric.name", "metric.owner", "metric-reading.value", "metric-reading.note"], basis: ["metric/test-repair-days-to-return"],
        saying: "why the check gives different answers, and what is changed about it, by whom and by when, before anyone relies on it again",
        about: "Test value: people disagree on the return day because some write the day it was ready. Write only the day the customer has it, from January 12. Whoever hands it over does this.",
      }),
    ],
    reads: [
      {
        record: Metric, for: "the quality measure whose check is under study: what is counted, how, and the limit", needed: true,
        missing: { wait: "There is no check to try out yet. It opens once 13.3.1.1 has said what is measured." },
        good: {
          id: "test-repair-days-to-return", name: "Test value: days until it is back", information_need: "Test value", kind: "indicator", attribute: "days from hand-in to return", unit: "days", target: { value: 5, direction: "down" },
          collection_method: "Read from the label", owner: "test-operations", status: "active",
        },
        poor: { when: "it is no longer used", like: { status: "retired" }, then: { wait: "There is no need to trust a check nobody makes." } },
        changed: { propose_again: "A new way of counting has to be tried out afresh. A new limit only means working out the room again from the same results." },
        taken_back: { mark: "Both figures are marked, since the check they are about no longer stands." },
      },
      {
        record: MetricReading, for: "the results of the check so far, with the ones done twice", needed: true,
        missing: { ask: "Please check the same ten things twice, by two people if there are two. What did each check say?" },
        good: { id: "test-repair-days-to-return-2025-12", metric: "test-repair-days-to-return", as_of: "2025-12-31", value: 4, count: 12, note: "Test value: ten of them were checked twice" },
        poor: { when: "it rests on one or two results", like: { count: 2 }, then: { ask: "Two results cannot show whether the check is steady. Can you check a few more things, each of them twice?" } },
        changed: { propose_again: "The two figures are worked out again when new results come in. The older ones stay as what was true on their day." },
        taken_back: { mark: "The verdict is marked, because the results it was given on were wrong." },
      },
      {
        record: Requirement, for: "how much depends on the check being right", needed: false,
        missing: { go_on: "The limit is taken from the measure itself, and the request says that no requirement stands behind it.", leaves: [] },
        good: { id: "test-back-in-five-days", statement: "Test value: a repaired item is back within five days", derives_from: ["test-goal"], status: "active", weight: 3 },
        poor: { when: "it matters least of all", like: { weight: 1 }, then: { go_on: "The study is kept to a single repeat, since little is lost if the check is a bit off.", leaves: [] } },
        changed: { mark: "A tighter requirement marks the verdict: a check good enough for ten days may be too coarse for two." },
        taken_back: { go_on: "What was learned about the check stays true, and the measure's own limit is used." },
      },
      {
        record: Obligation, for: "whether the law or a contract says how the check must be made or proved", needed: false,
        missing: { go_on: "The business sets its own bar, and the request says so.", leaves: [] },
        good: { id: "test-safety-report", title: "Test value: safety report", kind: "report", authority: "Test authority", basis: "Test value", recurrence: "annual", due_date: "2026-06-30", prep_days: 14, owner: "test-founder", status: "upcoming" },
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It sets no bar here.", leaves: [] } },
        changed: { mark: "The verdict is marked if the authority now wants the check proved in another way." },
        taken_back: { go_on: "The check was proved to a higher bar than is now needed, and that does no harm." },
      },
    ],
    tries: [],
    left: [{ contents: [1], why: "It waits for a quality plan (quality-plan), which does not exist yet: what is checked, and with which tool or method. Both figures name the measure they are about until then." }],
  },
  "13.3.1.5": {
    leaves: "A person has agreed how quality is kept, each quality measure has a target and is read on a set rhythm, and there is one way to deal with work that is not good enough. A check that nobody has yet is asked to be given to a role.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one approval for each product, and one more whenever the plan is changed",
        fields: {
          id: { set: "how we keep quality in, and the product" },
          question: { set: "Do we work to this from now on?" },
          options: { written: ["metric.name", "requirement.statement", "risk.title", "risk.treatment_plan"], saying: "the whole of it in a few lines, which are what is measured, what is prevented and what happens when work is not good enough, and beside it changing it first" },
          answer: { asked: "Do you agree to work this way, or what should change first?" },
          reasons: { asked: "What makes this enough, and what are you leaving out on purpose?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-we-keep-quality-in-test-repair", question: "Do we work to this from now on?",
          options: ["Yes: count the days until each item is back, label every item on arrival, and call the customer the same day when one will be late", "Change it first"],
          answer: "Yes: count the days until each item is back, label every item on arrival, and call the customer the same day when one will be late",
          reasons: [{ claim: "Test value: late returns are the only thing customers left over", kind: "for" }, { claim: "Test value: how the invoice looks is left out until someone complains", kind: "context" }],
          decided_by: "test-founder", decided_at: "2026-01-09", status: "decided",
        },
        closes: [8],
      },
      {
        record: Metric, act: "modify", one: "each measure 13.3.1.1 defined, which has no target and no rhythm until now. It comes into use once the plan is agreed, and 13.3.2.1 tests against it from then on",
        fields: {
          target: { asked: "What figure do you want to reach, and is higher or lower better?" },
          frequency: { asked: "How often will someone look at it? As often as you could still do something about it is enough." },
          decision_criteria: { asked: "At what figure would you stop and change something?" },
          status: { set: "active" },
        },
        example: { target: { value: 5, direction: "down" }, frequency: "weekly", decision_criteria: "Two items in one week past seven days", status: "active" },
        closes: [4],
      },
      {
        record: Process, act: "create", one: "the one way of dealing with work that is not good enough, for every product",
        only_when: "it is the first plan. Later plans point to the way already written",
        fields: {
          id: { set: "when-work-is-not-good-enough" }, name: { set: "When work is not good enough" }, purpose: { set: "Keep it from the customer or put it right with them, and stop it from happening again" },
          trigger: { set: "Someone sees work that does not meet what was promised, before or after the customer has it" },
          owner: { asked: "Who may decide that work is done again, given away for less or thrown out?" },
          steps: { set: "stop, tell the customer if it reached them, decide what becomes of the work, write down why it happened" },
          ends_when: { set: "The customer has what was promised or has agreed to something else, and the cause is written down" },
          status: { set: "draft" },
        },
        example: {
          id: "when-work-is-not-good-enough", name: "When work is not good enough", purpose: "Keep it from the customer or put it right with them, and stop it from happening again",
          trigger: "Someone sees work that does not meet what was promised, before or after the customer has it", owner: "test-founder",
          steps: [
            { id: "stop", do: "Put the work aside and mark it so that nobody hands it over" }, { id: "tell", do: "If the customer already has it, tell them the same day" },
            { id: "decide", do: "Decide whether it is done again, given for less with the customer's word, or thrown out", control_point: true }, { id: "why", do: "Write one line on why it happened" },
          ],
          ends_when: "The customer has what was promised or has agreed to something else, and the cause is written down", status: "draft",
        },
        closes: [7],
      },
      asks({
        from: "13.3.1.5", wants: TeamPlan, closes: [3], only_when: "a check, or the work that prevents a failure, belongs to no role yet", drawn: ["metric.name", "metric.owner", "requirement.owner", "team-plan.roles"], basis: ["metric/test-repair-days-to-return"],
        saying: "which role makes each check, which role does the preventing, and who looks at the results",
        about: "Test value: whoever takes items in labels them, the operations role counts the days every Friday, and the founder looks at the count.",
      }),
    ],
    reads: [
      {
        record: Metric, for: "what is measured about the product, from 13.3.1.1", needed: true,
        missing: { wait: "A plan that measures nothing cannot be kept to. It opens once 13.3.1.1 has said what matters most to customers." },
        good: { id: "test-repair-days-to-return", name: "Test value: days until it is back", information_need: "Test value", kind: "indicator", attribute: "days from hand-in to return", unit: "days", status: "proposed" },
        poor: { when: "it is no longer used", like: { status: "retired" }, then: { ask: "This is no longer measured. How will you know now that customers get what they were promised?" } },
        changed: { mark: "When what is counted changes, the agreed plan is marked, because its target was set for the old count." },
        taken_back: { mark: "The agreed plan is marked, since part of it can no longer be seen to be kept." },
      },
      {
        record: Requirement, for: "what the product must do, so nothing that matters is left out of the plan", needed: false,
        missing: { go_on: "The plan covers what is measured and nothing else, and the options say no requirement was read.", leaves: [] },
        good: { id: "test-back-in-five-days", statement: "Test value: a repaired item is back within five days", derives_from: ["test-goal"], status: "active", weight: 3, owner: "Test Person" },
        poor: { when: "it matters least of all", like: { weight: 1 }, then: { go_on: "The plan leaves it out and says so, because a short plan is one that gets kept.", leaves: [] } },
        changed: { propose_again: "A new or stricter one that weighs 3 is put to the person as a change to the plan. A lighter one waits until the plan is next opened." },
        taken_back: { mark: "The part of the plan that served it is marked, as work that can perhaps stop." },
      },
      {
        record: Risk, for: "what could go wrong and what is done to prevent it, asked for in 13.3.1.2", needed: false,
        missing: { go_on: "The plan then only checks and prevents nothing, and the person is told so before they agree.", leaves: [] },
        good: {
          id: "test-item-mislaid", title: "Test value: an item is mislaid", cause: "Items carry no name", consequence: "The customer waits", category: "operational", owner: "test-operations",
          likelihood: { low: 0.1, high: 0.4 }, impact: { low: 50, high: 300, currency: "USD", estimate: { basis: "Test value", by: "test-founder" } }, treatment: "reduce", treatment_plan: "Label every item", status: "treating", review_date: "2026-06-30",
        },
        poor: { when: "it is closed", like: { status: "closed" }, then: { go_on: "It is left out of what the person is asked to agree to.", leaves: [] } },
        changed: { mark: "A risk that is now more likely marks the plan. One that is less likely waits for the next time." },
        taken_back: { go_on: "What prevents it does no harm for now. Its owner says whether to stop doing it." },
      },
      {
        record: TeamPlan, for: "which roles there are to give the checks to", needed: false,
        missing: { go_on: "The founder does every check, and the request asks for someone to share them with.", leaves: [] },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "no role on it is filled", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "planned" }] }, then: { go_on: "Nobody can take a check yet, so the founder does them until a role is filled.", leaves: [] } },
        changed: { propose_again: "When a role that makes a check goes, another one is asked for, so that no check quietly stops." },
        taken_back: { mark: "Who does what is marked, and the founder does the checks until a plan stands." },
      },
    ],
    tries: [],
    left: [
      { contents: [1, 2], why: "They wait for a quality plan (quality-plan), which does not exist yet: what the plan covers and from when, and the traits the work must meet. The options of the decision name them in a few lines." },
      { contents: [5], why: "An audit has no field yet for the day it is planned to take place, so the reviews ahead cannot be kept." },
      { contents: [6], why: "13.3.1.2 has asked for each risk and what prevents it. The plan reads them and does not ask a second time." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
