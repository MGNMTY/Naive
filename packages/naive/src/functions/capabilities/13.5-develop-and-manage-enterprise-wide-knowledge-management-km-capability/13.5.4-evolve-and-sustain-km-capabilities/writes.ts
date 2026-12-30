// What the silent activities of 13.5.4 "Evolve and sustain KM capabilities" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.
// The specification of 13.5.4.1 was written with the activity.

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
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { ProjectStep } from "../../../../records/types/project-step.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.5.4.1": {
    leaves: "One decision says what changes in how knowledge is kept. Unless the choice is to change nothing, one improvement holds the sign, the problem, its cause, the change, its owner and the day it is judged, and its first steps stand on the project that carries work on knowledge, when there is one.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision each time the way of keeping knowledge is judged to fall short. No content is held by it, but the improvement below only carries out what it settles",
        fields: {
          id: { set: "that it changes how knowledge is kept, and the day" }, question: { set: "What do we change in how we keep knowledge?" },
          options: { written: ["performance-assessment.summary", "process.steps"], saying: "each change to the steps that would answer what falls short, and last of all, in these very words, \"Change nothing\"" },
          answer: { asked: "Which of these do you change?" }, reasons: { asked: "Why this one?" }, decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" }, status: { set: "decided" },
        },
        example: {
          id: "change-to-how-knowledge-is-kept-2026-01-02", question: "What do we change in how we keep knowledge?",
          options: ["Whoever is free tries a page, not one person", "A page is tried within two days or shared as it is", "Change nothing"], answer: "Whoever is free tries a page, not one person",
          reasons: [{ claim: "Test value: pages wait a week for the one person who tries them", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      {
        record: ProcessImprovement, act: "create", one: "one improvement for each choice to change something",
        only_when: "the answer the person gives is another one than \"Change nothing\"", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "that it changes how knowledge is kept, and the day of the decision" }, status: { set: "proposed" },
          title: { written: ["performance-assessment.summary"], saying: "the improvement in a few words" }, process: { copied: "process.id" },
          problem: { written: ["performance-assessment.summary", "metric-reading.value", "metric-reading.count"], saying: "what is not good enough today and what it costs, with the figures there are" },
          found_on: { copied: "performance-assessment.assessed_on" },
          seen_in: { computed: ["performance-assessment.id", "metric-reading.id", "metric-reading.count"], by: "the judgement that showed it, and the reading of how much answers are used when it rests on more than one article, each as type/id" },
          cause: { asked: "Why does the work go wrong here, as far as you have seen?" },
          change: { written: ["process.steps"], saying: "which steps are different under the choice the person made, and what each becomes" },
          owner: { asked: "Which one person answers for this change?" }, decision: { set: "the decision above" }, metric: { copied: "metric.id" },
          judge_on: { asked: "On what day do you look whether it worked?" }, project: { copied: "project.id" },
        },
        example: {
          id: "change-how-knowledge-is-kept-2026-01-02", status: "proposed", title: "Test value: pages no longer wait for one person", process: "answers-caught-and-reused",
          problem: "Test value: only 3 of 12 pages came out right the first time, and a third of the answers are used again", found_on: "2025-12-20",
          seen_in: ["performance-assessment/way-of-keeping-knowledge-2025-12-20", "metric-reading/answers-used-again-2026-01-02"], cause: "Test value: one person is asked to try every page", change: "Test value: the step where a page is tried is done by whoever is free, and no longer by test operations",
          owner: "test-founder", decision: "change-to-how-knowledge-is-kept-2026-01-02", metric: "answers-used-again", judge_on: "2026-04-01", project: "keep-what-we-know",
        },
        closes: [1, 2, 3, 4, 5, 7],
      },
      {
        record: ProjectStep, act: "create", one: "the first step of the change, which tries it on a few real questions",
        only_when: "something is changed, and a project that carries work on knowledge is not over", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "the id of the improvement, and that it is the try-out" }, status: { set: "proposed" }, project: { copied: "project.id" },
          what: { written: ["process.steps"], saying: "on which few real questions the change is tried, and what is looked at" },
          by: { asked: "Who does this step?" }, due: { asked: "By what day?" },
        },
        example: { id: "change-how-knowledge-is-kept-2026-01-02-try", status: "proposed", project: "keep-what-we-know", what: "Test value: let whoever is free try the next five pages, and count how many come out right", by: "test-operations", due: "2026-01-30" },
        closes: [6],
      },
      {
        record: ProjectStep, act: "create", one: "the second step of the change, which takes it up for everyone",
        only_when: "something is changed, and a project that carries work on knowledge is not over", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "the id of the improvement, and that it is the taking up" }, status: { set: "proposed" }, project: { copied: "project.id" },
          what: { written: ["process.steps"], saying: "which written steps are changed, and that everyone who follows them is told" },
          after: { set: "the first step" }, by: { asked: "Who does this step?" }, due: { asked: "By what day?" },
        },
        example: { id: "change-how-knowledge-is-kept-2026-01-02-take-up", status: "proposed", project: "keep-what-we-know", what: "Test value: write the changed step into the procedure and tell everyone who follows it", after: ["change-how-knowledge-is-kept-2026-01-02-try"], by: "test-founder", due: "2026-02-13" },
        closes: [],
      },
    ],
    reads: [
      {
        record: PerformanceAssessment, for: "the sign that the way of keeping knowledge falls short, which 13.5.2.2 writes", needed: true,
        missing: { wait: "Nothing says that the way in use falls short. It opens once 13.5.2.2 has judged it." },
        good: { id: "way-of-keeping-knowledge-2025-12-20", subject: "The way the business keeps and reuses what it knows", assessed_on: "2025-12-20", assessed_by: "test-founder", judgement: "partly-met", summary: "Test value: answers are written down as the steps say. Only 3 of 12 came out right the first time." },
        poor: { when: "the way was judged to do what it should", like: { judgement: "met" }, then: { wait: "There is nothing to put right. It opens at the next judgement that says the way falls short." } },
        changed: { propose_again: "What to change is weighed again on the corrected judgement." },
        taken_back: { mark: "The improvement is marked, and its owner says whether the problem still stands." },
      },
      {
        record: Process, for: "the steps in use, which the change alters", needed: true,
        missing: { wait: "There is no way of working to change yet. It opens once 13.5.1.5 has written one." },
        good: { id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value", trigger: "The same question comes a second time", owner: "test-founder", status: "active", steps: [{ id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true }] },
        poor: { when: "nobody works by it yet", like: { status: "draft" }, then: { wait: "Steps that were never tried cannot be mended. It opens once the process is in use." } },
        changed: { mark: "The improvement is marked, because the step it changes may be another one by now." },
        taken_back: { mark: "The improvement is marked, because there is no way of working left to change." },
      },
      {
        record: Metric, for: "the measure that will show whether the change worked", needed: true,
        missing: { wait: "A change nobody can judge is not begun. It opens once 13.5.1.5 has said how the use of answers is measured." },
        good: { id: "answers-used-again", name: "Answers used again", information_need: "Do the answers we write down get used?", kind: "derived", attribute: "articles used since the last reading", unit: "percent", status: "active" },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { ask: "Which figure now shows whether kept answers are used?" } },
        changed: { mark: "The improvement is marked, because figures under the old rule and the new one cannot be set side by side." },
        taken_back: { mark: "The improvement is marked, and its owner names another measure to judge it by." },
      },
      {
        record: MetricReading, for: "how much the answers are used today, which sizes the problem", needed: false,
        missing: { go_on: "The problem is stated from the judgement alone, and no figure of use stands in it.", leaves: [{ write: 1, is: { problem: "Test value: only 3 of 12 pages came out right the first time. Nobody has counted yet how many answers are used again", seen_in: ["performance-assessment/way-of-keeping-knowledge-2025-12-20"] } }] },
        good: { id: "answers-used-again-2026-01-02", metric: "answers-used-again", as_of: "2026-01-02", value: 33, count: 12 },
        poor: { when: "it rests on a single article", like: { count: 1 }, then: { go_on: "One article used or not sizes no problem, so the figure is left out.", leaves: [{ write: 1, is: { problem: "Test value: only 3 of 12 pages came out right the first time. Too few articles were counted to say how many are used again", seen_in: ["performance-assessment/way-of-keeping-knowledge-2025-12-20"] } }] } },
        changed: { mark: "The improvement is marked and its owner is told when the newer figure makes the problem larger or smaller." },
        taken_back: { mark: "The improvement is marked, because a figure in its problem no longer stands." },
      },
      {
        record: Project, for: "the work the steps of the change belong to", needed: false,
        missing: { go_on: "The change is part of daily work. The improvement names no project, its owner carries it, and no step is written, because a step belongs to a project.", leaves: [{ write: 1, is: {}, without: ["project"] }, { write: 2, not_written: true }, { write: 3, not_written: true }] },
        good: { id: "keep-what-we-know", name: "Bring in one way of keeping what we know", purpose: "Test value: any of us finds an answer in a minute", sponsor: "test-founder", status: "active" },
        poor: { when: "it is finished, and finished work is not opened again", like: { status: "completed" }, then: { go_on: "The same as when there is none.", leaves: [{ write: 1, is: {}, without: ["project"] }, { write: 2, not_written: true }, { write: 3, not_written: true }] } },
        changed: { go_on: "The steps keep their own days. Whoever runs the project moves them." },
        taken_back: { mark: "Its open steps are marked, so that nobody starts one by mistake." },
      },
    ],
    tries: [
      {
        when: "the judgement, the process, the measure, its figure and the project are others",
        reads: {
          "performance-assessment": { id: "way-of-keeping-knowledge-2025-12-27", assessed_on: "2025-12-27", judgement: "not-met" }, process: { id: "test-keep-answers" }, metric: { id: "test-answers-used" },
          "metric-reading": { id: "test-answers-used-2026-01-02", metric: "test-answers-used" }, project: { id: "raise-how-we-keep-knowledge-2025-12-28", name: "Test value: an owner on every article" },
        },
        leaves: [
          { write: 1, is: { process: "test-keep-answers", found_on: "2025-12-27", seen_in: ["performance-assessment/way-of-keeping-knowledge-2025-12-27", "metric-reading/test-answers-used-2026-01-02"], metric: "test-answers-used", project: "raise-how-we-keep-knowledge-2025-12-28" } },
          { write: 2, is: { project: "raise-how-we-keep-knowledge-2025-12-28" } }, { write: 3, is: { project: "raise-how-we-keep-knowledge-2025-12-28" } },
        ],
      },
      {
        when: "the person changes nothing", reads: { "performance-assessment": { summary: "Test value: answers are written down as the steps say. 11 of 12 came out right the first time." } },
        leaves: [
          { write: 0, is: { answer: "Change nothing", reasons: [{ claim: "Test value: one page in twelve is no reason to change how everyone works", kind: "for" }] } },
          { write: 1, not_written: true }, { write: 2, not_written: true }, { write: 3, not_written: true },
        ],
      },
    ],
    left: [{ contents: [8], why: "What each group was told, and when, stands on its entry in the project-stakeholder-register once somebody has told them. This activity only plans the change, so nothing has been told yet." }],
  },
  "13.5.4.2": {
    leaves: "The one measure of whether pages are used has somebody who looks at it and a rhythm, it is known how to reach each group and what it knows, and the pages people are pointed to can be found.",
    writes: [
      {
        record: KnowledgeArticle, act: "modify", one: "each article people are pointed to that lacks its search words or does not say who may read it",
        only_when: "an article people are pointed to has no search words or does not say who may read it", due: { in_order: true, by: "rule" },
        fields: {
          keywords: { written: ["knowledge-article.title", "knowledge-article.issue"], saying: "the words somebody with this question would type" },
          audience: { asked: "Who may read this: only us, our customers or anyone?" },
        },
        example: { keywords: ["password", "sign in", "locked out"], audience: "customer" },
        closes: [2],
      },
      {
        record: ProjectStakeholderRegister, act: "modify", one: "the entry 13.5.1.7 made for each person or group that should be using what is written down",
        only_when: "an entry in use does not say how to reach that person or group, or what they know already, and no agent holds the seat of that name", due: { in_order: true, by: "rule" },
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
        from: "13.5.4.2", wants: Goal, subject: "looking-answers-up", closes: [1], drawn: ["metric-reading.value", "metric-reading.as_of", "metric.target", "knowledge-article.reuse_count"],
        basis: ["metric-reading/answers-used-again-2026-01-02", "metric/answers-used-again", "knowledge-article/test-reset-a-password"],
        only_when: "the last figure is worse than the measure aims for, or nobody has counted yet", due: { in_order: true, by: "rule" },
        saying: "what people should do differently once they know what is written down, with today's figure and the figure to reach, and that a person has still to name the day",
        about: "Test value: people look before they ask. 33 in a hundred of our pages were used since the last look. Make it 60. By which day is still to be named.",
      }),
      asks({
        from: "13.5.4.2", wants: DecisionRights, subject: "words-that-point-to-articles", closes: [7], drawn: ["knowledge-article.audience", "team-plan.roles"], basis: ["knowledge-article/test-reset-a-password", "team-plan/team-plan"],
        only_when: "the article is for customers or for anyone, as it says already or as the person has just said", due: { in_order: true, by: "rule" },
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
        missing: { go_on: "Nobody is on record to be reached yet. The measure still gets somebody to look at it, and the result says no group was looked at.", leaves: [{ write: 1, not_written: true }] },
        good: { id: "knowledge-test-operations", name: "Test operations", interest: "Test value: fewer interruptions, and an hour a week of reading", attitude: "supporter", headcount: 1, status: "active" },
        poor: { when: "the person is no longer part of it", like: { status: "retired" }, then: { go_on: "Nobody has to be reached there, so the entry is left as it is.", leaves: [{ write: 1, not_written: true }] } },
        changed: { go_on: "The next round reads the entry as it then stands." },
        taken_back: { go_on: "There is one group fewer to reach, and the others stay as they are." },
      },
      {
        record: MetricReading, for: "how far people use what is written down today", needed: false,
        missing: { go_on: "The aim is asked for without a starting figure, and the request says that nobody has counted yet.", leaves: [{ write: 3, is: { about: "Test value: people look before they ask. Nobody has counted yet how many of our pages are used. Make it 60 in a hundred. By which day is still to be named.", basis: ["metric/answers-used-again", "knowledge-article/test-reset-a-password"] } }] },
        good: { id: "answers-used-again-2026-01-02", metric: "answers-used-again", as_of: "2026-01-02", value: 33, count: 12 },
        poor: { when: "there were no pages to count", like: { count: 0, value: 0 }, then: { go_on: "No pages is not the same as pages nobody uses. It is treated as no figure.", leaves: [{ write: 3, is: { about: "Test value: people look before they ask. Nobody has counted yet how many of our pages are used. Make it 60 in a hundred. By which day is still to be named.", basis: ["metric/answers-used-again", "knowledge-article/test-reset-a-password"] } }] } },
        changed: { propose_again: "When a new figure falls below the last, the groups are looked at again and the next round of telling is planned." },
        taken_back: { mark: "The request for an aim is marked when it quoted this figure." },
      },
      {
        record: TeamPlan, for: "the groups inside the business who should be looking answers up", needed: false,
        missing: { go_on: "Everyone who works here is taken to need the same, and the founder is taken to agree to the words, which is right for a very small business.", leaves: [{ write: 4, is: { about: "Test value: the founder agrees to the words before staff hear them, and to anything a customer will read.", basis: ["knowledge-article/test-reset-a-password"] } }] },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "every seat is held by an agent", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "agent", needed_by: "discovery", status: "filled" }] }, then: { go_on: "An agent needs no telling, so the entry under its name is left as it is, and the founder agrees to the words.", leaves: [{ write: 1, not_written: true }, { write: 4, is: { about: "Test value: the founder agrees to the words before staff hear them, and to anything a customer will read." } }] } },
        changed: { propose_again: "A new role with a person in it is put forward for an entry in 13.5.1.7. The entries already there stand." },
        taken_back: { mark: "The entries of people it named are marked, and nobody is dropped until a person says so." },
      },
    ],
    tries: [
      {
        when: "the article, the measure and its figure have other names, and the article is only for us",
        reads: { "knowledge-article": { id: "test-get-back-in" }, metric: { id: "test-pages-used" }, "metric-reading": { id: "test-pages-used-2026-01-02", metric: "test-pages-used" } },
        leaves: [
          { write: 0, is: { audience: "internal" } }, { write: 3, is: { basis: ["metric-reading/test-pages-used-2026-01-02", "metric/test-pages-used", "knowledge-article/test-get-back-in"] } },
          { write: 4, not_written: true },
        ],
      },
      {
        when: "the article can be found and says who may read it, and pages are used more than the measure aims for",
        reads: { "knowledge-article": { keywords: ["password"], audience: "customer" }, "metric-reading": { value: 75 } },
        leaves: [{ write: 0, not_written: true }, { write: 3, not_written: true }],
      },
      {
        when: "it is known how to reach the group and what it knows",
        reads: { "project-stakeholder-register": { knows: "Test value: where the pages are", channel: "a message" } },
        leaves: [{ write: 1, not_written: true }],
      },
    ],
    left: [{ contents: [4, 5, 6], why: "What each group is told, when and in whose name it goes out, and who prepares it belong in an employee-communication, and no task of this activity writes one yet." }],
  },
  "13.5.4.3": {
    leaves: "One measure for each part of the knowledge system says when it is nearly full and who acts, and when use has reached the warning, one decision says how to make room, with the growth, cost and duties asked for as it needs them.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision each time use reaches the warning",
        only_when: "the last figure of use has reached the share at which the person wants a warning", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "room-for-the-knowledge-system and the month" },
          question: { set: "How do we make room for the growing use of the knowledge system?" },
          candidates: { written: ["metric-reading.value", "metric-reading.as_of", "connection.title", "connection.status"], saying: "each way to meet the growth, clearing out old answers first among them, with its case and the one recommended" },
          answer: { asked: "Which way do you choose?" },
          reasons: { asked: "Why this way, and why now?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "room-for-the-knowledge-system-2026-01", question: "How do we make room for the growing use of the knowledge system?",
          candidates: [
            { id: "clear-out", label: "Take down answers nobody has used for a year", why: "Test value: recommended, because it costs nothing and makes the rest easier to find", proposed_by: { kind: "agent" } },
            { id: "bigger-plan", label: "Move the test shared folder to the larger plan", why: "Test value: needed only if use keeps growing after that", proposed_by: { kind: "agent" } },
          ],
          answer: "clear-out", reasons: [{ claim: "Test value: a third of what is kept is out of date", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [6],
      },
      {
        record: Metric, act: "create", one: "one measure for each part that can fill up, such as seats, storage or searches",
        fields: {
          id: { set: "the part, by its id or as our own files, and the word used" },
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
        from: "13.5.4.3", wants: Forecast, subject: "use-of-the-knowledge-system", closes: [3, 4], drawn: ["metric-reading.value", "metric-reading.as_of"], basis: ["metric-reading/test-room-used-december", "metric-reading/test-room-used-november"],
        only_when: "the last figure of use is higher than the one before it", due: { in_order: true, by: "rule" },
        saying: "how far use of the knowledge system is expected to grow, month by month, and what has to stay true for that",
        about: "Test value: 62 in a hundred of the room was in use at the end of November, and 80 at the end of December. How far will it grow, month by month, if nothing is taken down?",
      }),
      asks({
        from: "13.5.4.3", wants: Budget, subject: "room-for-the-knowledge-system", closes: [7], drawn: ["connection.title", "metric-reading.value"], basis: ["connection/test-shared-folder", "metric-reading/test-room-used-december", "metric-reading/test-room-used-november"],
        only_when: "the last figure of use has reached the share at which the person wants a warning", due: { in_order: true, by: "rule" },
        saying: "which costs grow when more room is paid for, equipment, software, people and training apart, and that the month they start is still to be named",
        about: "Test value: if taking down old answers is not enough, the test shared folder needs a larger plan. No equipment, no new people, no training. What would it cost, and from which month?",
      }),
      asks({
        from: "13.5.4.3", wants: Obligation, subject: "information-in-the-knowledge-system", closes: [8], drawn: ["connection.authoritative_for", "connection.access"], basis: ["connection/test-shared-folder"],
        only_when: "an outside part in use lets something be read from it or written to it, or is relied on for a record", due: { in_order: true, by: "rule" },
        saying: "what kinds of information the system holds and who reaches it, so that the duties it must still meet when it is bigger can be named",
        about: "Test value: answers that quote customers are read from the test shared folder. Which duties must it still meet when it holds more of them?",
      }),
    ],
    reads: [
      {
        record: MetricReading, for: "how much of the room there is, in percent, is used today, and how much was used before", needed: true,
        missing: { wait: "With no figure of use nobody can say that it is outgrown. It opens at the first one." },
        good: { id: "test-room-used-december", metric: "test-room-used", as_of: "2025-12-31", value: 80, unit: "percent", scenario: "actual" },
        also: [{ id: "test-room-used-november", metric: "test-room-used", as_of: "2025-11-30", value: 62, unit: "percent", scenario: "actual" }],
        poor: { when: "it was a forecast and not a count", like: { scenario: "forecast" }, then: { wait: "More room is not bought on a guess. It opens once real use has been counted." } },
        changed: { propose_again: "A higher figure than the one decided on brings the choices back with the new figure in them." },
        taken_back: { mark: "The decision is marked, so that no more room is paid for until the count is taken again." },
      },
      {
        record: Connection, for: "the parts the system runs on, what they hold and who reaches them", needed: false,
        missing: { go_on: "The business's own files are taken as the only part, the decision says no outside part was read, and no duty is asked about.", leaves: [
          { write: 0, is: { candidates: [
            { id: "clear-out", label: "Take down answers nobody has used for a year", why: "Test value: recommended, because it costs nothing and makes the rest easier to find", proposed_by: { kind: "agent" } },
            { id: "larger-disk", label: "Buy a larger disk for our own files", why: "Test value: no outside part is on record, so our own files are the only part looked at", proposed_by: { kind: "agent" } },
          ] } },
          { write: 1, is: { id: "our-own-files-used", name: "Our own files: room used" }, without: ["entity"] },
          { write: 3, is: { about: "Test value: if taking down old answers is not enough, our own files need a larger disk. No software, no new people, no training. What would it cost, and from which month?", basis: ["metric-reading/test-room-used-december", "metric-reading/test-room-used-november"] } }, { write: 4, not_written: true },
        ] },
        good: {
          id: "test-shared-folder", title: "Test shared folder", cluster: "test-files", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [{ what: "answers that quote customers", scope: "test folder, read only" }], writes: [] }, events: [],
          external_id: { field: "id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "test", retries: { max: 1 }, reconciliation: { cadence: "daily", compares: "test" } },
          exit: { deletion: "test", export: "test", disconnect: "test" }, failure: { stale: [], blocks: [], degrades: [] },
        },
        poor: { when: "access to it was withdrawn", like: { status: "revoked" }, then: { go_on: "It is left out of the parts, so the business's own files are the only one, and moving what it held is offered as one of the ways.", leaves: [
          { write: 0, is: { candidates: [
            { id: "clear-out", label: "Take down answers nobody has used for a year", why: "Test value: recommended, because it costs nothing and makes the rest easier to find", proposed_by: { kind: "agent" } },
            { id: "move", label: "Move what the test shared folder held into our own files", why: "Test value: nobody can reach it there any longer", proposed_by: { kind: "agent" } },
          ] } },
          { write: 1, is: { id: "our-own-files-used", name: "Our own files: room used" }, without: ["entity"] },
          { write: 3, is: { about: "Test value: what the test shared folder held may have to move into our own files, which then need a larger disk. No software, no new people, no training. What would it cost, and from which month?", basis: ["connection/test-shared-folder", "metric-reading/test-room-used-december", "metric-reading/test-room-used-november"] } }, { write: 4, not_written: true },
        ] } },
        changed: { mark: "The measure of that part is marked when what it holds or who reaches it changed, since its limit may have too." },
        taken_back: { mark: "The measure of that part is marked to be retired, because there is nothing left to fill." },
      },
    ],
    tries: [
      {
        when: "use has grown and is still below the warning", reads: { "metric-reading": { value: 70 } },
        leaves: [
          { write: 0, not_written: true }, { write: 3, not_written: true },
          { write: 2, is: { about: "Test value: 62 in a hundred of the room was in use at the end of November, and 70 at the end of December. How far will it grow, month by month, if nothing is taken down?" } },
        ],
      },
      { when: "use has fallen", reads: { "metric-reading": { value: 60 } }, leaves: [{ write: 0, not_written: true }, { write: 2, not_written: true }, { write: 3, not_written: true }] },
      {
        when: "the part and the last figure have other names", reads: { connection: { id: "test-second-folder" }, "metric-reading": { id: "test-room-used-at-year-end" } },
        leaves: [
          { write: 1, is: { id: "test-second-folder-used", entity: "test-second-folder" } },
          { write: 2, is: { basis: ["metric-reading/test-room-used-at-year-end", "metric-reading/test-room-used-november"] } },
          { write: 3, is: { basis: ["connection/test-second-folder", "metric-reading/test-room-used-at-year-end", "metric-reading/test-room-used-november"] } },
          { write: 4, is: { basis: ["connection/test-second-folder"] } },
        ],
      },
      { when: "nothing is read from the part or written to it", reads: { connection: { access: { reads: [], writes: [] } } }, leaves: [{ write: 4, not_written: true }] },
    ],
    left: [
      { contents: [1], why: "The level the system must reach for its users stands on its service-level, which the function that runs the systems writes." },
      { contents: [2], why: "What each part can carry stands on its configuration-item, in its capacity_limit. This activity writes none." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
