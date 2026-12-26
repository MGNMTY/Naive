// What the silent activities of 13.2.2 "Manage programs" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.2.2.4": {
    leaves: "One decision says whether the program goes on, changes or stops, the problems its projects share each have a person and a date, and any new risk is asked of the function that keeps risks.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each review of a program",
        fields: {
          id: { set: "the program and the day of the review" },
          question: { written: ["project.name", "project.purpose", "goal.statement", "metric-reading.value", "metric-reading.scenario"], saying: "what has been reached so far, and whether this group of projects goes on as it is, given the goal it is for" },
          options: { written: ["project.milestones", "project.cost_to_date", "project.budget", "project.dependencies"], saying: "going on as agreed, and each change that the late, dear or stuck projects call for, such as dropping one so that another can finish" },
          answer: { asked: "What do you want to change, if anything, about what these projects will do?" },
          reasons: { asked: "Why, and what does that do to the other projects in the group?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "test-first-clients-review-2026-01-02", question: "Three clients have signed. Do the three projects go on as they are, to have ten paying clients by summer?",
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
        from: "13.2.2.4", wants: Risk, closes: [6], only_when: "a milestone of the program is past its day and has no day on which it was met", due: { in_order: true, by: "rule" },
        drawn: ["project.dependencies", "project.milestones", "project.ends"], basis: ["project/test-first-clients"],
        saying: "what could stop the group of projects from reaching its goal, above all where one waits on another",
        about: "Test value: the pages of the website were due on December 15 and are not written. The program waits on them for clients to find us, and it ends on June 30.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the program and every project in it: the dates, the spending, what waits on what and what was promised", needed: true,
        missing: { wait: "There is no program without projects. It opens once a project names the program it belongs to." },
        good: {
          id: "test-first-clients", name: "Test value: first ten clients", purpose: "Test value: ten clients find us, know the price and sign", sponsor: "test-founder", status: "active", ends: "2026-06-30",
          milestones: [{ id: "website-written", name: "The pages of the website are written", due: "2025-12-15" }, { id: "price-list-out", name: "The price list is out", due: "2026-02-01" }],
          budget: { value: 4000, currency: "USD" }, cost_to_date: { value: 1500, currency: "USD" },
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
          leaves: [{ write: 0, is: { question: "Three clients have signed. Do the three projects go on as they are, by their dates and money? No goal is on record, so nobody can tell whether they are worth it." } }],
        },
        good: { id: "test-goal", statement: "Test value: ten paying clients by summer", kind: "venture", status: "active" },
        poor: { when: "nobody has agreed to it yet", like: { status: "proposed" }, then: {
          go_on: "The review goes ahead and says the projects are running toward a goal no one has settled.",
          leaves: [{ write: 0, is: { question: "Three clients have signed. Do the three projects go on as they are, toward ten paying clients by summer, a goal no one has settled yet?" } }],
        } },
        changed: { propose_again: "The projects were picked for the old goal. Whether they still fit is asked at once and does not wait for the next review." },
        taken_back: { propose_again: "The person is asked whether the program should stop, since nothing is left for it to reach." },
      },
      {
        record: MetricReading, for: "what the projects have brought so far, beside what each one promised", needed: false,
        missing: {
          go_on: "The question says that nothing has been counted yet.",
          leaves: [{ write: 0, is: { question: "Nothing has been counted yet. Do the three projects go on as they are, to have ten paying clients by summer?" } }],
        },
        good: { id: "test-clients-signed-2026-01-01", metric: "test-clients-signed", as_of: "2026-01-01", value: 3, scenario: "actual" },
        poor: { when: "it is a forecast and not a count", like: { scenario: "forecast", value: 9 }, then: {
          go_on: "It is shown as what is expected and never added to what was reached.",
          leaves: [{ write: 0, is: { question: "Nine clients are expected, and none has been counted yet. Do the three projects go on as they are, to have ten paying clients by summer?" } }],
        } },
        changed: { go_on: "The next review shows the new figure. This one was decided on the figure of its day." },
        taken_back: { mark: "The decision is marked if this figure was among its reasons." },
      },
    ],
    tries: [
      {
        when: "the program has another name", reads: { project: { id: "test-ten-by-summer" } },
        leaves: [{ write: 0, is: { id: "test-ten-by-summer-review-2026-01-02" } }, { write: 2, is: { basis: ["project/test-ten-by-summer"] } }],
      },
      {
        when: "the website was written in time",
        reads: { project: { milestones: [{ id: "website-written", name: "The pages of the website are written", due: "2025-12-15", met: "2025-12-14" }, { id: "price-list-out", name: "The price list is out", due: "2026-02-01" }] } },
        leaves: [
          { write: 0, is: { options: ["All three go on as agreed", "The price list comes out early, now that the website is written"], answer: "All three go on as agreed", reasons: [{ claim: "Test value: nothing is late", kind: "for" }] } },
          { write: 2, not_written: true },
        ],
      },
    ],
    left: [
      { contents: [1], why: "It waits for a record of how something performed over a period (performance-assessment), which does not exist yet. The question and the reasons of the decision hold a few words of it until then." },
      { contents: [2, 3, 4], why: "The dates, the spending against the budget and what was reached against what was promised are worked out from the projects and the readings whenever the report is shown. A second copy could disagree with them." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
