// What the silent activities of 13.2.1 "Manage portfolio" are to write.
// Agreed by a person (../../specified.ts). ./program.ts does what it says.

import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.2.1.1": {
    leaves: "One decision says which kinds of project the business pays for and which it turns away, one measure says whether projects bring what they promised, and the limits are asked for, with an aim and a line of money where there is none yet.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on what the business spends its project money and time on",
        fields: {
          id: { set: "which-projects-we-pay-for" },
          question: { set: "Which kinds of project do we pay for, and which do we turn away?" },
          options: { written: ["goal.statement", "strategic-initiative.name", "budget.lines"], saying: "two or three ways to share the money and time between growing, keeping things running and what the law asks for, each with what it leaves undone" },
          answer: { asked: "Which of these do you choose, and what will you say no to because of it?" },
          reasons: { asked: "Why does this serve the goal better than the others, and what do you give up?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "which-projects-we-pay-for", question: "Which kinds of project do we pay for, and which do we turn away?",
          options: ["Seven tenths of the money on winning clients, three tenths on upkeep, no new products this year", "Half the money on a new product and half on upkeep, no push for new clients", "All the money on the first ten clients, and upkeep waits"],
          answer: "Seven tenths of the money on winning clients, three tenths on upkeep, no new products this year",
          reasons: [{ claim: "Test value: three more clients pay for everything else", kind: "for" }, { claim: "Test value: the new product waits a year, and someone else may build it first", kind: "against" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [8],
      },
      {
        record: Metric, act: "create", one: "the one measure of whether projects are worth what they take",
        fields: {
          id: { set: "promised-benefits-reached" }, name: { set: "Promised benefits reached" },
          information_need: { set: "Do our projects bring what they promised when we agreed to pay for them?" },
          kind: { set: "indicator" }, entity: { set: "project" }, attribute: { set: "promised benefit reached by its date" }, unit: { set: "percent" },
          measurement_function: { set: "benefits whose figure reached its target by its date, over all benefits whose date has passed" },
          goal: { copied: "goal.id" }, target: { asked: "Out of ten things your projects promise, how many must come true for the spending to be right?" },
          owner: { asked: "Who looks at this and says so when projects do not pay off?" },
        },
        example: {
          id: "promised-benefits-reached", name: "Promised benefits reached", information_need: "Do our projects bring what they promised when we agreed to pay for them?",
          kind: "indicator", entity: "project", attribute: "promised benefit reached by its date", unit: "percent",
          measurement_function: "benefits whose figure reached its target by its date, over all benefits whose date has passed", goal: "test-goal", target: { value: 70, direction: "up" }, owner: "test-founder",
        },
        closes: [7],
      },
      asks({
        from: "13.2.1.1", wants: Goal, subject: "what-projects-are-for", closes: [1], only_when: "no active goal names a larger goal it sits under, so none says yet what the projects are for", due: { in_order: true, by: "rule" }, drawn: ["goal.id", "goal.statement", "strategic-initiative.serves"], basis: ["goal/test-goal", "strategic-initiative/test-first-ten-clients"],
        saying: "what all the projects together are for, as a goal that sits under the goal of the business it serves",
        about: "Test value: a goal under test goal. By the end of the year the projects have brought three new clients and lost none.",
      }),
      asks({
        from: "13.2.1.1", wants: Policy, subject: "which-projects-are-paid-for", closes: [2, 3, 6], drawn: ["goal.statement", "budget.lines", "people.people"], basis: ["goal/test-goal", "budget/test-2026", "people/people"],
        saying: "what counts as a project and what is daily work, the share of the money each kind of project may take, and the hours a month that projects may take from the people there are",
        about: "Test value: anything over five days of work or 1,000 USD is a project. Seven tenths of the money goes to winning clients and three tenths to upkeep. Projects take 40 hours a month at most.",
      }),
      asks({
        from: "13.2.1.1", wants: Budget, subject: "money-for-projects", closes: [5], only_when: "no budget that runs today has a line in the category projects", due: { in_order: true, by: "rule" }, drawn: ["budget.lines", "budget.currency", "strategic-initiative.budget"], basis: ["budget/test-2026", "strategic-initiative/test-first-ten-clients"],
        saying: "one line a month for projects, how much it is and what that figure rests on",
        about: "Test value: a line for projects of 1,000 USD a month from February to July, which is the 6,000 USD set aside for the first ten clients.",
      }),
    ],
    reads: [
      {
        record: Goal, for: "what the business is trying to reach, which every project has to serve", needed: true,
        missing: { ask: "What must the business have reached a year from now?" },
        good: { id: "test-goal", statement: "Test value: enough clients that all three of us are paid", kind: "venture", status: "active" },
        poor: { when: "it was dropped", like: { status: "dropped" }, then: { ask: "This goal was dropped. What are the projects for now?" } },
        changed: { propose_again: "A new goal can make the wrong projects the right ones, so the question is put again. Until it is answered no new project is judged by the old choice." },
        taken_back: { mark: "The choice and the measure that points to this goal are marked." },
      },
      {
        record: StrategicInitiative, for: "the big moves already chosen, which projects carry out", needed: false,
        missing: {
          go_on: "The options are made from the goal and the budget alone, and the line of money is asked for with no sum in it.",
          leaves: [
            { write: 0, is: { options: ["Seven tenths of the money on winning clients, three tenths on upkeep, no new products this year", "Half the money on a new product and half on upkeep, no push for new clients"] } }, { write: 2, is: { basis: ["goal/test-goal"] } },
            { write: 4, is: { about: "Test value: a line for projects from February, taken from what is left after the bills. How much a month can it be?", basis: ["budget/test-2026"] } },
          ],
        },
        good: { id: "test-first-ten-clients", name: "Test value: first ten clients", serves: ["test-goal"], status: "active", budget: { amount: 6000, currency: "USD" } },
        poor: { when: "it was dropped", like: { status: "dropped" }, then: {
          go_on: "It is left out of the options and of both requests, so no money is set aside for it.",
          leaves: [
            { write: 0, is: { options: ["Seven tenths of the money on winning clients, three tenths on upkeep, no new products this year", "Half the money on a new product and half on upkeep, no push for new clients"] } }, { write: 2, is: { basis: ["goal/test-goal"] } },
            { write: 4, is: { about: "Test value: a line for projects from February, taken from what is left after the bills. How much a month can it be?", basis: ["budget/test-2026"] } },
          ],
        } },
        changed: { mark: "A bigger or smaller move marks the choice when the money no longer covers it." },
        taken_back: { mark: "The choice is marked, since the money kept for this move is free again." },
      },
      {
        record: Budget, for: "how much money is left once the bills are paid", needed: false,
        missing: {
          go_on: "The options share out hours and not money, and the request asks for a first line for projects. The limits are asked for in days and hours alone.",
          leaves: [
            { write: 0, is: { options: ["Seven tenths of the hours on winning clients, three tenths on upkeep, no new products this year", "Half the hours on a new product and half on upkeep, no push for new clients", "All the hours on the first ten clients, and upkeep waits"], answer: "Seven tenths of the hours on winning clients, three tenths on upkeep, no new products this year" } },
            { write: 3, is: { about: "Test value: anything over five days of work is a project. Seven tenths of the hours go to winning clients and three tenths to upkeep. Projects take 40 hours a month at most.", basis: ["goal/test-goal", "people/people"] } },
            { write: 4, is: { about: "Test value: there is no budget yet. A first line for projects of 1,000 USD a month from February to July, which is the 6,000 USD set aside for the first ten clients.", basis: ["strategic-initiative/test-first-ten-clients"] } },
          ],
        },
        good: {
          id: "test-2026", title: "Test 2026", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 20000, as_of: "2026-01-01", source: "money/_summary" },
          lines: [{ category: "software", period: "2026-01", kind: "spend", amount: 200, source: "assumption: test value" }],
        },
        poor: { when: "it is over", like: {
            id: "test-2025", title: "Test 2025", start: "2025-01", end: "2025-12", opening_cash: { amount: 9000, as_of: "2025-01-01", source: "money/_summary" },
            lines: [{ category: "software", period: "2025-01", kind: "spend", amount: 150, source: "assumption: test value" }],
          }, then: {
            go_on: "Last year's figures are shown as last year's, and the request asks for this year's line.",
            leaves: [
              { write: 0, is: { options: ["Seven tenths of the money on winning clients, three tenths on upkeep, no new products this year", "Half the money on a new product and half on upkeep, no push for new clients", "All the money on the first ten clients, and upkeep waits. Last year's budget kept 150 USD a month for software, and there is none for this year"] } },
              { write: 3, is: { about: "Test value: anything over five days of work or 1,000 USD is a project. Seven tenths of the money goes to winning clients and three tenths to upkeep. Projects take 40 hours a month at most. The sums rest on last year's budget.", basis: ["goal/test-goal", "budget/test-2025", "people/people"] } },
              { write: 4, is: { about: "Test value: the last budget ended in December 2025. A line in this year's for projects of 1,000 USD a month from February to July, which is the 6,000 USD set aside for the first ten clients.", basis: ["budget/test-2025", "strategic-initiative/test-first-ten-clients"] } },
            ],
          } },
        changed: { mark: "Less money marks the choice only when what is left no longer covers the projects under way." },
        taken_back: { mark: "The amounts named in the choice are marked, and no new project starts on them." },
      },
      {
        record: People, for: "how many hours a week there are to give", needed: false,
        missing: {
          go_on: "The request for the limits asks how many hours a month can be spared, and gives no figure.",
          leaves: [{ write: 3, is: { about: "Test value: anything over five days of work or 1,000 USD is a project. Seven tenths of the money goes to winning clients and three tenths to upkeep. How many hours a month can projects take at most?", basis: ["goal/test-goal", "budget/test-2026"] } }],
        },
        good: { venture: "test-business", mode: "team", people: [{ id: "test-founder", name: "Test Founder", role: "founder", hours_per_week: 40 }] },
        poor: { when: "nobody's hours are known", like: { people: [{ id: "test-founder", name: "Test Founder", role: "founder" }] }, then: {
          go_on: "The same as when there is no such record: the hours are asked for.",
          leaves: [{ write: 3, is: { about: "Test value: anything over five days of work or 1,000 USD is a project. Seven tenths of the money goes to winning clients and three tenths to upkeep. How many hours a month can projects take at most?", basis: ["goal/test-goal", "budget/test-2026"] } }],
        } },
        changed: { mark: "Someone who joins or leaves marks the limit on hours, not the choice of projects." },
        taken_back: { mark: "The limit on hours is marked until someone says who can give what." },
      },
    ],
    tries: [
      {
        when: "a goal for the projects is there already", reads: { goal: { id: "test-projects-goal", kind: "function", parent: "test-goal" } },
        leaves: [{ write: 1, is: { goal: "test-projects-goal" } }, { write: 2, not_written: true }, { write: 3, is: { basis: ["goal/test-projects-goal", "budget/test-2026", "people/people"] } }],
      },
      {
        when: "the budget has a line for projects already, and the big move and the budget have other names",
        reads: { budget: { id: "test-plan-2026", lines: [{ category: "projects", period: "2026-02", kind: "spend", amount: 1000, source: "assumption: test value" }] }, "strategic-initiative": { id: "test-ten-clients-by-summer" } },
        leaves: [
          { write: 2, is: { basis: ["goal/test-goal", "strategic-initiative/test-ten-clients-by-summer"] } },
          { write: 3, is: { basis: ["goal/test-goal", "budget/test-plan-2026", "people/people"] } }, { write: 4, not_written: true },
        ],
      },
    ],
    left: [{ contents: [4], why: "A policy has no field for a test with a scale and a weight. How projects are scored against each other belongs in a prioritization-model and a ranking, and this activity writes neither. The answer to the decision says in words what comes first." }],
  },
  "13.2.1.2": {
    leaves: "One decision says how projects are started, watched and stopped, and a short review is written down as a process. The limits on a project are asked for, and so is who may decide what when that is more than one person.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on how projects are started and stopped. It holds no part of the terms by itself, and the records asked for below rest on it",
        fields: {
          id: { set: "how-projects-start-and-stop" },
          question: { set: "Who says yes to a project, and what brings it back for another look?" },
          options: { written: ["decision-record.answer", "people.people", "budget.lines"], saying: "ways that fit the number of people there are, from one person who decides everything to each person deciding up to a sum" },
          answer: { asked: "Which of these do you choose?" },
          reasons: { asked: "What went wrong before, or could go wrong, that this prevents?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-projects-start-and-stop", question: "Who says yes to a project, and what brings it back for another look?",
          options: ["The founder says yes to every project", "Each of us may start one up to 500 USD, and the three of us agree on anything larger"],
          answer: "Each of us may start one up to 500 USD, and the three of us agree on anything larger", reasons: [{ claim: "Test value: small things waited weeks for one person", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      {
        record: Metric, act: "create", one: "the one measure that says whether the projects under way are in good order",
        only_when: "a person wants it, and does not refuse it because only one project runs at a time. The review of that one project in 13.2.3.5 then shows the same", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "projects-within-limits" }, name: { set: "Projects within their limits" },
          information_need: { set: "Which projects are later or dearer than we agreed to put up with?" },
          kind: { set: "indicator" }, entity: { set: "project" }, attribute: { set: "within the agreed cost and dates" }, unit: { set: "percent" },
          measurement_function: { set: "active projects whose expected cost and next date are inside the agreed limits, over all active projects" },
          target: { asked: "How many out of ten projects should be on time and on budget?" },
          decision_criteria: { set: "Any project outside its limits comes back to the next review for a decision" },
          owner: { asked: "Who checks this before each review?" },
        },
        example: {
          id: "projects-within-limits", name: "Projects within their limits", information_need: "Which projects are later or dearer than we agreed to put up with?",
          kind: "indicator", entity: "project", attribute: "within the agreed cost and dates", unit: "percent",
          measurement_function: "active projects whose expected cost and next date are inside the agreed limits, over all active projects", target: { value: 80, direction: "up" },
          decision_criteria: "Any project outside its limits comes back to the next review for a decision", owner: "test-founder",
        },
        closes: [6],
      },
      {
        record: Process, act: "create", one: "the one review of all projects",
        fields: {
          id: { set: "review-all-projects" }, name: { set: "Review all projects" }, purpose: { set: "Decide which projects go on, change or stop while there is still money and time to move" },
          trigger: { asked: "How often will you sit down and look at all the projects together?" },
          owner: { asked: "Who calls this review and leads it?" },
          inputs: { set: "the list of projects, with the dates, the spending and the open problems of each" },
          steps: { set: "go through the projects outside their limits, then new proposals, then decide each one" },
          outputs: { set: "one decision for each project that starts, changes, waits or stops" },
          status: { set: "draft" },
        },
        example: {
          id: "review-all-projects", name: "Review all projects", purpose: "Decide which projects go on, change or stop while there is still money and time to move", trigger: "The first Monday of each month", owner: "test-founder",
          inputs: ["Every project, with its next date, its spending and its open problems", "New projects proposed since the last review"],
          steps: [{ id: "outside-limits", do: "Go through each project that is outside its limits" }, { id: "new-ones", do: "Go through each new proposal" }, { id: "decide", do: "Say for each one whether it starts, goes on, changes, waits or stops", control_point: true }],
          outputs: ["One decision for each project that starts, changes, waits or stops"], status: "draft",
        },
        closes: [7],
      },
      asks({
        from: "13.2.1.2", wants: Policy, subject: "starting-and-stopping-projects", closes: [1, 5], drawn: ["decision-record.answer", "decision-record.id", "budget.lines"], basis: ["decision-record/which-projects-we-pay-for", "budget/test-2026"],
        saying: "what these rules are for, which projects come under them, and how far cost, dates or scope may move before a project comes back for a decision",
        about: "Test value: the rules cover every project over five days of work or 1,000 USD. One comes back when it will cost a fifth more, finish two weeks late or make something other than what was agreed.",
      }),
      asks({
        from: "13.2.1.2", wants: DecisionRights, subject: "starting-and-stopping-projects", closes: [2], only_when: "the people on record are more than one, so someone beside the founder may decide", due: { in_order: true, by: "rule" }, drawn: ["decision-record.answer", "budget.lines", "people.people"], basis: ["decision-record/which-projects-we-pay-for", "budget/test-2026", "people/people"],
        saying: "who may start, change, pause and stop a project, up to what sum, and what only the founder may decide",
        about: "Test value: whoever runs a project may start and change it up to 500 USD. Pausing or stopping one is agreed by all three. Borrowing for one is for the founder alone.",
      }),
      asks({
        from: "13.2.1.2", wants: OrgUnit, subject: "deciding-on-projects", closes: [3], only_when: "the people on record are more than one, so they can decide on projects together", due: { in_order: true, by: "rule" }, drawn: ["decision-record.answer", "people.people"], basis: ["decision-record/which-projects-we-pay-for", "people/people"],
        saying: "the people who decide on projects together, and which of them leads",
        about: "Test value: the three of us decide on projects together, and the founder leads.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "which projects the business pays for, settled in 13.2.1.1", needed: true,
        missing: { wait: "Rules for saying yes need to know what yes is for. It opens once 13.2.1.1 has settled which projects are paid for." },
        good: { id: "which-projects-we-pay-for", question: "Which kinds of project do we pay for, and which do we turn away?", answer: "Most on winning clients, a little on upkeep, no new products this year", status: "decided", decided_by: "test-founder", decided_at: "2026-01-02" },
        poor: { when: "it was put off", like: { status: "deferred" }, then: { wait: "It opens when a person has answered it." } },
        changed: { mark: "The rules mostly outlast a new choice of projects. They are marked so a person can check the sums still fit." },
        taken_back: { mark: "The rules are marked. Projects under way keep to them until a new choice stands." },
      },
      {
        record: Budget, for: "how large the sums are, so that the limits are neither too tight nor too loose", needed: false,
        missing: {
          go_on: "The limits are asked for in days and as a share of each project's own cost, not as sums.",
          leaves: [
            { write: 0, is: { options: ["The founder says yes to every project", "Each of us may start one up to five days of work, and the three of us agree on anything longer"], answer: "Each of us may start one up to five days of work, and the three of us agree on anything longer" } },
            { write: 3, is: { about: "Test value: the rules cover every project over five days of work. One comes back when it will cost a fifth more, finish two weeks late or make something other than what was agreed.", basis: ["decision-record/which-projects-we-pay-for"] } },
            { write: 4, is: { about: "Test value: whoever runs a project may start and change it up to five days of work. Pausing or stopping one is agreed by all three. Borrowing for one is for the founder alone.", basis: ["decision-record/which-projects-we-pay-for", "people/people"] } },
          ],
        },
        good: {
          id: "test-2026", title: "Test 2026", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 20000, as_of: "2026-01-01", source: "money/_summary" },
          lines: [{ category: "projects", period: "2026-02", kind: "spend", amount: 1000, source: "assumption: test value" }],
        },
        poor: {
          when: "it has no line for projects", like: { lines: [{ category: "rent", period: "2026-02", kind: "spend", amount: 900, source: "assumption: test value" }] },
          then: {
          go_on: "The same as when there is none. 13.2.1.1 has already asked for the line.",
          leaves: [
            { write: 0, is: { options: ["The founder says yes to every project", "Each of us may start one up to five days of work, and the three of us agree on anything longer"], answer: "Each of us may start one up to five days of work, and the three of us agree on anything longer" } },
            { write: 3, is: { about: "Test value: the rules cover every project over five days of work. One comes back when it will cost a fifth more, finish two weeks late or make something other than what was agreed.", basis: ["decision-record/which-projects-we-pay-for"] } },
            { write: 4, is: { about: "Test value: whoever runs a project may start and change it up to five days of work. Pausing or stopping one is agreed by all three. Borrowing for one is for the founder alone.", basis: ["decision-record/which-projects-we-pay-for", "people/people"] } },
          ],
          },
        },
        changed: { mark: "The sum a person may spend alone is marked when it is now more than a month of project money." },
        taken_back: { mark: "The sums in the rules are marked, and the limits in days still hold." },
      },
      {
        record: People, for: "who there is to decide", needed: false,
        missing: {
          go_on: "The founder decides alone, and the options say so. Nobody is asked to share the deciding.",
          leaves: [
            { write: 0, is: { options: ["The founder says yes to each project on the day it is proposed", "The founder says yes once a month, to all proposals side by side"], answer: "The founder says yes once a month, to all proposals side by side", reasons: [{ claim: "Test value: things were started in a hurry and dropped again", kind: "for" }] } },
            { write: 4, not_written: true }, { write: 5, not_written: true },
          ],
        },
        good: { venture: "test-business", mode: "team", people: [{ id: "test-founder", name: "Test Founder", role: "founder" }, { id: "test-operations", name: "Test Operations", role: "operations" }, { id: "test-helper", name: "Test Helper", role: "helper" }] },
        poor: { when: "one person does everything", like: { mode: "solo", people: [{ id: "test-founder", name: "Test Founder", role: "founder" }] }, then: {
          go_on: "The founder decides alone, so neither a group nor a right to decide is asked for. The review stays, as a fixed hour to look at every project.",
          leaves: [
            { write: 0, is: { options: ["The founder says yes to each project on the day it is proposed", "The founder says yes once a month, to all proposals side by side"], answer: "The founder says yes once a month, to all proposals side by side", reasons: [{ claim: "Test value: things were started in a hurry and dropped again", kind: "for" }] } },
            { write: 4, not_written: true }, { write: 5, not_written: true },
          ],
        } },
        changed: { mark: "When someone who decides leaves, the right to decide is marked so that no project waits for a person who is gone." },
        taken_back: { mark: "The group is marked, and the founder decides until it is known who sits on it." },
      },
    ],
    tries: [
      {
        when: "the choice of projects and the budget have other names", reads: { "decision-record": { id: "test-what-we-spend-on" }, budget: { id: "test-plan-2026" } },
        leaves: [
          { write: 3, is: { basis: ["decision-record/test-what-we-spend-on", "budget/test-plan-2026"] } },
          { write: 4, is: { basis: ["decision-record/test-what-we-spend-on", "budget/test-plan-2026", "people/people"] } },
          { write: 5, is: { basis: ["decision-record/test-what-we-spend-on", "people/people"] } },
        ],
      },
    ],
    left: [{ contents: [4], why: "A policy has no field for a test with a scale and a weight. The tests a project is scored by belong in a prioritization-model, and this activity writes none." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
