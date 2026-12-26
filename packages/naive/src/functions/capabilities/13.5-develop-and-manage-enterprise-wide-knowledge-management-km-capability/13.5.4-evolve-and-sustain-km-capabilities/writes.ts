// What the silent activities of 13.5.4 "Evolve and sustain KM capabilities" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Budget } from "../../../../records/types/budget.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.5.4.2": {
    leaves: "The one measure of whether pages are used has somebody who looks at it and a rhythm, and where a group does not look things up yet, how to reach it is known and the pages it needs can be found.",
    writes: [
      {
        record: KnowledgeArticle, act: "modify", one: "each article people are pointed to that lacks its search words or does not say who may read it",
        only_when: "an article people are pointed to has no search words or does not say who may read it",
        fields: {
          keywords: { written: ["knowledge-article.title", "knowledge-article.issue"], saying: "the words somebody with this question would type" },
          audience: { asked: "Who may read this: only us, our customers or anyone?" },
        },
        example: { keywords: ["password", "sign in", "locked out"], audience: "customer" },
        closes: [2],
      },
      {
        record: ProjectStakeholderRegister, act: "modify", one: "the entry 13.5.1.7 made for each person or group that should be using what is written down",
        only_when: "that person or group still asks instead of looking, or nobody knows how to reach them",
        fields: {
          attitude: { asked: "Does this group look things up today, or does it ask somebody?" },
          knows: { asked: "What does this group already know about where answers are kept?" },
          channel: { asked: "How does this group like to hear from you?" },
        },
        example: { attitude: "neutral", knows: "Test value: that there is one place for pages, not what is in it", channel: "the Monday meeting" },
        closes: [3],
      },
      {
        record: Metric, act: "modify", one: "the one measure of whether pages are used, which 13.5.1.5 defined. It gains the person who looks at it and how often",
        fields: {
          report_frequency: { asked: "How often do you want to see this?" },
          reviewer: { asked: "Who looks at it and decides what to do?" },
        },
        example: { report_frequency: "quarterly", reviewer: "test-founder" },
        closes: [8],
      },
      asks({
        from: "13.5.4.2", wants: Goal, closes: [1], drawn: ["metric-reading.value", "metric-reading.as_of", "knowledge-article.reuse_count"], basis: ["metric-reading/answers-used-again-2026-01-02"],
        only_when: "the pages are used less than the measure aims for, and no goal says by when that must change",
        saying: "what people should do differently once they know what is written down, with today's figure, the figure to reach and the day",
        about: "Test value: people look before they ask. A third of our pages were used since the last look. Make it six in ten by June 30.",
      }),
      asks({
        from: "13.5.4.2", wants: DecisionRights, closes: [7], drawn: ["knowledge-article.audience", "team-plan.roles"], basis: ["team-plan/test-plan"],
        only_when: "an article goes to people outside the business and nobody is named to agree to the words",
        saying: "who agrees to the words before staff hear them, and who does when customers will read them too",
        about: "Test value: test operations may tell staff about an article alone. The founder agrees to anything a customer will read.",
      }),
    ],
    reads: [
      {
        record: KnowledgeArticle, for: "what there is to point people to", needed: true,
        missing: { wait: "Nobody is told about an empty shelf. It opens once one article is approved." },
        good: { id: "test-reset-a-password", title: "How do I reset a password?", issue: "Test value: a client could not sign in", resolution: "Send the reset link", status: "approved", reuse_count: 0 },
        poor: { when: "it is only a draft", like: { status: "draft" }, then: { wait: "People are not sent to an answer nobody has checked. It opens once one is approved." } },
        changed: { mark: "Search words written from an older title or question are marked for the article's owner to read." },
        taken_back: { mark: "Every group that was pointed to it is marked, so that they are told where to look now." },
      },
      {
        record: Metric, for: "the measure of whether pages are used, and what it aims for", needed: true,
        missing: { wait: "Nobody can say whether people use what is written before that is counted. It opens once 13.5.1.5 has said how." },
        good: {
          id: "answers-used-again", name: "Answers used again", information_need: "Do the answers we write down get used?", kind: "derived", attribute: "articles used since the last reading", unit: "percent",
          measurement_function: "approved articles whose reuse_count has grown since the last reading, over all approved articles", target: { value: 60, direction: "up" }, status: "active",
        },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { ask: "Which figure now shows whether people use what is written down?" } },
        changed: { go_on: "Who looks at it and how often does not hang on how it is worked out." },
        taken_back: { mark: "The aim asked for is marked, because nothing shows any longer whether it is met." },
      },
      {
        record: ProjectStakeholderRegister, for: "the people and groups who learned to use what is written down", needed: false,
        missing: { go_on: "Nobody is on record to be reached yet. The measure still gets somebody to look at it, and the result says no group was looked at.", leaves: [] },
        good: { id: "knowledge-test-operations", name: "Test Operations", interest: "Test value: fewer interruptions, and an hour a week of reading", attitude: "supporter", headcount: 1, status: "active" },
        poor: { when: "the person is no longer part of it", like: { status: "retired" }, then: { go_on: "Nobody has to be reached there, so the entry is left as it is.", leaves: [] } },
        changed: { go_on: "The next round reads the entry as it then stands." },
        taken_back: { go_on: "There is one group fewer to reach, and the others stay as they are." },
      },
      {
        record: MetricReading, for: "how far people use what is written down today", needed: false,
        missing: { go_on: "The aim is asked for without a starting figure, and the request says that nobody has counted yet.", leaves: [] },
        good: { id: "answers-used-again-2026-01-02", metric: "answers-used-again", as_of: "2026-01-02", value: 33, count: 12 },
        poor: { when: "there were no pages to count", like: { count: 0, value: 0 }, then: { go_on: "No pages is not the same as pages nobody uses. It is treated as no figure.", leaves: [] } },
        changed: { propose_again: "When a new figure falls below the last, the groups are looked at again and the next round of telling is planned." },
        taken_back: { mark: "The request for an aim is marked when it quoted this figure." },
      },
      {
        record: TeamPlan, for: "the groups inside the business who should be looking answers up", needed: false,
        missing: { go_on: "Everyone who works here is taken to need the same, which is right for a very small business.", leaves: [] },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "every seat is held by an agent", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "agent", needed_by: "discovery", status: "filled" }] }, then: { go_on: "An agent needs no telling. Only the founder's entry is looked at.", leaves: [] } },
        changed: { propose_again: "A new role with a person in it is put forward for an entry in 13.5.1.7. The entries already there stand." },
        taken_back: { mark: "The entries of people it named are marked, and nobody is dropped until a person says so." },
      },
    ],
    tries: [],
    left: [{ contents: [4, 5, 6], why: "What each group is told, when and in whose name it goes out, and who prepares it wait for an employee-communication." }],
  },
  "13.5.4.3": {
    leaves: "One measure for each part of the knowledge system says when it is nearly full and who acts, and when use comes near that, one decision says how to make room, with the growth, cost and duties asked for as it needs them.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision each time use nears what the system can carry",
        only_when: "a part has reached its warning level, or would within three months",
        fields: {
          id: { set: "room-for-the-knowledge-system and the month" },
          question: { set: "How do we make room for the growing use of the knowledge system?" },
          candidates: { written: ["metric-reading.value", "metric-reading.as_of", "connection.title", "connection.status"], saying: "each way to meet the growth, clearing out old answers first among them, with its case and the one recommended" },
          answer: { asked: "Which way do you choose?" },
          reasons: { asked: "Why this way, and why now?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the moment the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "room-for-the-knowledge-system-2026-01", question: "How do we make room for the growing use of the knowledge system?",
          candidates: [
            { id: "clear-out", label: "Take down answers nobody has used for a year", why: "Test value: recommended, because it costs nothing and makes the rest easier to find", proposed_by: { kind: "agent" } },
            { id: "bigger-plan", label: "Move to the larger plan", why: "Test value: needed only if searches double again", proposed_by: { kind: "agent" } },
          ],
          answer: "clear-out", reasons: [{ claim: "Test value: a third of what is stored is out of date", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-02T09:00:00Z", status: "decided",
        },
        closes: [6],
      },
      {
        record: Metric, act: "create", one: "one measure for each part that can fill up, such as seats, storage or searches",
        fields: {
          id: { set: "the part and the word used" },
          name: { written: ["connection.title"], saying: "the part that can fill up and that it is being used up" },
          information_need: { set: "Will this part run out of room before we have acted?" },
          kind: { set: "indicator" },
          entity: { copied: "connection.id" }, attribute: { set: "share of its limit in use" }, unit: { set: "percent" },
          measurement_function: { set: "what is in use on the day, over the most the part can carry under what is paid for" },
          target: { asked: "How full may it be on an ordinary day?" },
          bands: { asked: "At what share do you want a warning, and at what share must somebody act?" },
          response: { asked: "What is done first when it gets there, and who does it?" },
        },
        example: {
          id: "test-shared-folder-used", name: "Test shared folder: storage used", information_need: "Will this part run out of room before we have acted?", kind: "indicator", entity: "test-shared-folder",
          attribute: "share of its limit in use", unit: "percent", measurement_function: "what is in use on the day, over the most the part can carry under what is paid for",
          target: { value: 60, direction: "down" }, bands: { warning: 75, breach: 90 }, response: { do: "Take down what is out of date, then ask for more room", by: "test-operations" },
        },
        closes: [5],
      },
      asks({
        from: "13.5.4.3", wants: Forecast, closes: [3, 4], drawn: ["metric-reading.value", "metric-reading.as_of"], basis: ["metric-reading/test-searches-december"],
        only_when: "use is growing and nobody has said how far it will go",
        saying: "how far use of the knowledge system is expected to grow, month by month, and what has to stay true for that",
        about: "Test value: four hundred searches in December. How many a month by June, if two people join and customers get the help page?",
      }),
      asks({
        from: "13.5.4.3", wants: Budget, closes: [7], drawn: ["connection.title", "metric-reading.value"], basis: ["connection/test-shared-folder", "metric-reading/test-searches-december"],
        only_when: "a way to make room costs money",
        saying: "which costs grow with use, equipment, software, people and training apart, and from which month",
        about: "Test value: a larger plan for the test shared folder from April, if use passes the warning. No equipment, no new people, no training.",
      }),
      asks({
        from: "13.5.4.3", wants: Obligation, closes: [8], drawn: ["connection.authoritative_for", "connection.access"], basis: ["connection/test-shared-folder"],
        only_when: "the bigger system holds a new kind of information or lets new people in",
        saying: "what kinds of information the system holds and who reaches it, so that the duties it must still meet when it is bigger can be named",
        about: "Test value: the folder holds answers that quote customers. Which privacy duties apply once customers can search it too?",
      }),
    ],
    reads: [
      {
        record: MetricReading, for: "how much the system is used today", needed: true,
        missing: { wait: "With no figure of use nobody can say that it is outgrown. It opens at the first one." },
        good: { id: "test-searches-december", metric: "test-searches", as_of: "2025-12-31", value: 400, count: 31, scenario: "actual" },
        poor: { when: "it was a forecast and not a count", like: { scenario: "forecast" }, then: { wait: "More room is not bought on a guess. It opens once real use has been counted." } },
        changed: { propose_again: "A higher figure than the one decided on brings the choices back with the new figure in them." },
        taken_back: { mark: "The decision is marked, so that no more room is paid for until the count is taken again." },
      },
      {
        record: Connection, for: "the parts the system runs on, what they hold and who reaches them", needed: false,
        missing: { go_on: "The business's own files are taken as the only part, and the decision says no outside part was read.", leaves: [] },
        good: {
          id: "test-shared-folder", title: "Test shared folder", cluster: "test-files", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [],
          external_id: { field: "id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "test", retries: { max: 1 }, reconciliation: { cadence: "daily", compares: "test" } },
          exit: { deletion: "test", export: "test", disconnect: "test" }, failure: { stale: [], blocks: [], degrades: [] },
        },
        poor: { when: "access to it was withdrawn", like: { status: "revoked" }, then: { go_on: "It is left out of the parts, and moving what it held is offered as one of the ways.", leaves: [] } },
        changed: { mark: "The measure of that part is marked when what it holds or who reaches it changed, since its limit may have too." },
        taken_back: { mark: "The measure of that part is marked to be retired, because there is nothing left to fill." },
      },
    ],
    tries: [],
    left: [
      { contents: [1], why: "The level the system must reach for its users waits for an it-service-level." },
      { contents: [2], why: "What each part can carry waits for a field configuration-item does not have." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [
  { activity: "13.5.4.1", why: "Every one of its eight contents waits for a record type that does not exist: the sign, the problem, the cause, the change, its owner and how it is judged for a process-improvement, the tasks and who is told for a project-plan. A decision alone would hold none of them." },
];
