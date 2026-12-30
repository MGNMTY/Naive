// What the silent activities of 13.8.6 "Analyze data" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { AnalysisResult } from "../../../../records/types/analysis-result.record.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { DataSet } from "../../../../records/types/data-set.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.6": {
    leaves: "One reading holds the figure the study found, and Strategy is asked to set it against the line fixed beforehand and to say what it means for the claim. How the figure was found stands beside it, with what the method takes for granted, the range and the odd cases.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each measure the study worked out. Where the same measure was forecast, the two are compared whenever they are shown",
        fields: {
          id: { set: "the measure and the day of the analysis" }, metric: { copied: "metric.id" },
          as_of: { set: "the day of the analysis" },
          value: { asked: "What figure does the measure's own rule give, run over the prepared data?" },
          count: { asked: "How many cases does it rest on, after those the plan leaves out?" },
          scenario: { set: "actual" },
          source: { computed: ["metric.sources"], by: "the sources the measure names, with a comma between them" },
          note: { written: ["metric.limitations", "pre-registration.exclusions", "metric-reading.value"], saying: "what the figure cannot tell, who was left out of it, and how far it is from what was expected when somebody wrote that down" },
        },
        example: {
          id: "left-over-price-2026-01-02", metric: "left-over-price", as_of: "2026-01-02", value: 62, count: 34, scenario: "actual", source: "test-leaving-form",
          note: "Test value: it cannot tell what clients who gave no answer thought. Clients who moved away were left out. We had expected 50.",
        },
        closes: [7],
      },
      asks({
        from: "13.8.6", wants: PreRegistration, subject: "result-of-plan", of: { field: "pre-registration.id", id: "test-price-plan" }, closes: [1, 2], drawn: ["pre-registration.thesis", "pre-registration.measures", "pre-registration.method"], basis: ["pre-registration/test-price-plan"],
        saying: "the figure found for each measure beside the line fixed for it, and where the number of cases is not the one planned, which figure that touches. Why it is so is left to a person. The plan itself is not reworded",
        about: "Test value: the line was half and the figure is 62 percent, so it passes. The plan said 30 clients and the figure rests on 34. Why four more were counted is not on record.",
      }),
      asks({
        from: "13.8.6", wants: Bet, subject: "result-of-plan", of: { field: "pre-registration.id", id: "test-price-plan" }, closes: [8], drawn: ["bet.statement", "bet.falsified_by", "pre-registration.measures"], basis: ["bet/test-price-drives-leaving", "pre-registration/test-price-plan"],
        saying: "whether the figure tells for or against each claim, in plain words. The verdict is left to a person",
        about: "Test value: this tells for the claim. 62 in 100 clients who left named the price first. It does not show that a lower price would have kept them.",
      }),
      {
        record: AnalysisResult, act: "create", one: "one result for each measure the study worked out. It names the reading that holds the figure, and a second run is a second result",
        fields: {
          id: { set: "that it is an analysis, the measure and the day" },
          question: { copied: "metric.information_need" },
          done_on: { set: "the day of the analysis" },
          data: { asked: "Which prepared sets did you run it on?" },
          plan: { copied: "pre-registration.id" },
          method: { copied: "pre-registration.method.analysis" },
          why_method: { asked: "Why does this way of working it out suit the data?" },
          assumptions: { asked: "What does it take for granted, how did you check that, and did it hold?" },
          figures: { asked: "Which figures describe the data and give the answer, each with its range, how sure the range is and the chance of an error?" },
          unusual: { asked: "Which values stood out, what was done with each, and how does the answer change without them? None is an answer." },
        },
        example: {
          id: "analysis-of-left-over-price-2026-01-02", question: "Test value: why do clients leave?", done_on: "2026-01-02", data: ["prepared-from-test-leaving-answers"], plan: "test-price-plan",
          method: "Test value: the share who named the price first", why_method: "Test value: each client gave one first reason",
          assumptions: [{ assumes: "Test value: clients who did not answer are like those who did", checked: "Test value: their bookings were compared", holds: true }],
          figures: [{ what: "Test value: the share who named the price first", reading: "left-over-price-2026-01-02", low: 45, high: 77, level: 0.95, error_rate: 0.11 }],
          unusual: [{ what: "Test value: one client left and came back twice", done: "Test value: counted once", without: "Test value: the share stays the same" }],
        },
        closes: [3, 4, 5, 6],
      },
    ],
    reads: [
      {
        record: Bet, for: "the claim under test and what would show it wrong", needed: true,
        missing: { wait: "With no claim, any pattern in the data looks like an answer. It opens once 13.8.3 has asked for one and it stands." },
        good: { id: "test-price-drives-leaving", kind: "empirical", statement: "Test value: most clients who leave do so because of the price", falsified_by: "Test value: fewer than half name the price", status: "proposed" },
        poor: { when: "the claim was withdrawn", like: { status: "withdrawn" }, then: { ask: "This claim was withdrawn. Which claim should the data be held against now?" } },
        changed: { mark: "The figure still stands. What it was said to mean is marked, because it was said of the old wording." },
        taken_back: { mark: "The figure is kept as a fact, and marked as telling for or against nothing." },
      },
      {
        record: PreRegistration, for: "the line, the way of working it out and who is left out, all fixed before the result was seen", needed: true,
        missing: { wait: "A line drawn after the result is seen proves nothing. It opens once the plan is there." },
        good: {
          id: "test-price-plan", status: "registered", registered_at: "2026-01-01T09:00:00Z", registered_by: "test-founder",
          thesis: { statement: "Test value: most clients who leave do so because of the price", falsified_if: "Test value: fewer than half name the price" },
          method: { who: "Test value: clients who left last year", how_many: 30, recruitment: "Test value: all of them are asked", asked_or_observed: "Test value: why did you leave?", analysis: "Test value: the share who named the price first" },
          measures: [{ id: "named-price-first", statement: "Test value: clients who left and named the price first", threshold: { operator: ">=", value: 50, unit: "percent", set_by: "test-founder" }, judged_by: "2026-01-23", source: "test-leaving-form" }],
          exclusions: [{ statement: "Test value: clients who moved away", why: "Test value: no price would have kept them" }],
          on_pass: { action: "persevere", what: "Test value: try a lower price for the second month" }, on_fail: { action: "stop", what: "Test value: leave the price as it is" },
          assumptions: [{ id: "clients-say-why", statement: "Test value: clients say the true reason", criticality: "high", uncertainty: "medium" }],
        },
        poor: { when: "nobody has fixed the plan yet", like: { status: "draft" }, then: { wait: "A draft can still be bent to fit the result. It opens once a person has fixed it." } },
        changed: { propose_again: "A fixed plan changes only by a new version, so the data is analyzed again under that one. The first result stays on file." },
        taken_back: { mark: "The reading is marked as found without a plan, so nobody takes it for a test that was passed." },
      },
      {
        record: DataSet, for: "the prepared data the figure is worked out from", needed: true,
        missing: { wait: "There is nothing to work a figure out from. It opens once 13.8.5 has put a prepared set on record." },
        good: { id: "prepared-from-test-leaving-answers", title: "Test value: leaving answers, prepared", covers: "Test value: clients who left last year", status: "proposed", made_from: [{ set: "test-leaving-answers" }] },
        poor: { when: "it was gathered and nobody has prepared it", like: { made_from: [] }, then: { wait: "Double and damaged rows would change the figure. It opens once 13.8.5 has prepared it." } },
        changed: { mark: "The reading and the result are marked. An analysis of a new set is a new result, and the old one stays." },
        taken_back: { mark: "The reading and the result are marked, and nothing new is drawn from them." },
      },
      {
        record: Metric, for: "the measure in use that reads from a source the plan names: how the figure is worked out, from which data and what it cannot show", needed: true,
        missing: { ask: "What exactly is counted here, and out of how many?" },
        good: { id: "left-over-price", name: "Left over price", information_need: "Test value: why do clients leave?", kind: "derived", attribute: "named the price first", unit: "percent", status: "active", measurement_function: "Test value: clients who named the price first, over all who left and gave a reason", sources: ["test-leaving-form"], limitations: ["Test value: silent clients are not counted"] },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { ask: "This measure is no longer used. Which one takes its place?" } },
        changed: { propose_again: "The figure is worked out again under the new rule, as a new reading. The two are not compared." },
        taken_back: { mark: "Its readings are marked, since nothing says any longer what they count." },
      },
      {
        record: MetricReading, for: "what was expected of the same measure before the data was looked at", needed: false,
        missing: { go_on: "The figure stands on its own, and the note says that nobody had written down what they expected.", leaves: [{ write: 0, is: { note: "Test value: it cannot tell what clients who gave no answer thought. Clients who moved away were left out. Nobody had written down what they expected." } }] },
        good: { id: "left-over-price-forecast-2026-01-02", metric: "left-over-price", as_of: "2026-01-02", value: 50, unit: "percent", scenario: "forecast" },
        poor: { when: "it is an older figure that was found, and not one that was expected", like: { scenario: "actual", as_of: "2025-07-02" }, then: { go_on: "It is named as the figure before this one, and not as what was expected.", leaves: [{ write: 0, is: { note: "Test value: it cannot tell what clients who gave no answer thought. Clients who moved away were left out. The figure before this one was 50, on July 2." } }] } },
        changed: { go_on: "A reading is never edited. An expectation written after the result is not one, so it is not used." },
        taken_back: { mark: "The note is marked where it names what was expected. The figure found stands." },
      },
    ],
    tries: [
      {
        when: "another measure, plan and claim are read, and the data comes from two places",
        reads: {
          bet: { id: "test-price-comes-first" }, "pre-registration": { id: "test-second-price-plan", method: { who: "Test value: clients who left last year", how_many: 30, recruitment: "Test value: all of them are asked", asked_or_observed: "Test value: why did you leave?", analysis: "Test value: the share who named the price at all" } }, metric: { id: "test-price-named-first", information_need: "Test value: what do clients name first?", sources: ["test-leaving-form", "test-exit-calls"] },
          "metric-reading": { id: "test-price-named-first-forecast-2026-01-02", metric: "test-price-named-first" },
        },
        leaves: [
          { write: 0, is: { id: "test-price-named-first-2026-01-02", metric: "test-price-named-first", source: "test-leaving-form, test-exit-calls" } },
          { write: 1, is: { id: "wants-pre-registration--pre-registration--result-of-plan-test-second-price-plan", basis: ["pre-registration/test-second-price-plan"] } },
          { write: 3, is: { id: "analysis-of-test-price-named-first-2026-01-02", question: "Test value: what do clients name first?", plan: "test-second-price-plan", method: "Test value: the share who named the price at all" } },
          { write: 2, is: { id: "wants-bet--bet--result-of-plan-test-second-price-plan", basis: ["bet/test-price-comes-first", "pre-registration/test-second-price-plan"] } },
        ],
      },
    ],
    left: [],
  },
};

export const unspecified: readonly Unspecified[] = [];
