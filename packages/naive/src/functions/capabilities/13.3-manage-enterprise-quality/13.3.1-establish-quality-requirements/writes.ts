// What the silent activities of 13.3.1 "Establish quality requirements" are to write.
// A person agreed it (../../specified.ts), and the elements and the program do what it says.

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
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { QualityCharacteristic } from "../../../../records/types/quality-characteristic.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

/** The results of a check as one reading keeps them: the first look at each thing, then each time it was looked at again. */
const looks = (first: readonly number[], same: readonly number[], other: readonly number[]): readonly { readonly name: string; readonly value: number }[] =>
  ([["first look", first], ["same person again", same], ["another person", other]] as const).flatMap(([who, values]) => values.map((value, at) => ({ name: `thing ${at + 1}, ${who}`, value })));
/** Thirty results between two and four days, enough for a firm figure. */
const THIRTY = Array.from({ length: 30 }, (_, at) => 2 + (at % 3));

export const writes: Specifications = {
  "13.3.1.1": {
    leaves: "Each thing customers care about most is on record as a trait with its lowest and highest figure, and can be measured. Where no requirement says it yet, or nobody has ranked it or answers for it, the function that owns requirements is asked to put that right.",
    writes: [
      {
        record: Metric, act: "create", one: "one measure for each of the few things a customer would leave over, which are the three reasons that come up most for each product. Its target and how often it is read come in 13.3.1.5",
        fields: {
          id: { computed: ["product.id", "support-case.reason"], by: "critical-to-quality, the product, then the reason customers gave" },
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
          id: "critical-to-quality-test-repair-late-return", name: "Test value: days until it is back", information_need: "Does the customer have their item back when they need it?", kind: "indicator", entity: "test-repair",
          attribute: "days from hand-in to return", unit: "days", measurement_function: "the day it is handed back, less the day it was handed in", status: "proposed",
        },
        closes: [4],
      },
      {
        record: QualityCharacteristic, act: "create", one: "one trait for each measure above",
        fields: {
          id: { computed: ["product.id", "support-case.reason"], by: "the id of its measure" },
          trait: { written: ["support-case.summary", "requirement.statement"], saying: "the trait, in the customer's words" },
          of: { computed: ["product.id"], by: "the product, as type/id" },
          need: { written: ["support-case.summary"], saying: "the need it answers, as the customer put it" },
          requirement: { written: ["requirement.id", "requirement.statement"], saying: "the id of the requirement on record that comes nearest to the need. It is left out when there is none on record" },
          metric: { computed: ["product.id", "support-case.reason"], by: "the id of its measure" },
          lowest: { asked: "What is the lowest figure a customer would still accept?" },
          highest: { asked: "What is the highest figure a customer would still accept?" },
          status: { set: "proposed" },
        },
        example: {
          id: "critical-to-quality-test-repair-late-return", trait: "Test value: the item is back on time", of: "product/test-repair", need: "Test value: to have the item back before the weekend", requirement: "test-back-in-five-days",
          metric: "critical-to-quality-test-repair-late-return", lowest: 0, highest: 5, status: "proposed",
        },
        closes: [2, 3, 5],
      },
      asks({
        from: "13.3.1.1", wants: Requirement, subject: "what-customers-care-about", of: { field: "product.id", id: "test-repair" }, one: "one request for each product", closes: [6, 7], only_when: "there is no requirement on record, or one there is has no weight or no owner", due: { in_order: true, by: "rule" },
        drawn: ["support-case.summary", "requirement.statement", "requirement.weight", "requirement.owner", "product.name", "obligation.title"], basis: ["support-case/test-case-1", "requirement/test-back-in-five-days", "product/test-repair", "obligation/test-safety-report"],
        saying: "what the product must do for the customer, how much it matters from 1 to 3 beside the others, whether a legal duty touches it, and that one person has to answer for it",
        about: "Test value: the requirement that a repaired item is back within five days has no rank and no owner. It matters most, so 3, because a customer complained about it. The safety report the law asks for does not touch it. Say who answers for it.",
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
        record: ProductCapability, for: "which product a case is about, since a case names only the capability it concerns", needed: false,
        missing: { go_on: "When one product is sold, every case is about it. When there are several, a case that names none of them is left out.", leaves: [] },
        good: { id: "test-repairs", name: "Test repairs", kind: "capability", parent: "test-care", owner: "test-repairs-agent", product: "test-repair", status: "live" },
        poor: { when: "it is no longer offered", like: { status: "retired" }, then: { go_on: "The same as when there is none.", leaves: [] } },
        changed: { propose_again: "A case that turns out to be about another product counts for that one, so its measure is proposed there." },
        taken_back: { go_on: "The measure is about the product and stands without it." },
      },
      {
        record: Requirement, for: "what has been promised or required of the product already", needed: false,
        missing: { go_on: "The need is taken from what customers said, and the request is for a first requirement.", leaves: [{ write: 1, is: {}, without: ["requirement"] }, { write: 2, is: {
          about: "Test value: nothing says yet what a repair must do for the customer. A first requirement is needed: the item is back by the day the customer needs it. It matters most, so 3, because a customer complained about it. The safety report the law asks for does not touch it. Say who answers for it.",
          basis: ["support-case/test-case-1", "product/test-repair", "obligation/test-safety-report"],
        } }] },
        good: { id: "test-back-in-five-days", statement: "Test value: a repaired item is back within five days", derives_from: ["test-goal"], status: "active" },
        poor: { when: "it is so vague that nobody could say whether it is met", like: { statement: "Test value: returns should be quick" }, then: { go_on: "What customers said decides what is counted, and the request asks for the requirement to be put in those terms.", leaves: [{ write: 2, is: {
          about: "Test value: the requirement says only that returns should be quick, so nobody can say whether it is met. Put it as the item being back by the day the customer needs it. It matters most, so 3, because a customer complained about it. The safety report the law asks for does not touch it. Say who answers for it.",
        } }] } },
        changed: { propose_again: "A requirement worded differently may need another measure, so one is proposed beside the one in use." },
        taken_back: { mark: "Its measure is marked, because no one asks for it any more." },
      },
      {
        record: Obligation, for: "what the law or a contract asks of the product, whether customers mention it or not", needed: false,
        missing: { go_on: "Only what customers say is used, and the request says no legal duty was looked at.", leaves: [{ write: 2, is: {
          about: "Test value: the requirement that a repaired item is back within five days has no rank and no owner. It matters most, so 3, because a customer complained about it. No legal duty was looked at. Say who answers for it.",
          basis: ["support-case/test-case-1", "requirement/test-back-in-five-days", "product/test-repair"],
        } }] },
        good: { id: "test-safety-report", title: "Test value: safety report", kind: "report", authority: "Test authority", basis: "Test value", recurrence: "annual", due_date: "2026-06-30", prep_days: 14, owner: "test-founder", status: "upcoming" },
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is left out, and the request does not name it.", leaves: [{ write: 2, is: {
          about: "Test value: the requirement that a repaired item is back within five days has no rank and no owner. It matters most, so 3, because a customer complained about it. Say who answers for it.",
          basis: ["support-case/test-case-1", "requirement/test-back-in-five-days", "product/test-repair"],
        } }] } },
        changed: { propose_again: "A stricter duty leads to a new request, ranked 3, because it is not for us to weigh." },
        taken_back: { mark: "A requirement that rested only on this duty is marked, and its owner may drop it." },
      },
    ],
    tries: [
      {
        when: "another product and other records say the same", reads: { "support-case": { id: "test-case-2" }, product: { id: "test-rental" }, "product-capability": { product: "test-rental" }, requirement: { id: "test-back-in-time" }, obligation: { id: "test-yearly-report" } },
        leaves: [
          { write: 0, is: { id: "critical-to-quality-test-rental-late-return", entity: "test-rental" } },
          { write: 1, is: { id: "critical-to-quality-test-rental-late-return", of: "product/test-rental", requirement: "test-back-in-time", metric: "critical-to-quality-test-rental-late-return" } },
          { write: 2, is: { id: "wants-requirement--requirement--what-customers-care-about-test-rental", basis: ["support-case/test-case-2", "requirement/test-back-in-time", "product/test-rental", "obligation/test-yearly-report"] } },
        ],
      },
      { when: "the requirement has its weight and its owner", reads: { requirement: { weight: 3, owner: "Test Person" } }, leaves: [{ write: 2, not_written: true }] },
      {
        when: "the requirement has its weight and nobody answers for it", reads: { requirement: { weight: 3 } },
        leaves: [{ write: 2, is: { about: "Test value: the requirement that a repaired item is back within five days is ranked 3 and has no owner. A customer complained about it. The safety report the law asks for does not touch it. Say who answers for it." } }],
      },
    ],
    left: [
      { contents: [1], why: "What the customer said stands in the support case, which the function that answers customers writes. This activity reads it and does not put it in other words of its own." },
    ],
  },
  "13.3.1.2": {
    leaves: "Each failure is asked of the function that keeps risks. When the requirement it could break weighs 3, what prevents it is asked for too, and a measure says whether it still happens. The first time, how failures are looked for is written down too.",
    writes: [
      {
        record: Process, act: "create", one: "the one way of looking for failures before they happen",
        only_when: "no process called find-what-could-go-wrong is on record yet. After that the way already written is used again", due: { in_order: true, by: "rule" },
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
        only_when: "the requirement that could be missed weighs 3, so the failure is prevented and not accepted", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["requirement.id"], by: "how-often-missed, then the requirement that is missed" },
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
          id: "how-often-missed-test-back-in-five-days", name: "Test value: items back late", information_need: "Do items still come back late now that something is done to prevent it?", kind: "base", entity: "test-back-in-five-days",
          attribute: "an item handed back more than five days after it came in", unit: "count", owner: "test-operations", status: "proposed",
        },
        closes: [7],
      },
      asks({
        from: "13.3.1.2", wants: Risk, subject: "a-requirement-that-is-missed", of: { field: "requirement.id", id: "test-back-in-five-days" }, one: "one request for each requirement", closes: [1, 2, 3, 4], drawn: ["requirement.id", "requirement.statement", "requirement.weight", "support-case.root_cause", "support-case.summary", "bug.title"], basis: ["requirement/test-back-in-five-days", "support-case/test-case-1", "bug/test-reminder-not-sent"],
        saying: "which requirement could be missed, what would go wrong and why, how likely and how costly that is as far as the records show, and whether it is prevented, because the requirement weighs 3, or accepted, because it weighs less",
        about: "Test value: an item is not back within five days because it was mislaid, since items on the shelf carry no name. One customer has met this, and a reminder that was not sent made it worse. What it costs is not known yet. Prevent it, since the requirement weighs 3.",
      }),
      asks({
        from: "13.3.1.2", wants: Control, subject: "a-requirement-that-is-missed", of: { field: "requirement.id", id: "test-back-in-five-days" }, one: "one request for each requirement that weighs 3", closes: [5], only_when: "the requirement that could be missed weighs 3, so the failure is prevented and not accepted", due: { in_order: true, by: "rule" },
        drawn: ["requirement.statement", "requirement.owner", "support-case.root_cause"], basis: ["requirement/test-back-in-five-days", "support-case/test-case-1"],
        saying: "what is done to stop the failure before it happens, who does it, how often, and which risk it is for",
        about: "Test value: each item gets a label with the name and the day on it when it comes in, every time, so that it can be back within five days. Test Person sees to it.",
      }),
    ],
    reads: [
      {
        record: Requirement, for: "what must not be missed, and how much each one matters", needed: true,
        missing: { ask: "What must never go wrong for a customer?" },
        good: { id: "test-back-in-five-days", statement: "Test value: a repaired item is back within five days", derives_from: ["test-goal"], status: "active", weight: 3, owner: "Test Person", verified_by: { kind: "person" } },
        poor: { when: "nothing on it says how anybody would know that it was missed", like: { statement: "Test value: returns should be quick", verified_by: undefined }, then: { ask: "How would you notice that this had gone wrong for a customer?" } },
        changed: { propose_again: "A tighter requirement can fail in new ways, so the walk through the work is done again for it." },
        taken_back: { mark: "The prevention asked for is marked, so that someone can stop doing work that protects nothing." },
      },
      {
        record: SupportCase, for: "failures customers have met already, and why they happened", needed: false,
        missing: { go_on: "What could go wrong is worked out from the requirement alone. The request marks how likely each failure is as a guess, and what is asked for catches the failure without knowing its cause.", leaves: [
          { write: 2, is: { about: "Test value: an item is not back within five days. No case shows why, and how likely it is is a guess. A reminder that was not sent may be part of it. What it costs is not known yet. Prevent it, since the requirement weighs 3.", basis: ["requirement/test-back-in-five-days", "bug/test-reminder-not-sent"] } },
          { write: 3, is: { about: "Test value: look every morning for each item due that day, so that one that will be late is noticed while there is time. Test Person sees to it.", basis: ["requirement/test-back-in-five-days"] } },
        ] },
        good: { id: "test-case-1", opened: "2025-12-10T09:00:00Z", channel: "email", kind: "complaint", summary: "Item was ready but nobody could find it", status: "resolved", root_cause: "Items on the shelf carry no name" },
        poor: { when: "nobody has said why it happened", like: { root_cause: "" }, then: { go_on: "It counts toward how often the failure happens. The request says that its cause is not known, and what is asked for catches the failure without knowing it.", leaves: [
          { write: 2, is: { about: "Test value: an item is not back within five days because nobody could find it, and nobody has said why. One customer has met this, and a reminder that was not sent made it worse. What it costs is not known yet. Prevent it, since the requirement weighs 3." } },
          { write: 3, is: { about: "Test value: look every morning for each item due that day, so that one that will be late is noticed while there is time. Test Person sees to it.", basis: ["requirement/test-back-in-five-days"] } },
        ] } },
        changed: { propose_again: "A cause found later leads to a new request if what was agreed does not prevent it." },
        taken_back: { mark: "How likely the failure was said to be is marked, as it rested on this case." },
      },
      {
        record: Bug, for: "faults found in software the business makes", needed: false,
        missing: { go_on: "A business that makes no software has none, and nothing is said about it.", leaves: [{ write: 2, is: {
          about: "Test value: an item is not back within five days because it was mislaid, since items on the shelf carry no name. One customer has met this. What it costs is not known yet. Prevent it, since the requirement weighs 3.", basis: ["requirement/test-back-in-five-days", "support-case/test-case-1"],
        } }] },
        good: { id: "test-reminder-not-sent", title: "Test value: the reminder was not sent", severity: "P1", status: "fixed", found_in: "test-1.0" },
        poor: { when: "it was a double of another", like: { status: "duplicate" }, then: { go_on: "Only the first one counts, so the failure does not look more frequent than it is. The request leaves the double out.", leaves: [{ write: 2, is: {
          about: "Test value: an item is not back within five days because it was mislaid, since items on the shelf carry no name. One customer has met this. What it costs is not known yet. Prevent it, since the requirement weighs 3.", basis: ["requirement/test-back-in-five-days", "support-case/test-case-1"],
        } }] } },
        changed: { go_on: "A fix cures this one fault. What prevents the next of its kind stays in place." },
        taken_back: { mark: "The risk is marked if this fault was the only sign of it." },
      },
      {
        record: Process, for: "whether the way of looking for failures is written down already", needed: false,
        missing: { go_on: "With no process at all, the way is not there either, so it is written down.", leaves: [] },
        good: {
          id: "test-repairing", name: "Test repairing", purpose: "Test value", trigger: "An item is handed in", owner: "test-operations", status: "active",
        },
        poor: { when: "it is no longer in use", like: { status: "retired" }, then: { go_on: "It is another process and not the way of looking for failures, so nothing changes.", leaves: [] } },
        changed: { go_on: "The next failure is looked for in the new way. The risks asked for already stay as they are." },
        taken_back: { propose_again: "The way is written again as a draft the next time failures are looked for." },
      },
    ],
    tries: [
      {
        when: "the same things stand under other names", reads: { requirement: { id: "test-back-in-time" }, "support-case": { id: "test-case-2" }, bug: { id: "test-message-not-sent" } },
        leaves: [
          { write: 1, is: { id: "how-often-missed-test-back-in-time", entity: "test-back-in-time" } },
          { write: 2, is: { id: "wants-risk--risk--a-requirement-that-is-missed-test-back-in-time", basis: ["requirement/test-back-in-time", "support-case/test-case-2", "bug/test-message-not-sent"] } },
          { write: 3, is: { id: "wants-control--control--a-requirement-that-is-missed-test-back-in-time", basis: ["requirement/test-back-in-time", "support-case/test-case-2"] } },
        ],
      },
      { when: "the way of looking for failures is written already", reads: { process: { id: "find-what-could-go-wrong", name: "Find what could go wrong", steps: [{ id: "walk-through", do: "Walk through the work and ask what could go wrong" }], ends_when: "Every failure rated high is prevented" } }, leaves: [{ write: 0, not_written: true }] },
      {
        when: "the requirement matters less", reads: { requirement: { weight: 2 } },
        leaves: [
          { write: 1, not_written: true },
          { write: 2, is: { about: "Test value: an item is not back within five days because it was mislaid, since items on the shelf carry no name. One customer has met this, and a reminder that was not sent made it worse. What it costs is not known yet. Accept it for now, since the requirement weighs only 2." } },
          { write: 3, not_written: true },
        ],
      },
    ],
    left: [{ contents: [6], why: "The day each preventive activity must be in place is the due day of a project step, which the function writes when it plans the work. A control says only whether it is active." }],
  },
  "13.3.1.4": {
    leaves: "One figure says how often a quality check gives the same answer twice, and a second one how much room the results leave where there is a target. The study behind them is asked for, and a repair when a repeat gives another answer.",
    writes: [
      {
        record: Metric, act: "create", one: "the first of two measures, which are about the check and not about the product. A figure has to name what it measures, so this record comes first and holds no part of the study by itself",
        only_when: "no measure called same-answer-twice is on record yet. Later studies use the same one", due: { in_order: true, by: "rule" },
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
        only_when: "no measure called room-before-the-limit is on record yet, and the measure studied has a target and results that are not all the same", due: { in_order: true, by: "rule" },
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
        record: MetricReading, act: "create", one: "one figure for each check studied: how often it agrees with itself. A check is studied when it is a measure the readings are of",
        fields: {
          id: { set: "same answer twice, the check and the day" }, metric: { set: "same-answer-twice" }, entity: { copied: "metric.id" }, as_of: { set: "the day of the study" },
          value: { computed: ["metric-reading.components"], by: "repeat looks that gave the same result as the first look at that thing, as a percentage of all repeat looks, to two decimals" },
          count: { computed: ["metric-reading.components"], by: "how many things were looked at more than once" },
          components: { computed: ["metric-reading.components"], by: "how many repeats gave the same result as the first look: those by the same person, then those by another person" },
          source: { set: "the repeated checks" },
        },
        example: {
          id: "same-answer-twice-test-repair-days-to-return-2026-01-02", metric: "same-answer-twice", entity: "test-repair-days-to-return", as_of: "2026-01-02", value: 80, count: 5, source: "the repeated checks",
          components: [{ name: "Agreed when the same person checked again", value: 5 }, { name: "Agreed when another person checked", value: 3 }],
        },
        closes: [1, 3],
      },
      {
        record: MetricReading, act: "create", one: "one figure for each check studied: how much room its results leave",
        only_when: "the measure studied has a target and its results are not all the same. A plain yes or no has no room to work out", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "room before the limit, the check and the day" }, metric: { set: "room-before-the-limit" }, entity: { copied: "metric.id" }, as_of: { set: "the day of the study" },
          value: { computed: ["metric-reading.components", "metric.target"], by: "the distance from the average of the first looks to the target, on the wanted side of it, over three sample standard deviations of the first looks, to two decimals. It is below zero when the average is on the wrong side" },
          count: { computed: ["metric-reading.components"], by: "how many first looks it rests on" },
          note: { computed: ["metric-reading.components"], by: "a line that says the figure is a first sign only and names how many results it rests on, when they are fewer than thirty. With thirty or more there is no note" },
          source: { set: "the readings of the measure" },
        },
        example: {
          id: "room-before-the-limit-test-repair-days-to-return-2026-01-02", metric: "room-before-the-limit", entity: "test-repair-days-to-return", as_of: "2026-01-02", value: 0.67, count: 5, source: "the readings of the measure",
          note: "A first sign only: it rests on 5 results, and thirty are needed for a firm one.",
        },
        closes: [5],
      },
      asks({
        from: "13.3.1.4", wants: Inspection, subject: "whether-a-check-can-be-relied-on", of: { field: "metric.id", id: "test-repair-days-to-return" }, one: "one request for each check studied", closes: [2, 4, 6], drawn: ["metric.name", "metric.collection_method", "metric-reading.components", "requirement.statement", "requirement.weight", "obligation.title"], basis: ["metric/test-repair-days-to-return", "metric-reading/test-repair-days-to-return-2025-12", "requirement/test-back-in-five-days", "obligation/test-safety-report"],
        saying: "how the check was tried out: who checked, how many things and how many times, whether any tool was compared with a known standard and when that is due again, which requirement or duty rests on it, and that a named person has to give the verdict",
        about: "Test value: five return dates were read from the label, then once more by the same person and once by another. No tool is used, so nothing needs calibrating. The promise that a repaired item is back within five days rests on it. The safety report does not say how it must be made. Say whether this check can be relied on, and who says so.",
      }),
      asks({
        from: "13.3.1.4", wants: CorrectiveAction, subject: "a-check-that-gives-different-answers", of: { field: "metric.id", id: "test-repair-days-to-return" }, one: "one request for each check that gave different answers", closes: [7], only_when: "a repeat look gave another result than the first look at the same thing", due: { in_order: true, by: "rule" },
        drawn: ["metric.name", "metric.owner", "metric-reading.components", "metric-reading.note"], basis: ["metric/test-repair-days-to-return", "metric-reading/test-repair-days-to-return-2025-12"],
        saying: "why the check gives different answers, and what is changed about it, by whom and by when, before anyone relies on it again",
        about: "Test value: two of ten repeats gave another number of days, because some people read the day it was ready. Read only the day the customer had it. Test operations sees to it before anyone relies on the figure again.",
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
        also: [
          { id: "test-label-is-there", name: "Test value: label is there", information_need: "Test value", kind: "base", attribute: "items with a label, one for yes and zero for no", unit: "count", collection_method: "Look at the shelf", owner: "test-operations", status: "active" },
          { id: "test-hours-of-charge", name: "Test value: hours a battery lasts", information_need: "Test value", kind: "indicator", attribute: "hours until it is empty", unit: "hours", target: { value: 2, direction: "up" }, collection_method: "Timed by hand", owner: "test-operations", status: "active" },
        ],
        poor: { when: "it is no longer used", like: { status: "retired" }, then: { wait: "There is no need to trust a check nobody makes." } },
        changed: { propose_again: "A new way of counting has to be tried out afresh. A new limit only means working out the room again from the same results." },
        taken_back: { mark: "Both figures are marked, since the check they are about no longer stands." },
      },
      {
        record: MetricReading, for: "the results of the check so far, with the ones done twice", needed: true,
        missing: { ask: "Please check the same ten things twice, by two people if there are two. What did each check say?" },
        good: {
          id: "test-repair-days-to-return-2025-12", metric: "test-repair-days-to-return", as_of: "2025-12-31", value: 3, count: 5, components: looks([2, 2, 3, 4, 4], [2, 2, 3, 4, 4], [2, 2, 3, 5, 5]),
          note: "Test value: some read the day it was ready, and others the day the customer had it",
        },
        poor: { when: "it rests on one or two results", like: { value: 2, count: 2, components: looks([2, 2], [2, 2], [2, 2]) }, then: { ask: "Two results cannot show whether the check is steady. Can you check a few more things, each of them twice?" } },
        changed: { propose_again: "The two figures are worked out again when new results come in. The older ones stay as what was true on their day." },
        taken_back: { mark: "The verdict is marked, because the results it was given on were wrong." },
      },
      {
        record: Requirement, for: "how much depends on the check being right", needed: false,
        missing: { go_on: "The limit is taken from the measure itself, and the request says that no requirement stands behind it.", leaves: [{ write: 4, is: {
          about: "Test value: five return dates were read from the label, then once more by the same person and once by another. No tool is used, so nothing needs calibrating. No requirement stands behind it. The safety report does not say how it must be made. Say whether this check can be relied on, and who says so.", basis: ["metric/test-repair-days-to-return", "metric-reading/test-repair-days-to-return-2025-12", "obligation/test-safety-report"],
        } }] },
        good: { id: "test-back-in-five-days", statement: "Test value: a repaired item is back within five days", derives_from: ["test-goal"], status: "active", weight: 3 },
        poor: { when: "it matters least of all", like: { weight: 1 }, then: { go_on: "The request says that a single repeat is enough next time, since little is lost if the check is a bit off.", leaves: [{ write: 4, is: {
          about: "Test value: five return dates were read from the label, then once more by the same person and once by another. No tool is used, so nothing needs calibrating. The promise that a repaired item is back within five days rests on it. It matters least of all, so a single repeat is enough next time. The safety report does not say how it must be made. Say whether this check can be relied on, and who says so.",
        } }] } },
        changed: { mark: "A tighter requirement marks the verdict: a check good enough for ten days may be too coarse for two." },
        taken_back: { go_on: "What was learned about the check stays true, and the measure's own limit is used." },
      },
      {
        record: Obligation, for: "whether the law or a contract says how the check must be made or proved", needed: false,
        missing: { go_on: "The business sets its own bar, and the request says so.", leaves: [{ write: 4, is: {
          about: "Test value: five return dates were read from the label, then once more by the same person and once by another. No tool is used, so nothing needs calibrating. The promise that a repaired item is back within five days rests on it. No duty is on record, so the business sets its own bar. Say whether this check can be relied on, and who says so.", basis: ["metric/test-repair-days-to-return", "metric-reading/test-repair-days-to-return-2025-12", "requirement/test-back-in-five-days"],
        } }] },
        good: { id: "test-safety-report", title: "Test value: safety report", kind: "report", authority: "Test authority", basis: "Test value", recurrence: "annual", due_date: "2026-06-30", prep_days: 14, owner: "test-founder", status: "upcoming" },
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It sets no bar here, and the request does not name it.", leaves: [{ write: 4, is: {
          about: "Test value: five return dates were read from the label, then once more by the same person and once by another. No tool is used, so nothing needs calibrating. The promise that a repaired item is back within five days rests on it. Say whether this check can be relied on, and who says so.", basis: ["metric/test-repair-days-to-return", "metric-reading/test-repair-days-to-return-2025-12", "requirement/test-back-in-five-days"],
        } }] } },
        changed: { mark: "The verdict is marked if the authority now wants the check proved in another way." },
        taken_back: { go_on: "The check was proved to a higher bar than is now needed, and that does no harm." },
      },
    ],
    tries: [
      {
        when: "the check studied is a yes or no with no target", reads: { "metric-reading": { id: "test-label-is-there-2025-12", metric: "test-label-is-there", value: 0.75, count: 4, components: looks([1, 1, 1, 0], [1, 1, 1, 0], [1, 1, 0, 1]), note: "Test value: some counted a label with no name on it" } },
        leaves: [
          { write: 1, not_written: true },
          { write: 2, is: { id: "same-answer-twice-test-label-is-there-2026-01-02", entity: "test-label-is-there", value: 75, count: 4, components: [{ name: "Agreed when the same person checked again", value: 4 }, { name: "Agreed when another person checked", value: 2 }] } },
          { write: 3, not_written: true },
          { write: 4, is: { id: "wants-inspection--inspection--whether-a-check-can-be-relied-on-test-label-is-there",
            about: "Test value: four items on the shelf were looked at for a label, then once more by the same person and once by another. No tool is used, so nothing needs calibrating. The promise that a repaired item is back within five days rests on it. The safety report does not say how it must be made. Say whether this check can be relied on, and who says so.",
            basis: ["metric/test-label-is-there", "metric-reading/test-label-is-there-2025-12", "requirement/test-back-in-five-days", "obligation/test-safety-report"],
          } },
          { write: 5, is: { id: "wants-corrective-action--corrective-action--a-check-that-gives-different-answers-test-label-is-there",
            about: "Test value: two of eight repeats gave another answer, because some people counted a label with no name on it. Count only a label with a name. Test operations sees to it before anyone relies on the figure again.",
            basis: ["metric/test-label-is-there", "metric-reading/test-label-is-there-2025-12"],
          } },
        ],
      },
      {
        when: "another check is studied, and the first of the two measures is there already",
        reads: {
          metric: { id: "same-answer-twice", name: "Same answer twice", kind: "derived", attribute: "repeat checks that agree with the first", unit: "percent", target: { value: 90, direction: "up" }, collection_method: "From the repeated checks", measurement_function: "repeat checks that gave the same answer as the first, over all repeat checks" },
          "metric-reading": { id: "test-hours-of-charge-2025-12", metric: "test-hours-of-charge", value: 4, count: 3, components: looks([3, 4, 5], [3, 4, 5], [3, 4, 4]), note: "Test value: one person stopped the clock too soon" },
        },
        leaves: [
          { write: 0, not_written: true },
          { write: 2, is: { id: "same-answer-twice-test-hours-of-charge-2026-01-02", entity: "test-hours-of-charge", value: 83.33, count: 3, components: [{ name: "Agreed when the same person checked again", value: 3 }, { name: "Agreed when another person checked", value: 2 }] } },
          { write: 3, is: { id: "room-before-the-limit-test-hours-of-charge-2026-01-02", entity: "test-hours-of-charge", count: 3, note: "A first sign only: it rests on 3 results, and thirty are needed for a firm one." } },
          { write: 4, is: { id: "wants-inspection--inspection--whether-a-check-can-be-relied-on-test-hours-of-charge",
            about: "Test value: three batteries were timed by hand, then once more by the same person and once by another. Whether the clock was compared with a known standard is not on record. The promise that a repaired item is back within five days rests on it. The safety report does not say how it must be made. Say whether this check can be relied on, and who says so.",
            basis: ["metric/test-hours-of-charge", "metric-reading/test-hours-of-charge-2025-12", "requirement/test-back-in-five-days", "obligation/test-safety-report"],
          } },
          { write: 5, is: { id: "wants-corrective-action--corrective-action--a-check-that-gives-different-answers-test-hours-of-charge",
            about: "Test value: one of six repeats gave another number of hours, because one person stopped the clock too soon. Stop it only when the battery is empty. Test operations sees to it before anyone relies on the figure again.",
            basis: ["metric/test-hours-of-charge", "metric-reading/test-hours-of-charge-2025-12"],
          } },
        ],
      },
      {
        when: "another check gives the same answer every time on thirty things, and the second of the two measures is there already",
        reads: {
          metric: { id: "room-before-the-limit", name: "Room before the limit", kind: "derived", attribute: "distance from the average result to the limit, against the usual spread", unit: "ratio", target: { value: 1, direction: "up" }, collection_method: "From the readings", measurement_function: "the distance from the average to the nearer limit, over three standard deviations of the results" },
          "metric-reading": { id: "test-hours-of-charge-2025-12", metric: "test-hours-of-charge", value: 3, count: 30, components: looks(THIRTY, THIRTY, THIRTY), note: "Test value: nothing was odd" },
        },
        leaves: [
          { write: 1, not_written: true },
          { write: 2, is: { id: "same-answer-twice-test-hours-of-charge-2026-01-02", entity: "test-hours-of-charge", value: 100, count: 30, components: [{ name: "Agreed when the same person checked again", value: 30 }, { name: "Agreed when another person checked", value: 30 }] } },
          { write: 3, is: { id: "room-before-the-limit-test-hours-of-charge-2026-01-02", entity: "test-hours-of-charge", value: 0.4, count: 30 }, without: ["note"] },
          { write: 4, is: { id: "wants-inspection--inspection--whether-a-check-can-be-relied-on-test-hours-of-charge",
            about: "Test value: thirty batteries were timed by hand, then once more by the same person and once by another. Whether the clock was compared with a known standard is not on record. The promise that a repaired item is back within five days rests on it. The safety report does not say how it must be made. Say whether this check can be relied on, and who says so.",
            basis: ["metric/test-hours-of-charge", "metric-reading/test-hours-of-charge-2025-12", "requirement/test-back-in-five-days", "obligation/test-safety-report"],
          } },
          { write: 5, not_written: true },
        ],
      },
      {
        when: "every first look gave the same result", reads: { "metric-reading": { value: 3, components: looks([3, 3, 3, 3, 3], [3, 3, 3, 3, 3], [3, 3, 3, 4, 4]) } },
        leaves: [{ write: 1, not_written: true }, { write: 3, not_written: true }],
      },
    ],
    left: [],
  },
  "13.3.1.5": {
    leaves: "A person has agreed how quality is kept, each quality measure has a target and is read on a set rhythm, and there is one way to deal with work that is not good enough. A check that nobody has yet is asked to be given to a role.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one approval for each product, and one more whenever the plan is changed",
        fields: {
          id: { set: "how-we-keep-quality-in, the product the measures are for, then the day it is put to the person" },
          question: { set: "Do we work to this from now on?" },
          options: { written: ["metric.name", "requirement.statement", "requirement.weight", "risk.title", "risk.treatment_plan"], saying: "the whole of it in a few lines, which are what is measured and for which requirement, what is prevented and that the customer is told the same day when work is not good enough, and beside it changing it first" },
          answer: { asked: "Do you agree to work this way, or what should change first?" },
          reasons: { asked: "What makes this enough, and what are you leaving out on purpose?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-we-keep-quality-in-test-repair-2026-01-02", question: "Do we work to this from now on?",
          options: ["Yes: count the days until each item is back, label every item on arrival, and tell the customer the same day when one will be late", "Change it first"],
          answer: "Yes: count the days until each item is back, label every item on arrival, and tell the customer the same day when one will be late",
          reasons: [{ claim: "Test value: late returns are the only thing customers left over", kind: "for" }, { claim: "Test value: how the invoice looks is left out until someone complains", kind: "context" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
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
        only_when: "no process called when-work-is-not-good-enough is on record yet. Later plans point to the way already written", due: { in_order: true, by: "rule" },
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
        from: "13.3.1.5", wants: TeamPlan, subject: "who-checks-quality", of: { field: "metric.entity", id: "test-repair" }, one: "one request for each product", closes: [3], only_when: "the measure has no owner, or its owner is not a filled role on the team plan", due: { in_order: true, by: "rule" },
        drawn: ["metric.name", "metric.owner", "requirement.owner", "risk.treatment_plan", "team-plan.roles"], basis: ["metric/critical-to-quality-test-repair-late-return", "requirement/test-back-in-five-days", "risk/test-item-mislaid", "team-plan/team-plan"],
        saying: "which role makes each check, which role does the preventing, and who looks at the results",
        about: "Test value: nobody makes this check yet. The test operations role counts the days and labels every item on arrival. Test Person, who answers for the five days, looks at the count.",
      }),
    ],
    reads: [
      {
        record: Metric, for: "what is measured about the product, from 13.3.1.1", needed: true,
        missing: { wait: "A plan that measures nothing cannot be kept to. It opens once 13.3.1.1 has said what matters most to customers." },
        good: { id: "critical-to-quality-test-repair-late-return", name: "Test value: days until it is back", information_need: "Test value", kind: "indicator", entity: "test-repair", attribute: "days from hand-in to return", unit: "days", status: "proposed" },
        poor: { when: "it is no longer used", like: { status: "retired" }, then: { ask: "This is no longer measured. How will you know now that customers get what they were promised?" } },
        changed: { mark: "When what is counted changes, the agreed plan is marked, because its target was set for the old count." },
        taken_back: { mark: "The agreed plan is marked, since part of it can no longer be seen to be kept." },
      },
      {
        record: Requirement, for: "what the product must do, so nothing that matters is left out of the plan", needed: false,
        missing: { go_on: "The plan covers what is measured and nothing else, and the options say no requirement was read.", leaves: [
          { write: 0, is: { options: ["Yes: count the days until each item is back, label every item on arrival, and tell the customer the same day when one will be late. No requirement was read", "Change it first"], answer: "Yes: count the days until each item is back, label every item on arrival, and tell the customer the same day when one will be late. No requirement was read" } },
          { write: 3, is: { about: "Test value: nobody makes this check yet. The test operations role counts the days and labels every item on arrival. Nobody is named yet to look at the count.", basis: ["metric/critical-to-quality-test-repair-late-return", "risk/test-item-mislaid", "team-plan/team-plan"] } },
        ] },
        good: { id: "test-back-in-five-days", statement: "Test value: a repaired item is back within five days", derives_from: ["test-goal"], status: "active", weight: 3, owner: "Test Person" },
        poor: { when: "it matters least of all", like: { weight: 1 }, then: { go_on: "The plan leaves it out and says so, because a short plan is one that gets kept.", leaves: [
          { write: 0, is: { options: ["Yes: count the days until each item is back, label every item on arrival, and tell the customer the same day when one will be late. The five days are left out as a promise, since they matter least", "Change it first"], answer: "Yes: count the days until each item is back, label every item on arrival, and tell the customer the same day when one will be late. The five days are left out as a promise, since they matter least" } },
          { write: 3, is: { about: "Test value: nobody makes this check yet. The test operations role counts the days and labels every item on arrival. Nobody is named yet to look at the count.", basis: ["metric/critical-to-quality-test-repair-late-return", "risk/test-item-mislaid", "team-plan/team-plan"] } },
        ] } },
        changed: { propose_again: "A new or stricter one that weighs 3 is put to the person as a change to the plan. A lighter one waits until the plan is next opened." },
        taken_back: { mark: "The part of the plan that served it is marked, as work that can perhaps stop." },
      },
      {
        record: Risk, for: "what could go wrong and what is done to prevent it, asked for in 13.3.1.2", needed: false,
        missing: { go_on: "The plan then only checks and prevents nothing, and the person is told so before they agree.", leaves: [
          { write: 0, is: { options: ["Yes: count the days until each item is back, and tell the customer the same day when one will be late. Nothing is done yet to prevent it", "Change it first"], answer: "Yes: count the days until each item is back, and tell the customer the same day when one will be late. Nothing is done yet to prevent it" } },
          { write: 3, is: { about: "Test value: nobody makes this check yet. The test operations role counts the days. Test Person, who answers for the five days, looks at the count.", basis: ["metric/critical-to-quality-test-repair-late-return", "requirement/test-back-in-five-days", "team-plan/team-plan"] } },
        ] },
        good: {
          id: "test-item-mislaid", title: "Test value: an item is mislaid", cause: "Items carry no name", consequence: "The customer waits", category: "operational", owner: "test-operations",
          likelihood: { low: 0.1, high: 0.4 }, impact: { low: 50, high: 300, currency: "USD", estimate: { basis: "Test value", by: "test-founder" } }, treatment: "reduce", treatment_plan: "Label every item", status: "treating", review_date: "2026-06-30",
        },
        poor: { when: "it is closed", like: { status: "closed" }, then: { go_on: "It is left out of what the person is asked to agree to, and of the request.", leaves: [
          { write: 0, is: { options: ["Yes: count the days until each item is back, and tell the customer the same day when one will be late", "Change it first"], answer: "Yes: count the days until each item is back, and tell the customer the same day when one will be late" } },
          { write: 3, is: { about: "Test value: nobody makes this check yet. The test operations role counts the days. Test Person, who answers for the five days, looks at the count.", basis: ["metric/critical-to-quality-test-repair-late-return", "requirement/test-back-in-five-days", "team-plan/team-plan"] } },
        ] } },
        changed: { mark: "A risk that is now more likely marks the plan. One that is less likely waits for the next time." },
        taken_back: { go_on: "What prevents it does no harm for now. Its owner says whether to stop doing it." },
      },
      {
        record: TeamPlan, for: "which roles there are to give the checks to", needed: false,
        missing: { go_on: "The founder does every check, and the request asks for someone to share them with.", leaves: [{ write: 3, is: {
          about: "Test value: nobody makes this check yet, and there is no team plan. The founder counts the days and labels every item on arrival until somebody shares the work. Test Person, who answers for the five days, looks at the count.", basis: ["metric/critical-to-quality-test-repair-late-return", "requirement/test-back-in-five-days", "risk/test-item-mislaid"],
        } }] },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "no role on it is filled", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "planned" }] }, then: { go_on: "Nobody can take a check yet, so the founder does them until a role is filled.", leaves: [{ write: 3, is: {
          about: "Test value: nobody makes this check yet, and no role on the team plan is filled. The founder counts the days and labels every item on arrival until the test operations role is filled. Test Person, who answers for the five days, looks at the count.",
        } }] } },
        changed: { propose_again: "When a role that makes a check goes, another one is asked for, so that no check quietly stops." },
        taken_back: { mark: "Who does what is marked, and the founder does the checks until a plan stands." },
      },
      {
        record: Process, for: "whether the way of dealing with work that is not good enough is written down already", needed: false,
        missing: { go_on: "With no process at all, the way is not there either, so it is written down.", leaves: [] },
        good: { id: "test-repairing", name: "Test repairing", purpose: "Test value", trigger: "An item is handed in", owner: "test-operations", status: "active" },
        poor: { when: "it is no longer in use", like: { status: "retired" }, then: { go_on: "It is another process and not the way of dealing with such work, so nothing changes.", leaves: [] } },
        changed: { go_on: "The agreed plan points to the way by its name, so it holds as the way then stands." },
        taken_back: { propose_again: "The way is written again as a draft when the plan is next opened." },
      },
    ],
    tries: [
      {
        when: "the same things stand under other names, for another product", reads: { metric: { id: "critical-to-quality-test-rental-late-return", entity: "test-rental" }, requirement: { id: "test-back-in-time" }, risk: { id: "test-item-lost" } },
        leaves: [
          { write: 0, is: { id: "how-we-keep-quality-in-test-rental-2026-01-02" } },
          { write: 3, is: { id: "wants-team-plan--team-plan--who-checks-quality-test-rental", basis: ["metric/critical-to-quality-test-rental-late-return", "requirement/test-back-in-time", "risk/test-item-lost", "team-plan/team-plan"] } },
        ],
      },
      { when: "a filled role owns the measure", reads: { metric: { owner: "test-operations" } }, leaves: [{ write: 3, not_written: true }] },
      {
        when: "the owner of the measure is no role on the team plan", reads: { metric: { owner: "test-front-desk" } },
        leaves: [{ write: 3, is: { about: "Test value: the test front desk has this check and is no role on the team plan. The test operations role counts the days and labels every item on arrival. Test Person, who answers for the five days, looks at the count." } }],
      },
      { when: "the way of dealing with such work is written already", reads: { process: { id: "when-work-is-not-good-enough", name: "When work is not good enough", steps: [{ id: "stop", do: "Put the work aside" }], ends_when: "The customer has what was promised" } }, leaves: [{ write: 2, not_written: true }] },
    ],
    left: [
      { contents: [1], why: "No record type has a field for it. What the plan brings together is drawn from the measures, the requirements and the risks whenever it is shown, and it holds from the day it was decided." },
      { contents: [2], why: "They stand already. 13.3.1.1 writes each trait with its lowest and highest figure, and the options of the decision name them in a few lines." },
      { contents: [5], why: "An audit has no field yet for the day it is planned to take place, so the reviews ahead cannot be kept." },
      { contents: [6], why: "13.3.1.2 has asked for each risk and what prevents it. The plan reads them and does not ask a second time." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
