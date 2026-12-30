// What the silent activities of 13.2.2 "Manage programs" are to write.
// Agreed by a person (../../specified.ts). ./program.ts does what it says.

import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.2.2.4": {
    leaves: "One decision says whether the program goes on, changes or stops, one dated judgement says how it stands, the problems its projects share each have a person and a date, and any new risk is asked of the function that keeps risks.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each review of a program",
        fields: {
          id: { set: "program-review, the program and the day of the review" },
          question: { written: ["project.name", "project.purpose", "goal.statement", "metric-reading.value", "metric-reading.scenario"], saying: "what has been reached so far, and whether this group of projects goes on as it is, given the goal it is for" },
          options: { written: ["project.milestones", "project.cost_to_date", "project.budget", "project.dependencies"], saying: "going on as agreed, and each change that the late, dear or stuck projects call for, such as dropping one so that another can finish" },
          answer: { asked: "What do you want to change, if anything, about what these projects will do?" },
          reasons: { asked: "Why, and what does that do to the other projects in the group?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "program-review-test-first-clients-2026-01-02", question: "Three clients have signed. Do the three projects go on as they are, to have ten paying clients by summer?",
          options: ["All three go on as agreed", "The price list waits a month so that the website, 18 days late, can be finished"],
          answer: "The price list waits a month so that the website, 18 days late, can be finished", reasons: [{ claim: "Test value: one person writes both, and the website has to be there first", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [5],
      },
      {
        record: Project, act: "modify", one: "the project record that stands for the program itself. Only its problems change: those that touch more than one project. An empty list says that someone looked and found none",
        fields: { issues: { asked: "Is anything in the way of more than one of these projects? If so, who will deal with it, and by when?" } },
        example: {
          issues: [{ id: "one-writer", what: "The same person writes the website and the price list", urgency: "high", owner: "test-founder", due: "2026-01-16" }],
        },
        closes: [7],
      },
      asks({
        from: "13.2.2.4", wants: Risk, subject: "late-program", of: { field: "project.id", id: "test-first-clients" }, closes: [6], only_when: "a milestone of the program is past its day and has no day on which it was met", due: { in_order: true, by: "rule" },
        drawn: ["project.dependencies", "project.milestones", "project.ends"], basis: ["project/test-first-clients"],
        saying: "what could stop the group of projects from reaching its goal, above all where one waits on another",
        about: "Test value: the pages of the website were due on December 15 and are not written. The program waits on them for clients to find us, and it ends on June 30.",
      }),
      {
        record: PerformanceAssessment, act: "create", one: "one judgement for each review of a program",
        fields: {
          id: { set: "program-review, the program and the day of the review" },
          subject: { copied: "project.name" }, record: { computed: ["project.id"], by: "the project record that stands for the program, as project/ and its id" },
          period_start: { copied: "project.starts" }, period_end: { set: "the day of the review" }, assessed_on: { set: "the day of the review" },
          summary: { written: ["project.milestones", "project.cost_to_date", "project.budget", "project.benefits", "goal.statement", "metric-reading.value", "metric-reading.scenario"], saying: "how the program stands from its start until today, in a few lines: what is strong and where it falls short" },
          readings: { computed: ["project.benefits", "metric-reading.id", "metric-reading.metric", "metric-reading.scenario"], by: "the last reading of each measure the program promised something on. A forecast is not one, and the list is empty when nothing has been counted" },
          judgement: { asked: "How well does this program do what it promised: met, partly met, not met, or unclear?" }, assessed_by: { asked: "Who judged it?" },
        },
        example: {
          id: "program-review-test-first-clients-2026-01-02", subject: "Test value: first ten clients", record: "project/test-first-clients", period_start: "2025-11-03", period_end: "2026-01-02", assessed_on: "2026-01-02",
          summary: "Test value: three of the ten clients have signed, and 1,500 of the 4,000 USD is spent. The website is 18 days late, and two other projects wait on it.", readings: ["test-clients-signed-2026-01-01"],
          judgement: "partly-met", assessed_by: "test-founder",
        },
        closes: [1],
      },
    ],
    reads: [
      {
        record: Project, for: "the program and every project in it: the dates, the spending, what waits on what and what was promised", needed: true,
        missing: { wait: "There is no program without projects. It opens once a project names the program it belongs to." },
        good: {
          id: "test-first-clients", name: "Test value: first ten clients", purpose: "Test value: ten clients find us, know the price and sign", sponsor: "test-founder", status: "active", starts: "2025-11-03", ends: "2026-06-30",
          milestones: [{ id: "website-written", name: "The pages of the website are written", due: "2025-12-15" }, { id: "price-list-out", name: "The price list is out", due: "2026-02-01" }],
          budget: { value: 4000, currency: "USD" }, cost_to_date: { value: 1500, currency: "USD" }, benefits: [{ what: "Test value: clients who have signed", metric: "test-clients-signed", target: 10 }],
          dependencies: [
            { on: "test-website", side: "waits-on", needs: "Pages that clients can find" }, { on: "test-price-list", side: "waits-on", needs: "Prices to show on the website" },
            { on: "test-first-campaign", side: "waits-on", needs: "Clients who come and look" },
          ],
        },
        poor: { when: "it has no dates to be held to", like: { milestones: [] }, then: { ask: "Which dates should these projects have met by now, and which come next?" } },
        changed: { go_on: "The next review reads the projects as they then stand. The decision taken is about what was so on its day." },
        taken_back: { propose_again: "The question is put again for the projects that are left, as they may no longer reach the goal." },
      },
      {
        record: Goal, for: "what the projects are meant to reach together", needed: false,
        missing: {
          go_on: "The review looks at dates and money only, and says nobody can tell from it whether the program is worth going on with.",
          leaves: [{ write: 0, is: { question: "Three clients have signed. Do the three projects go on as they are, by their dates and money? No goal is on record, so nobody can tell whether they are worth it." } }, { write: 3, is: { summary: "Test value: 1,500 of the 4,000 USD is spent, and three of the ten clients promised have signed. The website is 18 days late. No goal is on record, so nobody can tell whether the program is worth going on with." } }],
        },
        good: { id: "test-goal", statement: "Test value: ten paying clients by summer", kind: "venture", status: "active" },
        poor: { when: "nobody has agreed to it yet", like: { status: "proposed" }, then: {
          go_on: "The review goes ahead and says the projects are running toward a goal no one has settled.",
          leaves: [{ write: 0, is: { question: "Three clients have signed. Do the three projects go on as they are, toward ten paying clients by summer, a goal no one has settled yet?" } }, { write: 3, is: { summary: "Test value: three of the ten clients have signed, and 1,500 of the 4,000 USD is spent. The website is 18 days late. The program runs toward a goal no one has settled yet." } }],
        } },
        changed: { propose_again: "The projects were picked for the old goal. Whether they still fit is asked at once and does not wait for the next review." },
        taken_back: { propose_again: "The person is asked whether the program should stop, since nothing is left for it to reach." },
      },
      {
        record: MetricReading, for: "what the projects have brought so far, beside what each one promised", needed: false,
        missing: {
          go_on: "The question says that nothing has been counted yet.",
          leaves: [{ write: 0, is: { question: "Nothing has been counted yet. Do the three projects go on as they are, to have ten paying clients by summer?" } }, { write: 3, is: { summary: "Test value: nothing has been counted yet. 1,500 of the 4,000 USD is spent, and the website is 18 days late.", readings: [] } }],
        },
        good: { id: "test-clients-signed-2026-01-01", metric: "test-clients-signed", as_of: "2026-01-01", value: 3, scenario: "actual" },
        poor: { when: "it is a forecast and not a count", like: { scenario: "forecast", value: 9 }, then: {
          go_on: "It is shown as what is expected and never added to what was reached.",
          leaves: [{ write: 0, is: { question: "Nine clients are expected, and none has been counted yet. Do the three projects go on as they are, to have ten paying clients by summer?" } }, { write: 3, is: { summary: "Test value: nine clients are expected, and none has been counted yet. 1,500 of the 4,000 USD is spent, and the website is 18 days late.", readings: [] } }],
        } },
        changed: { go_on: "The next review shows the new figure. This one was decided on the figure of its day." },
        taken_back: { mark: "The decision is marked if this figure was among its reasons." },
      },
    ],
    tries: [
      {
        when: "the program has another name", reads: { project: { id: "test-ten-by-summer", name: "Test value: ten by summer", starts: "2025-10-06" } },
        leaves: [
          { write: 0, is: { id: "program-review-test-ten-by-summer-2026-01-02" } }, { write: 2, is: { id: "wants-risk--risk--late-program-test-ten-by-summer", basis: ["project/test-ten-by-summer"] } },
          { write: 3, is: { id: "program-review-test-ten-by-summer-2026-01-02", subject: "Test value: ten by summer", record: "project/test-ten-by-summer", period_start: "2025-10-06" } },
        ],
      },
      {
        when: "the website was written in time",
        reads: { project: { milestones: [{ id: "website-written", name: "The pages of the website are written", due: "2025-12-15", met: "2025-12-14" }, { id: "price-list-out", name: "The price list is out", due: "2026-02-01" }] } },
        leaves: [
          { write: 0, is: { options: ["All three go on as agreed", "The price list comes out early, now that the website is written"], answer: "All three go on as agreed", reasons: [{ claim: "Test value: nothing is late", kind: "for" }] } },
          { write: 2, not_written: true },
          { write: 3, is: { summary: "Test value: three of the ten clients have signed, 1,500 of the 4,000 USD is spent, and nothing is late.", judgement: "met" } },
        ],
      },
    ],
    left: [
      { contents: [2, 3, 4], why: "The dates, the spending against the budget and what was reached against what was promised are worked out from the projects and the readings whenever the report is shown. A second copy could disagree with them." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
