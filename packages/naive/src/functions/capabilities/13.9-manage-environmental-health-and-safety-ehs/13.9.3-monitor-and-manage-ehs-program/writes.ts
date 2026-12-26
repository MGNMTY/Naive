// What the silent activities of 13.9.3 "Monitor and manage EHS program" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { WasteManifest } from "../../../../records/types/waste-manifest.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

/** A duty the law sets, as test values. Each activity below reads it for a different reason. */
const testDuty = {
  id: "test-duty", title: "Test duty: keep solvent waste apart and have it collected", kind: "other", authority: "Test authority", basis: "Test rule 1",
  recurrence: "annual", due_date: "2026-06-30", prep_days: 10, owner: "test-founder", status: "upcoming",
};

export const writes: Specifications = {
  "13.9.3.1": {
    leaves: "For each piece of safety or environment work, one measure and one reading say what it has saved, one decision says whether it is kept, changed or stopped, and when it goes on costing money, a budget line for it is asked of finance.",
    writes: [
      {
        record: Metric, act: "create", one: "one measure of what one piece of safety or environment work saves",
        only_when: "no measure of what this work saves stands yet",
        fields: {
          id: { set: "saved-by and the project" }, name: { written: ["project.name"], saying: "money saved by this piece of work" },
          information_need: { set: "Does this work save more than it costs?" },
          kind: { set: "derived" }, entity: { copied: "project.id" }, attribute: { set: "money saved in the period" }, unit: { copied: "project.cost_to_date.currency" },
          measurement_function: { set: "what waste, materials, time on rules and lost working days cost in a period of the same length before the work began, less what they cost in this period" },
          limitations: { asked: "Which prices and hourly rates did you use, and what did you take for granted?" },
          frequency: { set: "yearly" }, owner: { copied: "project.sponsor" },
        },
        example: {
          id: "saved-by-test-solvent-swap", name: "Money saved by the test solvent swap", information_need: "Does this work save more than it costs?",
          kind: "derived", entity: "test-solvent-swap", attribute: "money saved in the period", unit: "USD",
          measurement_function: "what waste, materials, time on rules and lost working days cost in a period of the same length before the work began, less what they cost in this period",
          limitations: ["Test value: an hour of work is counted at 30 dollars", "Test value: the price of a waste collection did not change"],
          frequency: "yearly", owner: "test-founder",
        },
        closes: [5],
      },
      {
        record: MetricReading, act: "create", one: "one reading for each piece of work and period",
        fields: {
          id: { set: "the measure and the last day of the period" }, metric: { set: "the measure this activity wrote for the same piece of work, now or in an earlier period" },
          entity: { copied: "project.id" }, period_start: { set: "the first day of the period" }, as_of: { set: "the last day of the period" },
          components: { asked: "What did waste, materials, time on rules and lost working days cost in this period, and in one of the same length before the work began?" },
          value: { set: "the cost before less the cost now, worked out from the answer, and below zero when the work saved nothing" },
          source: { asked: "Which bills or notes do these figures come from?" },
        },
        example: {
          id: "saved-by-test-solvent-swap-2026-12-31", metric: "saved-by-test-solvent-swap", entity: "test-solvent-swap", period_start: "2026-01-01", as_of: "2026-12-31",
          components: [{ name: "Test value: waste collections before", value: 900, unit: "USD" }, { name: "Test value: waste collections now", value: 300, unit: "USD" }],
          value: 600, source: "Test value: the waste collector's bills",
        },
        closes: [3],
      },
      {
        record: Project, act: "modify", one: "the piece of work that was weighed, now also naming the measure that shows what it saves, so the time to earn its cost back can be worked out",
        only_when: "the project does not name that measure yet",
        fields: { benefits: { written: ["project.benefits", "project.purpose"], saying: "the benefits already named, left as they are, and one more for what the work saves, with the measure written here beside it" } },
        example: { benefits: [{ what: "Test value: solvent waste in a year, in kg", metric: "waste-made", target: 20, for: "business", due: "2026-12-31" }, { what: "Test value: less paid for waste collections", metric: "saved-by-test-solvent-swap", for: "business" }] },
        closes: [6],
      },
      {
        record: DecisionRecord, act: "create", one: "one decision for each piece of work and period",
        fields: {
          id: { set: "is-it-worth-it, the project and the year" },
          question: { written: ["project.name"], saying: "whether to keep, change or stop this piece of work" },
          options: { written: ["project.name", "obligation.title"], saying: "keep it, change it or stop it, with stopping left out when a law requires the work whatever it costs" },
          answer: { asked: "Here is what it cost and what it saved. Do you keep it, change it or stop it?" },
          reasons: { asked: "Why? Count what money does not show too, such as nobody being hurt." },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "when the person answered" }, status: { set: "decided" },
        },
        example: {
          id: "is-it-worth-it-test-solvent-swap-2026", question: "Do we keep, change or stop the test solvent swap?",
          options: ["Keep it as it is", "Change it", "Stop it"], answer: "Keep it as it is",
          reasons: [{ claim: "Test value: it saved 600 dollars this year and cost 400 in all", kind: "for" }],
          decided_by: "test-founder", decided_at: "2027-01-05T10:00:00Z", status: "decided",
        },
        closes: [7],
      },
      asks({
        from: "13.9.3.1", wants: Budget, only_when: "the work goes on costing money and the budget has no line for it", closes: [1], drawn: ["project.name", "project.budget", "money-summary.monthly_net"], basis: ["project/test-solvent-swap"],
        saying: "a line of its own for each piece of safety or environment work, with the amount planned for each month, and what the business has left each month to pay for it",
        about: "Test value: one budget line for the test solvent swap, 30 dollars a month from January 2027 for the water-based product. The business has 2,000 dollars left over each month.",
      }),
    ],
    reads: [
      {
        record: Project, for: "each piece of safety or environment work, what it is for and what it has cost so far", needed: true,
        missing: { wait: "With no such work under way there is no cost to weigh. It opens once one has started, such as the one 13.9.3.4 writes." },
        good: {
          id: "test-solvent-swap", name: "Test solvent swap", purpose: "Test value: less solvent waste to store and pay for", sponsor: "test-founder", status: "active",
          budget: { value: 400, currency: "USD" }, cost_to_date: { value: 400, currency: "USD" },
          benefits: [{ what: "Test value: solvent waste in a year, in kg", metric: "waste-made", target: 20, for: "business", due: "2026-12-31" }],
        },
        poor: { when: "nothing has been spent on it yet", like: { cost_to_date: { value: 0, currency: "USD" } }, then: { wait: "There is nothing to weigh until some money has been spent. It opens at the first cost." } },
        changed: { propose_again: "When the cost moves, the next period is weighed with the new cost. The reading of a past period stays as it was." },
        taken_back: { mark: "The decision is marked, since the work it keeps, changes or stops is no longer there." },
      },
      {
        record: MoneySummary, for: "what the business has left each month to pay for the work", needed: false,
        missing: { go_on: "The budget line is asked for without saying what the business can afford, and the result says so.", leaves: [] },
        good: { source: "records", as_of: "2026-12-31T00:00:00Z", cash: { amount: 2000000, currency: "USD" }, monthly_net: { amount: 200000, currency: "USD" } },
        poor: { when: "it is in another currency than the work", like: { monthly_net: { amount: 200000, currency: "EUR" } }, then: { go_on: "The two are not compared, and the request says that they are in different currencies.", leaves: [] } },
        changed: { go_on: "Money moves every day, and whether the work pays for itself does not depend on it. The next period reads it again." },
        taken_back: { mark: "The budget request is marked, because the amount left each month in it no longer has a source." },
      },
      {
        record: Obligation, for: "which part of the work a law requires, so that stopping it is not offered", needed: false,
        missing: { go_on: "All three choices are offered, and the question says that no law on this work is on record.", leaves: [] },
        good: testDuty,
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is passed over, and stopping the work is offered.", leaves: [] } },
        changed: { mark: "A decision to stop is marked when a new law requires the work. A decision to keep it is left alone." },
        taken_back: { propose_again: "Work kept only because of that law is put to a person again, now with stopping as a choice." },
      },
    ],
    tries: [],
    left: [
      { contents: [2], why: "A charge in the spend register cannot yet name the project it belongs to, so what was spent cannot be split by what it bought. The total is read from the project's cost to date." },
      { contents: [4], why: "It waits for a record of injuries and incidents that also says what each one cost. Until then the reading counts lost days only as a person answers them." },
    ],
  },
  "13.9.3.4": {
    leaves: "One reading for each kind of waste says how much there is in a year, one decision says how it will be cut at the source, and when that takes more than a day, one project with a sponsor, targets and dates carries it out.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each kind of waste, water or energy in the last full year",
        fields: {
          id: { set: "the measure, the kind and the last day of the year" }, metric: { copied: "metric.id" },
          entity: { asked: "What do you throw away, pour away, burn or use a lot of? Name each kind." },
          value: { asked: "How much of it came in or went out in the last year? The bills or the collector's notes show it." },
          unit: { copied: "metric.unit" },
          period_start: { set: "the first day of that year" }, as_of: { set: "the last day of that year" },
          source: { asked: "Which bills or notes is that from?" },
          note: { computed: ["waste-manifest.shipped", "waste-manifest.wastes[].quantity"], by: "the amount shipped as hazardous waste in the same year, so the answer can be checked against it, or that no shipment is on record" },
        },
        example: {
          id: "waste-made-test-solvent-2025-12-31", metric: "waste-made", entity: "test solvent", value: 120, unit: "kg", period_start: "2025-01-01", as_of: "2025-12-31",
          source: "Test value: four notes from the waste collector", note: "Test value: 120 kg is on record as shipped in the same year.",
        },
        closes: [3],
      },
      {
        record: DecisionRecord, act: "create", one: "one decision on how the business will make less waste",
        fields: {
          id: { set: "how-we-make-less-waste" }, question: { set: "What will we change so that less waste and pollution is made in the first place?" },
          candidates: { written: ["hazardous-substance.name", "hazardous-substance.hazard_classes", "obligation.title"], saying: "each way to make less at the source, such as a safer material, a smaller order or a changed step, before any way to treat it afterwards" },
          answer: { asked: "Which of these will you do?" },
          reasons: { asked: "Why this one, and not the others?" },
          outcomes: { asked: "How much less do you expect from it, and by when?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "when the person answered" }, status: { set: "decided" },
        },
        example: {
          id: "how-we-make-less-waste", question: "What will we change so that less waste and pollution is made in the first place?",
          candidates: [
            { id: "water-based-cleaner", label: "Clean with a water-based product", why: "Test value: it would replace the solvent and end its waste", proposed_by: { kind: "agent" } },
            { id: "order-less", label: "Order smaller cans", why: "Test value: about a fifth is thrown away out of date", proposed_by: { kind: "agent" } },
          ],
          answer: "water-based-cleaner", reasons: [{ claim: "Test value: it ends the waste and not only a part of it", kind: "for" }],
          outcomes: [{ id: "less-solvent", projected: "Test value: solvent waste falls from 120 kg to 20 kg a year", by: "2026-12-31", result: "pending" }],
          decided_by: "test-founder", decided_at: "2026-01-05T10:00:00Z", status: "decided",
        },
        closes: [5],
      },
      {
        record: Project, act: "create", one: "one project that carries the decision out",
        only_when: "the way chosen takes more than a change made the same day",
        fields: {
          id: { set: "make-less-waste" }, name: { set: "Make less waste" },
          purpose: { written: ["obligation.title", "hazardous-substance.name"], saying: "why the business does this, naming the duty it meets when there is one" },
          sponsor: { asked: "Who stands behind this work and answers for what it brings?" },
          decision: { set: "the decision written above, which is the sign-off" },
          starts: { asked: "When does it start?" }, ends: { asked: "When must it be done?" },
          benefits: { asked: "By how much do you want to cut each kind of waste, and by what day?" },
          status: { set: "proposed" },
        },
        example: {
          id: "make-less-waste", name: "Make less waste", purpose: "Test value: to stop storing and paying for solvent waste, and to meet the test duty with less work", sponsor: "test-founder",
          decision: "how-we-make-less-waste", starts: "2026-02-01", ends: "2026-12-31",
          benefits: [{ what: "Test value: solvent waste in a year, in kg", metric: "waste-made", target: 20, for: "business", due: "2026-12-31" }], status: "proposed",
        },
        closes: [1, 6],
      },
    ],
    reads: [
      {
        record: Metric, for: "the measure of waste each reading and target is taken in", needed: true,
        missing: { wait: "It opens once 13.9.3.2 has said how waste is measured. A target with no measure cannot be checked." },
        good: { id: "waste-made", name: "Waste made", information_need: "Test value: do we make less waste than last year?", kind: "base", attribute: "weight of waste in a year", unit: "kg", status: "active" },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { ask: "Which measure of waste takes its place?" } },
        changed: { mark: "The project's targets are marked, because a target in the old unit may mean nothing in the new one." },
        taken_back: { mark: "The readings and the targets are marked until another measure of waste stands." },
      },
      {
        record: HazardousSubstance, for: "the harmful materials the business keeps, which come first when choosing what to cut", needed: false,
        missing: { go_on: "Many businesses keep none. The ways are drawn from the ordinary waste a person names, and the result says that no harmful material is on record.", leaves: [] },
        good: { id: "test-solvent", name: "Test solvent", status: "active", hazard_classes: ["Flammable liquid category 2"], quantity: { amount: 30, unit: "l" } },
        poor: { when: "the business no longer keeps it", like: { status: "retired" }, then: { go_on: "It is passed over, since there is nothing left of it to cut.", leaves: [] } },
        changed: { propose_again: "A new harmful material adds ways to cut it, and a person is asked again. A changed amount alone does not." },
        taken_back: { mark: "The project is marked when that material was the one it cuts." },
      },
      {
        record: WasteManifest, for: "what was shipped as hazardous waste in the year, to check the answer against", needed: false,
        missing: { go_on: "The person's figure stands alone, and the note on the reading says that no shipment is on record.", leaves: [] },
        good: { id: "test-shipment", status: "settled", shipped: "2025-03-01", wastes: [{ id: "test-line", shipping_name: "Test solvent waste", quantity: { amount: 120, unit: "kg" } }] },
        poor: { when: "the shipment was cancelled", like: { status: "void" }, then: { go_on: "It is not counted, because nothing left the site.", leaves: [] } },
        changed: { mark: "The reading of that year is marked when the amount shipped no longer matches it." },
        taken_back: { mark: "The reading of that year is marked, since what it was checked against is gone." },
      },
      {
        record: Obligation, for: "the duties on waste and pollution that the work helps to meet", needed: false,
        missing: { go_on: "The purpose rests on what the business gains, and the result says that no duty on waste is on record.", leaves: [] },
        good: testDuty,
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "The purpose does not name it.", leaves: [] } },
        changed: { mark: "The project is marked when the duty now asks for more than its targets reach." },
        taken_back: { mark: "The purpose is marked when that duty was the reason for the work. Less waste may still be worth having." },
      },
    ],
    tries: [],
    left: [
      { contents: [2, 4], why: "They wait for a record of each waste that says what makes it and what is already done with it. The readings name the kinds of waste until then." },
      { contents: [7], why: "It waits for a record of a round of checks: the place, how often, the day and what was found." },
    ],
  },
  "13.9.3.5": {
    leaves: "The people function is asked to plan how each person learns the dangers of their own work, and, once somebody has learned it, to record that they can do it.",
    writes: [
      asks({
        from: "13.9.3.5", wants: TrainingPlan, closes: [4], drawn: ["people.people[].role", "hazardous-substance.name", "hazardous-substance.protection", "obligation.title"], basis: ["people/people", "hazardous-substance/test-solvent"],
        saying: "for each role, the dangers met in its work that the person must know, how each is best taught and by whom, with showing it at the work itself put before a course",
        about: "Test value: the workshop role handles test solvent. Teach storage, gloves and what to do after a spill, shown at the bench by someone who knows it. Everyone learns the way out and where first aid is kept.",
      }),
      asks({
        from: "13.9.3.5", wants: TrainingRecord, only_when: "somebody has learned it, or can already show that they can do it", closes: [5, 6], drawn: ["people.people[].id", "hazardous-substance.name", "obligation.basis"], basis: ["people/people", "obligation/test-duty"],
        saying: "one dated entry for each person and danger, with the proof that they can now do it, by a test or by being watched at work, and the day a certificate runs out when a law asks for one",
        about: "Test value: one entry each for the two people who handle test solvent, saying the day, who watched them clear up a practice spill, and whether they did it right.",
      }),
    ],
    reads: [
      {
        record: People, for: "who works here and in which role, so each learns the dangers of their own work", needed: true,
        missing: { wait: "It opens once the people of the business are on record. A business of one person still counts." },
        good: { venture: "test-business", mode: "team", people: [{ id: "test-person", name: "Test person", role: "test-workshop", hours_per_week: 20 }] },
        poor: {
          when: "nobody on it gives the business any time yet", like: { people: [{ id: "test-person", name: "Test person", role: "test-workshop", hours_per_week: 0 }] },
          then: { wait: "Nobody is at work to be hurt. It opens when one person starts." },
        },
        changed: { propose_again: "A new person, or one who changes role, is asked for before they start the work. Nobody else is taught again." },
        taken_back: { mark: "What was asked for that person is marked. What others need still stands." },
      },
      {
        record: HazardousSubstance, for: "the harmful materials people handle, and the protection each one calls for", needed: false,
        missing: { go_on: "The request covers what every workplace needs: the way out, first aid and safe lifting. It says that no harmful material is on record.", leaves: [] },
        good: { id: "test-solvent", name: "Test solvent", status: "active", protection: "Test value: gloves, eye protection and an open window" },
        poor: { when: "the business no longer keeps it", like: { status: "retired" }, then: { go_on: "Nothing is asked about it, since nobody handles it now.", leaves: [] } },
        changed: { propose_again: "When the protection it calls for changes, those who handle it are taught again, and nobody else." },
        taken_back: { mark: "The part of the plan about that material is marked." },
      },
      {
        record: Obligation, for: "the laws that say who must be trained, and what proof must be kept", needed: false,
        missing: { go_on: "Training is asked for because of the dangers alone, and the request says that no law on training is on record, which a person should check.", leaves: [] },
        good: { ...testDuty, title: "Test duty: show each person how to handle solvent before they use it" },
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is not given as a reason to train.", leaves: [] } },
        changed: { propose_again: "When the law asks for more, or for newer proof, a new request names only what is now missing." },
        taken_back: { go_on: "Training that no law asks for any more still keeps people safe, so the plan stands." },
      },
    ],
    tries: [],
    left: [
      { contents: [1], why: "A need in a training plan names people and cannot yet name a role, so a new person in the same role would start with nothing. The request says the role in words." },
      { contents: [2, 3], why: "They wait for a record of a safety course that names the law or danger behind it and says how often it must be held." },
    ],
  },
  "13.9.3.6": {
    leaves: "An answer about health or safety that others will need again is kept as an article, with nothing in it about the person who asked.",
    writes: [
      {
        record: KnowledgeArticle, act: "create", one: "one article for each question worth answering once for everybody. A question about one person's health is answered in private and never becomes one",
        fields: {
          id: { set: "the question in a few words" },
          title: { asked: "What would someone type to find this answer?" },
          issue: { asked: "What did they need or notice? Leave out who asked, and anything about their health." },
          environment: { written: ["policy.scope"], saying: "who the answer holds for, such as staff only or everyone on site" },
          resolution: { asked: "What did you tell them to do, and what was done about it?" },
          cause: { written: ["policy.rules[].text", "obligation.title", "obligation.basis"], saying: "the rule or law that entitles people to this, or that none is on record" },
          audience: { set: "internal" },
          owner: { asked: "Who answers the next question like this?" },
          status: { set: "draft" },
        },
        example: {
          id: "test-how-to-report-a-danger", title: "Test value: how do I report something that looks unsafe?", issue: "Test value: a cable lay across the way out and nobody knew who to tell",
          environment: "Test value: everyone who works on site", resolution: "Test value: move away from it, tell the founder the same day, and do not use that way out until it is clear",
          cause: "Test value: our own rule says that anyone may stop work that looks unsafe", audience: "internal", owner: "test-founder", status: "draft",
        },
        closes: [7],
      },
    ],
    reads: [
      {
        record: Policy, for: "the business's own safety rules, and who they cover", needed: false,
        missing: { go_on: "People need help before the rules are written. The article rests on the law and on the person who answered, and says that the business has no rule on it yet.", leaves: [] },
        good: {
          id: "test-safety-policy", title: "Test safety policy", topic: "other", purpose: "Test value: nobody is hurt at work", scope: "Test value: everyone who works on site", owner: "test-founder",
          rules: [{ id: "stop-work", text: "Anyone may stop work that looks unsafe" }], effective_from: "2026-01-01", review_date: "2027-01-01", status: "approved",
        },
        poor: { when: "the policy is still a draft", like: { status: "draft" }, then: { go_on: "It is not quoted, because nobody is held to it yet.", leaves: [] } },
        changed: { mark: "Each article that quotes the changed rule is marked for its owner to read again. The others are not." },
        taken_back: { mark: "Each article that rests on it is marked, so nobody is promised something that no longer holds." },
      },
      {
        record: Obligation, for: "the law that entitles a person to what they ask for", needed: false,
        missing: { go_on: "The article says that no law on this is on record. It never says that there is none.", leaves: [] },
        good: { ...testDuty, title: "Test duty: give protective gloves free of charge" },
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "The article does not promise it.", leaves: [] } },
        changed: { mark: "Articles that name it are marked, because what people are owed may have moved." },
        taken_back: { mark: "Articles that name it are marked, and a person says whether the business still gives it." },
      },
    ],
    tries: [],
    left: [{ contents: [1, 2, 3, 4, 5, 6], why: "They wait for a record of one request for help: who asks, what about, how urgent it is, who must answer, by when and the answer. The service request serves only what the IT side provides, and is not used in its place." }],
  },
};

export const unspecified: readonly Unspecified[] = [
  {
    activity: "13.9.3.3",
    why: "All of it waits for two records that do not exist yet: an emergency plan, for the emergencies, who is in charge, the steps, who to call, the ways out and the equipment, and a safety activity, for the drills held and what they showed.",
  },
];
