// What the silent activities of 13.5.3 "Design and implement KM capabilities" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Budget } from "../../../../records/types/budget.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.5.3.1": {
    leaves: "One decision names the new way of keeping knowledge and the gap it closes, the one procedure for keeping an answer is changed to carry it and its rules are asked for, unless the choice is to stay as we are. A risk is asked for when one person alone holds what is written down.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on the new way of keeping knowledge",
        fields: {
          id: { set: "new-way-of-keeping-knowledge" },
          question: { set: "Which new way of keeping what we know do we take up?" },
          options: { written: ["decision-record.answer", "metric-reading.value", "knowledge-article.issue"], saying: "each new way that fits the knowledge strategy, and last of all, in these very words, \"Stay as we are\"" },
          answer: { asked: "Which of these ways do you take up?" },
          reasons: { asked: "What goes wrong today that this way would put right, and where was it seen?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "new-way-of-keeping-knowledge", question: "Which new way of keeping what we know do we take up?",
          options: ["Whoever asked tries the page before it is shared, and a page nobody uses for a year is taken down", "One person reads every page again each month", "Stay as we are"],
          answer: "Whoever asked tries the page before it is shared, and a page nobody uses for a year is taken down",
          reasons: [{ claim: "Test value: only 4 of our 12 pages were used since the last look, because nobody trusts one that was never tried", kind: "for", citations: [{ ref: "metric-reading/answers-used-again-2026-01-02" }] }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [3],
      },
      {
        record: Process, act: "modify", one: "the one procedure for keeping an answer, which 13.5.1.5 wrote and the new way changes",
        only_when: "the answer the person gives is another one than \"Stay as we are\"", due: { in_order: true, by: "rule" },
        fields: {
          steps: { written: ["decision-record.answer", "process.steps", "knowledge-article.status", "knowledge-article.review_due"], saying: "the steps there are, altered only where the new way asks for it, so that they say how an answer is caught, checked, published and retired, who does each, and which step is the check" },
          ends_when: { set: "the answer is shared, or it is turned down and the reason is noted" },
          change_note: { written: ["decision-record.answer", "process.steps"], saying: "which steps are new or different, and the decision that changed them" },
        },
        example: {
          steps: [
            { id: "look", do: "Look for a page before answering", by: "whoever is asked" },
            { id: "write", do: "Write the answer down while giving it", by: "whoever answers" },
            { id: "try", do: "Follow the page once, and say where it stops being clear", by: "whoever asked", control_point: true },
            { id: "share", do: "Share it where people look first, with a day to read it again", by: "test-operations" },
            { id: "retire", do: "Take it down when it is no longer true or nobody has used it for a year, and name what replaces it", by: "the page's owner" },
          ],
          ends_when: "the answer is shared, or it is turned down and the reason is noted", change_note: "Test value: whoever asked now tries the page, and pages are taken down. Decided in new-way-of-keeping-knowledge",
        },
        closes: [5, 6],
      },
      asks({
        from: "13.5.3.1", wants: Policy, subject: "new-way-of-keeping-knowledge", closes: [1, 2, 4, 8], drawn: ["decision-record.answer", "knowledge-article.audience"], basis: ["decision-record/how-knowledge-is-governed", "knowledge-article/test-send-the-first-invoice", "knowledge-article/test-close-the-month"],
        only_when: "the answer the person gives is another one than \"Stay as we are\"", due: { in_order: true, by: "rule" },
        saying: "what the rules on knowledge are for, whom and which knowledge they cover and leave out, what is written down, shared, kept and reused, and the days they start and are read again",
        about: "Test value: rules on knowledge for everyone who answers a question. A page is shared once whoever asked has tried it. One nobody used for a year is taken down. Personal details are never in one. From February 1, read again after a year.",
      }),
      asks({
        from: "13.5.3.1", wants: Risk, subject: "knowledge-held-by-one-person", closes: [7], drawn: ["knowledge-article.expert", "knowledge-article.archive_location"], basis: ["knowledge-article/test-send-the-first-invoice", "knowledge-article/test-close-the-month"],
        only_when: "there is an article in use, and every article in use names the same one person as the expert it rests on", due: { in_order: true, by: "rule" },
        saying: "how the business could lose what it knows, such as the one person who knows it leaving or the place it is kept failing, what that would do, and what is done about it",
        about: "Test value: every page in use rests on what one person knows, the test founder. If they leave, nobody can say whether a page is still true. Have a second person work through each one.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "how the business chose to look after what it knows, which a new way must stay within", needed: true,
        missing: { wait: "It opens once 13.5.1.1 has settled how knowledge is looked after." },
        good: { id: "how-knowledge-is-governed", question: "How do we look after what we know?", answer: "Everyone writes down their own answers and one person reads them again", status: "decided" },
        poor: { when: "the strategy is still open", like: { status: "open", answer: null }, then: { wait: "A new way cannot be weighed before the first one is chosen." } },
        changed: { propose_again: "The ways are weighed again against the new strategy, and the person is asked whether the chosen one still fits." },
        taken_back: { mark: "The new way and the changed steps are marked, since the choice they stay within no longer stands." },
      },
      {
        record: Process, for: "the steps people follow today, which the new way changes", needed: true,
        missing: { wait: "There is no way of working to change yet. It opens once 13.5.1.5 has written one." },
        good: {
          id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value: nobody works out the same thing twice", trigger: "The same question comes a second time", owner: "test-founder", status: "active",
          steps: [
            { id: "look", do: "Look for a page before answering", by: "whoever is asked" }, { id: "write", do: "Write the answer down while giving it", by: "whoever answers" },
            { id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true }, { id: "share", do: "Tell the others it is there", by: "test-operations" },
          ],
        },
        poor: { when: "it is still a draft that nobody works by", like: { status: "draft" }, then: { wait: "Nobody can say what is wrong with steps that were never tried. It opens once they are in use." } },
        changed: { propose_again: "When a person has altered the steps meanwhile, the change is worked out again on the steps as they now stand." },
        taken_back: { mark: "The new way is marked, because there are no steps left to carry it." },
      },
      {
        record: MetricReading, for: "how well knowledge is kept and found today, which shows the gap", needed: false,
        missing: { go_on: "The person says what goes wrong today from what they have seen, and no figure stands in the reasons.", leaves: [{ write: 0, is: { reasons: [{ claim: "Test value: twice last month somebody followed a page that was wrong", kind: "for" }] } }] },
        good: { id: "answers-used-again-2026-01-02", metric: "answers-used-again", as_of: "2026-01-02", value: 33, count: 12 },
        poor: { when: "it rests on almost nothing", like: { value: 100, count: 1 }, then: { go_on: "The figure is not used as the reason. The person says what goes wrong today from what they have seen.", leaves: [{ write: 0, is: { reasons: [{ claim: "Test value: twice last month somebody followed a page that was wrong", kind: "for" }] } }] } },
        changed: { go_on: "A later figure does not undo the choice. 13.5.4.1 looks at whether the way in use should be altered." },
        taken_back: { mark: "The reason that points at the figure is marked, and the person says whether the gap was real." },
      },
      {
        record: KnowledgeArticle, for: "what is written down already, for whom, and who knows it", needed: false,
        missing: { go_on: "The steps are changed with no article to try them on. The request for rules names none, and no risk is asked for.", leaves: [{ write: 2, is: { basis: ["decision-record/how-knowledge-is-governed"] } }, { write: 3, not_written: true }] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value: a new client has to be billed", resolution: "Test value", status: "approved", audience: "internal", expert: "test-founder", archive_location: "the shared notes" },
        also: [{ id: "test-close-the-month", title: "Test: close the month", issue: "Test value: the books have to add up", resolution: "Test value", status: "approved", audience: "internal", expert: "test-founder", archive_location: "the shared notes" }],
        poor: { when: "every article is retired", like: { status: "retired" }, then: { go_on: "They count for nothing today, so the request for rules names none, and no risk is asked for.", leaves: [{ write: 2, is: { basis: ["decision-record/how-knowledge-is-governed"] } }, { write: 3, not_written: true }] } },
        changed: { go_on: "One article reworded says nothing about how articles are kept." },
        taken_back: { go_on: "One article fewer does not alter the way they are kept." },
      },
    ],
    tries: [
      {
        when: "most pages are used, and the person keeps the way there is", reads: { "metric-reading": { value: 83 }, "knowledge-article": { id: "test-bill-a-new-client" } },
        leaves: [
          { write: 0, is: { answer: "Stay as we are", reasons: [{ claim: "Test value: 10 of our 12 pages were used since the last look", kind: "for", citations: [{ ref: "metric-reading/answers-used-again-2026-01-02" }] }] } },
          { write: 1, not_written: true }, { write: 2, not_written: true }, { write: 3, is: { basis: ["knowledge-article/test-bill-a-new-client", "knowledge-article/test-close-the-month"] } },
        ],
      },
      {
        when: "two people know what is written down, and the strategy has another name", reads: { "decision-record": { id: "test-other-strategy" }, "knowledge-article": { expert: "test-operations" } },
        leaves: [
          { write: 2, is: { basis: ["decision-record/test-other-strategy", "knowledge-article/test-send-the-first-invoice", "knowledge-article/test-close-the-month"] } },
          { write: 3, not_written: true },
        ],
      },
    ],
    left: [],
  },
  "13.5.3.2": {
    leaves: "Every step of the new way has been asked a seat for, and a skill, training, money or a standard that is missing for it is asked of the function that provides it. A person says whether training or money is needed.",
    writes: [
      asks({
        from: "13.5.3.2", wants: TeamPlan, subject: "steps-of-keeping-knowledge", closes: [4], drawn: ["process.steps", "team-plan.roles", "people.people"], basis: ["process/answers-caught-and-reused", "team-plan/team-plan", "people/people"],
        saying: "for each role the procedure names, whether an agent takes it, somebody already here, or a person to be found",
        about: "Test value: test operations takes old pages down. That seat is filled by somebody already here, so nobody new has to be found.",
      }),
      asks({
        from: "13.5.3.2", wants: Skill, subject: "steps-of-keeping-knowledge", closes: [3], drawn: ["process.steps", "people.people"], basis: ["process/answers-caught-and-reused", "people/people"],
        only_when: "a step is done by a role for which the list of people names no skill, or there is no such list", due: { in_order: true, by: "rule" },
        saying: "each skill a step cannot be done without, which role needs it and how good its holder must be",
        about: "Test value: whoever takes a page down must be able to tell, alone, whether it is still true.",
      }),
      asks({
        from: "13.5.3.2", wants: TrainingPlan, subject: "steps-of-keeping-knowledge", closes: [5], drawn: ["people.people", "process.steps"], basis: ["people/people", "process/answers-caught-and-reused"],
        only_when: "a person says that somebody who is to do a step cannot do it yet", due: { in_order: true, by: "person" },
        asked: "Who is to do one of these steps and cannot do it yet, how could they learn it on real work, and what may that cost?",
        saying: "who lacks a skill the procedure needs, how they could learn it on real work, and what that may cost",
        about: "Test value: whoever takes pages down has never judged whether one is still true. They go through five old ones with somebody who has, one hour, at no charge.",
      }),
      asks({
        from: "13.5.3.2", wants: Budget, subject: "new-way-of-keeping-knowledge", closes: [6], drawn: ["decision-record.answer", "process.steps"], basis: ["decision-record/new-way-of-keeping-knowledge", "process/answers-caught-and-reused"],
        only_when: "a person says that the new way costs money, and not only hours of people already here", due: { in_order: true, by: "person" },
        asked: "Does the new way need money for people, for training or for tools? How much for each, and from which month?",
        saying: "what the new way needs money for, people, training and tools apart, and from which month",
        about: "Test value: no new pay and no training fees. One search tool from February, if the free one proves too small.",
      }),
      asks({
        from: "13.5.3.2", wants: Policy, subject: "steps-of-keeping-knowledge", closes: [8], drawn: ["process.steps", "process.name"], basis: ["process/answers-caught-and-reused"],
        only_when: "a step of the procedure does not say what must be true before work goes on", due: { in_order: true, by: "rule" },
        saying: "the standards the people in these roles work to: what a written answer must hold, who may check it and how soon",
        about: "Test value: every page names its question, its steps and its owner. Nobody tries their own. A page is tried within two working days.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the new way chosen in 13.5.3.1, which says what the work is", needed: true,
        missing: { wait: "It opens once 13.5.3.1 has settled which way is taken up." },
        good: { id: "new-way-of-keeping-knowledge", question: "Which new way of keeping what we know do we take up?", answer: "Whoever asked tries the page before it is shared, and a page nobody uses for a year is taken down", status: "decided" },
        poor: { when: "the choice was put off", like: { status: "deferred", answer: null }, then: { wait: "Nobody is asked to make room for work that may never start." } },
        changed: { propose_again: "The roles are worked out again for the way now chosen, and requests not yet approved are withdrawn." },
        taken_back: { mark: "Every request it raised is marked, so that nobody is hired or paid for work that was dropped." },
      },
      {
        record: Process, for: "the steps of the new way and the role that does each", needed: true,
        missing: { wait: "Without steps nobody can say which roles there are. It opens once the procedure is written." },
        good: { id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value", trigger: "The same question comes a second time", owner: "test-founder", status: "active", steps: [{ id: "retire", do: "Take a page down when nobody has used it for a year", by: "test-operations" }] },
        poor: { when: "a step has nobody to do it", like: { steps: [{ id: "retire", do: "Take a page down when nobody has used it for a year" }] }, then: { ask: "Who does this step?" } },
        changed: { propose_again: "A step added, dropped or given to another role is worked out again. Other wording is not." },
        taken_back: { mark: "The requests are marked, because the roles in them came from its steps." },
      },
      {
        record: TeamPlan, for: "the seats there are, and which are filled", needed: false,
        missing: { go_on: "The founder is taken to hold every role, and the request for seats says so.", leaves: [{ write: 0, is: { about: "Test value: there is no team plan, so the founder is taken to hold every role and takes old pages down.", basis: ["process/answers-caught-and-reused", "people/people"] } }] },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "the seat the work would go to is empty", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "scale", status: "open" }] }, then: { go_on: "The request names the empty seat and who covers it until it is filled.", leaves: [{ write: 0, is: { about: "Test value: test operations is to take old pages down, and that seat is empty. The founder covers it until it is filled." } }] } },
        changed: { mark: "A seat filled or emptied marks the request for that seat only." },
        taken_back: { mark: "The request for seats is marked until another team plan stands." },
      },
      {
        record: People, for: "what each person can do and the hours they give", needed: false,
        missing: { go_on: "The skills needed are named, and the request for training says that nobody knows yet who has them.", leaves: [
          { write: 0, is: { basis: ["process/answers-caught-and-reused", "team-plan/team-plan"] } }, { write: 1, is: { basis: ["process/answers-caught-and-reused"] } },
          { write: 2, is: { about: "Test value: nobody knows yet who can judge whether a page is still true. Whoever takes pages down is asked first.", basis: ["process/answers-caught-and-reused"] } },
        ] },
        good: { venture: "test-business", mode: "team", people: [{ id: "test-founder", name: "Test Founder", role: "founder", skills: ["writing procedures"], hours_per_week: 40 }] },
        poor: { when: "nobody's skills are written down", like: { people: [{ id: "test-founder", name: "Test Founder", role: "founder" }] }, then: { go_on: "The list still says who is here. No one is said to lack a skill nobody asked them about, so the request for training says that nobody knows yet who has it.", leaves: [{ write: 2, is: { about: "Test value: nobody knows yet who can judge whether a page is still true. Whoever takes pages down is asked first." } }] } },
        changed: { mark: "Somebody leaving, joining or learning marks the requests for training and for seats." },
        taken_back: { mark: "Anything that named a person taken off the list is marked." },
      },
    ],
    tries: [
      {
        when: "the decision and the procedure have other names", reads: { "decision-record": { id: "test-other-way" }, process: { id: "test-keep-answers" } },
        leaves: [
          { write: 0, is: { basis: ["process/test-keep-answers", "team-plan/team-plan", "people/people"] } }, { write: 1, is: { basis: ["process/test-keep-answers", "people/people"] } },
          { write: 2, is: { basis: ["people/people", "process/test-keep-answers"] } }, { write: 3, is: { basis: ["decision-record/test-other-way", "process/test-keep-answers"] } },
          { write: 4, is: { basis: ["process/test-keep-answers"] } },
        ],
      },
      {
        when: "the list of people names a skill for the role that does the step",
        reads: { people: { people: [{ id: "test-worker", name: "Test Worker", role: "test-operations", skills: ["keeping the shared notes in order"], hours_per_week: 20 }] } },
        leaves: [{ write: 1, not_written: true }],
      },
      {
        when: "the step says what must be true before work goes on",
        reads: { process: { steps: [{ id: "retire", do: "Take a page down when nobody has used it for a year", by: "test-operations", passes_when: "The page names what replaces it" }] } },
        leaves: [{ write: 4, not_written: true }],
      },
    ],
    left: [
      { contents: [1], why: "What each role answers for waits for a job-description, which no record type holds yet." },
      { contents: [2], why: "The hours each role needs wait for a field team-plan does not have." },
      { contents: [7], why: "What is taken for granted stands on the project that brings the way in, in what it assumes. This activity writes no project." },
    ],
  },
  "13.5.3.3": {
    leaves: "The one project that brings in how knowledge is kept carries the new way into daily work with a few dated stages, somebody speaks for it where there is anybody to win over, it is tried small first and what the trial showed is said once it is over, and rules not in force yet, or training a person says is missing, are asked for.",
    writes: [
      {
        record: Project, act: "modify", one: "the one project that 13.5.1.6 began, which gains the stages of the new way. What it has met already stays on it",
        fields: {
          decision: { copied: "decision-record.id" },
          milestones: { asked: "By what day has the new way been tried, decided on and taken up by everyone?" },
          deliverables: { written: ["process.name", "process.steps", "project.deliverables"], saying: "what is there to see once the new way is in use" },
          ends: { computed: ["project.milestones"], by: "the day the last stage is due, once the person has given the days" },
        },
        example: {
          decision: "new-way-of-keeping-knowledge",
          milestones: [
            { id: "old-way-ends", name: "The old folder is closed", due: "2025-12-15", met: "2025-12-15" }, { id: "tried", name: "Tried by one person on real questions", due: "2026-03-31" },
            { id: "decided", name: "Decided whether to spread, alter or drop it", due: "2026-04-10" }, { id: "in-use", name: "Used by everyone", due: "2026-05-01" },
          ],
          deliverables: ["One place that holds what we know", "Every page tried by whoever asked before it is shared"], ends: "2026-05-01",
        },
        closes: [3],
      },
      asks({
        from: "13.5.3.3", wants: Policy, subject: "knowledge-rules-in-force", closes: [1], drawn: ["policy.title", "policy.status", "policy.effective_from", "process.name"], basis: ["policy/test-knowledge-rules", "process/answers-caught-and-reused"],
        only_when: "there are no rules on knowledge, or they are not approved, or the day they start is still to come", due: { in_order: true, by: "rule" },
        saying: "which rules are being put into use, which procedure goes with them, and the day they must be followed",
        about: "Test value: put the rules on knowledge in force on May 1, the day the changed procedure for keeping an answer is used by everyone.",
      }),
      asks({
        from: "13.5.3.3", wants: TrainingPlan, subject: "leading-the-new-way-of-keeping-knowledge", closes: [5], drawn: ["process.owner", "process.steps"], basis: ["process/answers-caught-and-reused"],
        only_when: "a person says that whoever will show the others cannot do the steps alone yet", due: { in_order: true, by: "person" },
        asked: "Who will show the others the new way, what can they not do alone yet, and by what day must they?",
        saying: "who will show others the new way, what they must be able to do first, and the day they need it by",
        about: "Test value: test operations will lead. Before March 31 they share three pages that whoever asked has tried, with the founder beside them.",
      }),
      {
        record: OrganizationalChange, act: "create", one: "one change to how people keep knowledge",
        only_when: "a person names somebody who speaks for the new way. With nobody to win over there is none", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "taking-up-the-new-way-of-keeping-knowledge" }, status: { set: "proposed" }, project: { copied: "project.id" },
          future_state: { written: ["decision-record.answer", "process.steps"], saying: "what is true once people keep knowledge the new way, in words they can repeat" },
          champions: { asked: "Who speaks for the new way among their own colleagues, and who leads it in each area?" },
        },
        example: {
          id: "taking-up-the-new-way-of-keeping-knowledge", status: "proposed", project: "keep-what-we-know", future_state: "Test value: whoever asked tries the page before anybody else reads it. A page nobody uses is taken down.",
          champions: [{ person: "test-operations", leads: "test-founder" }],
        },
        closes: [4],
      },
      {
        record: ProcessImprovement, act: "create", one: "one small trial of the new way before everyone takes it up",
        only_when: "there is no trial of this new way yet, or the one there was has been put back", due: { in_order: false, by: "rule" },
        fields: {
          id: { set: "that it tries the new way, and the day" }, status: { set: "proposed" }, title: { set: "Try the new way of keeping knowledge" }, process: { copied: "process.id" },
          problem: { written: ["decision-record.reasons"], saying: "what is not good enough today and what it costs, from the reasons given for the new way" },
          change: { copied: "decision-record.answer" }, found_on: { set: "the day the trial is prepared" }, decision: { copied: "decision-record.id" }, project: { copied: "project.id" },
          trials: { asked: "What should the trial answer, on which part of the work and with whom, who does it, and from which day until which day?" },
        },
        example: {
          id: "try-the-new-way-of-keeping-knowledge-2026-01-02", status: "proposed", title: "Try the new way of keeping knowledge", process: "answers-caught-and-reused", problem: "Test value: nobody trusts a page that was never tried",
          change: "Whoever asked tries the page before it is shared, and a page nobody uses for a year is taken down", found_on: "2026-01-02", decision: "new-way-of-keeping-knowledge", project: "keep-what-we-know",
          trials: [{ question: "Test value: does a page get clearer when whoever asked tries it?", where: "Billing questions, with one client", by: "test-operations", from: "2026-01-05", until: "2026-03-31" }],
        },
        closes: [6],
      },
      {
        record: ProcessImprovement, act: "modify", one: "the trial there is, once it is over",
        only_when: "the last day of a trial has passed and nobody has said yet what it showed and what comes next", due: { in_order: true, by: "rule" },
        fields: { trials: { asked: "What happened in the trial, beside what was expected, and do you keep the new way, alter it or drop it?" } },
        example: { trials: [{ question: "Test value: does a page get clearer when whoever asked tries it?", where: "Booking questions, with one client", by: "test-operations", from: "2025-11-24", until: "2025-12-19", found: "Test value: 4 of 5 pages were made clearer", next: "keep" }] },
        closes: [7],
      },
    ],
    reads: [
      {
        record: DecisionRecord, for: "the new way to put into use, and why it was chosen", needed: true,
        missing: { wait: "There is nothing to put into use until 13.5.3.1 has settled on a way." },
        good: { id: "new-way-of-keeping-knowledge", question: "Which new way of keeping what we know do we take up?", answer: "Whoever asked tries the page before it is shared, and a page nobody uses for a year is taken down", reasons: [{ claim: "Test value: nobody trusts a page that was never tried", kind: "for" }], status: "decided" },
        poor: { when: "the decision was withdrawn", like: { status: "withdrawn" }, then: { wait: "Nothing is put into use. It opens again when another way is chosen." } },
        changed: { mark: "The project is marked, and its sponsor says whether it goes on, turns to the new choice or stops." },
        taken_back: { mark: "The project is marked for its sponsor to stop. What people already do is not undone by itself." },
      },
      {
        record: Process, for: "the procedure people are to follow", needed: true,
        missing: { wait: "People cannot be asked to follow steps nobody has written. It opens once they are written." },
        good: { id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value", trigger: "The same question comes a second time", owner: "test-founder", status: "active", steps: [{ id: "try", do: "Follow the page once, and say where it stops being clear", by: "whoever asked" }] },
        poor: { when: "the procedure is retired", like: { status: "retired" }, then: { ask: "Which procedure takes its place?" } },
        changed: { mark: "The training asked for is marked when a step changed. The dates stand unless the sponsor moves them." },
        taken_back: { mark: "The project is marked, because it has no procedure to bring in." },
      },
      {
        record: Project, for: "the work that brought in the way there is, its dates and who answers for it", needed: true,
        missing: { wait: "Nobody has set up how knowledge is kept yet. It opens once 13.5.1.6 has proposed the work." },
        good: {
          id: "keep-what-we-know", name: "Bring in one way of keeping what we know", purpose: "Test value: any of us finds an answer in a minute", kind: "process", sponsor: "test-founder", manager: "test-operations",
          milestones: [{ id: "old-way-ends", name: "The old folder is closed", due: "2025-12-15", met: "2025-12-15" }], deliverables: ["One place that holds what we know"], ends: "2026-01-31", status: "active",
        },
        poor: { when: "it is finished, and finished work is not opened again", like: { status: "completed" }, then: { ask: "The work that brought in the first way is over. Who starts a new piece of work for this one, and who answers for it?" } },
        changed: { mark: "When its dates move, the stages of the new way are marked, since they follow on from them." },
        taken_back: { mark: "The new way has no work left to carry it, so the requests for its rules and training are marked." },
      },
      {
        record: Policy, for: "the rules that go with the procedure, and whether they are agreed", needed: false,
        missing: { go_on: "The request asks for the rules as well as the day, and the trial goes ahead on the procedure alone.", leaves: [{ write: 1, is: { about: "Test value: there are no rules on knowledge yet. Write them, to go with the changed procedure for keeping an answer, and say the day they must be followed.", basis: ["process/answers-caught-and-reused"] } }] },
        good: { id: "test-knowledge-rules", title: "Test rules on knowledge", topic: "knowledge", purpose: "Test value", scope: "Test value", owner: "test-founder", rules: [{ id: "write-it-down", text: "A page is shared once whoever asked has tried it" }], effective_from: "2026-05-01", review_date: "2027-05-01", status: "approved" },
        poor: { when: "nobody has agreed the rules yet", like: { status: "draft" }, then: { go_on: "The trial goes ahead, and the request says the rules must be agreed before everyone has to follow them.", leaves: [{ write: 1, is: { about: "Test value: the rules on knowledge are only a draft. They must be agreed before everyone has to follow them and the changed procedure for keeping an answer." } }] } },
        changed: { go_on: "The rules bind from their own dates. The project carries on and points at them as they stand." },
        taken_back: { mark: "The last stage is marked, since everyone cannot be held to rules that no longer stand." },
      },
      {
        record: ProcessImprovement, for: "the trial that was begun, to ask what it showed once it is over", needed: false,
        missing: { go_on: "Nothing has been tried yet, so a small trial is prepared and a person says where and with whom.", leaves: [{ write: 4, is: {} }, { write: 5, not_written: true }] },
        good: {
          id: "try-the-new-way-of-keeping-knowledge-2025-11-20", status: "proposed", title: "Try the new way of keeping knowledge", process: "answers-caught-and-reused", problem: "Test value: nobody trusts a page that was never tried",
          change: "Whoever asked tries the page before it is shared, and a page nobody uses for a year is taken down", found_on: "2025-11-20", decision: "new-way-of-keeping-knowledge", project: "keep-what-we-know",
          trials: [{ question: "Test value: does a page get clearer when whoever asked tries it?", where: "Booking questions, with one client", by: "test-operations", from: "2025-11-24", until: "2025-12-19" }],
        },
        poor: { when: "it was put back", like: { status: "reverted" }, then: { go_on: "It counts for nothing any more, so another small trial is prepared.", leaves: [{ write: 4, is: {} }, { write: 5, not_written: true }] } },
        changed: { go_on: "The next run reads the trial as it then stands." },
        taken_back: { go_on: "Another small trial is prepared the next time." },
      },
    ],
    tries: [
      {
        when: "the decision, the procedure, the rules and the project are others, and nothing has been tried yet",
        reads: { "decision-record": { id: "test-other-way", answer: "One person reads every page again each month" }, process: { id: "test-keep-answers" }, policy: { id: "test-other-rules" }, project: { id: "test-other-work" }, "process-improvement": null },
        leaves: [
          { write: 0, is: { decision: "test-other-way" } }, { write: 1, is: { basis: ["policy/test-other-rules", "process/test-keep-answers"] } },
          { write: 2, is: { basis: ["process/test-keep-answers"] } }, { write: 3, is: { project: "test-other-work", future_state: "Test value: one person reads every page again each month." } },
          { write: 4, is: { process: "test-keep-answers", change: "One person reads every page again each month", decision: "test-other-way", project: "test-other-work" } }, { write: 5, not_written: true },
        ],
      },
      { when: "the rules are in force already", reads: { policy: { effective_from: "2025-12-01" } }, leaves: [{ write: 1, not_written: true }] },
      {
        when: "the work has met another stage, and the person gives later days",
        reads: { project: { milestones: [{ id: "list-made", name: "A list of every page is made", due: "2025-11-28", met: "2025-11-28" }] } },
        leaves: [{ write: 0, is: {
          milestones: [{ id: "list-made", name: "A list of every page is made", due: "2025-11-28", met: "2025-11-28" }, { id: "tried", name: "Tried by one person on real questions", due: "2026-04-30" }, { id: "in-use", name: "Used by everyone", due: "2026-06-12" }],
          ends: "2026-06-12",
        } }],
      },
    ],
    left: [
      { contents: [2], why: "Each action with its doer is a project-step of the same project, which the activities that plan a project write. This one dates only its stages." },
      { contents: [8], why: "What staff are told belongs in an employee-communication, and no task of this activity writes one yet." },
    ],
  },
  "13.5.3.4": {
    leaves: "One decision says whether to improve the tools there are, buy one or build one, and what the system then does for the people who use it is asked of the function that runs the systems.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on the tool that holds the knowledge",
        fields: {
          id: { set: "tool-for-keeping-knowledge" },
          question: { set: "Do we improve the tools we have, buy one or build one, to keep and find what we know?" },
          candidates: { written: ["decision-record.answer", "connection.title", "connection.status", "spend-register.purpose", "spend-register.amount"], saying: "improving what is there, buying and building, each with what it would do for the chosen way and what is paid today. A tool whose payment was cancelled is not offered as one to improve" },
          answer: { asked: "Which do you choose: improve, buy or build?" },
          reasons: { asked: "What settled it?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "tool-for-keeping-knowledge", question: "Do we improve the tools we have, buy one or build one, to keep and find what we know?",
          candidates: [
            { id: "improve", label: "Use the test shared folder and add a list of questions at the top", why: "Test value: it works today and costs 12 dollars a month", proposed_by: { kind: "agent" } },
            { id: "buy", label: "Buy a help page tool", why: "Test value: any word in an answer finds it, for a new monthly price", proposed_by: { kind: "agent" } },
            { id: "build", label: "Build a search page", why: "Test value: it would fit exactly, and take a month nobody has", proposed_by: { kind: "agent" } },
          ],
          answer: "improve", reasons: [{ claim: "Test value: one list of questions is enough to find an answer", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [6],
      },
      asks({
        from: "13.5.3.4", wants: Service, subject: "tools-that-hold-knowledge", closes: [1, 2], drawn: ["decision-record.answer", "knowledge-article.audience", "connection.title", "connection.authoritative_for"],
        basis: ["decision-record/new-way-of-keeping-knowledge", "knowledge-article/test-reset-a-password", "connection/test-shared-folder"],
        saying: "what the knowledge system does for people, who will use it, and which tools and sources in use today it must join up, as a change to the service of 13.5.1.6 where there is one",
        about: "Test value: one place where staff and clients find a written answer. It is the test shared folder with a list of questions at the top.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the way of keeping knowledge the tool has to serve", needed: true,
        missing: { wait: "A tool is not chosen before the way of working is. It opens after 13.5.3.1." },
        good: { id: "new-way-of-keeping-knowledge", question: "Which new way of keeping what we know do we take up?", answer: "Whoever asked tries the page before it is shared, and a page nobody uses for a year is taken down", status: "decided" },
        poor: { when: "the way is still being weighed", like: { status: "open", answer: null }, then: { wait: "It opens when the way is chosen, so that the tool does not choose it." } },
        changed: { propose_again: "The three choices are weighed again for the new way, and what is already paid for is named." },
        taken_back: { mark: "The choice of tool is marked, so that nothing is bought for a way that was dropped." },
      },
      {
        record: Connection, for: "the outside tools already joined up, and whether they work", needed: false,
        missing: { go_on: "The business's own files are taken to be the only tool there is, and the decision says so.", leaves: [
          { write: 0, is: { candidates: [
            { id: "improve", label: "Use our own files and add a list of questions at the top", why: "Test value: they are the only tool there is, and a shared folder is paid for at 12 dollars a month", proposed_by: { kind: "agent" } },
            { id: "buy", label: "Buy a help page tool", why: "Test value: any word in an answer finds it, for a new monthly price", proposed_by: { kind: "agent" } },
            { id: "build", label: "Build a search page", why: "Test value: it would fit exactly, and take a month nobody has", proposed_by: { kind: "agent" } },
          ] } },
          { write: 1, is: { about: "Test value: one place where staff and clients find a written answer. It is our own files with a list of questions at the top, and no outside tool has to be joined up.", basis: ["decision-record/new-way-of-keeping-knowledge", "knowledge-article/test-reset-a-password"] } },
        ] },
        good: {
          id: "test-shared-folder", title: "Test shared folder", cluster: "test-files", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [],
          external_id: { field: "id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "test", retries: { max: 1 }, reconciliation: { cadence: "daily", compares: "test" } },
          exit: { deletion: "test", export: "test", disconnect: "test" }, failure: { stale: [], blocks: [], degrades: [] },
        },
        poor: { when: "the tool is failing", like: { status: "failing" }, then: { go_on: "Improving it is still offered, and its case says that it fails today.", leaves: [{ write: 0, is: { candidates: [
            { id: "improve", label: "Use the test shared folder and add a list of questions at the top", why: "Test value: it fails today and has to be mended first, and it costs 12 dollars a month", proposed_by: { kind: "agent" } },
            { id: "buy", label: "Buy a help page tool", why: "Test value: any word in an answer finds it, for a new monthly price", proposed_by: { kind: "agent" } },
            { id: "build", label: "Build a search page", why: "Test value: it would fit exactly, and take a month nobody has", proposed_by: { kind: "agent" } },
          ] } }] } },
        changed: { mark: "A tool that starts to fail, or is cut off, marks the decision when the decision was to improve that tool." },
        taken_back: { mark: "The request for the system is marked, since it names a tool that is no longer joined up." },
      },
      {
        record: KnowledgeArticle, for: "how much is written down and who may read it, which says who the users are", needed: false,
        missing: { go_on: "The users are taken to be the people of the business only, and the request says so.", leaves: [{ write: 1, is: { about: "Test value: one place where people find a written answer. No article says who may read it, so the users are taken to be the people of the business only. It is the test shared folder with a list of questions at the top.", basis: ["decision-record/new-way-of-keeping-knowledge", "connection/test-shared-folder"] } }] },
        good: { id: "test-reset-a-password", title: "How do I reset a password?", issue: "Test value", resolution: "Send the reset link", audience: "customer" },
        poor: { when: "nobody outside the business may read it", like: { audience: "internal" }, then: { go_on: "The system is asked for the people inside, with no page for customers.", leaves: [{ write: 1, is: { about: "Test value: one place where the people of the business find a written answer, with no page for customers. It is the test shared folder with a list of questions at the top." } }] } },
        changed: { go_on: "The tool is chosen for the whole shelf, and one article does not move it." },
        taken_back: { go_on: "One article fewer does not change who uses the system." },
      },
      {
        record: SpendRegister, for: "what is paid today for tools that hold knowledge", needed: false,
        missing: { go_on: "The choices are shown without today's cost, and the decision says that it is not known.", leaves: [{ write: 0, is: { candidates: [
            { id: "improve", label: "Use the test shared folder and add a list of questions at the top", why: "Test value: it works today, and what it costs is not known", proposed_by: { kind: "agent" } },
            { id: "buy", label: "Buy a help page tool", why: "Test value: any word in an answer finds it, for a new monthly price", proposed_by: { kind: "agent" } },
            { id: "build", label: "Build a search page", why: "Test value: it would fit exactly, and take a month nobody has", proposed_by: { kind: "agent" } },
          ] } }] },
        good: { id: "test-folder-plan", vendor: "Test vendor", purpose: "Shared folder", amount: 12, currency: "USD", cadence: "monthly", account: "test-account", function: "capabilities", status: "active" },
        poor: { when: "it is already cancelled", like: { status: "cancelled" }, then: { go_on: "It is left out of today's cost, and the tool is not offered as one to improve.", leaves: [
          { write: 0, is: { candidates: [
            { id: "buy", label: "Buy a help page tool", why: "Test value: any word in an answer finds it, for a new monthly price", proposed_by: { kind: "agent" } },
            { id: "build", label: "Build a search page", why: "Test value: it would fit exactly, and take a month nobody has", proposed_by: { kind: "agent" } },
          ], answer: "buy", reasons: [{ claim: "Test value: the folder is no longer paid for, and nobody has a month to build", kind: "for" }] } },
          { write: 1, is: { about: "Test value: one place where staff and clients find a written answer. It is a help page tool, and what the test shared folder holds is moved into it." } },
        ] } },
        changed: { go_on: "A new price does not reopen the choice by itself. The budget review is where it shows." },
        taken_back: { mark: "The case that quoted the cost is marked for a person to look at." },
      },
    ],
    tries: [
      {
        when: "the decision, the article and the tool have other names",
        reads: { "decision-record": { id: "test-other-way" }, "knowledge-article": { id: "test-change-a-password" }, connection: { id: "test-second-folder" } },
        leaves: [{ write: 1, is: { basis: ["decision-record/test-other-way", "knowledge-article/test-change-a-password", "connection/test-second-folder"] } }],
      },
    ],
    left: [
      { contents: [3], why: "What the system must do is a requirement, which 13.5.1.6 asks for." },
      { contents: [4], why: "Who has each need stands on an it-customer-need, which the function that runs the systems owns. This activity writes none." },
      { contents: [5], why: "What the work takes for granted stands on its project, in what it assumes. This activity writes no project." },
      { contents: [7], why: "Which money pays for it waits for a field budget does not have." },
      { contents: [8], why: "Who answers for the content of each area stands on its content-group, in its owner. The activities that sort content write that." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
