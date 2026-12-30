// What the silent activities of 13.8.10 "Report on analysis" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Artifact } from "../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.10": {
    leaves: "The answer is asked for as one written study a busy reader can act on, with what it found, how sure it is and what it cannot say, and, when the project names a page or file to deliver, as one that names everything it was built from.",
    writes: [
      asks({
        from: "13.8.10", wants: ResearchSynthesis, subject: "answer-of-study", of: { field: "project.id", id: "why-do-clients-leave" }, closes: [1, 2, 5, 7],
        drawn: ["project.purpose", "project.informs", "metric-reading.value", "metric-reading.count", "metric-reading.note", "pre-registration.thesis.statement", "pre-registration.results", "pre-registration.deviations", "goal.statement"],
        basis: ["project/why-do-clients-leave", "metric-reading/left-over-price-2026-01-02", "pre-registration/test-price-plan", "goal/test-keep-clients"],
        saying: "the question and the decision it is for, the answer in the first line, each finding with how strongly it is held and the figure behind it, what the study cannot say, and what to look at next. A result that went against the claim is told as plainly as one that went for it",
        about: "Test value: why do clients leave after the first month, for the decision on a second month price? Of 34 clients who gave a reason, 62 percent named the price first. That is what was expected before anybody looked. This is held moderately. It cannot say whether a lower price would have kept them. Next, try the lower price with ten clients. It matters because nine in ten clients are to book again.",
      }),
      asks({
        from: "13.8.10", wants: Artifact, subject: "report-of-study", of: { field: "project.id", id: "why-do-clients-leave" }, only_when: "the project names something to deliver", due: { in_order: true, by: "rule" }, closes: [8], drawn: ["project.deliverables", "project.sponsor", "metric-reading.id", "metric-reading.inputs", "pre-registration.id"],
        basis: ["project/why-do-clients-leave", "metric-reading/left-over-price-2026-01-02", "pre-registration/test-price-plan"],
        saying: "the form the reader asked for, who it is for, and every record it is built from so that somebody else can build it again. It stays inside the business unless a person decides to publish it",
        about: "Test value: one page with a table, for the founder. Build it from the project, the reading of January 2 and the test plan. It is not for clients.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the question, the decision waiting on it, the form asked for and who asked", needed: true,
        missing: { wait: "A report with no question has no reader. It opens once the project is there." },
        good: { id: "why-do-clients-leave", status: "active", name: "Test value: why clients leave", purpose: "Test value: to know why clients leave after the first month", sponsor: "test-founder", deliverables: ["Test value: one page with a table"], informs: ["offer-a-second-month-price"] },
        poor: { when: "it names no decision the answer is for", like: { informs: [] }, then: { ask: "What will you decide with this answer? The report is written for that." } },
        changed: { propose_again: "The report is asked for again when the question or the decision changed. The figures are the same, and what they mean for the reader is not." },
        taken_back: { mark: "The report is kept, and marked as answering a question that was dropped." },
      },
      {
        record: DecisionRecord, for: "the review that accepted the model the figures rest on", needed: true,
        missing: { wait: "Figures from a model nobody has looked at are not reported. It opens once 13.8.8 has settled the review." },
        good: { id: "test-bookings-model-accepted", question: "Test value: can the bookings model tell us why clients leave?", decides: { record: "venture-data-model", path: "it/data-models/test-bookings-model.json" }, options: ["Accept the model", "Send it back"], answer: "Accept the model", decided_by: "test-founder", decided_at: "2026-01-02T10:00:00Z", status: "decided" },
        poor: { when: "the model was sent back", like: { answer: "Send it back" }, then: { wait: "The figures may still move. It opens once the changed model is accepted." } },
        changed: { mark: "The report is marked when the model it rests on is no longer accepted, and its readers are to be told." },
        taken_back: { mark: "The report is marked as resting on a model nobody stands behind." },
      },
      {
        record: MetricReading, for: "the figures found, how many cases each rests on and what they cannot tell", needed: true,
        missing: { wait: "There is nothing to report yet. It opens once 13.8.6 has written its reading." },
        good: { id: "left-over-price-2026-01-02", metric: "left-over-price", as_of: "2026-01-02", value: 62, count: 34, scenario: "actual", note: "Test value: silent clients are not counted" },
        poor: { when: "it is a forecast and not a figure that was found", like: { scenario: "forecast" }, then: { wait: "What was expected is not a finding. It opens once there is a figure from the data." } },
        changed: { propose_again: "The report is asked for again with the new figure, and says what the old one was. Readers may have acted on it." },
        taken_back: { mark: "The finding that rests on it is marked at once, since a reader may act on it." },
      },
      {
        record: PreRegistration, for: "the line fixed beforehand, the result against it and every departure from the plan", needed: false,
        missing: { go_on: "The report says the figures were not tested against a line fixed beforehand, and holds each finding less strongly.", leaves: [
          { write: 0, is: { about: "Test value: why do clients leave after the first month, for the decision on a second month price? Of 34 clients who gave a reason, 62 percent named the price first. No line was fixed beforehand to test this against, so it is held weakly. It cannot say whether a lower price would have kept them. Next, try the lower price with ten clients. It matters because nine in ten clients are to book again.", basis: ["project/why-do-clients-leave", "metric-reading/left-over-price-2026-01-02", "goal/test-keep-clients"] } },
          { write: 1, is: { about: "Test value: one page with a table, for the founder. Build it from the project and the reading of January 2. It is not for clients.", basis: ["project/why-do-clients-leave", "metric-reading/left-over-price-2026-01-02"] } },
        ] },
        good: { id: "test-price-plan", status: "draft", thesis: { statement: "Test value: most clients who leave do so because of the price" } },
        poor: { when: "the plan was withdrawn", like: { status: "withdrawn" }, then: { go_on: "The same as when there is none, and the report says that a plan was withdrawn.", leaves: [
          { write: 0, is: { about: "Test value: why do clients leave after the first month, for the decision on a second month price? Of 34 clients who gave a reason, 62 percent named the price first. A plan with a line fixed beforehand was withdrawn, so this was not tested against one and is held weakly. It cannot say whether a lower price would have kept them. Next, try the lower price with ten clients. It matters because nine in ten clients are to book again." } },
          { write: 1, is: { about: "Test value: one page with a table, for the founder. Build it from the project and the reading of January 2. It is not for clients.", basis: ["project/why-do-clients-leave", "metric-reading/left-over-price-2026-01-02"] } },
        ] } },
        changed: { propose_again: "A result or a departure added to the plan belongs in the report, so it is asked for again." },
        taken_back: { mark: "The report is marked as claiming a test that no longer stands behind it." },
      },
      {
        record: Goal, for: "the aim the answer bears on, so the reader sees why it matters", needed: false,
        missing: { go_on: "The report gives the answer and the decision, and the result says no aim was read.", leaves: [{ write: 0, is: { about: "Test value: why do clients leave after the first month, for the decision on a second month price? Of 34 clients who gave a reason, 62 percent named the price first. That is what was expected before anybody looked. This is held moderately. It cannot say whether a lower price would have kept them. Next, try the lower price with ten clients.", basis: ["project/why-do-clients-leave", "metric-reading/left-over-price-2026-01-02", "pre-registration/test-price-plan"] } }] },
        good: { id: "test-keep-clients", statement: "Test value: nine in ten clients book again", kind: "venture", status: "active" },
        poor: { when: "the aim was dropped", like: { status: "dropped" }, then: { go_on: "The aim is left out of the report.", leaves: [{ write: 0, is: { about: "Test value: why do clients leave after the first month, for the decision on a second month price? Of 34 clients who gave a reason, 62 percent named the price first. That is what was expected before anybody looked. This is held moderately. It cannot say whether a lower price would have kept them. Next, try the lower price with ten clients.", basis: ["project/why-do-clients-leave", "metric-reading/left-over-price-2026-01-02", "pre-registration/test-price-plan"] } }] } },
        changed: { go_on: "What was found does not rest on the aim. Whoever decides reads the aim as it now stands." },
        taken_back: { go_on: "The findings stay true. The next report leaves the aim out." },
      },
    ],
    tries: [
      { when: "the project names nothing to deliver", reads: { project: { deliverables: [] } }, leaves: [{ write: 1, not_written: true }] },
      {
        when: "the project, the reading, the plan and the aim are other ones",
        reads: { project: { id: "test-early-leavers" }, "metric-reading": { id: "test-named-the-price-2026-01-02" }, "pre-registration": { id: "test-second-plan" }, goal: { id: "test-book-again" } },
        leaves: [
          { write: 0, is: { id: "wants-research-synthesis--research-synthesis--answer-of-study-test-early-leavers", basis: ["project/test-early-leavers", "metric-reading/test-named-the-price-2026-01-02", "pre-registration/test-second-plan", "goal/test-book-again"] } },
          { write: 1, is: { id: "wants-artifact--artifact--report-of-study-test-early-leavers", basis: ["project/test-early-leavers", "metric-reading/test-named-the-price-2026-01-02", "pre-registration/test-second-plan"] } },
        ],
      },
    ],
    left: [
      { contents: [3], why: "A written study has no field for the first and last day its data describes." },
      { contents: [4, 6], why: "The analysis result holds how the answer was reached and the figures the graphs and tables are drawn from. 13.8.6 writes it." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
