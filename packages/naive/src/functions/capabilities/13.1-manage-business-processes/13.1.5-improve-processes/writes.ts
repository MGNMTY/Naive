// What the silent activities of 13.1.5 "Improve processes" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.1.5.1": {
    leaves: "One decision says which improvement comes next and which are put off or dropped, and one that is too big for daily work stands as a proposed project with a person and a date.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision each time the improvements are gone through",
        fields: {
          id: { set: "which improvement is next, and the day" },
          question: { set: "Which improvement do we make next?" },
          options: {
            written: ["process.name", "metric-reading.value", "metric.target", "postmortem.contributing_causes", "benchmark-comparison.note", "goal.statement"],
            saying: "each improvement the records point to, with what shows the problem and the goal it would help, and leaving things as they are",
          },
          answer: { asked: "Which of these do you want to do next, and which do you put off or drop?" },
          reasons: { asked: "What makes it worth the time it takes, and why do the others wait?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "which-improvement-is-next-2026-01-02", question: "Which improvement do we make next?",
          options: ["Check each order before work starts, as 20 in 100 are redone and the target is 5", "Send invoices on the day the work ends", "Leave things as they are"],
          answer: "Check each order before work starts. Invoices are put off until spring.",
          reasons: [{ claim: "Test value: redone orders take a day a week, and the check takes ten minutes", kind: "for" }, { claim: "Test value: clients pay on time already, so invoices can wait", kind: "against" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [6],
      },
      {
        record: Project, act: "create", one: "one proposed project for the improvement chosen. 13.1.5.3 fills in this same project and 13.2.3.1 starts it, so neither makes a second one",
        only_when: "an improvement was chosen and it is too big for daily work. A small one is left to 13.1.5.4",
        fields: {
          id: { set: "the improvement in a few words" },
          name: { written: ["process.name"], saying: "the improvement chosen, in a few words" },
          purpose: { written: ["process.purpose", "metric.information_need"], saying: "what the business gets once the process runs better" },
          kind: { set: "process" },
          status: { set: "proposed" },
          sponsor: { copied: "process.owner" },
          manager: { asked: "Who will do this?" },
          ends: { asked: "By when should it be done?" },
          deliverables: { asked: "What will be different once it is done?" },
        },
        example: {
          id: "test-check-orders-first", name: "Test value: check orders before work starts", purpose: "Test value: a day a week is no longer lost to doing orders again", kind: "process", status: "proposed",
          sponsor: "test-founder", manager: "test-operations", ends: "2026-03-31", deliverables: ["A check at the start of every order"],
        },
        closes: [7],
      },
    ],
    reads: [
      {
        record: Process, for: "the processes that could run better, and who answers for each", needed: true,
        missing: { wait: "An improvement changes a process. It opens once one is written down." },
        good: { id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active" },
        poor: { when: "it is retired", like: { status: "retired" }, then: { wait: "Nobody runs it, so there is nothing to make better. It opens when a process in use is named." } },
        changed: { go_on: "The process is always being worked on. The next round reads it as it then is, and a choice already made stands unless the problem has gone." },
        taken_back: { mark: "An improvement to it that was chosen is marked, and its project with it, so no one improves work that has stopped." },
      },
      {
        record: MetricReading, for: "figures that show the problem is real", needed: false,
        missing: { go_on: "The improvement is put forward on what people saw, and the option says no figure stands behind it.", leaves: [] },
        good: { id: "test-orders-redone-2026-01-01", metric: "test-orders-redone", as_of: "2026-01-01", value: 20, count: 25 },
        poor: { when: "it rests on a single run", like: { count: 1 }, then: { go_on: "It is shown as one case and not as a pattern, so it does not put an improvement ahead of the others.", leaves: [] } },
        changed: { propose_again: "A new reading that meets the target takes the improvement off the next list. One that is worse moves it up." },
        taken_back: { mark: "A choice that rested on this figure is marked for the person who made it." },
      },
      {
        record: Metric, for: "the target a figure is held against, and the goal it serves", needed: false,
        missing: { go_on: "The figure is shown without a target, and the person says whether it is bad enough to act on.", leaves: [] },
        good: { id: "test-orders-redone", name: "Test value: orders redone", information_need: "How often is work done twice?", kind: "derived", attribute: "done again", unit: "percent", target: { value: 5, direction: "down" }, goal: "test-goal", status: "active" },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { go_on: "A figure nobody follows any more is left off the list.", leaves: [] } },
        changed: { propose_again: "A new target can turn a miss into a hit, so the next list is made against the new one." },
        taken_back: { mark: "Choices made because its target was missed are marked." },
      },
      {
        record: Postmortem, for: "causes in a process that already made something go wrong", needed: false,
        missing: { go_on: "Nothing has gone wrong that was written up. The list is made from the other records.", leaves: [] },
        good: { id: "test-late-order", title: "Test value: an order went out late", date: "2025-12-01", trigger: "requested", process: "test-onboarding", summary: "Test value", contributing_causes: ["Nobody checked the order before work began"], actions: [], status: "reviewed" },
        poor: { when: "no person has reviewed it yet", like: { status: "draft" }, then: { go_on: "Its causes are listed as not yet confirmed.", leaves: [] } },
        changed: { propose_again: "A cause that was added is put on the next list." },
        taken_back: { mark: "An improvement chosen to remove that cause is marked." },
      },
      {
        record: BenchmarkComparison, for: "where others do the same work better, and what closing the gap would bring", needed: false,
        missing: { go_on: "No comparison is made. For a small business its own figures are enough to start from.", leaves: [] },
        good: { id: "test-orders-redone-peers", metric: "test-orders-redone", as_of: "2025-12-01", our_value: 20, median: 8, our_position: "bottom-quartile", comparable: true, note: "Test value: closing the gap is worth 30 hours a month" },
        poor: { when: "the two figures do not measure the same thing", like: { comparable: false }, then: { go_on: "It is left off the list, since the gap may not be real.", leaves: [] } },
        changed: { propose_again: "The next list uses the newer comparison." },
        taken_back: { mark: "An improvement chosen because of the gap to others is marked." },
      },
      {
        record: Goal, for: "what the business is trying to reach, so improvements that help it stand first", needed: false,
        missing: { go_on: "The options name no goal, and the person ranks them by what hurts most.", leaves: [] },
        good: { id: "test-goal", statement: "Test value: serve twice as many clients with the same people", kind: "venture", status: "active" },
        poor: { when: "the goal was dropped", like: { status: "dropped" }, then: { go_on: "It no longer lifts any option. The list is ranked without it.", leaves: [] } },
        changed: { propose_again: "The next list is ranked by the goal as it now reads." },
        taken_back: { mark: "The improvement in hand is marked if this goal was a reason for choosing it." },
      },
    ],
    tries: [],
    left: [
      { contents: [1, 5, 8], why: "They wait for a record of one improvement (process-improvement) that does not exist yet: the day it was found and where, what it brings against what it takes, and what a later look found. Until then the options and reasons of the decision say the first two in words." },
      { contents: [2, 3, 4], why: "The process and its owner, the figure and the goal are already written where they belong. This activity reads them and shows them beside each option, and changes none of them." },
    ],
  },
  "13.1.5.2": {
    leaves: "One decision says how the chosen improvement will be worked on and how anyone will see that it helped, and a way of working used for the first time is written down so it can be used again.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each improvement chosen",
        fields: {
          id: { set: "how, and the improvement in a few words" },
          question: { written: ["decision-record.answer", "decision-record.options", "process.name", "process.measures"], saying: "how to go about this improvement, with how big the problem is and what is not known about it yet" },
          candidates: {
            written: ["decision-record.answer", "process.steps", "skill.held_by", "knowledge-article.title", "knowledge-article.environment"],
            saying: "the ways to go about it, always with simply fixing it now as one, and for each the time, the figures and the skill it asks for and whether the business has them. A way used before says where it is written down",
          },
          answer: { asked: "Which way do you want to use?" },
          reasons: { asked: "Do you already know what causes the problem? And why does this way suit it better than the others?" },
          outcomes: { asked: "What should be better afterwards, by how much, and by when will you look?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-check-orders-first", question: "How do we go about checking orders before work starts in test onboarding? 20 in 100 are redone, and we do not know at which step they go wrong.",
          candidates: [
            { id: "fix-it-now", label: "Fix it now", why: "Takes a day and no figures. It fits when the cause is plain.", proposed_by: { kind: "agent" } },
            { id: "try-it-small", label: "Try it on a few orders, look, then decide", why: "Takes two weeks and a count of orders redone, which is kept already. The helper can count them and needs an hour of practice to compare.", proposed_by: { kind: "agent" } },
            { id: "ask-why-five-times", label: "Ask why until the cause is plain", why: "Takes an afternoon and no figures. We have done it before and it is written down. It finds a cause and does not show that a fix works.", proposed_by: { kind: "agent" } },
          ],
          answer: "try-it-small", reasons: [{ claim: "Test value: we think the cause is a missing check but have not seen it", kind: "context" }, { claim: "Test value: a wrong fix would slow every order", kind: "for" }],
          outcomes: [{ id: "fewer-redone", projected: "Orders redone fall from 20 to 10 in 100", measure: "test-orders-redone", by: "2026-04-30" }],
          decided_by: "test-founder", decided_at: "2026-01-05", status: "decided",
        },
        closes: [1, 2, 5, 6, 7],
      },
      {
        record: KnowledgeArticle, act: "create", one: "one article for the way chosen",
        only_when: "no article describes this way yet. The next improvement that uses it points to the one there is",
        fields: {
          id: { set: "the way of working in a few words" },
          title: { set: "the name of the way chosen, as a question a reader would ask" },
          issue: { set: "Something in how we work should be better, and we need a way to go about it." },
          environment: { asked: "For what kind of problem would you use this way again?" },
          resolution: { asked: "What are the steps, in the order you would do them here?" },
          status: { set: "draft" },
        },
        example: {
          id: "try-it-small", title: "How do we try a change on a small scale first?", issue: "Something in how we work should be better, and we need a way to go about it.",
          environment: "Test value: when the cause is not certain and a few cases can be tried in two weeks",
          resolution: "Test value: 1. Say what you expect. 2. Try it on five orders. 3. Count what happened. 4. Keep it, change it or drop it.", status: "draft",
        },
        closes: [3],
      },
      asks({
        from: "13.1.5.2", wants: Skill, closes: [4], only_when: "nobody who will do the work can work this way alone yet",
        drawn: ["decision-record.answer", "skill.name", "skill.held_by", "process.steps"], basis: ["decision-record/which-improvement-is-next-2026-01-02", "skill/test-counting-and-comparing"],
        saying: "what someone must be able to do to work this way, which role needs it, and who can do it already",
        about: "Test value: the operations role must be able to count redone orders and compare two weeks. The helper has begun to learn it and cannot do it alone yet.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the improvement chosen in 13.1.5.1", needed: true,
        missing: { wait: "A way of working is picked for a known improvement. It opens once 13.1.5.1 has settled which one." },
        good: {
          id: "which-improvement-is-next-2026-01-02", question: "Which improvement do we make next?",
          options: ["Check each order before work starts, as 20 in 100 are redone and the target is 5", "Send invoices on the day the work ends", "Leave things as they are"],
          answer: "Check each order before work starts. Invoices are put off until spring.", status: "decided", decided_by: "test-founder", decided_at: "2026-01-02",
        },
        poor: { when: "it is still open", like: { status: "open" }, then: { wait: "It opens once a person has chosen the improvement." } },
        changed: { propose_again: "Another improvement may need another way, so the question is put again for the new one. What was decided for the old one stays as the record of it." },
        taken_back: { mark: "The way chosen is marked, since there is no improvement left to use it on." },
      },
      {
        record: Process, for: "the steps to be improved and what is already measured on them", needed: true,
        missing: { wait: "Without the steps nobody can say how big the problem is. It opens once the process is written down." },
        good: {
          id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active",
          steps: [{ id: "start-the-work", do: "Start the work from the signed form", by: "test-operations" }, { id: "check-the-order", do: "Check the order against the contract before it goes out", by: "test-operations" }],
        },
        poor: { when: "it has no steps", like: { steps: [] }, then: { ask: "What happens in this process today, step by step?" } },
        changed: { mark: "If the step to be improved is gone or already done another way, the choice is marked. Any other change to the process does not touch it." },
        taken_back: { mark: "The choice is marked, because the work it was for has stopped." },
      },
      {
        record: Skill, for: "who can already work in one of these ways", needed: false,
        missing: { go_on: "Each way says that nobody is recorded as able to do it, which counts in favor of the simplest one.", leaves: [] },
        good: { id: "test-counting-and-comparing", name: "Test value: counting and comparing", status: "active", held_by: [{ person: "test-helper", level: 1 }] },
        poor: { when: "nobody holds it", like: { held_by: [] }, then: { go_on: "The way that needs it is still offered, with the time to learn it added.", leaves: [] } },
        changed: { go_on: "The way was chosen for the problem. Someone who learns or leaves is dealt with in the request for the skill, not by choosing again." },
        taken_back: { mark: "The choice is marked if nobody else can work in the way chosen." },
      },
      {
        record: KnowledgeArticle, for: "ways of working that were used before and written down, so they are offered again and none is written twice", needed: false,
        missing: { go_on: "No way has been written down yet, so the one chosen now gets the first article.", leaves: [] },
        good: {
          id: "ask-why-five-times", title: "How do we find the cause of a problem?", issue: "Something in how we work should be better, and we need a way to go about it.",
          environment: "Test value: when one thing went wrong and nobody knows why", resolution: "Test value: ask why it happened, then why that happened, until the answer is something we can change.", status: "approved",
        },
        poor: { when: "it was set aside because the way did not work here", like: { status: "retired" }, then: { go_on: "That way is still named, with a line that it was tried and given up.", leaves: [] } },
        changed: { go_on: "The steps are read as they then stand each time the way is used. The reasons for choosing it stay the same." },
        taken_back: { mark: "If it describes the way chosen, the choice is marked, since its steps are no longer to be followed." },
      },
    ],
    tries: [],
    left: [],
  },
  "13.1.5.3": {
    leaves: "The project for an improvement says what is wrong today, what will be better and when each part is due, the people it touches are listed, and anything that could stop it is asked of the function that keeps risks.",
    writes: [
      {
        record: Project, act: "modify", one: "the project 13.1.5.1 proposed, filled in so that a person can say yes or no to it. Its status is not touched: 13.2.3.1 starts a project",
        fields: {
          problem: { written: ["process.name", "process.steps", "metric-reading.value", "metric-reading.as_of"], saying: "what goes wrong, at which step, with the figure and its day" },
          purpose: { written: ["project.purpose", "decision-record.outcomes"], saying: "what the business gets from it, in hours, money or clients kept" },
          method: { written: ["decision-record.answer"], saying: "the way of working chosen in 13.1.5.2, in one line. 13.2.3.2 adds its stages and does not ask for the way again" },
          benefits: { asked: "Which figure should move, to what, and by which date?" },
          deliverables: { asked: "Is this everything that will be in place when it is finished, or is something missing?" },
          milestones: { asked: "Which two or three dates will tell you it is on course?" },
        },
        example: {
          problem: "Test value: on January 1, 20 in 100 orders had to be redone. An order is checked against the contract only when the work is finished.",
          purpose: "Test value: a day a week goes to paid work and no longer to doing orders again",
          method: "Try it on a few orders, look, then decide",
          benefits: [{ what: "Fewer orders redone", metric: "test-orders-redone", target: 10, for: "business", due: "2026-04-30" }],
          deliverables: ["A check at the start of every order", "Everyone who starts orders has used it once"],
          milestones: [{ id: "first-try", name: "Tried on five orders", due: "2026-02-15" }, { id: "in-use", name: "Used on every order", due: "2026-03-31" }],
        },
        closes: [1, 2, 4, 6],
      },
      {
        record: ProjectStakeholderRegister, act: "create", one: "one entry for each person or group the change touches, those who do the steps and those who receive the result",
        only_when: "the change touches someone other than the person who runs the project",
        fields: {
          id: { set: "the project and the person or group" },
          name: { written: ["process.steps", "process.customers"], saying: "the role that does a step that changes, or whoever receives what the process makes" },
          project: { copied: "project.id" },
          interest: { asked: "What does this change make easier or harder for them?" },
          influence: { asked: "If they are against it, can they stop it, slow it or neither?" },
          status: { set: "proposed" },
        },
        example: { id: "test-check-orders-first-operations", name: "Test value: whoever starts an order", project: "test-check-orders-first", interest: "Test value: ten minutes more at the start, and no late evenings doing it again", influence: "high", status: "proposed" },
        closes: [7],
      },
      asks({
        from: "13.1.5.3", wants: Risk, closes: [8], only_when: "something could stop the improvement, or it could make other work worse",
        drawn: ["project.name", "project.ends", "process.steps"], basis: ["project/test-check-orders-first"],
        saying: "what could stop the improvement or make things worse while it is under way, what would cause it, and what it must not disturb",
        about: "Test value: the check may be skipped in a busy week, because one person starts every order. No client order may be held back while it is tried.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the improvement as proposed, with who runs it and its date", needed: true,
        missing: { wait: "It opens once 13.1.5.1 has proposed a project. A small improvement never becomes one." },
        good: {
          id: "test-check-orders-first", name: "Test value: check orders before work starts", purpose: "Test value: a day a week is no longer lost to doing orders again", kind: "process", status: "proposed",
          sponsor: "test-founder", manager: "test-operations", ends: "2026-03-31", deliverables: ["A check at the start of every order"],
        },
        poor: { when: "it was called off", like: { status: "cancelled" }, then: { wait: "Nothing is filled in for a project that will not run." } },
        changed: { propose_again: "A new end date or another person running it means the dates in between are asked for again. The problem and the benefits stay." },
        taken_back: { mark: "The entries for the people it touched are marked, so someone tells them it is not happening." },
      },
      {
        record: DecisionRecord, for: "the way of working chosen in 13.1.5.2, and what it is expected to bring", needed: true,
        missing: { wait: "It opens once 13.1.5.2 has settled how the improvement will be worked on, since the dates follow from that." },
        good: {
          id: "how-check-orders-first", question: "How do we go about checking orders before work starts in test onboarding?", answer: "try-it-small", status: "decided", decided_by: "test-founder", decided_at: "2026-01-05",
          outcomes: [{ id: "fewer-redone", projected: "Orders redone fall from 20 to 10 in 100", measure: "test-orders-redone", by: "2026-04-30" }],
        },
        poor: { when: "it is still open", like: { status: "open" }, then: { wait: "The dates cannot be set until the way of working is." } },
        changed: { propose_again: "Another way of working has other stages, so the way and the dates in between are proposed again." },
        taken_back: { mark: "The project's dates are marked, as they were set for a way of working that no longer stands." },
      },
      {
        record: Process, for: "which steps change, who does them and who receives the result", needed: true,
        missing: { wait: "The people touched are found through the steps. It opens once the process is written down." },
        good: {
          id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active",
          steps: [{ id: "start-the-work", do: "Start the work from the signed form", by: "test-operations" }, { id: "check-the-order", do: "Check the order against the contract before it goes out", by: "test-operations" }], customers: ["The client"],
        },
        poor: {
          when: "no step says who does it", like: { steps: [{ id: "start-the-work", do: "Start the work from the signed form" }, { id: "check-the-order", do: "Check the order against the contract before it goes out" }] },
          then: { ask: "Who does each step today? They are the first people this change touches." },
        },
        changed: { propose_again: "If someone new does a step that changes, an entry for them is proposed. The project itself is not altered." },
        taken_back: { mark: "The project is marked, because the process it was to improve is gone." },
      },
      {
        record: MetricReading, for: "how bad the problem is today", needed: false,
        missing: { go_on: "The problem is told in words, and the first date in the project becomes a count of how often it happens.", leaves: [] },
        good: { id: "test-orders-redone-2026-01-01", metric: "test-orders-redone", as_of: "2026-01-01", value: 20, count: 25 },
        poor: { when: "it rests on a single run", like: { count: 1 }, then: { go_on: "The problem is described as seen once, with no share or trend made from it.", leaves: [] } },
        changed: { go_on: "The project keeps the figure it started from, because that is what the result will be compared with." },
        taken_back: { mark: "The problem as written is marked, because its figure was wrong." },
      },
    ],
    tries: [],
    left: [{ contents: [3, 5], why: "They wait for a project plan (project-plan), which does not exist yet: what is in and out of scope, and what each member of the team answers for. The project already names who sponsors it and who runs it." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
