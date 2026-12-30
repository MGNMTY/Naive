// What the silent activities of 13.9.3 "Monitor and manage EHS program" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.
// 13.9.3.3 was written with the activity, and nobody has agreed it yet.

import { Budget } from "../../../../records/types/budget.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { EmergencyPlan } from "../../../../records/types/emergency-plan.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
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
    leaves: "For each piece of safety or environment work, one measure and one reading say what it has saved, one decision says whether it is kept, changed or stopped, and while it is active and its budget names no budget record, a budget line for it is asked of finance.",
    writes: [
      {
        record: Metric, act: "create", one: "one measure of what one piece of safety or environment work saves",
        only_when: "no benefit of the project names the measure saved-by and the project yet", due: { in_order: true, by: "rule" },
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
          entity: { copied: "project.id" }, period_start: { set: "the first day of the last full year" }, as_of: { set: "the last day of the last full year" },
          components: { asked: "What did waste, materials, time on rules and lost working days cost in this period, and in one of the same length before the work began?" },
          value: { set: "the costs before added up, less the costs now added up, worked out from the answer, and below zero when the work saved nothing. The name of each cost ends with before or now" },
          source: { asked: "Which bills or notes do these figures come from?" },
        },
        example: {
          id: "saved-by-test-solvent-swap-2025-12-31", metric: "saved-by-test-solvent-swap", entity: "test-solvent-swap", period_start: "2025-01-01", as_of: "2025-12-31",
          components: [{ name: "Test value: waste collections before", value: 900, unit: "USD" }, { name: "Test value: waste collections now", value: 300, unit: "USD" }],
          value: 600, source: "Test value: the waste collector's bills",
        },
        closes: [3],
      },
      {
        record: Project, act: "modify", one: "the piece of work that was weighed, now also naming the measure that shows what it saves, so the time to earn its cost back can be worked out",
        only_when: "no benefit of the project names the measure saved-by and the project yet", due: { in_order: true, by: "rule" },
        fields: { benefits: { written: ["project.benefits", "project.purpose"], saying: "the benefits already named, left as they are, and one more for what the work saves, with the measure written here beside it" } },
        example: { benefits: [{ what: "Test value: solvent waste in a year, in kg", metric: "waste-made", target: 20, for: "business", due: "2026-12-31" }, { what: "Test value: less paid for waste collections", metric: "saved-by-test-solvent-swap", for: "business" }] },
        closes: [6],
      },
      {
        record: DecisionRecord, act: "create", one: "one decision for each piece of work and period",
        fields: {
          id: { set: "is-it-worth-it, the project and the year weighed" },
          question: { written: ["project.name", "obligation.title", "obligation.status"], saying: "whether to keep, change or stop this piece of work, with the law that requires it, or that none is on record" },
          options: { written: ["project.name", "obligation.title"], saying: "keep it, change it or stop it, with stopping left out when a law requires the work whatever it costs" },
          answer: { asked: "Here is what it cost and what it saved. Do you keep it, change it or stop it?" },
          reasons: { asked: "Why? Count what money does not show too, such as nobody being hurt." },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" }, status: { set: "decided" },
        },
        example: {
          id: "is-it-worth-it-test-solvent-swap-2025", question: "Do we keep or change the test solvent swap? Stopping is left out, because a test duty requires a safer cleaner in place of the solvent.",
          options: ["Keep it as it is", "Change it"], answer: "Keep it as it is",
          reasons: [{ claim: "Test value: it saved 600 in the year and cost 400 in all", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [7],
      },
      asks({
        from: "13.9.3.1", wants: Budget, subject: "safety-or-environment-work", of: { field: "project.id", id: "test-solvent-swap" }, one: "one request for each piece of work", only_when: "the work is still active and its budget does not name the budget record the money comes from", due: { in_order: true, by: "rule" }, closes: [1], drawn: ["project.name", "project.budget", "money-summary.monthly_net"], basis: ["project/test-solvent-swap", "money-summary/_summary"],
        saying: "a line of its own for each piece of safety or environment work, with the amount the project planned, spread over the months it is needed in, and what the business has left each month to pay for it",
        about: "Test value: one budget line for the test solvent swap, 400 dollars spread over the twelve months of 2026. The business has 2,000 dollars left over each month.",
      }),
    ],
    reads: [
      {
        record: Project, for: "each piece of safety or environment work, which is known by the portfolio it sits in, what it is for and what it has cost so far", needed: true,
        missing: { wait: "With no such work under way there is no cost to weigh. It opens once one has started, such as the one 13.9.3.4 writes." },
        good: {
          id: "test-solvent-swap", name: "Test solvent swap", purpose: "Test value: less solvent waste to store and pay for", portfolio: "safety-and-environment", sponsor: "test-founder", status: "active",
          budget: { value: 400, currency: "USD" }, cost_to_date: { value: 400, currency: "USD" },
          benefits: [{ what: "Test value: solvent waste in a year, in kg", metric: "waste-made", target: 20, for: "business", due: "2026-12-31" }],
        },
        poor: { when: "nothing has been spent on it yet", like: { cost_to_date: { value: 0, currency: "USD" } }, then: { wait: "There is nothing to weigh until some money has been spent. It opens at the first cost." } },
        changed: { propose_again: "When the cost moves, the next period is weighed with the new cost. The reading of a past period stays as it was." },
        taken_back: { mark: "The decision is marked, since the work it keeps, changes or stops is no longer there." },
      },
      {
        record: MoneySummary, for: "what the business has left each month to pay for the work", needed: false,
        missing: { go_on: "The budget line is asked for without saying what the business can afford, and the request says so.", leaves: [{ write: 4, is: { about: "Test value: one budget line for the test solvent swap, 400 dollars spread over the twelve months of 2026. What the business has left over each month is not on record.", basis: ["project/test-solvent-swap"] } }] },
        good: { source: "records", as_of: "2026-01-01T00:00:00Z", cash: { amount: 2000000, currency: "USD" }, monthly_net: { amount: 200000, currency: "USD" } },
        poor: { when: "it is in another currency than the work", like: { monthly_net: { amount: 200000, currency: "EUR" } }, then: { go_on: "The two are not compared, and the request says that they are in different currencies.", leaves: [{ write: 4, is: { about: "Test value: one budget line for the test solvent swap, 400 dollars spread over the twelve months of 2026. What the business has left over each month is counted in euros, so the two are not compared." } }] } },
        changed: { go_on: "Money moves every day, and whether the work pays for itself does not depend on it. The next period reads it again." },
        taken_back: { mark: "The budget request is marked, because the amount left each month in it no longer has a source." },
      },
      {
        record: Obligation, for: "which part of the work a law requires, so that stopping it is not offered", needed: false,
        missing: { go_on: "All three choices are offered, and the question says that no law on this work is on record.", leaves: [{ write: 3, is: { question: "Do we keep, change or stop the test solvent swap? No law on this work is on record.", options: ["Keep it as it is", "Change it", "Stop it"] } }] },
        good: { ...testDuty, title: "Test duty: use a safer cleaner in place of the solvent" },
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is passed over, and stopping the work is offered.", leaves: [{ write: 3, is: { question: "Do we keep, change or stop the test solvent swap? The one duty on record does not apply to the business.", options: ["Keep it as it is", "Change it", "Stop it"] } }] } },
        changed: { mark: "A decision to stop is marked when a new law requires the work. A decision to keep it is left alone." },
        taken_back: { propose_again: "Work kept only because of that law is put to a person again, now with stopping as a choice." },
      },
    ],
    tries: [
      {
        when: "another project, with another sponsor, is paid for in euros",
        reads: {
          project: { id: "test-second-swap", sponsor: "test-operations", budget: { value: 400, currency: "EUR" }, cost_to_date: { value: 400, currency: "EUR" } },
          "money-summary": { cash: { amount: 2000000, currency: "EUR" }, monthly_net: { amount: 200000, currency: "EUR" } },
        },
        leaves: [
          { write: 0, is: { id: "saved-by-test-second-swap", entity: "test-second-swap", unit: "EUR", owner: "test-operations", limitations: ["Test value: an hour of work is counted at 30 euros", "Test value: the price of a waste collection did not change"] } },
          { write: 1, is: {
            id: "saved-by-test-second-swap-2025-12-31", metric: "saved-by-test-second-swap", entity: "test-second-swap",
            components: [{ name: "Test value: waste collections before", value: 900, unit: "EUR" }, { name: "Test value: waste collections now", value: 300, unit: "EUR" }],
          } },
          { write: 2, is: { benefits: [{ what: "Test value: solvent waste in a year, in kg", metric: "waste-made", target: 20, for: "business", due: "2026-12-31" }, { what: "Test value: less paid for waste collections", metric: "saved-by-test-second-swap", for: "business" }] } },
          { write: 3, is: { id: "is-it-worth-it-test-second-swap-2025" } },
          { write: 4, is: { id: "wants-budget--budget--safety-or-environment-work-test-second-swap", about: "Test value: one budget line for the test solvent swap, 400 euros spread over the twelve months of 2026. The business has 2,000 euros left over each month.", basis: ["project/test-second-swap", "money-summary/_summary"] } },
        ],
      },
      {
        when: "the project already names its measure and the budget record it is paid from, and the work saved nothing",
        reads: { project: {
          budget: { value: 400, currency: "USD", source: "finance/budget/test-2026" },
          benefits: [{ what: "Test value: solvent waste in a year, in kg", metric: "waste-made", target: 20, for: "business", due: "2026-12-31" }, { what: "Test value: less paid for waste collections", metric: "saved-by-test-solvent-swap", for: "business" }],
        } },
        leaves: [
          { write: 0, not_written: true },
          { write: 1, is: { components: [{ name: "Test value: waste collections before", value: 300, unit: "USD" }, { name: "Test value: waste collections now", value: 450, unit: "USD" }], value: -150 } },
          { write: 2, not_written: true },
          { write: 3, is: { answer: "Change it", reasons: [{ claim: "Test value: it saved nothing, and collections cost 150 more than before", kind: "against" }] } },
          { write: 4, not_written: true },
        ],
      },
    ],
    left: [
      { contents: [2], why: "A charge in the spend register cannot yet name the project it belongs to, so what was spent cannot be split by what it bought. The total is read from the project's cost to date." },
      { contents: [4], why: "It waits for a record of injuries and incidents that also says what each one cost. Until then the reading counts lost days only as a person answers them." },
    ],
  },
  "13.9.3.3": {
    leaves: "Each place where people work has an emergency plan that says what could happen, who takes charge, the steps to take, whom to call, the ways out and the meeting place, and a check of the equipment it relies on is asked for.",
    writes: [
      {
        record: EmergencyPlan, act: "create", one: "one plan for each place the business has a lease on now",
        fields: {
          id: { computed: ["lease.id"], by: "that it is what to do in an emergency at, and the place" },
          place: { copied: "lease.id" },
          emergencies: { written: ["risk.title", "risk.cause", "hazardous-substance.name", "hazardous-substance.hazard_classes"], saying: "what could happen at this place, each with the risk it was judged under when there is one, and always a fire and somebody hurt" },
          steps: { written: ["risk.cause", "hazardous-substance.protection", "obligation.title", "obligation.basis"], saying: "what is done, in order: report it, raise the alarm, leave or shelter, shut down safely, count people, go back in" },
          in_charge: { asked: "Who takes charge?" },
          stands_in: { asked: "Who takes charge when they are away?" },
          areas: { asked: "Who takes charge of each part of the place, and who stands in there? Name one part when it is a single room." },
          ways_out: { asked: "Which ways out are there, each from the room to the open air?" },
          meeting_place: { asked: "Where does everybody meet once they are out?" },
          outside_help: { asked: "Whom do you call, such as fire, police, ambulance, gas and power, and on which numbers?" },
          equipment: { asked: "What must be at hand, such as an extinguisher and a first aid kit, and where is it kept?" },
          owner: { asked: "Who keeps this plan true?" },
          review_due: { set: "the first day of this month, one year on" },
          status: { set: "draft" },
        },
        example: {
          id: "emergency-at-test-workshop", place: "test-workshop",
          emergencies: [{ id: "fire", what: "Test value: hot wax or the cleaning fluid catches fire", risk: "test-fire" }, { id: "somebody-hurt", what: "Test value: somebody is badly hurt" }],
          steps: [
            { id: "shout", part: "raise-alarm", do: "Test value: shout fire, and touch the shoulder of anyone who cannot hear" }, { id: "heater-off", part: "shut-down", do: "Test value: turn the heater off if it is safe", emergency: "fire" },
            { id: "get-out", part: "leave", do: "Test value: leave by the nearest way out, and help anyone who cannot walk well" }, { id: "call", part: "report", do: "Test value: call for help from outside" },
            { id: "count", part: "count-people", do: "Test value: count everybody at the meeting place" }, { id: "go-back", part: "go-back-in", do: "Test value: go back in only when the fire service says so", emergency: "fire" },
          ],
          in_charge: "test-founder", stands_in: "test-operations", areas: [{ area: "Test value: the workshop floor", in_charge: "test-operations" }],
          ways_out: ["Test value: the front door", "Test value: the back door to the yard"], meeting_place: "Test value: the gate", outside_help: [{ who: "Test fire service", number: "000" }],
          equipment: [{ what: "Test value: extinguisher", where: "beside the front door" }], owner: "test-operations", review_due: "2027-01-01", status: "draft",
        },
        closes: [1, 2, 3, 4, 5],
      },
      asks({
        from: "13.9.3.3", wants: ControlTest, subject: "emergency-equipment", of: { field: "lease.id", id: "test-workshop" }, one: "one request for each place", closes: [6],
        drawn: ["lease.id", "obligation.title", "obligation.basis"], basis: ["lease/test-workshop", "obligation/test-clear-exits"],
        saying: "which equipment the plan relies on, where it is kept, that each piece is to be looked at and the day written down, and the law that asks for it",
        about: "Test value: look at the extinguisher beside the front door of the test workshop, and write down the day and whether it is ready to use. The test fire act asks for the way out to be kept clear, so look at that too.",
      }),
    ],
    reads: [
      {
        record: Lease, for: "the places where people work, since there is one plan for each", needed: true,
        missing: { ask: "Where do people work? Without a place there is no way out to name and nowhere to meet." },
        good: {
          id: "test-workshop", kind: "premises", counterparty: "Test landlord", start: "2025-01-01", end: "2027-12-31", rent: { amount: 900, currency: "USD", cadence: "monthly" },
          auto_renews: false, notice_days: 60, personal_guarantee: false, status: "active",
        },
        poor: { when: "it has ended", like: { status: "ended" }, then: { ask: "Where do people work now that the place has been left?" } },
        changed: { mark: "The plan is marked when the business takes other rooms, because the way out may be another one. A new rent changes nothing." },
        taken_back: { mark: "When the place is left, a person is asked to retire its plan." },
      },
      {
        record: Risk, for: "what could happen there, as somebody judged it", needed: false,
        missing: { go_on: "The plan covers what can happen anywhere and what the substances bring. The person who names who takes charge says what else could happen there.", leaves: [
          { write: 0, is: { emergencies: [{ id: "fire", what: "Test value: the cleaning fluid catches fire" }, { id: "somebody-hurt", what: "Test value: somebody is badly hurt" }] } },
        ] },
        good: {
          id: "test-fire", title: "Test value: fire in the workshop", cause: "Test value: hot wax stands next to a fluid that burns", consequence: "Test value: people are hurt", category: "operational", owner: "test-operations",
          likelihood: { low: 0.01, high: 0.05 }, impact: { low: 1000, high: 20000, currency: "USD", estimate: { basis: "Test value", by: "test-founder" } }, treatment: "reduce", status: "open", review_date: "2026-06-30",
        },
        poor: { when: "it is closed", like: { status: "closed" }, then: { go_on: "It is left out, because it can no longer happen. The rest is the same as when there is none.", leaves: [
          { write: 0, is: { emergencies: [{ id: "fire", what: "Test value: the cleaning fluid catches fire" }, { id: "somebody-hurt", what: "Test value: somebody is badly hurt" }] } },
        ] } },
        changed: { mark: "The plan is marked as possibly out of date, and a change to it is proposed." },
        taken_back: { mark: "The emergency is marked for a person to look at." },
      },
      {
        record: HazardousSubstance, for: "what could burn, poison or spill there", needed: false,
        missing: { go_on: "No emergency is drawn from a substance, because none is on the register.", leaves: [
          { write: 0, is: { emergencies: [{ id: "fire", what: "Test value: hot wax catches fire", risk: "test-fire" }, { id: "somebody-hurt", what: "Test value: somebody is badly hurt" }] } },
        ] },
        good: {
          id: "test-cleaner", name: "Test cleaning fluid", status: "active", hazard_classes: ["Flammable liquid category 2"], protection: "Gloves and an open window", quantity: { amount: 5, unit: "l" }, location: "test workshop",
        },
        poor: { when: "it is no longer held", like: { status: "retired" }, then: { go_on: "It is left out, because it is not there to burn or spill.", leaves: [
          { write: 0, is: { emergencies: [{ id: "fire", what: "Test value: hot wax catches fire", risk: "test-fire" }, { id: "somebody-hurt", what: "Test value: somebody is badly hurt" }] } },
        ] } },
        changed: { mark: "The plan is marked as possibly out of date, because more of it or another place for it can change what to do." },
        taken_back: { mark: "The emergency it brings is marked for a person to look at." },
      },
      {
        record: Obligation, for: "what the law asks of a plan, of the ways out and of the equipment", needed: false,
        missing: { go_on: "The plan is written without it, and the request says that no law on this is on record.", leaves: [
          { write: 1, is: { about: "Test value: look at the extinguisher beside the front door of the test workshop, and write down the day and whether it is ready to use. No law on this is on record, which a person should check.", basis: ["lease/test-workshop"] } },
        ] },
        good: {
          id: "test-clear-exits", title: "Test value: keep the ways out clear", kind: "other", authority: "Test fire office", basis: "Test fire act, section 3", recurrence: "annual",
          due_date: "2026-12-31", prep_days: 5, owner: "test-founder", status: "upcoming",
        },
        poor: { when: "it was judged not to apply", like: { status: "not-applicable" }, then: { go_on: "It is given as no reason for anything.", leaves: [
          { write: 1, is: { about: "Test value: look at the extinguisher beside the front door of the test workshop, and write down the day and whether it is ready to use.", basis: ["lease/test-workshop"] } },
        ] } },
        changed: { mark: "The plan is marked when the law now asks for more than it says." },
        taken_back: { go_on: "The plan stands. It keeps people safe whether a law asks for it or not." },
      },
    ],
    tries: [
      {
        when: "it is another place, under another law", reads: { lease: { id: "test-shop" }, obligation: { id: "test-fire-drill" } },
        leaves: [
          { write: 0, is: { id: "emergency-at-test-shop", place: "test-shop" } },
          { write: 1, is: { id: "wants-control-test--control-test--emergency-equipment-test-shop", basis: ["lease/test-shop", "obligation/test-fire-drill"] } },
        ],
      },
    ],
    left: [
      { contents: [7], why: "A drill is an exercise, and the exercise names this plan in its emergency_plan. Another activity writes the exercise." },
      { contents: [8], why: "The plan says when it is next read again. It has no field yet for the day it was last reviewed." },
    ],
  },
  "13.9.3.4": {
    leaves: "One reading says how much waste there is in a year, kind by kind, one decision says how it will be cut at the source, and when a person says it takes more than a day, one project with a sponsor, targets and dates carries it out.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for the last full year, with a line for each kind of waste, water or energy the measure counts",
        fields: {
          id: { set: "the measure and the last day of the year" }, metric: { copied: "metric.id" },
          components: { asked: "What do you throw away, pour away, burn or use a lot of? Name each kind, and say how much of it came in or went out in the last year. The bills or the collector's notes show it." },
          value: { set: "the amounts of all kinds added up, worked out from the answer" },
          unit: { copied: "metric.unit" },
          period_start: { set: "the first day of the last full year" }, as_of: { set: "the last day of the last full year" },
          source: { asked: "Which bills or notes is that from?" },
          note: { computed: ["waste-manifest.status", "waste-manifest.shipped", "waste-manifest.wastes[].quantity"], by: "the amounts shipped as hazardous waste in that year added up, so the answer can be checked against them, in the words: 120 kg is on record as shipped in the same year. A cancelled shipment is not counted, and with none left the words are: No shipment is on record for the same year." },
        },
        example: {
          id: "waste-made-2025-12-31", metric: "waste-made", components: [{ name: "test solvent", value: 120, unit: "kg" }], value: 120, unit: "kg", period_start: "2025-01-01", as_of: "2025-12-31",
          source: "Test value: four notes from the waste collector", note: "120 kg is on record as shipped in the same year.",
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
          decided_at: { set: "the day the person answered" }, status: { set: "decided" },
        },
        example: {
          id: "how-we-make-less-waste", question: "What will we change so that less waste and pollution is made in the first place?",
          candidates: [
            { id: "water-based-cleaner", label: "Clean with a water-based product", why: "Test value: it would replace the solvent and end its waste", proposed_by: { kind: "agent" } },
            { id: "order-less", label: "Order smaller cans", why: "Test value: about a fifth is thrown away out of date", proposed_by: { kind: "agent" } },
          ],
          answer: "water-based-cleaner", reasons: [{ claim: "Test value: it ends the waste and not only a part of it", kind: "for" }],
          outcomes: [{ id: "less-solvent", projected: "Test value: solvent waste falls from 120 kg to 20 kg a year", by: "2026-12-31", result: "pending" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [5],
      },
      {
        record: Project, act: "create", one: "one project that carries the decision out",
        only_when: "a person says that the way chosen takes more than a change made the same day", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "make-less-waste" }, name: { set: "Make less waste" },
          purpose: { written: ["obligation.title", "hazardous-substance.name"], saying: "why the business does this, naming the duty it meets when there is one" },
          sponsor: { asked: "Who stands behind this work and answers for what it brings?" },
          decision: { set: "the decision written above, which is the sign-off" },
          starts: { asked: "When does it start?" }, ends: { asked: "When must it be done?" },
          benefits: { asked: "By how much do you want to cut each kind of waste, and by what day?" },
          portfolio: { set: "safety-and-environment, so that 13.9.3.1 knows it for safety or environment work" },
          status: { set: "proposed" },
        },
        example: {
          id: "make-less-waste", name: "Make less waste", purpose: "Test value: to stop storing and paying for solvent waste, and to meet the test duty with less work", sponsor: "test-founder",
          decision: "how-we-make-less-waste", starts: "2026-02-01", ends: "2026-12-31",
          benefits: [{ what: "Test value: solvent waste in a year, in kg", metric: "waste-made", target: 20, for: "business", due: "2026-12-31" }], portfolio: "safety-and-environment", status: "proposed",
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
        missing: { go_on: "Many businesses keep none. The ways are drawn from the ordinary waste a person names, and the case for one of them says that no harmful material is on record.", leaves: [
          { write: 1, is: {
            candidates: [
              { id: "order-less", label: "Order smaller amounts", why: "Test value: about a fifth is thrown away unused. No harmful material is on record.", proposed_by: { kind: "agent" } },
              { id: "use-again", label: "Use packaging a second time", why: "Test value: most boxes are thrown away after one use", proposed_by: { kind: "agent" } },
            ],
            answer: "order-less", reasons: [{ claim: "Test value: it costs nothing and can start at once", kind: "for" }],
            outcomes: [{ id: "less-thrown-away", projected: "Test value: waste falls from 120 kg to 96 kg a year", by: "2026-12-31", result: "pending" }],
          } },
          { write: 2, is: { purpose: "Test value: to stop paying for waste that need not be made, and to meet the test duty with less work", benefits: [{ what: "Test value: waste in a year, in kg", metric: "waste-made", target: 96, for: "business", due: "2026-12-31" }] } },
        ] },
        good: { id: "test-solvent", name: "Test solvent", status: "active", hazard_classes: ["Flammable liquid category 2"], quantity: { amount: 30, unit: "l" } },
        poor: { when: "the business no longer keeps it", like: { status: "retired" }, then: { go_on: "It is passed over, since there is nothing left of it to cut. The ways are drawn from the ordinary waste.", leaves: [
          { write: 1, is: {
            candidates: [
              { id: "order-less", label: "Order smaller amounts", why: "Test value: about a fifth is thrown away unused. The business no longer keeps a harmful material.", proposed_by: { kind: "agent" } },
              { id: "use-again", label: "Use packaging a second time", why: "Test value: most boxes are thrown away after one use", proposed_by: { kind: "agent" } },
            ],
            answer: "order-less", reasons: [{ claim: "Test value: it costs nothing and can start at once", kind: "for" }],
            outcomes: [{ id: "less-thrown-away", projected: "Test value: waste falls from 120 kg to 96 kg a year", by: "2026-12-31", result: "pending" }],
          } },
          { write: 2, is: { purpose: "Test value: to stop paying for waste that need not be made, and to meet the test duty with less work", benefits: [{ what: "Test value: waste in a year, in kg", metric: "waste-made", target: 96, for: "business", due: "2026-12-31" }] } },
        ] } },
        changed: { propose_again: "A new harmful material adds ways to cut it, and a person is asked again. A changed amount alone does not." },
        taken_back: { mark: "The project is marked when that material was the one it cuts." },
      },
      {
        record: WasteManifest, for: "what was shipped as hazardous waste in the year, to check the answer against", needed: false,
        missing: { go_on: "The person's figure stands alone, and the note on the reading says that no shipment is on record.", leaves: [{ write: 0, is: { note: "No shipment is on record for the same year." } }] },
        good: { id: "test-shipment", status: "settled", shipped: "2025-03-01", wastes: [{ id: "test-line", shipping_name: "Test solvent waste", quantity: { amount: 120, unit: "kg" } }] },
        poor: { when: "the shipment was cancelled", like: { status: "void" }, then: { go_on: "It is not counted, because nothing left the site. The note is then the same as with no shipment.", leaves: [{ write: 0, is: { note: "No shipment is on record for the same year." } }] } },
        changed: { mark: "The reading of that year is marked when the amount shipped no longer matches it." },
        taken_back: { mark: "The reading of that year is marked, since what it was checked against is gone." },
      },
      {
        record: Obligation, for: "the duties on waste and pollution that the work helps to meet", needed: false,
        missing: { go_on: "The purpose rests on what the business gains, and says that no duty on waste is on record.", leaves: [{ write: 2, is: { purpose: "Test value: to stop storing and paying for solvent waste. No duty on waste is on record." } }] },
        good: testDuty,
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "The purpose does not name it.", leaves: [{ write: 2, is: { purpose: "Test value: to stop storing and paying for solvent waste" } }] } },
        changed: { mark: "The project is marked when the duty now asks for more than its targets reach." },
        taken_back: { mark: "The purpose is marked when that duty was the reason for the work. Less waste may still be worth having." },
      },
    ],
    tries: [
      {
        when: "waste is measured in liters by another measure, and there were two lines in the shipment",
        reads: {
          metric: { id: "test-liters-of-waste", attribute: "volume of waste in a year", unit: "l" },
          "waste-manifest": { wastes: [{ id: "test-line", shipping_name: "Test solvent waste", quantity: { amount: 60, unit: "l" } }, { id: "test-second-line", shipping_name: "Test solvent waste", quantity: { amount: 40, unit: "l" } }] },
        },
        leaves: [
          { write: 0, is: { id: "test-liters-of-waste-2025-12-31", metric: "test-liters-of-waste", unit: "l", components: [{ name: "test solvent", value: 60, unit: "l" }, { name: "test rinse water", value: 40, unit: "l" }], value: 100, note: "100 l is on record as shipped in the same year." } },
          { write: 1, is: { outcomes: [{ id: "less-solvent", projected: "Test value: solvent waste falls from 100 l to 20 l a year", by: "2026-12-31", result: "pending" }] } },
          { write: 2, is: { benefits: [{ what: "Test value: solvent waste in a year, in liters", metric: "test-liters-of-waste", target: 20, for: "business", due: "2026-12-31" }] } },
        ],
      },
      {
        when: "the shipment left in the year before", reads: { "waste-manifest": { shipped: "2024-03-01" } },
        leaves: [{ write: 0, is: { note: "No shipment is on record for the same year." } }],
      },
    ],
    left: [
      { contents: [2, 4], why: "A waste stream says what makes a waste and the ways it may go. This activity writes none, and its reading names the kinds of waste." },
      { contents: [7], why: "It waits for a record of a round of checks: the place, how often, the day and what was found." },
    ],
  },
  "13.9.3.5": {
    leaves: "The people function is asked to plan how each person learns the dangers of their own work, and, once a person says somebody has learned it, to record that they can do it.",
    writes: [
      asks({
        from: "13.9.3.5", wants: TrainingPlan, subject: "safe-work", closes: [4], drawn: ["people.people[].role", "hazardous-substance.name", "hazardous-substance.protection", "obligation.title"], basis: ["people/people", "hazardous-substance/test-solvent", "obligation/test-duty"],
        saying: "for each role, the dangers met in its work that the person must know, how each is best taught and by whom, with showing it at the work itself put before a course, and the law that asks for it",
        about: "Test value: the workshop role handles test solvent. Teach storage, gloves and what to do after a spill, shown at the bench by someone who knows it. Everyone learns the way out and where first aid is kept. A test duty asks that each person is shown how to handle solvent before they use it.",
      }),
      asks({
        from: "13.9.3.5", wants: TrainingRecord, subject: "safe-work", only_when: "a person says that somebody has learned it, or can already show that they can do it", due: { in_order: true, by: "person" }, closes: [5, 6], drawn: ["people.people[].id", "hazardous-substance.name", "obligation.basis"], basis: ["people/people", "hazardous-substance/test-solvent", "obligation/test-duty"],
        asked: "Who has learned this, or can already show it? Say on what day, who watched them do it, and when a certificate runs out if the law asks for one.",
        saying: "one dated entry for each person and danger, with the proof that they can now do it, by a test or by being watched at work, and the day a certificate runs out when a law asks for one",
        about: "Test value: one entry for the test person, who handles test solvent, saying the day, who watched them clear up a practice spill, and whether they did it right.",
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
        missing: { go_on: "The request covers what every workplace needs: the way out, first aid and safe lifting. It says that no harmful material is on record.", leaves: [
          { write: 0, is: { about: "Test value: the workshop role learns what every workplace needs: the way out, where first aid is kept and how to lift safely, shown on the spot by someone who knows it. No harmful material is on record. A test duty on handling solvent is on record, so check whether any is still used.", basis: ["people/people", "obligation/test-duty"] } },
          { write: 1, is: { about: "Test value: one entry for the test person, saying the day, who watched them find the way out and the first aid box, and whether they did it right.", basis: ["people/people", "obligation/test-duty"] } },
        ] },
        good: { id: "test-solvent", name: "Test solvent", status: "active", protection: "Test value: gloves, eye protection and an open window" },
        poor: { when: "the business no longer keeps it", like: { status: "retired" }, then: { go_on: "Nothing is asked about it, since nobody handles it now. The request covers what every workplace needs.", leaves: [
          { write: 0, is: { about: "Test value: the workshop role learns what every workplace needs: the way out, where first aid is kept and how to lift safely, shown on the spot by someone who knows it. The business no longer keeps any harmful material. A test duty on handling solvent is on record, so check whether any is still used.", basis: ["people/people", "obligation/test-duty"] } },
          { write: 1, is: { about: "Test value: one entry for the test person, saying the day, who watched them find the way out and the first aid box, and whether they did it right.", basis: ["people/people", "obligation/test-duty"] } },
        ] } },
        changed: { propose_again: "When the protection it calls for changes, those who handle it are taught again, and nobody else." },
        taken_back: { mark: "The part of the plan about that material is marked." },
      },
      {
        record: Obligation, for: "the laws that say who must be trained, and what proof must be kept", needed: false,
        missing: { go_on: "Training is asked for because of the dangers alone, and the request says that no law on training is on record, which a person should check.", leaves: [
          { write: 0, is: { about: "Test value: the workshop role handles test solvent. Teach storage, gloves and what to do after a spill, shown at the bench by someone who knows it. Everyone learns the way out and where first aid is kept. No law on training is on record, which a person should check.", basis: ["people/people", "hazardous-substance/test-solvent"] } },
          { write: 1, is: { basis: ["people/people", "hazardous-substance/test-solvent"] } },
        ] },
        good: { ...testDuty, title: "Test duty: show each person how to handle solvent before they use it" },
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is not given as a reason to train.", leaves: [
          { write: 0, is: { about: "Test value: the workshop role handles test solvent. Teach storage, gloves and what to do after a spill, shown at the bench by someone who knows it. Everyone learns the way out and where first aid is kept.", basis: ["people/people", "hazardous-substance/test-solvent"] } },
          { write: 1, is: { basis: ["people/people", "hazardous-substance/test-solvent"] } },
        ] } },
        changed: { propose_again: "When the law asks for more, or for newer proof, a new request names only what is now missing." },
        taken_back: { go_on: "Training that no law asks for any more still keeps people safe, so the plan stands." },
      },
    ],
    tries: [
      {
        when: "another material and another duty are read", reads: { "hazardous-substance": { id: "test-second-solvent" }, obligation: { id: "test-second-duty" } },
        leaves: [{ write: 0, is: { basis: ["people/people", "hazardous-substance/test-second-solvent", "obligation/test-second-duty"] } }, { write: 1, is: { basis: ["people/people", "hazardous-substance/test-second-solvent", "obligation/test-second-duty"] } }],
      },
    ],
    left: [
      { contents: [1], why: "A need in a training plan can name the role it is for. This activity asks for the plan and does not write it, and the request says the role in words." },
      { contents: [2, 3], why: "A need in a training plan names the law or danger behind it and says how often it falls due. This activity asks for the plan and does not write it." },
    ],
  },
  "13.9.3.6": {
    leaves: "An answer about health or safety that others will need again is kept as an article, with nothing in it about the person who asked.",
    writes: [
      {
        record: KnowledgeArticle, act: "create", one: "one article for each question worth answering once for everybody. A question about one person's health is answered in private and never becomes one",
        fields: {
          id: { set: "that it is an answer on safety, the day it was given, and a number when it is not the first that day" },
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
          id: "answer-on-safety-2026-01-02", title: "Test value: how do I report something that looks unsafe?", issue: "Test value: a cable lay across the way out and nobody knew who to tell",
          environment: "Test value: everyone who works on site", resolution: "Test value: move away from it, tell the founder the same day, and do not use that way out until it is clear",
          cause: "Test value: our own rule says that anyone may stop work that looks unsafe, and a test duty lets everyone report a danger without harm to themselves", audience: "internal", owner: "test-founder", status: "draft",
        },
        closes: [7],
      },
    ],
    reads: [
      {
        record: Policy, for: "the business's own safety rules, and who they cover", needed: false,
        missing: { go_on: "People need help before the rules are written. The article rests on the law and on the person who answered, and says that the business has no rule on it yet. It does not say who it holds for, because only a rule says that.", leaves: [{ write: 0, is: { cause: "Test value: a test duty lets everyone report a danger without harm to themselves. The business has no rule on this yet." }, without: ["environment"] }] },
        good: {
          id: "test-safety-policy", title: "Test safety policy", topic: "other", purpose: "Test value: nobody is hurt at work", scope: "Test value: everyone who works on site", owner: "test-founder",
          rules: [{ id: "stop-work", text: "Anyone may stop work that looks unsafe" }], effective_from: "2026-01-01", review_date: "2027-01-01", status: "approved",
        },
        poor: { when: "the policy is still a draft", like: { status: "draft" }, then: { go_on: "It is not quoted, because nobody is held to it yet, and the article does not say who it holds for.", leaves: [{ write: 0, is: { cause: "Test value: a test duty lets everyone report a danger without harm to themselves. The rule of the business is still a draft." }, without: ["environment"] }] } },
        changed: { mark: "Each article that quotes the changed rule is marked for its owner to read again. The others are not." },
        taken_back: { mark: "Each article that rests on it is marked, so nobody is promised something that no longer holds." },
      },
      {
        record: Obligation, for: "the law that entitles a person to what they ask for", needed: false,
        missing: { go_on: "The article says that no law on this is on record. It never says that there is none.", leaves: [{ write: 0, is: { cause: "Test value: our own rule says that anyone may stop work that looks unsafe. No law on this is on record." } }] },
        good: { ...testDuty, title: "Test duty: let everyone report a danger without harm to themselves" },
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "The article does not promise it.", leaves: [{ write: 0, is: { cause: "Test value: our own rule says that anyone may stop work that looks unsafe" } }] } },
        changed: { mark: "Articles that name it are marked, because what people are owed may have moved." },
        taken_back: { mark: "Articles that name it are marked, and a person says whether the business still gives it." },
      },
    ],
    tries: [],
    left: [{ contents: [1, 2, 3, 4, 5, 6], why: "They belong to one request for help: who asks, what about, how urgent it is, who must answer, by when and the answer. A service request holds most of this. This activity writes none, and nothing says who must answer while it is open." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
