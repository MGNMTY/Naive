// What the silent activities of 13.3.2 "Evaluate performance to requirements" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Inspection } from "../../../../records/types/inspection.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.3.2.1": {
    leaves: "One reading holds what the test measured, and the record of the check with its verdict is asked for, with a finding for each defect when there was one.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each trait the test measured",
        fields: {
          id: { set: "the measure and the day of the test" }, metric: { copied: "metric.id" }, as_of: { set: "the day of the test" },
          value: { asked: "What did the test measure, in the unit of the measure?" }, unit: { copied: "metric.unit" },
          count: { asked: "How many did you test?" }, source: { computed: ["process.status"], by: "the test itself. With no process on record, the words of the finished product alone are added, and with a draft, the words while its steps are not settled" },
          note: { asked: "What did you do differently from the way the test is written, and could that change the result?" },
        },
        example: {
          id: "test-parcels-packed-right-2026-01-02", metric: "test-parcels-packed-right", as_of: "2026-01-02", value: 95, unit: "percent", count: 20, source: "the test itself",
          note: "Test value: twenty parcels were opened and not thirty, so one bad parcel moves the figure by five points.",
        },
        closes: [5],
      },
      asks({
        from: "13.3.2.1", wants: Inspection, closes: [2, 3, 4, 6], drawn: ["metric.name", "metric.collection_method", "metric.target.value"], basis: ["metric/test-parcels-packed-right"],
        saying: "the test followed, the result it had to reach, who tested and when, how many were tested and how many failed, and what is done with what was tested",
        asked: "Which test did you follow and what did it have to reach? Who tested, on what day, how many, and how many failed? Do you accept what was tested, accept it with a reservation, have it done again or reject it?",
        about: "Test value: twenty parcels opened on January 2 by the packer's colleague, using the packing check. At least 98 in 100 must be right. One failed. The batch is packed again.",
      }),
      asks({
        from: "13.3.2.1", wants: AuditFinding, closes: [7], only_when: "a person says that at least one of those tested failed", due: { in_order: true, by: "person" }, drawn: ["metric.name", "metric.target.value"], basis: ["metric/test-parcels-packed-right"],
        saying: "each defect the test found, what it should have met and how serious it is",
        asked: "What was wrong with each one that failed, what should it have met, and how serious is it?",
        about: "Test value: one parcel had the wrong label. Every label must match its order. It is minor, because the parcel was still in the building.",
      }),
    ],
    reads: [
      {
        record: Metric, for: "the trait to test, how it is tested and the result it has to reach", needed: true,
        missing: { wait: "Nothing says what good looks like, so no test could pass or fail. It opens once 13.3.1.3 has written a measure." },
        good: {
          id: "test-parcels-packed-right", status: "active", name: "Test parcels packed right", information_need: "Test value: do parcels leave with the right things in them?", kind: "derived",
          entity: "test-packing", attribute: "contents and label match the order", unit: "percent", collection_method: "Test value: open the parcel and check it against the order", target: { value: 98, direction: "up" },
        },
        poor: { when: "the measure is only proposed", like: { status: "proposed" }, then: { wait: "A result cannot be held against a target nobody has agreed. It opens once the measure is active." } },
        changed: { mark: "A new target or a new way of testing marks the last result, which was reached under the old one. The test is due again." },
        taken_back: { mark: "The result is marked, since the trait it measured is no longer one the business tests for." },
      },
      {
        record: Process, for: "the steps of the work under test, when the measure is about a process and not a product", needed: false,
        missing: { go_on: "Only the finished product is tested, and the source of the reading says so.", leaves: [{ write: 0, is: { source: "the test itself, of the finished product alone" } }] },
        good: { id: "test-packing", name: "Test packing", purpose: "Test value", trigger: "An order is paid", owner: "test-packer", status: "active", steps: [{ id: "check-label", do: "Check the label against the order", control_point: true }] },
        poor: { when: "the process is still a draft", like: { status: "draft" }, then: { go_on: "The work is tested the way it is done today, and the source of the reading says its steps are not settled.", leaves: [{ write: 0, is: { source: "the test itself, while its steps are not settled" } }] } },
        changed: { mark: "When a step the test looked at has changed, the result is marked as one of the old way of working." },
        taken_back: { go_on: "The result still says what came out on the day it was tested." },
      },
      {
        record: MetricReading, for: "what the last test of the same trait measured, so that a result far from it is looked at twice before anyone acts on it", needed: false,
        missing: { go_on: "This is the first test of the trait. Its result is taken as it is, and the next one is held beside it.", leaves: [] },
        good: { id: "test-parcels-packed-right-2025-12-02", metric: "test-parcels-packed-right", as_of: "2025-12-02", value: 100, unit: "percent", count: 30 },
        poor: { when: "only a few were tested that time", like: { count: 3 }, then: { go_on: "It is not used to doubt the new result, because so few show very little.", leaves: [] } },
        changed: { go_on: "The new test stands on what it measured itself." },
        taken_back: { go_on: "The new result does not rest on it. There is only nothing left to set beside it." },
      },
    ],
    tries: [
      {
        when: "another trait is tested, in another unit",
        reads: {
          metric: { id: "test-labels-right", unit: "parcels in 100" },
          "metric-reading": { id: "test-labels-right-2025-12-02", metric: "test-labels-right", unit: "parcels in 100" },
        },
        leaves: [
          { write: 0, is: { id: "test-labels-right-2026-01-02", metric: "test-labels-right", unit: "parcels in 100" } },
          { write: 1, is: { basis: ["metric/test-labels-right"] } }, { write: 2, is: { basis: ["metric/test-labels-right"] } },
        ],
      },
    ],
    left: [
      { contents: [1], why: "It waits for performance-assessment, which names what was judged. Until then the measure's entity says which process or product the reading is about." },
      { contents: [8], why: "It waits for a deviation field on inspection. Until then the note on the reading says what was done differently." },
    ],
  },
  "13.3.2.2": {
    leaves: "One decision says what happens after this round of tests, who took it and why.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each round of tests",
        fields: {
          id: { computed: ["inspection.inspected_at"], by: "the words what-follows-the-tests, then the day of the last check" },
          question: { set: "These tests are done. What happens next?" },
          options: {
            written: ["inspection.verdict", "inspection.sample_size", "inspection.defects", "metric-reading.value", "metric.target.value", "metric.min_count", "audit-finding.condition", "audit-finding.grade", "bug.title", "support-case.summary"],
            saying: "each thing that could be done next, with what the tests say for it. When fewer were tested than the measure needs, testing more is always one of them",
          },
          answer: { asked: "Which of these do you choose?" },
          reasons: { asked: "What in the results made you choose it, and what speaks against it?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "what-follows-the-tests-2026-01-02", question: "These tests are done. What happens next?",
          options: ["Go on as we are, since 19 of 20 were right", "Print labels from the order and test 30 more", "Fix the label that prints blank, then test 30 more", "Stop sending until every parcel is checked, since a client was sent another order"],
          answer: "Print labels from the order and test 30 more",
          reasons: [
            { claim: "Test value: the one that failed had a label copied by hand", kind: "for" },
            { claim: "Test value: testing 30 more takes one person a morning", kind: "against" },
          ],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [7],
      },
    ],
    reads: [
      {
        record: Inspection, for: "how many were tested, how many failed and the verdict on each check", needed: true,
        missing: { wait: "There is no round to judge. It opens once a check asked for by 13.3.2.1 is on record." },
        good: { id: "test-packing-check-2026-01-02", kind: "final", inspected_at: "2026-01-02T08:00:00Z", sample_size: 20, defects: 1, verdict: "rework" },
        poor: { when: "nothing was tested", like: { sample_size: 0, defects: 0 }, then: { wait: "No defect among none says nothing. It opens once at least one has been tested." } },
        changed: { mark: "When a count or a verdict is put right, the decision is marked, because it was taken on the wrong one." },
        taken_back: { mark: "The decision is marked. If it was the only check in the round, the round has to be tested again." },
      },
      {
        record: Metric, for: "the result the tests had to reach, and how many must be tested before the result can be trusted", needed: true,
        missing: { wait: "Without a target nobody can say whether the round went well. It opens once 13.3.1.3 has written the measure." },
        good: { id: "test-parcels-packed-right", status: "active", name: "Test parcels packed right", information_need: "Test value", kind: "derived", attribute: "contents and label match the order", unit: "percent", target: { value: 98, direction: "up" }, min_count: 30 },
        poor: { when: "the measure was retired after the tests", like: { status: "retired" }, then: { ask: "This measure is no longer used. What should the tests be judged against?" } },
        changed: { mark: "A stricter or looser target marks the decision when the round would now come out the other way." },
        taken_back: { mark: "The decision is marked, since the bar it was judged against no longer stands." },
      },
      {
        record: MetricReading, for: "the figure each test measured", needed: true,
        missing: { wait: "It opens once 13.3.2.1 has written what the test measured." },
        good: { id: "test-parcels-packed-right-2026-01-02", metric: "test-parcels-packed-right", as_of: "2026-01-02", value: 95, count: 20, scenario: "actual" },
        poor: { when: "the figure is a forecast and not a test result", like: { scenario: "forecast" }, then: { wait: "It opens once there is a figure from a real test." } },
        changed: { go_on: "A reading is never edited. A second test adds its own reading and starts its own round." },
        taken_back: { mark: "The decision is marked when it leaned on this figure." },
      },
      {
        record: AuditFinding, for: "each defect, how serious it is and whether it is still open", needed: false,
        missing: { go_on: "The options say that no defect was described, and none of them rests on what was wrong.", leaves: [
          { write: 0, is: { options: ["Go on as we are, since 19 of 20 were right, and nobody described the one that failed", "Test 30 more", "Fix the label that prints blank, then test 30 more", "Stop sending until every parcel is checked, since a client was sent another order"], answer: "Test 30 more", reasons: [{ claim: "Test value: 20 are too few to be sure", kind: "for" }, { claim: "Test value: testing 30 more takes one person a morning", kind: "against" }] } },
        ] },
        good: { id: "test-wrong-label", title: "Test wrong label", condition: "Test value: the label named another order", grade: "minor-nonconformity", status: "open" },
        poor: { when: "the finding was withdrawn", like: { status: "withdrawn" }, then: { go_on: "It is left out, since the defect turned out not to be one.", leaves: [
          { write: 0, is: { options: ["Go on as we are, since 19 of 20 were right", "Test 30 more", "Fix the label that prints blank, then test 30 more", "Stop sending until every parcel is checked, since a client was sent another order"], answer: "Test 30 more", reasons: [{ claim: "Test value: 20 are too few to be sure", kind: "for" }, { claim: "Test value: testing 30 more takes one person a morning", kind: "against" }] } },
        ] } },
        changed: { mark: "A defect found to be more serious than first thought marks the decision. One that was closed does not." },
        taken_back: { mark: "The decision is marked if the defect was one of its reasons." },
      },
      {
        record: Bug, for: "open faults in a software product that the tests did not catch", needed: false,
        missing: { go_on: "Most rounds have none, and a business with no software never does. The options say none was read.", leaves: [{ write: 0, is: { options: ["Go on as we are, since 19 of 20 were right, and no open fault was read", "Print labels from the order and test 30 more", "Stop sending until every parcel is checked, since a client was sent another order"] } }] },
        good: { id: "test-label-font", title: "Test label prints blank", severity: "P1", status: "open", found_in: "test-1.0" },
        poor: { when: "the fault is already fixed", like: { status: "fixed" }, then: { go_on: "It no longer bears on what to do next, and is left out.", leaves: [{ write: 0, is: { options: ["Go on as we are, since 19 of 20 were right", "Print labels from the order and test 30 more", "Stop sending until every parcel is checked, since a client was sent another order"] } }] } },
        changed: { go_on: "The fault has its own record and its own fix. The decision on this round does not wait for it." },
        taken_back: { go_on: "The decision stands on the tests. A fault that was never one only takes away a remark." },
      },
      {
        record: SupportCase, for: "what customers met after a test had passed, which shows what the tests miss", needed: false,
        missing: { go_on: "The options say no customer has reported a problem, which is not proof that there was none.", leaves: [{ write: 0, is: { options: ["Go on as we are, since 19 of 20 were right", "Print labels from the order and test 30 more", "Fix the label that prints blank, then test 30 more", "Stop sending until every parcel is checked, though no customer has reported a problem"] } }] },
        good: { id: "test-wrong-parcel", opened: "2026-01-02", channel: "email", kind: "complaint", summary: "Test value: the parcel held someone else's order", status: "open" },
        poor: { when: "it is a question and not a problem", like: { kind: "question" }, then: { go_on: "It says nothing about quality and is left out.", leaves: [{ write: 0, is: { options: ["Go on as we are, since 19 of 20 were right", "Print labels from the order and test 30 more", "Fix the label that prints blank, then test 30 more", "Stop sending until every parcel is checked"] } }] } },
        changed: { mark: "When the cause turns out to be the work tested here, the decision is marked." },
        taken_back: { go_on: "One contact fewer does not change what the tests measured." },
      },
    ],
    tries: [
      {
        when: "the last check was on another day",
        reads: { inspection: { id: "test-packing-check-2025-12-30", inspected_at: "2025-12-30T08:00:00Z" }, "metric-reading": { id: "test-parcels-packed-right-2025-12-30", as_of: "2025-12-30" } },
        leaves: [{ write: 0, is: { id: "what-follows-the-tests-2025-12-30" } }],
      },
    ],
    left: [
      { contents: [1, 6], why: "They wait for performance-assessment, which holds a judgement and what is advised. Until then the options name what could be done and the reasons say why." },
      { contents: [2, 3, 5], why: "They are worked out whenever they are shown: the counts from the inspections, enough or not from metric.min_count, and the defects from the findings. Nothing stores them." },
      { contents: [4], why: "It waits for a deviation field on inspection." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
