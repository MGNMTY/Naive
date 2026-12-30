// What the silent activities of 13.5.1 "Develop KM strategy" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). The activity files beside ./program.ts do what it says.

import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Requisition } from "../../../../records/types/requisition.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { Team } from "../../../../records/types/team.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.5.1.1": {
    leaves: "One decision says how the business looks after what it knows, the rules that follow from it are asked for, and where more than one person works, a draft process says how knowledge is handed on.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on how knowledge is looked after. No content of the document is held by it, and every later activity of this process rests on it",
        fields: {
          id: { set: "how-knowledge-is-governed" },
          question: { set: "How do we look after what we know?" },
          options: { written: ["goal.statement", "people.people", "people.mode", "knowledge-article.title", "knowledge-article.review_due"], saying: "each way to look after it that the people the business has could keep up, starting from what is written down already" },
          answer: { asked: "Which of these would you still be doing in six months?" },
          reasons: { asked: "Why this one, and what would go wrong with the others?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-knowledge-is-governed", question: "How do we look after what we know?",
          options: ["Everyone writes down their own answers and one person reads them again", "One person writes everything down", "We keep the page we have, and write nothing more until two people have asked"],
          answer: "Everyone writes down their own answers and one person reads them again",
          reasons: [{ claim: "Test value: each of us knows things the other does not", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      {
        record: Process, act: "create", one: "the one procedure for keeping knowledge when a person leaves or changes work",
        only_when: "more than one person is on record in the business, so that there is somebody to hand on to", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "knowledge-handed-on" }, name: { set: "Hand on what a person knows" },
          purpose: { written: ["goal.statement"], saying: "that the business can still do its work when somebody is gone" },
          trigger: { set: "Somebody leaves, changes work or will be away for more than two weeks" },
          owner: { asked: "Who makes sure this happens each time?" },
          steps: { written: ["people.people", "knowledge-article.owner"], saying: "what the person alone knows is listed, written down, tried by somebody else and given a new owner" },
          status: { set: "draft" },
        },
        example: {
          id: "knowledge-handed-on", name: "Hand on what a person knows", purpose: "Test value: clients notice nothing when one of us is away",
          trigger: "Somebody leaves, changes work or will be away for more than two weeks", owner: "test-founder",
          steps: [
            { id: "list", do: "List what only this person knows how to do", by: "test-operations" }, { id: "write", do: "Write down each one that will be needed again", by: "test-operations" },
            { id: "try", do: "Somebody else does it from the page alone", by: "test-founder", control_point: true }, { id: "new-owner", do: "Name a new owner for each page", by: "test-founder" },
          ],
          status: "draft",
        },
        closes: [3],
      },
      asks({
        from: "13.5.1.1", wants: Policy, subject: "looking-after-knowledge", closes: [1, 2, 7], drawn: ["goal.statement", "people.people"], basis: ["goal/test-first-ten-clients", "people/people"],
        saying: "what the knowledge policy is for and whom it binds, one rule each for gathering, protecting, sharing and using what is known, when it is read again, and which policy it replaces if there is one",
        about: "Test value: a policy on knowledge that binds everyone in the business. An answer given twice is written down. Client details stay out of shared pages. Anyone may read, only the owner changes. Read again in January. It replaces none.",
      }),
      asks({
        from: "13.5.1.1", wants: DecisionRights, subject: "knowledge-articles", closes: [5], drawn: ["knowledge-article.owner", "people.people"], basis: ["knowledge-article/test-send-the-first-invoice", "people/people"],
        only_when: "an article on record is owned by somebody whose role is not founder", due: { in_order: true, by: "rule" },
        saying: "who may approve, change and retire an article, who may show one outside the business, and whether they may hand that on",
        about: "Test value: the owner of an article changes it. Only the founder lets one be shown to clients, and does not hand that on.",
      }),
      asks({
        from: "13.5.1.1", wants: Control, subject: "knowledge-looked-after", closes: [6], drawn: ["knowledge-article.review_due", "people.people"], basis: ["knowledge-article/test-send-the-first-invoice", "people/people"],
        only_when: "an approved article on record has a date to be read again, which could pass unnoticed", due: { in_order: true, by: "rule" },
        saying: "how anyone would see that the policy is kept, how often that is looked at, by whom, and what the look leaves behind",
        about: "Test value: every three months one of us lists the articles past their review date, and the list is kept.",
      }),
    ],
    reads: [
      {
        record: Goal, for: "what the business is trying to do, which says what knowledge matters", needed: true,
        missing: { wait: "With no goal, all knowledge looks equally worth keeping. It opens once one goal is set." },
        good: { id: "test-first-ten-clients", statement: "Test value: ten clients who stay a year", kind: "venture", status: "active" },
        poor: { when: "the only goal has been dropped", like: { status: "dropped" }, then: { wait: "It opens once a goal stands in its place." } },
        changed: { mark: "The decision is marked when the new goal rests on knowledge the business does not have yet." },
        taken_back: { mark: "The decision is marked, because what it was for is gone." },
      },
      {
        record: People, for: "who is there to write, read and answer for what is known", needed: true,
        missing: { ask: "Who works in the business, and what does each of them do?" },
        good: { venture: "test-business", mode: "team", people: [{ id: "test-founder", name: "Test Founder", role: "founder" }, { id: "test-operations", name: "Test Operations", role: "operations" }] },
        poor: { when: "it is not known whether one person carries the business or several share it", like: { mode: null }, then: { ask: "Do you run every part yourself, or do you share it out?" } },
        changed: { mark: "When somebody joins or leaves, the decision is marked if they were named in it, and handing on starts for the one who leaves." },
        taken_back: { mark: "The decision and the draft process are marked, because the people they name are no longer on record." },
      },
      {
        record: KnowledgeArticle, for: "what is already written down, and by whom", needed: false,
        missing: { go_on: "A new business has none. The options say that writing starts from nothing.", leaves: [
          { write: 0, is: { options: ["Everyone writes down their own answers and one person reads them again", "One person writes everything down", "We start with no page at all, and write nothing until two people have asked"] } },
          { write: 3, not_written: true }, { write: 4, not_written: true },
        ] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", review_due: "2026-06-30", status: "approved" },
        poor: { when: "it is past its date to be read again", like: { review_due: "2025-06-30" }, then: { go_on: "It is counted as written down and not looked after, which is worth saying in the options.", leaves: [
          { write: 0, is: { options: ["Everyone writes down their own answers and one person reads them again", "One person writes everything down", "We first read again the page that is past its date, and write nothing more until two people have asked"] } },
        ] } },
        changed: { go_on: "One article more or less does not change how all of them are looked after." },
        taken_back: { go_on: "The decision does not rest on any one article." },
      },
    ],
    tries: [
      {
        when: "it is another goal and another article", reads: { goal: { id: "test-steady-clients" }, "knowledge-article": { id: "test-send-any-invoice" } },
        leaves: [
          { write: 2, is: { basis: ["goal/test-steady-clients", "people/people"] } },
          { write: 3, is: { basis: ["knowledge-article/test-send-any-invoice", "people/people"] } }, { write: 4, is: { basis: ["knowledge-article/test-send-any-invoice", "people/people"] } },
        ],
      },
      { when: "the article is not approved yet", reads: { "knowledge-article": { status: "draft" } }, leaves: [{ write: 4, not_written: true }] },
      { when: "the founder owns the article", reads: { "knowledge-article": { owner: "test-founder" } }, leaves: [{ write: 3, not_written: true }] },
      {
        when: "one person carries the business alone",
        reads: { people: { mode: "solo", people: [{ id: "test-founder", name: "Test Founder", role: "founder" }] }, "knowledge-article": { owner: "test-founder" } },
        leaves: [
          {
            write: 0, is: {
              options: ["I write down my own answers and read them again each month", "I keep the page I have, and write nothing more until two clients have asked"], answer: "I write down my own answers and read them again each month",
              reasons: [{ claim: "Test value: I forget what I worked out last month", kind: "for" }],
            },
          },
          { write: 1, not_written: true }, { write: 3, not_written: true },
        ],
      },
    ],
    left: [{ contents: [4], why: "It waits for the type job-description, which holds what a role answers for. The function that looks after people owns it, and it is not built. Until then the owner of the process is the one named duty." }],
  },
  "13.5.1.2": {
    leaves: "One decision says what knowledge is kept in one place and what each team keeps for itself, and a team, a seat or a right that is still missing for it is asked of its owner.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on what is kept together and what is left to the teams. No content is held by it, but each request below only carries out what it settles",
        fields: {
          id: { set: "which-knowledge-is-kept-together" },
          question: { set: "What do we keep in one place for everyone, and what does each team keep for itself?" },
          options: { written: ["decision-record.answer", "org-unit.name", "org-unit.function"], saying: "each split that fits the teams there are and the way of looking after knowledge already chosen" },
          answer: { asked: "Which split do you choose?" },
          reasons: { asked: "What do people in more than one team need, and what does only one team use?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "which-knowledge-is-kept-together", question: "What do we keep in one place for everyone, and what does each team keep for itself?",
          options: ["Answers for clients together, working notes in each team", "Everything together", "Everything in each team"], answer: "Answers for clients together, working notes in each team",
          reasons: [{ claim: "Test value: sales and support both answer clients, and nobody else reads the sales notes", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.5.1.2", wants: Team, subject: "knowledge-each-team-answers-for", closes: [3, 4], drawn: ["decision-record.answer", "org-unit.name", "org-unit.function", "knowledge-article.category", "knowledge-article.owner"],
        basis: ["decision-record/how-knowledge-is-governed", "org-unit/test-sales", "org-unit/test-support", "knowledge-article/test-send-the-first-invoice"],
        only_when: "an active unit names no team that it is run as", due: { in_order: true, by: "rule" },
        saying: "which kinds of knowledge each team answers for, with none held by two teams, and whether the core team helps the others, works beside them or only serves them",
        about: "Test value: support answers for the pages clients read. Sales answers for its own notes and for the page on invoices. Support helps sales write theirs for the first three months.",
      }),
      asks({
        from: "13.5.1.2", wants: OrgUnit, subject: "seats-that-look-after-knowledge", closes: [5, 6], drawn: ["org-unit.posts", "org-unit.head", "org-unit.reports_to"], basis: ["org-unit/test-sales", "org-unit/test-support"],
        only_when: "an active unit has no post with the id pages, or that post names no person", due: { in_order: true, by: "rule" },
        saying: "the seat in each unit that looks after knowledge, who sits in it or that it is empty, who heads the unit and whom it reports to",
        about: "Test value: support has one seat for looking after pages, held by test support lead. The same seat in sales is empty. Each unit has its own head, and both report to the company.",
      }),
      asks({
        from: "13.5.1.2", wants: DecisionRights, subject: "knowledge-between-teams", closes: [7], drawn: ["decision-record.answer", "decision-record.decided_by", "org-unit.head"], basis: ["decision-record/how-knowledge-is-governed", "org-unit/test-sales", "org-unit/test-support"],
        only_when: "an active unit is headed by somebody other than the person who decided how knowledge is looked after", due: { in_order: true, by: "rule" },
        saying: "what the core team may settle for everyone, what a team may settle alone, and what either may spend without asking",
        about: "Test value: support settles how a client page is laid out. A team changes its own notes without asking. Neither buys a tool without the founder.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "how the business chose to look after what it knows", needed: true,
        missing: { wait: "It opens once 13.5.1.1 has settled how knowledge is looked after." },
        good: {
          id: "how-knowledge-is-governed", question: "How do we look after what we know?", answer: "Everyone writes down their own answers and one person reads them again", decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        poor: { when: "the question is still open", like: { status: "open" }, then: { wait: "Who does which part cannot be shared out before the way is chosen." } },
        changed: { propose_again: "The split is judged again under the new way, and a new version is proposed." },
        taken_back: { mark: "The split is marked, because the way it divides up no longer stands." },
      },
      {
        record: OrgUnit, for: "the teams there are, and who sits where", needed: true,
        missing: { wait: "With no units there is nothing to divide between them. One person or a small group simply shares the work." },
        good: { id: "test-sales", name: "Test sales", function: "marketing-and-sales", status: "active", head: { person: "test-operations" }, reports_to: "test-company", posts: [{ id: "pages", role: "keeps the sales notes" }] },
        also: [{
          id: "test-support", name: "Test support", function: "customer-service", status: "active", head: { person: "test-founder" }, reports_to: "test-company", team: "test-support-team",
          posts: [{ id: "pages", role: "keeps the client pages", person: "test-support-lead" }],
        }],
        poor: { when: "the unit is closed", like: { status: "retired" }, then: { wait: "It opens once a unit that is at work is on record." } },
        changed: { mark: "When a unit is added, split or closed, the decision is marked. A new face in a seat only changes the seat." },
        taken_back: { mark: "What was left to that unit has nobody to keep it, so the decision is marked." },
      },
      {
        record: KnowledgeArticle, for: "who writes and owns what today", needed: false,
        missing: { go_on: "The split is chosen from the work each team does, and the result says no page was there to look at.", leaves: [
          { write: 1, is: { about: "Test value: support answers for the pages clients read. Sales answers for its own notes. Support helps sales write theirs for the first three months.", basis: ["decision-record/how-knowledge-is-governed", "org-unit/test-sales", "org-unit/test-support"] } },
        ] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", category: "Invoices", status: "approved" },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { go_on: "It is left out of the picture of who keeps what.", leaves: [
          { write: 1, is: { about: "Test value: support answers for the pages clients read. Sales answers for its own notes. Support helps sales write theirs for the first three months.", basis: ["decision-record/how-knowledge-is-governed", "org-unit/test-sales", "org-unit/test-support"] } },
        ] } },
        changed: { go_on: "A page moves with its owner. The split stays as it is." },
        taken_back: { go_on: "The split rests on what teams do and not on one page." },
      },
    ],
    tries: [
      {
        when: "the unit and the article have other ids", reads: { "org-unit": { id: "test-sales-north" }, "knowledge-article": { id: "test-send-any-invoice" } },
        leaves: [
          { write: 1, is: { basis: ["decision-record/how-knowledge-is-governed", "org-unit/test-sales-north", "org-unit/test-support", "knowledge-article/test-send-any-invoice"] } },
          { write: 2, is: { basis: ["org-unit/test-sales-north", "org-unit/test-support"] } },
          { write: 3, is: { basis: ["decision-record/how-knowledge-is-governed", "org-unit/test-sales-north", "org-unit/test-support"] } },
        ],
      },
      { when: "every unit is run as a team", reads: { "org-unit": { team: "test-sales-team" } }, leaves: [{ write: 1, not_written: true }] },
      {
        when: "somebody sits in every seat for looking after pages", reads: { "org-unit": { posts: [{ id: "pages", role: "keeps the sales notes", person: "test-operations" }] } },
        leaves: [{ write: 2, not_written: true }],
      },
      {
        when: "the one who decided heads every unit", reads: { "org-unit": { head: { person: "test-founder" } } },
        leaves: [
          { write: 2, is: { about: "Test value: support has one seat for looking after pages, held by test support lead. The same seat in sales is empty. The founder heads both units, and both report to the company." } },
          { write: 3, not_written: true },
        ],
      },
    ],
    left: [{ contents: [1, 2], why: "They wait for the type job-description, with one record for each role and what it answers for. The function that looks after people owns it, and it is not built." }],
  },
  "13.5.1.3": {
    leaves: "One decision says how keeping knowledge is paid for, and a line in the budget or a look at how others pay is asked for when the choice needs one.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on how the work of keeping knowledge is paid for",
        fields: {
          id: { set: "how-keeping-knowledge-is-paid-for" },
          question: { set: "How do we pay for looking after what we know?" },
          candidates: { written: ["decision-record.answer", "spend-register.purpose", "spend-register.amount", "spend-register.cadence", "research-synthesis.findings"], saying: "each way to pay for it, what it costs a month in money and hours, and why it is in the running, with the one that costs no more money first" },
          answer: { asked: "Which way of paying do you choose?" },
          reasons: { asked: "What made it better than the others: fairer, steadier or cheaper to run?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-keeping-knowledge-is-paid-for", question: "How do we pay for looking after what we know?",
          candidates: [
            { id: "own-hours", label: "Two hours a week from each of us", why: "Test value: most small businesses do it with their own hours and one tool, and nothing is paid beyond the 25 dollars a month of today", proposed_by: { kind: "agent", id: "capabilities-agent" } },
            { id: "small-line", label: "One line in the budget for a better tool, and one hour a week each", why: "Test value: about 40 dollars a month in place of 25, and pages are quicker to find", proposed_by: { kind: "agent", id: "capabilities-agent" } },
          ],
          answer: "small-line", reasons: [{ claim: "Test value: we lose more than two hours a week looking for old answers", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [5, 8],
      },
      asks({
        from: "13.5.1.3", wants: ResearchSynthesis, subject: "how-others-pay-for-keeping-knowledge", closes: [3], drawn: ["decision-record.answer", "spend-register.purpose"], basis: ["decision-record/how-knowledge-is-governed", "spend-register/test-notes-tool"],
        only_when: "no research on record says that it informs this choice", due: { in_order: false, by: "rule" },
        saying: "how businesses of the same size pay for the same work, with where each finding comes from",
        about: "Test value: how do businesses of three to ten people pay for keeping their notes and guides? Out of working hours, a tool, or a person?",
      }),
      asks({
        from: "13.5.1.3", wants: Budget, subject: "keeping-what-we-know", closes: [1, 6], drawn: ["spend-register.amount", "spend-register.cadence", "budget.lines"], basis: ["spend-register/test-notes-tool", "budget/test-2026-base"],
        only_when: "no budget on record has a line in the category knowledge", due: { in_order: true, by: "rule" },
        saying: "what the money keeps running and why it is asked for, what each way of paying would cost each month and bring in if anything, and that the line is only added for the way chosen",
        about: "Test value: 40 dollars a month from February, in place of 25, for the one tool that holds our pages, because we lose hours looking for old answers. The budget has 120 dollars for software in February and no line for this. It brings in nothing. The other way costs no more than today.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "how knowledge is to be looked after, which is what the money is for", needed: true,
        missing: { wait: "It opens once 13.5.1.1 has settled how knowledge is looked after." },
        good: {
          id: "how-knowledge-is-governed", question: "How do we look after what we know?", answer: "Everyone writes down their own answers and one person reads them again", decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        poor: { when: "the question is still open", like: { status: "open" }, then: { wait: "Nothing can be priced before the way is chosen." } },
        changed: { propose_again: "The ways to pay are priced again for the new way of working." },
        taken_back: { mark: "The decision and the budget request are marked, because what they pay for no longer stands." },
      },
      {
        record: SpendRegister, for: "what is paid for this work today", needed: false,
        missing: { go_on: "The result says no money goes to it today, and that hours given to it are not counted anywhere.", leaves: [
          { write: 0, is: { candidates: [
            { id: "own-hours", label: "Two hours a week from each of us", why: "Test value: most small businesses do it with their own hours and one tool, and no money is paid, as today", proposed_by: { kind: "agent", id: "capabilities-agent" } },
            { id: "small-line", label: "One line in the budget for a better tool, and one hour a week each", why: "Test value: about 40 dollars a month, where nothing is paid today, and pages are quicker to find", proposed_by: { kind: "agent", id: "capabilities-agent" } },
          ] } },
          { write: 2, is: { about: "Test value: 40 dollars a month from February, for the one tool that holds our pages, because we lose hours looking for old answers. The budget has 120 dollars for software in February and no line for this. It brings in nothing. The other way costs no more than today.", basis: ["budget/test-2026-base"] } },
        ] },
        good: { id: "test-notes-tool", vendor: "Test vendor", purpose: "Holds our notes", amount: 25, currency: "USD", cadence: "monthly", account: "test-bank", function: "capabilities", status: "active" },
        poor: { when: "it has been cancelled", like: { status: "cancelled" }, then: { go_on: "It is not counted as a cost of today.", leaves: [
          { write: 0, is: { candidates: [
            { id: "own-hours", label: "Two hours a week from each of us", why: "Test value: most small businesses do it with their own hours and one tool, and no money is paid, as today", proposed_by: { kind: "agent", id: "capabilities-agent" } },
            { id: "small-line", label: "One line in the budget for a better tool, and one hour a week each", why: "Test value: about 40 dollars a month, where nothing is paid today, and pages are quicker to find", proposed_by: { kind: "agent", id: "capabilities-agent" } },
          ] } },
          { write: 2, is: { about: "Test value: 40 dollars a month from February, for the one tool that holds our pages, because we lose hours looking for old answers. The budget has 120 dollars for software in February and no line for this. It brings in nothing. The other way costs no more than today.", basis: ["budget/test-2026-base"] } },
        ] } },
        changed: { propose_again: "When the price changes, the ways to pay are set side by side again." },
        taken_back: { go_on: "The cost of today is worked out from the lines that are left." },
      },
      {
        record: Budget, for: "whether there is room for a new line", needed: false,
        missing: { go_on: "The result says there is no budget yet, so the way that costs no more money is shown first, as it always is.", leaves: [
          { write: 2, is: { about: "Test value: 40 dollars a month from February, in place of 25, for the one tool that holds our pages, because we lose hours looking for old answers. There is no budget yet. It brings in nothing. The other way costs no more than today.", basis: ["spend-register/test-notes-tool"] } },
        ] },
        good: { id: "test-2026-base", title: "Test budget for 2026", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 9000, as_of: "2026-01-01", source: "money/test-bank" }, lines: [{ category: "software", period: "2026-02", kind: "spend", amount: 120, source: "assumption: the tools we have" }] },
        poor: { when: "it plans the bad case and not the one worked to", like: { scenario: "downside" }, then: { go_on: "Its figures are given as what the business could still bear if things go badly.", leaves: [
          { write: 2, is: { about: "Test value: 40 dollars a month from February, in place of 25, for the one tool that holds our pages, because we lose hours looking for old answers. If things go badly, the business could still bear 120 dollars for software in February, and there is no line for this. It brings in nothing. The other way costs no more than today." } },
        ] } },
        changed: { mark: "When the budget has less room than the chosen way costs, the decision is marked." },
        taken_back: { go_on: "The decision stands, and the request waits for the next budget." },
      },
      {
        record: ResearchSynthesis, for: "how others pay, once somebody has looked", needed: false,
        missing: { go_on: "The ways to pay come from the business alone, and the result says nobody has looked at how others do it.", leaves: [
          { write: 0, is: { candidates: [
            { id: "own-hours", label: "Two hours a week from each of us", why: "Test value: nothing is paid beyond the 25 dollars a month of today", proposed_by: { kind: "agent", id: "capabilities-agent" } },
            { id: "small-line", label: "One line in the budget for a better tool, and one hour a week each", why: "Test value: about 40 dollars a month in place of 25, and pages are quicker to find", proposed_by: { kind: "agent", id: "capabilities-agent" } },
          ] } },
          { write: 1, is: {} },
        ] },
        good: { id: "test-how-others-pay", question: "How do small businesses pay for keeping their notes?", findings: [{ id: "hours", statement: "Test value: most use working hours and one tool", confidence: "moderate" }], conclusion: "Test value", informs: ["how-keeping-knowledge-is-paid-for"], status: "approved" },
        poor: { when: "nobody has approved it", like: { status: "draft" }, then: { go_on: "Its findings are shown as not yet checked.", leaves: [
          { write: 0, is: { candidates: [
            { id: "own-hours", label: "Two hours a week from each of us", why: "Test value: a study nobody has checked yet says most use their own hours and one tool. Here nothing is paid beyond the 25 dollars a month of today", proposed_by: { kind: "agent", id: "capabilities-agent" } },
            { id: "small-line", label: "One line in the budget for a better tool, and one hour a week each", why: "Test value: about 40 dollars a month in place of 25, and pages are quicker to find", proposed_by: { kind: "agent", id: "capabilities-agent" } },
          ] } },
        ] } },
        changed: { mark: "A new finding marks the decision when it shows a way nobody had thought of." },
        taken_back: { mark: "Any way of paying that rested on it alone is marked." },
      },
    ],
    tries: [
      {
        when: "the cost of today and the budget have other ids", reads: { "spend-register": { id: "test-page-tool" }, budget: { id: "test-2026-plan" } },
        leaves: [{ write: 2, is: { basis: ["spend-register/test-page-tool", "budget/test-2026-plan"] } }],
      },
      {
        when: "the budget already has a line for knowledge",
        reads: { budget: { lines: [{ category: "knowledge", period: "2026-02", kind: "spend", amount: 40, source: "assumption: one tool for our pages" }] } },
        leaves: [{ write: 2, not_written: true }],
      },
      {
        when: "nothing is paid today and nobody has looked at how others pay", reads: { "spend-register": null, "research-synthesis": null },
        leaves: [
          { write: 0, is: { candidates: [
            { id: "own-hours", label: "Two hours a week from each of us", why: "Test value: no money is paid, as today", proposed_by: { kind: "agent", id: "capabilities-agent" } },
            { id: "small-line", label: "One line in the budget for a better tool, and one hour a week each", why: "Test value: about 40 dollars a month, where nothing is paid today, and pages are quicker to find", proposed_by: { kind: "agent", id: "capabilities-agent" } },
          ] } },
          { write: 1, is: { basis: ["decision-record/how-knowledge-is-governed"] } },
          { write: 2, is: { about: "Test value: 40 dollars a month from February, for the one tool that holds our pages, because we lose hours looking for old answers. The budget has 120 dollars for software in February and no line for this. It brings in nothing. The other way costs no more than today.", basis: ["budget/test-2026-base"] } },
        ],
      },
    ],
    left: [
      { contents: [2], why: "Finance already keeps each payment. This activity reads it and does not write it again." },
      { contents: [4, 7], why: "The decision has no field for the tests each way must meet, and the budget has none for who pays a line and how a share is worked out." },
    ],
  },
  "13.5.1.4": {
    leaves: "Each main initiative that waits on something the business does not know has one proposed piece of knowledge work that says what it will hand over, and a large one has a measure that shows whether it helped.",
    writes: [
      {
        record: Project, act: "create", one: "one proposed piece of knowledge work for each initiative that lacks something it must know",
        fields: {
          id: { computed: ["strategic-initiative.id"], by: "the initiative, with the words knowledge-for before it" },
          name: { written: ["strategic-initiative.name"], saying: "what will be found out or written down" },
          purpose: { written: ["strategic-initiative.why", "goal.statement"], saying: "what the initiative can do once it knows this" },
          sponsor: { asked: "Who answers for whether this was worth doing?" },
          serves: { copied: "strategic-initiative.serves" },
          dependencies: { asked: "What does this initiative need to know that nobody here has written down, and what happens to it without that?" },
          deliverables: { written: ["strategic-initiative.milestones", "knowledge-article.title"], saying: "the pages or answers it will hand over, leaving out what is already written" },
          status: { set: "proposed" },
        },
        example: {
          id: "knowledge-for-test-second-city", name: "Test value: write down how we open in a new place", purpose: "Test value: the second city can open without the founder there every day, and its clients stay a year", sponsor: "test-founder",
          serves: ["test-first-ten-clients"],
          dependencies: [{ on: "test-second-city", side: "holds-up", needs: "Test value: how the first place was set up, step by step", effect: "The opening waits for the founder to be free", severity: "high" }],
          deliverables: ["The steps that the page on the first shop leaves out", "The three mistakes made the first time"], status: "proposed",
        },
        closes: [3, 5, 6],
      },
      {
        record: Metric, act: "create", one: "one measure for each piece of knowledge work, read on the initiative and not on the pages",
        only_when: "a person says the piece of knowledge work is large enough to be measured", due: { in_order: true, by: "person" },
        fields: {
          id: { computed: ["strategic-initiative.id"], by: "the initiative, with the words knowledge-helped before it" },
          name: { written: ["strategic-initiative.name"], saying: "that it shows whether knowledge helped, and which initiative" },
          information_need: { written: ["strategic-initiative.name", "strategic-initiative.why"], saying: "whether having the knowledge helped this initiative" },
          kind: { set: "base" }, entity: { copied: "strategic-initiative.id" },
          attribute: { asked: "What would you see less of, or more of, if the knowledge helped?" },
          unit: { asked: "What do you count it in?" },
          target: { asked: "What figure would tell you it was worth doing?" },
          goal: { computed: ["strategic-initiative.serves"], by: "the first goal the initiative serves" },
        },
        example: {
          id: "knowledge-helped-test-second-city", name: "Whether knowledge helped us open in a second city", information_need: "Test value: did the written steps let the second city open without the founder?", kind: "base",
          entity: "test-second-city", attribute: "calls asking how something is done", unit: "calls a week", target: { value: 2, direction: "down" }, goal: "test-first-ten-clients",
        },
        closes: [7],
      },
    ],
    reads: [
      {
        record: StrategicInitiative, for: "what the business is about to do, for which goals, and by when", needed: true,
        missing: { wait: "With no initiative there is nothing for the knowledge to help. It opens once one is proposed." },
        good: { id: "test-second-city", name: "Open in a second city", why: "Test value: more clients than one city has", serves: ["test-first-ten-clients"], owner: "test-founder", status: "active", milestones: [{ name: "The first client there is served", due: "2026-06-30" }] },
        poor: { when: "it has been dropped", like: { status: "dropped" }, then: { wait: "Nothing is learned for work nobody will do. It opens once an initiative is proposed or active." } },
        changed: { mark: "When its reason or a date changes, the knowledge work is marked: it may now be needed sooner, or not at all." },
        taken_back: { mark: "The project and its measure are marked, because nobody is left who needs the answer." },
      },
      {
        record: Goal, for: "the end the initiative and the knowledge work both serve", needed: false,
        missing: { go_on: "The purpose is written from the initiative alone, and the result says its goal could not be read.", leaves: [{ write: 0, is: { purpose: "Test value: the second city can open without the founder there every day" } }] },
        good: { id: "test-first-ten-clients", statement: "Test value: ten clients who stay a year", kind: "venture", status: "active" },
        poor: { when: "it has been dropped", like: { status: "dropped" }, then: { go_on: "The purpose is written from the initiative alone, and the result says the initiative serves a goal nobody holds any longer.", leaves: [{ write: 0, is: { purpose: "Test value: the second city can open without the founder there every day" } }] } },
        changed: { mark: "The purpose is marked, because it was worded from the old goal." },
        taken_back: { mark: "The project is marked when this was the only goal it served." },
      },
      {
        record: KnowledgeArticle, for: "what is already written down that the initiative could use", needed: false,
        missing: { go_on: "Everything the initiative needs to know is counted as not written yet.", leaves: [{ write: 0, is: { deliverables: ["All the steps for opening, from the first day", "The three mistakes made the first time"] } }] },
        good: { id: "test-open-the-first-shop", title: "Test: how we opened the first shop", issue: "Test value", resolution: "Test value", review_due: "2026-06-30", status: "approved" },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { go_on: "It does not count as known. The project may start from it.", leaves: [{ write: 0, is: { deliverables: ["All the steps for opening, begun from the old page on the first shop", "The three mistakes made the first time"] } }] } },
        changed: { mark: "When a page comes to answer the need, the project is marked as perhaps not needed." },
        taken_back: { mark: "What it answered is missing again, so the project is marked as too small." },
      },
    ],
    tries: [
      {
        when: "it is another initiative, which serves two goals", reads: { "strategic-initiative": { id: "test-open-again", serves: ["test-more-cities", "test-first-ten-clients"] } },
        leaves: [
          {
            write: 0, is: {
              id: "knowledge-for-test-open-again", serves: ["test-more-cities", "test-first-ten-clients"],
              dependencies: [{ on: "test-open-again", side: "holds-up", needs: "Test value: how the first place was set up, step by step", effect: "The opening waits for the founder to be free", severity: "high" }],
            },
          },
          { write: 1, is: { id: "knowledge-helped-test-open-again", entity: "test-open-again", goal: "test-more-cities" } },
        ],
      },
    ],
    left: [
      { contents: [1], why: "The initiative already holds its name, its reason and its owner. This activity reads them, and the project points back to it." },
      { contents: [2], why: "An initiative has no field for the function that carries it." },
      { contents: [4], why: "A shared goal is found by setting the goals of the project beside those of the initiative, whenever it is shown." },
    ],
  },
  "13.5.1.5": {
    leaves: "One draft process says how an answer is caught while the work is done and used again, a method that needs explaining has an article, and one measure shows whether the answers get used.",
    writes: [
      {
        record: Process, act: "create", one: "the one process for keeping an answer and using it again. 13.5.3.1 changes this one when a new way is chosen, and makes no second",
        fields: {
          id: { set: "answers-caught-and-reused" }, name: { set: "Catch an answer and use it again" },
          purpose: { written: ["decision-record.answer"], saying: "that nobody works out the same thing twice" },
          trigger: { written: ["support-case.repeat_of", "postmortem.lessons"], saying: "the moment an answer is worth keeping, such as the second time it is asked" },
          owner: { asked: "Who makes sure answers are caught and read again?" },
          steps: { written: ["decision-record.answer", "support-case.channel", "postmortem.lessons", "configuration-item.name", "knowledge-article.title"], saying: "from noticing the question, through writing, trying out and sharing the answer, to using it, with who does each step, the tool it uses, and one step where somebody else tries the answer before it is shared" },
          status: { set: "draft" },
        },
        example: {
          id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value: nobody works out the same thing twice", trigger: "The same question comes a second time, or a piece of work ends and has taught us something", owner: "test-founder",
          steps: [
            { id: "look", do: "Look for a page before answering, laid out like the one on the first invoice", by: "whoever is asked", uses: ["test-shared-notes"] },
            { id: "write", do: "Write the answer down while giving it, and each lesson when the work ends", by: "whoever answers", uses: ["test-shared-notes"] },
            { id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true, passes_when: "They got there without asking" },
            { id: "share", do: "Tell the others it is there", by: "test-operations" },
          ],
          status: "draft",
        },
        closes: [1, 2, 3, 6],
      },
      {
        record: KnowledgeArticle, act: "create", one: "one article for each method of getting an answer out of somebody's head",
        only_when: "a person names a method that nobody could use from the steps alone, and that no article explains yet", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "that it is a way of getting an answer, and the day" },
          title: { asked: "Which way of getting an answer out of somebody's head needs explaining, such as a talk after the work or an interview with the one who knows?" },
          issue: { written: ["postmortem.summary", "support-case.summary", "knowledge-article.title"], saying: "the kind of answer that is lost without this method, and that no article explains yet" },
          environment: { asked: "When would you use this method, and when would another one suit better?" },
          resolution: { asked: "How would you do it here, step by step?" },
          status: { set: "draft" },
        },
        example: {
          id: "way-of-getting-an-answer-2026-01-02", title: "Test value: a talk after the work", issue: "The same question is worked out again each time it comes, and what went wrong last time is forgotten",
          environment: "Work that several of us did together. For what one person knows alone, an interview is better.",
          resolution: "Within three days, ask four questions. What did we expect? What happened? Why? What will we do next time? Write the answers on one page.", status: "draft",
        },
        closes: [4],
      },
      {
        record: Metric, act: "create", one: "the one measure of whether kept answers are used. 13.5.4.2 adds who looks at it and how often, and makes no second",
        fields: {
          id: { set: "answers-used-again" }, name: { set: "Answers used again" }, information_need: { set: "Do the answers we write down get used?" },
          kind: { set: "derived" }, entity: { set: "answers-caught-and-reused" }, attribute: { set: "articles used since the last reading" }, unit: { set: "percent" },
          measurement_function: { set: "approved articles whose reuse_count has grown since the last reading, over all approved articles" },
          sources: { set: "capabilities/knowledge-articles" },
          target: { asked: "Out of ten pages you keep, how many should be used between one look and the next?" },
          frequency: { asked: "How often do you want to look at this?" }, owner: { asked: "Who answers for it?" },
        },
        example: {
          id: "answers-used-again", name: "Answers used again", information_need: "Do the answers we write down get used?", kind: "derived", entity: "answers-caught-and-reused", attribute: "articles used since the last reading", unit: "percent",
          measurement_function: "approved articles whose reuse_count has grown since the last reading, over all approved articles", sources: ["capabilities/knowledge-articles"], target: { value: 60, direction: "up" }, frequency: "quarterly", owner: "test-founder",
        },
        closes: [7],
      },
      asks({
        from: "13.5.1.5", wants: Policy, subject: "what-every-kept-answer-holds", closes: [5], drawn: ["decision-record.answer", "support-case.summary", "knowledge-article.owner", "knowledge-article.keywords", "knowledge-article.review_due"],
        basis: ["decision-record/how-knowledge-is-governed", "support-case/test-case-2", "knowledge-article/test-send-the-first-invoice"],
        only_when: "no article on record names all three: its owner, the words it is searched by, and the day it is read again", due: { in_order: true, by: "rule" },
        saying: "what every kept answer must contain, the words it is labelled with, and when it is read again or retired",
        about: "Test value: every page says who it is for, the steps and its owner. It carries three words people would search for, such as address. It is read again after a year, or retired.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "how the business chose to look after what it knows, which the steps carry out", needed: true,
        missing: { wait: "It opens once 13.5.1.1 has settled how knowledge is looked after." },
        good: {
          id: "how-knowledge-is-governed", question: "How do we look after what we know?", answer: "Everyone writes down their own answers and one person reads them again", decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        poor: { when: "the question is still open", like: { status: "open" }, then: { wait: "The steps would have to guess who writes and who checks." } },
        changed: { propose_again: "The steps are written again to fit, and offered as a new draft." },
        taken_back: { mark: "The process is marked, because it carries out a choice that no longer stands." },
      },
      {
        record: KnowledgeArticle, for: "what is written down already, so that the steps start from it and no method is explained twice", needed: false,
        missing: { go_on: "A new business has none. The first step is then to write, and the result says no article was there to look at.", leaves: [
          { write: 0, is: { steps: [
            { id: "write", do: "Write the answer down while giving it, and each lesson when the work ends", by: "whoever answers", uses: ["test-shared-notes"] },
            { id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true, passes_when: "They got there without asking" },
            { id: "share", do: "Tell the others it is there", by: "test-operations" },
          ] } },
          { write: 3, is: { basis: ["decision-record/how-knowledge-is-governed", "support-case/test-case-2"] } },
        ] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", status: "approved" },
        poor: { when: "it is still a draft", like: { status: "draft" }, then: { go_on: "It shows that somebody has begun to write, and it is not pointed to as an answer.", leaves: [
          { write: 0, is: { steps: [
            { id: "look", do: "Look for a page before answering", by: "whoever is asked", uses: ["test-shared-notes"] },
            { id: "write", do: "Write the answer down while giving it, and each lesson when the work ends", by: "whoever answers", uses: ["test-shared-notes"] },
            { id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true, passes_when: "They got there without asking" },
            { id: "share", do: "Tell the others it is there", by: "test-operations" },
          ] } },
        ] } },
        changed: { go_on: "The process says how any answer is kept, and a new wording of one does not alter it." },
        taken_back: { propose_again: "When it was the article that explained a method, a new one is proposed. Any other article leaves the process as it is." },
      },
      {
        record: SupportCase, for: "questions that come back, which show where an answer was not kept", needed: false,
        missing: { go_on: "Before the first client there are none. The start of the process is written from work inside the business.", leaves: [
          { write: 0, is: { trigger: "A piece of work ends and has taught us something" } },
          { write: 1, is: { issue: "What went wrong last time is forgotten by the next time" } },
          { write: 3, is: { about: "Test value: every page says who it is for, the steps and its owner. It carries three words people would search for. It is read again after a year, or retired.", basis: ["decision-record/how-knowledge-is-governed", "knowledge-article/test-send-the-first-invoice"] } },
        ] },
        good: { id: "test-case-2", opened: "2025-12-10T09:00:00Z", channel: "email", kind: "question", summary: "How do I change my address?", status: "resolved", repeat_of: "test-case-1" },
        poor: { when: "it is not answered yet", like: { status: "open" }, then: { go_on: "It has no answer to keep yet, so it is left out.", leaves: [
          { write: 0, is: { trigger: "A piece of work ends and has taught us something" } },
          { write: 1, is: { issue: "What went wrong last time is forgotten by the next time" } },
          { write: 3, is: { about: "Test value: every page says who it is for, the steps and its owner. It carries three words people would search for. It is read again after a year, or retired.", basis: ["decision-record/how-knowledge-is-governed", "knowledge-article/test-send-the-first-invoice"] } },
        ] } },
        changed: { go_on: "The process is about how answers are kept, and one case does not alter it." },
        taken_back: { go_on: "The process does not rest on any one case." },
      },
      {
        record: Postmortem, for: "lessons from work done, which the process must also catch", needed: false,
        missing: { go_on: "The steps start from questions alone, and the result says no work has been looked back on.", leaves: [
          { write: 0, is: { trigger: "The same question comes a second time", steps: [
            { id: "look", do: "Look for a page before answering, laid out like the one on the first invoice", by: "whoever is asked", uses: ["test-shared-notes"] },
            { id: "write", do: "Write the answer down while giving it", by: "whoever answers", uses: ["test-shared-notes"] },
            { id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true, passes_when: "They got there without asking" },
            { id: "share", do: "Tell the others it is there", by: "test-operations" },
          ] } },
          { write: 1, is: { issue: "The same question is worked out again each time it comes" } },
        ] },
        good: { id: "test-lost-forms", title: "Test lost forms", date: "2025-11-10", trigger: "requested", summary: "Test value: two forms were lost", contributing_causes: ["Two forms were open at once"], actions: [], lessons: ["Keep one form open"], status: "reviewed" },
        poor: { when: "no person has read it yet", like: { status: "draft" }, then: { go_on: "It shows that lessons are written, and what it says is not relied on.", leaves: [
          { write: 0, is: { trigger: "The same question comes a second time", steps: [
            { id: "look", do: "Look for a page before answering, laid out like the one on the first invoice", by: "whoever is asked", uses: ["test-shared-notes"] },
            { id: "write", do: "Write the answer down while giving it", by: "whoever answers", uses: ["test-shared-notes"] },
            { id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true, passes_when: "They got there without asking" },
            { id: "share", do: "Tell the others it is there", by: "test-operations" },
          ] } },
          { write: 1, is: { issue: "The same question is worked out again each time it comes" } },
        ] } },
        changed: { go_on: "What one lesson says does not alter how lessons are caught." },
        taken_back: { go_on: "The process does not rest on any one look back." },
      },
      {
        record: ConfigurationItem, for: "the tools already in use, so the steps name real ones", needed: false,
        missing: { go_on: "The steps say what the tool must do and name none.", leaves: [
          { write: 0, is: { steps: [
            { id: "look", do: "Look for a page before answering, laid out like the one on the first invoice, in a place everyone can search", by: "whoever is asked" },
            { id: "write", do: "Write the answer down while giving it, and each lesson when the work ends", by: "whoever answers" },
            { id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true, passes_when: "They got there without asking" },
            { id: "share", do: "Tell the others it is there", by: "test-operations" },
          ] } },
        ] },
        good: { id: "test-shared-notes", name: "Test shared notes", kind: "application", owner: "test-operations", status: "active" },
        poor: { when: "it is no longer in use", like: { status: "retired" }, then: { go_on: "The steps do not name it.", leaves: [
          { write: 0, is: { steps: [
            { id: "look", do: "Look for a page before answering, laid out like the one on the first invoice, in a place everyone can search", by: "whoever is asked" },
            { id: "write", do: "Write the answer down while giving it, and each lesson when the work ends", by: "whoever answers" },
            { id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true, passes_when: "They got there without asking" },
            { id: "share", do: "Tell the others it is there", by: "test-operations" },
          ] } },
        ] } },
        changed: { go_on: "A new version of the same tool does not alter who does what." },
        taken_back: { mark: "Each step that uses it is marked, because the tool is gone." },
      },
    ],
    tries: [
      {
        when: "the question and the article have other ids", reads: { "support-case": { id: "test-case-9" }, "knowledge-article": { id: "test-send-any-invoice" } },
        leaves: [{ write: 3, is: { basis: ["decision-record/how-knowledge-is-governed", "support-case/test-case-9", "knowledge-article/test-send-any-invoice"] } }],
      },
      {
        when: "an article shows its owner, its search words and its date", reads: { "knowledge-article": { keywords: ["invoice"], review_due: "2026-06-30" } },
        leaves: [{ write: 3, not_written: true }],
      },
    ],
    left: [],
  },
  "13.5.1.6": {
    leaves: "One proposed project says who sets up the one place for what the business knows and by when, and whatever the tools in use cannot do is asked of the function that runs the systems.",
    writes: [
      {
        record: Project, act: "create", one: "the one project that brings in the way of keeping knowledge. It starts here with the place. 13.5.1.8 adds how people move to it and 13.5.3.3 how a new way is tried, and neither makes a second",
        fields: {
          id: { set: "keep-what-we-know" }, name: { set: "Bring in one way of keeping what we know" },
          purpose: { written: ["decision-record.answer", "process.purpose"], saying: "what people can do once it is there" },
          kind: { set: "process" },
          sponsor: { asked: "Who answers for whether this was worth the money and the time?" }, manager: { asked: "Who sets up the place?" },
          milestones: { asked: "By when must the first page be in it, and by when everything worth keeping?" },
          ends: { asked: "By what day must everyone be using it?" },
          assumes: { asked: "What do you take for granted, such as everyone being taught in time?" },
          status: { set: "proposed" },
        },
        example: {
          id: "keep-what-we-know", name: "Bring in one way of keeping what we know", purpose: "Test value: any of us finds an answer in a minute", kind: "process", sponsor: "test-founder", manager: "test-operations",
          milestones: [{ id: "first-page", name: "The first page is in it", due: "2026-01-31" }, { id: "old-pages", name: "What is worth keeping has been copied in", due: "2026-02-13" }], ends: "2026-03-02",
          assumes: ["Test value: each of us is taught before February"], status: "proposed",
        },
        closes: [6, 8],
      },
      asks({
        from: "13.5.1.6", wants: ConfigurationItem, subject: "places-where-knowledge-is-kept", closes: [2], drawn: ["process.steps", "configuration-item.name", "configuration-item.depends_on"], basis: ["process/answers-caught-and-reused", "configuration-item/test-shared-notes"],
        only_when: "a person says that knowledge is kept in a place that is not on the list of systems, or that one on it is to be joined up or closed", due: { in_order: true, by: "person" },
        asked: "Where is knowledge kept today, in places on this list and places that are not, and is each one to be kept, joined to another or replaced?",
        saying: "each place where knowledge is kept today, including the ones nobody has listed, and whether it is to be kept, joined to another or replaced",
        about: "Test value: list the shared notes, the old chat and the folder of files. Keep the notes. Copy what matters out of the chat. Close the folder.",
      }),
      asks({
        from: "13.5.1.6", wants: Requirement, subject: "system-that-holds-what-we-know", closes: [3, 4], drawn: ["process.steps", "goal.id", "goal.statement", "obligation.title", "obligation.basis"], basis: ["process/answers-caught-and-reused", "goal/test-first-ten-clients", "obligation/test-privacy-requests"],
        only_when: "a step of the process does not name an active system under what it uses, or a duty on record applies to the business", due: { in_order: true, by: "rule" },
        saying: "what the system must do for each step of the process, one requirement each, and apart from those the duties on security, privacy and keeping records it must meet",
        about: "Test value: anyone finds a page by the words a client would use. Old versions can be brought back. Only people of the business can sign in. Client details can be removed when a client asks. It serves the goal of ten clients who stay a year.",
      }),
      asks({
        from: "13.5.1.6", wants: Service, subject: "help-with-the-place-for-knowledge", closes: [5], drawn: ["process.steps", "process.owner"], basis: ["process/answers-caught-and-reused"],
        only_when: "a step of the process falls to somebody other than the owner of the process", due: { in_order: true, by: "rule" },
        saying: "who will use it, and where they turn when they are stuck",
        about: "Test value: whoever is asked and whoever answers use it. When they are stuck they turn to the founder, who owns the process.",
      }),
      asks({
        from: "13.5.1.6", wants: Requisition, subject: "system-that-holds-what-we-know", closes: [7], drawn: ["decision-record.answer", "configuration-item.name", "process.steps"], basis: ["decision-record/how-knowledge-is-governed", "configuration-item/test-shared-notes", "process/answers-caught-and-reused"],
        only_when: "a person says that no system already paid for will do", due: { in_order: true, by: "person" },
        asked: "What may it cost at most, which budget pays, by what day is it needed, and what can the systems you already pay for not do?",
        saying: "what it may cost at most, which budget pays, the day it is needed, and what the systems already paid for cannot do",
        about: "Test value: up to 40 dollars a month from the software budget, needed by January 31. The shared notes we pay for cannot be searched by a client's words.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "how knowledge is to be looked after, which the system serves", needed: true,
        missing: { wait: "It opens once 13.5.1.1 has settled how knowledge is looked after." },
        good: {
          id: "how-knowledge-is-governed", question: "How do we look after what we know?", answer: "Everyone writes down their own answers and one person reads them again", decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        poor: { when: "the question is still open", like: { status: "open" }, then: { wait: "A system bought before the way is chosen would choose it for you." } },
        changed: { propose_again: "What the system must do is worked out again, before more is bought." },
        taken_back: { mark: "The project and the open requests are marked, so nothing is bought for a choice that no longer stands." },
      },
      {
        record: Process, for: "the steps people will take, which say what the system must do", needed: true,
        missing: { wait: "It opens once 13.5.1.5 has written how answers are caught and used." },
        good: {
          id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value", trigger: "The same question comes a second time", owner: "test-founder", status: "active",
          steps: [{ id: "look", do: "Look for a page before answering", by: "whoever is asked" }, { id: "write", do: "Write the answer down", by: "whoever answers" }],
        },
        poor: { when: "it names no steps", like: { steps: [] }, then: { ask: "What do you do today, from the moment a question comes to the moment the answer is kept?" } },
        changed: { propose_again: "A new step may need something the system does not do, so the requirements are worked out again." },
        taken_back: { mark: "The project is marked, because the work the system was for is gone." },
      },
      {
        record: Goal, for: "the goal each requirement serves, since a requirement must name one", needed: false,
        missing: { go_on: "The request says no goal was found, and its owner has to name one before a requirement is written.", leaves: [{ write: 2, is: { about: "Test value: anyone finds a page by the words a client would use. Old versions can be brought back. Only people of the business can sign in. Client details can be removed when a client asks. No goal was found, so name one first.", basis: ["process/answers-caught-and-reused", "obligation/test-privacy-requests"] } }] },
        good: { id: "test-first-ten-clients", statement: "Test value: ten clients who stay a year", kind: "venture", status: "active" },
        poor: { when: "it has been dropped", like: { status: "dropped" }, then: { go_on: "The same as when there is none.", leaves: [{ write: 2, is: { about: "Test value: anyone finds a page by the words a client would use. Old versions can be brought back. Only people of the business can sign in. Client details can be removed when a client asks. No goal was found, so name one first.", basis: ["process/answers-caught-and-reused", "obligation/test-privacy-requests"] } }] } },
        changed: { go_on: "What the system must do follows from the steps, and a reworded goal does not alter them." },
        taken_back: { mark: "The request for requirements is marked, because the goal it names is gone." },
      },
      {
        record: ConfigurationItem, for: "the systems already in use", needed: false,
        missing: { go_on: "The person is told that no system is on the list, and the request asks for the list to be made.", leaves: [
          { write: 1, is: { about: "Test value: nothing is listed yet. List the shared notes, the old chat and the folder of files. Keep the notes and close the rest.", basis: ["process/answers-caught-and-reused"] } },
          { write: 4, is: { about: "Test value: up to 40 dollars a month from the software budget, needed by January 31. No system we pay for is on the list.", basis: ["decision-record/how-knowledge-is-governed", "process/answers-caught-and-reused"] } },
        ] },
        good: { id: "test-shared-notes", name: "Test shared notes", kind: "application", owner: "test-operations", depends_on: ["test-sign-in"], status: "active" },
        poor: { when: "it is no longer in use", like: { status: "retired" }, then: { go_on: "It is not offered as a system to keep. The person is asked whether anything worth keeping is still inside it, and the request to buy does not rest on it.", leaves: [
          { write: 1, is: { about: "Test value: list the old chat and the folder of files. Copy what is worth keeping out of the old shared notes, which we no longer use." } },
          { write: 4, is: { about: "Test value: up to 40 dollars a month from the software budget, needed by January 31. We no longer use the shared notes, and pay for nothing else.", basis: ["decision-record/how-knowledge-is-governed", "process/answers-caught-and-reused"] } },
        ] } },
        changed: { mark: "When a system in use can now do more, the request to buy is marked as perhaps not needed." },
        taken_back: { mark: "What was to be kept is gone, so the project is marked." },
      },
      {
        record: Obligation, for: "the duties the law or a contract puts on what is kept", needed: false,
        missing: { go_on: "The request says no duty is on record and asks for that to be checked, not that there is none.", leaves: [{ write: 2, is: { about: "Test value: anyone finds a page by the words a client would use. Old versions can be brought back. Only people of the business can sign in. No duty is on record, so check which ones apply. It serves the goal of ten clients who stay a year.", basis: ["process/answers-caught-and-reused", "goal/test-first-ten-clients"] } }] },
        good: { id: "test-privacy-requests", title: "Test: answer a request to remove personal details", kind: "privacy-request", authority: "Test regulator", basis: "Test law", recurrence: "once", due_date: "2026-03-01", prep_days: 5, owner: "test-founder", status: "upcoming" },
        poor: { when: "it does not apply to this business", like: { status: "not-applicable" }, then: { go_on: "It is left out of what the system must meet.", leaves: [{ write: 2, is: { about: "Test value: anyone finds a page by the words a client would use. Old versions can be brought back. Only people of the business can sign in. It serves the goal of ten clients who stay a year.", basis: ["process/answers-caught-and-reused", "goal/test-first-ten-clients"] } }] } },
        changed: { propose_again: "The requirement that carries the duty is worded again and proposed." },
        taken_back: { mark: "The requirement that rested on it is marked as perhaps not needed." },
      },
    ],
    tries: [
      {
        when: "everything it rests on has another id",
        reads: { process: { id: "test-answers-kept" }, goal: { id: "test-steady-clients" }, "configuration-item": { id: "test-page-tool" }, obligation: { id: "test-remove-details" } },
        leaves: [
          { write: 1, is: { basis: ["process/test-answers-kept", "configuration-item/test-page-tool"] } },
          { write: 2, is: { basis: ["process/test-answers-kept", "goal/test-steady-clients", "obligation/test-remove-details"] } },
          { write: 3, is: { basis: ["process/test-answers-kept"] } },
          { write: 4, is: { basis: ["decision-record/how-knowledge-is-governed", "configuration-item/test-page-tool", "process/test-answers-kept"] } },
        ],
      },
      {
        when: "every step names a system in use, and no duty applies",
        reads: {
          process: { steps: [{ id: "look", do: "Look for a page before answering", by: "whoever is asked", uses: ["test-shared-notes"] }, { id: "write", do: "Write the answer down", by: "whoever answers", uses: ["test-shared-notes"] }] },
          obligation: { status: "not-applicable" },
        },
        leaves: [{ write: 2, not_written: true }],
      },
      {
        when: "the owner does every step in a system in use, and a duty applies",
        reads: { process: { steps: [{ id: "look", do: "Look for a page before answering", by: "test-founder", uses: ["test-shared-notes"] }, { id: "write", do: "Write the answer down", by: "test-founder", uses: ["test-shared-notes"] }] } },
        leaves: [{ write: 3, not_written: true }],
      },
    ],
    left: [{ contents: [1], why: "The need stands on an it-customer-need, which the function that runs the systems owns. This activity writes none." }],
  },
  "13.5.1.7": {
    leaves: "Everyone who has to learn the new way of keeping knowledge, which is all but the owner of the process, has an entry that says where they stand and what they must be able to do, and a plan to teach them is asked for when somebody cannot do their part yet.",
    writes: [
      {
        record: ProjectStakeholderRegister, act: "create", one: "one entry for each person on record who does not own the process, and one for all of them who share a role",
        fields: {
          id: { computed: ["people.people"], by: "the id of the person, or the role when several share it, with the word knowledge before it" },
          name: { computed: ["people.people"], by: "the person's name, or the role when several share it" },
          role: { computed: ["process.steps", "people.people"], by: "what is done in each step that names one of them, in the words of the process, or Looks answers up when no step does" },
          interest: { asked: "What does this person gain from it, and what does it cost them in their day?" },
          attitude: { asked: "What have they done lately that shows where they stand: do they lead it, back it, not mind, doubt it or block it?" },
          needs: { written: ["decision-record.answer", "process.steps", "people.people"], saying: "what they must know of the way that was chosen before the first day, and what they must be able to do on their own after it" },
          headcount: { computed: ["people.people"], by: "how many people the entry stands for" },
        },
        example: {
          id: "knowledge-test-operations", name: "Test Operations", role: "Follow the page once before it is shared", interest: "Test value: fewer interruptions, and an hour a week of reading",
          attitude: "supporter", needs: "Test value: knows where pages are kept. Can follow a page and say what is missing from it.", headcount: 1,
        },
        closes: [4, 5],
      },
      asks({
        from: "13.5.1.7", wants: TrainingPlan, subject: "keeping-knowledge", closes: [1, 2, 3, 7, 8], drawn: ["process.steps", "people.people", "decision-record.answer"], basis: ["process/answers-caught-and-reused", "people/people", "decision-record/how-knowledge-is-governed"],
        only_when: "a person says that somebody cannot yet do a step that falls to them", due: { in_order: true, by: "person" },
        asked: "Who cannot do their part yet, what must they learn and on which real task, by what day, with how many hours and how much money, who answers for it, and what will show that it worked?",
        saying: "what each person must learn, how and on which real task they practise it, by what day, the hours and money it may take, the one person who answers for it, and what is looked at before and after to see that it worked",
        about: "Test value: everyone but the founder learns to write a page others can follow. Each writes one about a real question by January 31, with the founder beside them. Two hours each and no money. The founder answers for it. Before and after, somebody else tries a page and we count what they had to ask.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "what was chosen, which is what people have to be told", needed: true,
        missing: { wait: "It opens once 13.5.1.1 has settled how knowledge is looked after." },
        good: {
          id: "how-knowledge-is-governed", question: "How do we look after what we know?", answer: "Everyone writes down their own answers and one person reads them again", decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        poor: { when: "the question is still open", like: { status: "open" }, then: { wait: "People should not be taught a way that may still change." } },
        changed: { propose_again: "What each person must know is written again, and the training is asked for again where it differs." },
        taken_back: { mark: "The entries and the request are marked, so nobody is taught a way that no longer stands." },
      },
      {
        record: Process, for: "the steps each person has to be able to do", needed: true,
        missing: { wait: "It opens once 13.5.1.5 has written how answers are caught and used." },
        good: {
          id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value", trigger: "The same question comes a second time", owner: "test-founder", status: "active",
          steps: [{ id: "write", do: "Write the answer down", by: "whoever answers" }, { id: "try", do: "Follow the page once before it is shared", by: "test-operations" }],
        },
        poor: { when: "it is still a draft", like: { status: "draft" }, then: { wait: "It opens once a person has approved the steps, so nobody learns them twice." } },
        changed: { propose_again: "Only the people whose steps changed need something new, and their entries are proposed again." },
        taken_back: { mark: "Every entry is marked, because there is nothing left to learn." },
      },
      {
        record: People, for: "who works here and what each can already do", needed: true,
        missing: { ask: "Who works in the business, and who of them will write or use the answers?" },
        good: { venture: "test-business", mode: "team", people: [{ id: "test-founder", name: "Test Founder", role: "founder", hours_per_week: 40 }, { id: "test-operations", name: "Test Operations", role: "operations", skills: ["writing guides"], hours_per_week: 30 }] },
        poor: { when: "it is not known whether one person carries the business or several share it", like: { mode: null }, then: { ask: "Do you run every part yourself, or do you share it out?" } },
        changed: { propose_again: "A person who joins gets an entry of their own. The entry of one who leaves is proposed for closing." },
        taken_back: { mark: "The entries of people no longer on record are marked." },
      },
    ],
    tries: [
      {
        when: "it is another person, and the process has another id",
        reads: {
          process: { id: "test-answers-kept", steps: [{ id: "write", do: "Write the answer down", by: "whoever answers" }, { id: "try", do: "Read the page aloud to somebody", by: "test-support" }] },
          people: { people: [{ id: "test-founder", name: "Test Founder", role: "founder", hours_per_week: 40 }, { id: "test-support", name: "Test Support", role: "support", hours_per_week: 30 }] },
        },
        leaves: [
          { write: 0, is: { id: "knowledge-test-support", name: "Test Support", role: "Read the page aloud to somebody" } },
          { write: 1, is: { basis: ["process/test-answers-kept", "people/people", "decision-record/how-knowledge-is-governed"] } },
        ],
      },
      {
        when: "two people share a role",
        reads: { people: { people: [{ id: "test-founder", name: "Test Founder", role: "founder", hours_per_week: 40 }, { id: "test-operations", name: "Test Operations", role: "operations", hours_per_week: 30 }, { id: "test-second-operations", name: "Test Second Operations", role: "operations", hours_per_week: 20 }] } },
        leaves: [{ write: 0, is: { id: "knowledge-operations", name: "operations", headcount: 2 } }],
      },
      {
        when: "no step names the person", reads: { process: { steps: [{ id: "write", do: "Write the answer down", by: "whoever answers" }] } },
        leaves: [{ write: 0, is: { role: "Looks answers up", needs: "Test value: knows where pages are kept. Can find a page by the words a client would use." } }],
      },
    ],
    left: [{ contents: [6], why: "It belongs in an employee-communication, which holds each message, its channel, who says it and the day, and no task of this activity writes one yet." }],
  },
  "13.5.1.8": {
    leaves: "One decision says how people are brought over to the new way of keeping knowledge, the one project gains the dates of the move, what it needs of each person it counts on is on their entry, and one change record says how knowledge is kept today, how it will be kept and what alters.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on how people are brought over. No content is held by it, but it is the approach this activity is named for, and the dates and training below follow from it",
        fields: {
          id: { set: "how-we-move-to-the-new-way" },
          question: { set: "How do we bring everyone over to the new way of keeping knowledge?" },
          options: { written: ["decision-record.answer", "project-stakeholder-register.attitude", "project-stakeholder-register.name"], saying: "each way of moving that fits how far people support it, such as all at once or one person first" },
          answer: { asked: "Which way of moving do you choose?" },
          reasons: { asked: "Why would this one still hold a month after the first day?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-we-move-to-the-new-way", question: "How do we bring everyone over to the new way of keeping knowledge?", options: ["One of us starts, and the others join after two weeks", "All of us start on the same day"],
          answer: "One of us starts, and the others join after two weeks", reasons: [{ claim: "Test value: the one who backs it can show the others that it works", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      {
        record: ProjectStakeholderRegister, act: "modify", one: "the entry 13.5.1.7 made for each person the change reaches, with what this change needs of them added",
        only_when: "a person says that the move counts on the one the entry is about, or that this one could hold it up", due: { in_order: true, by: "person" },
        fields: {
          project: { copied: "project.id" },
          influence: { asked: "If this person kept to the old way, would the others follow them?" },
          attitude_needed: { asked: "Does this person have to lead it, back it, or only not stand in the way?" },
        },
        example: { project: "keep-what-we-know", influence: "high", attitude_needed: "supporter" },
        closes: [3],
      },
      {
        record: Project, act: "modify", one: "the one project that 13.5.1.6 began, which gains the reason for the move and its dates beside those already there",
        fields: {
          problem: { asked: "What goes wrong today because of how knowledge is kept?" },
          milestones: { asked: "When does the first person start, when does everyone, and when does the old way stop?" },
        },
        example: {
          problem: "Test value: the same five questions are asked every week",
          milestones: [
            { id: "first-page", name: "The first page is in it", due: "2026-01-31" }, { id: "first-one", name: "The first of us works the new way", due: "2026-02-02" },
            { id: "old-pages", name: "What is worth keeping has been copied in", due: "2026-02-13" }, { id: "all", name: "All of us work the new way", due: "2026-02-16" },
            { id: "old-way-ends", name: "The old folder is closed", due: "2026-03-02" },
          ],
        },
        closes: [8],
      },
      asks({
        from: "13.5.1.8", wants: TrainingPlan, subject: "moving-to-the-new-way-of-keeping-knowledge", closes: [6], drawn: ["project-stakeholder-register.needs", "project-stakeholder-register.name"], basis: ["project-stakeholder-register/knowledge-test-operations"],
        only_when: "a person says the move itself asks for something that the training for keeping knowledge does not teach", due: { in_order: true, by: "person" },
        asked: "What must somebody learn only because of the move, who is it, how is it taught, and before which day?",
        saying: "the training that is needed only because of the move, for whom, how it is given and before which day, beside what the plan for keeping knowledge already teaches",
        about: "Test value: before March 2 each of us moves five old pages with somebody beside us, so nobody is left with the old folder. Coaching, one hour each.",
      }),
      {
        record: OrganizationalChange, act: "create", one: "the one change record of the project, which says what is altered and never how people are told",
        only_when: "no other change record that still stands names the project, so that no second is made", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "new-way-of-keeping-knowledge" }, project: { copied: "project.id" },
          current_state: { asked: "How do people keep and find what we know today?" },
          future_state: { written: ["decision-record.answer", "project.purpose"], saying: "what is true once people keep knowledge the new way, in a few sentences they can repeat" },
          covers: { asked: "Which rules, ways of working and roles change, and what becomes different about each?" },
          status: { set: "proposed" },
        },
        example: {
          id: "new-way-of-keeping-knowledge", project: "keep-what-we-know", current_state: "Test value: answers sit in the old folder and in our heads, and we ask each other",
          future_state: "Test value: each of us writes down our own answers, one of us reads them again, and anyone finds one in a minute",
          covers: [{ what: "Test value: how a question is answered", how: "We look for a page first, and write one when there is none" }, { what: "Test value: the operations role", how: "It tries each page before it is shared" }], status: "proposed",
        },
        closes: [1, 2],
      },
    ],
    reads: [
      {
        record: DecisionRecord, for: "the new way people are to be brought over to", needed: true,
        missing: { wait: "It opens once 13.5.1.1 has settled how knowledge is looked after." },
        good: {
          id: "how-knowledge-is-governed", question: "How do we look after what we know?", answer: "Everyone writes down their own answers and one person reads them again", decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        poor: { when: "the question is still open", like: { status: "open" }, then: { wait: "There is nothing to bring people over to yet." } },
        changed: { propose_again: "How to move is judged again when the new way asks something else of people." },
        taken_back: { mark: "The project is marked, so nobody is moved to a way that no longer stands." },
      },
      {
        record: ProjectStakeholderRegister, for: "who is affected and where each of them stands", needed: true,
        missing: { wait: "It opens once 13.5.1.7 has written down who has to learn the new way." },
        good: { id: "knowledge-test-operations", name: "Test Operations", interest: "Test value: fewer interruptions, and an hour a week of reading", attitude: "supporter", needs: "Test value: knows where pages are kept. Can follow a page and say what is missing from it.", headcount: 1, status: "active" },
        poor: { when: "the person is no longer part of it", like: { status: "retired" }, then: { wait: "It opens once somebody the change reaches is on record." } },
        changed: { mark: "When a backer turns into a doubter, the way of moving is marked to be looked at again." },
        taken_back: { mark: "The way of moving is marked when it counted on that person to go first." },
      },
      {
        record: Project, for: "the work already planned, its dates and who leads it", needed: true,
        missing: { wait: "There is no place to move to yet. It opens once 13.5.1.6 has proposed the work." },
        good: {
          id: "keep-what-we-know", name: "Bring in one way of keeping what we know", purpose: "Test value: any of us finds an answer in a minute", kind: "process", sponsor: "test-founder", manager: "test-operations",
          milestones: [{ id: "first-page", name: "The first page is in it", due: "2026-01-31" }, { id: "old-pages", name: "What is worth keeping has been copied in", due: "2026-02-13" }], ends: "2026-03-02", status: "proposed",
        },
        poor: { when: "it was called off", like: { status: "cancelled" }, then: { wait: "Nobody is asked to move to a place that will not be there. It opens once other work takes its place." } },
        changed: { mark: "When the place is ready later than planned, the day the first person starts is marked." },
        taken_back: { mark: "The way of moving is marked, because nothing carries it any longer." },
      },
      {
        record: StrategicInitiative, for: "other big things people are asked to do at the same time", needed: false,
        missing: { go_on: "The dates are chosen with nothing else in the way, and the result says so.", leaves: [] },
        good: { id: "test-second-city", name: "Open in a second city", why: "Test value", serves: ["test-first-ten-clients"], starts: "2026-04-01", ends: "2026-06-30", status: "active" },
        poor: { when: "nobody has committed to it", like: { status: "proposed" }, then: { go_on: "It is named as something that may come, and the dates do not wait for it.", leaves: [] } },
        changed: { mark: "When its dates come to fall on the same weeks, the milestones are marked." },
        taken_back: { go_on: "There is one thing less in the way, and the dates hold." },
      },
      {
        record: OrganizationalChange, for: "whether somebody has already written what alters under this project", needed: false,
        missing: { go_on: "The change record is made here.", leaves: [] },
        good: { id: "test-office-move", project: "test-move-office", current_state: "Test value: we work in two places", future_state: "Test value: we work in one place", status: "active" },
        poor: { when: "it was called off", like: { status: "cancelled" }, then: { go_on: "One that was called off counts for nothing, and the change record is made here.", leaves: [] } },
        changed: { go_on: "What another change alters does not touch how knowledge is kept." },
        taken_back: { propose_again: "When it was the one for this project, a change record is proposed here in its place." },
      },
    ],
    tries: [
      {
        when: "it is another person and another project", reads: { "project-stakeholder-register": { id: "knowledge-test-support" }, project: { id: "keep-what-we-know-again" } },
        leaves: [{ write: 1, is: { project: "keep-what-we-know-again" } }, { write: 3, is: { basis: ["project-stakeholder-register/knowledge-test-support"] } }, { write: 4, is: { project: "keep-what-we-know-again" } }],
      },
      {
        when: "another change record already names the project", reads: { "organizational-change": { project: "keep-what-we-know" } },
        leaves: [{ write: 4, not_written: true }],
      },
    ],
    left: [
      { contents: [4], why: "It is the plan for a risk, risk.treatment_plan, and the function that keeps the risks writes that record." },
      { contents: [5], why: "It belongs in an employee-communication, which holds each message, its channel, who says it and the day, and no task of this activity writes one yet." },
      { contents: [7], why: "It is worked out whenever it is shown: the project names who sponsors the change and who leads it, and its steps name who is on the team. Nothing stores it a second time." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
