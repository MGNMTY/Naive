// What the silent activities of 13.5.1 "Develop KM strategy" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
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
          options: { written: ["goal.statement", "people.people", "people.mode"], saying: "each way to look after it that the people the business has could keep up" },
          answer: { asked: "Which of these would you still be doing in six months?" },
          reasons: { asked: "Why this one, and what would go wrong with the others?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-knowledge-is-governed", question: "How do we look after what we know?",
          options: ["Everyone writes down their own answers and one person reads them again", "One person writes everything down", "Nothing is written until two people have asked"],
          answer: "Everyone writes down their own answers and one person reads them again",
          reasons: [{ claim: "Test value: each of the three of us knows things the other two do not", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      {
        record: Process, act: "create", one: "the one procedure for keeping knowledge when a person leaves or changes work",
        only_when: "more than one person works in the business, so that there is somebody to hand on to",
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
        from: "13.5.1.1", wants: Policy, closes: [1, 2, 7], drawn: ["goal.statement", "people.people"], basis: ["goal/test-first-ten-clients", "people/people"],
        saying: "what the knowledge policy is for and whom it binds, one rule each for gathering, protecting, sharing and using what is known, when it is read again, and which policy it replaces if there is one",
        about: "Test value: a policy on knowledge that binds all three of us. An answer given twice is written down. Client details stay out of shared pages. Anyone may read, only the owner changes. Read again in January. It replaces none.",
      }),
      asks({
        from: "13.5.1.1", wants: DecisionRights, closes: [5], drawn: ["people.people"], basis: ["people/people"],
        only_when: "somebody other than the founder may change an article or show one outside the business",
        saying: "who may approve, change and retire an article, who may show one outside the business, and whether they may hand that on",
        about: "Test value: the owner of an article changes it. Only the founder lets one be shown to clients, and does not hand that on.",
      }),
      asks({
        from: "13.5.1.1", wants: Control, closes: [6], drawn: ["knowledge-article.review_due", "people.people"], basis: ["people/people"],
        only_when: "enough is written down that a page past its date could go unnoticed",
        saying: "how anyone would see that the policy is kept, how often that is looked at, by whom, and what the look leaves behind",
        about: "Test value: every three months operations lists the articles past their review date, and the list is kept.",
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
        missing: { go_on: "A new business has none. The options say that writing starts from nothing.", leaves: [] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", review_due: "2026-06-30", status: "approved" },
        poor: { when: "it is past its date to be read again", like: { review_due: "2025-06-30" }, then: { go_on: "It is counted as written down and not looked after, which is worth saying in the options.", leaves: [] } },
        changed: { go_on: "One article more or less does not change how all of them are looked after." },
        taken_back: { go_on: "The decision does not rest on any one article." },
      },
    ],
    tries: [],
    left: [{ contents: [4], why: "It waits for the drafted type job-description, which holds what a role answers for. Until then the owner of the process is the one named duty." }],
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
          reasons: [{ claim: "Test value: sales and support both answer clients, and nobody else reads the workshop notes", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-05", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.5.1.2", wants: Team, closes: [3, 4], drawn: ["org-unit.name", "org-unit.function", "decision-record.answer"], basis: ["decision-record/how-knowledge-is-governed", "org-unit/test-support"],
        only_when: "a kind of knowledge has no team that answers for it, or two teams that do",
        saying: "which kinds of knowledge each team answers for, with none held by two teams, and whether the core team helps the others, works beside them or only serves them",
        about: "Test value: support answers for the pages clients read. Sales keeps its own notes. Support helps sales write theirs for the first three months.",
      }),
      asks({
        from: "13.5.1.2", wants: OrgUnit, closes: [5, 6], drawn: ["org-unit.posts", "org-unit.head"], basis: ["org-unit/test-support"],
        only_when: "a unit has no seat for looking after knowledge, or that seat is empty",
        saying: "the seat in each unit that looks after knowledge, who sits in it or that it is empty, who heads the unit and whom it reports to",
        about: "Test value: support has one seat for looking after pages, held by operations. The same seat in sales is empty. Both report to the founder.",
      }),
      asks({
        from: "13.5.1.2", wants: DecisionRights, closes: [7], drawn: ["org-unit.head", "decision-record.answer"], basis: ["decision-record/how-knowledge-is-governed"],
        only_when: "a team would settle or spend something that the rights on record do not cover",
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
        good: { id: "test-support", name: "Test support", function: "customer-service", status: "active", head: { person: "test-operations" }, posts: [{ id: "pages", role: "keeps the client pages", person: "test-operations" }] },
        poor: { when: "the unit is closed", like: { status: "retired" }, then: { wait: "It opens once a unit that is at work is on record." } },
        changed: { mark: "When a unit is added, split or closed, the decision is marked. A new face in a seat only changes the seat." },
        taken_back: { mark: "What was left to that unit has nobody to keep it, so the decision is marked." },
      },
      {
        record: KnowledgeArticle, for: "who writes and owns what today", needed: false,
        missing: { go_on: "The split is chosen from the work each team does, and the result says no page was there to look at.", leaves: [] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", category: "Invoices", status: "approved" },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { go_on: "It is left out of the picture of who keeps what.", leaves: [] } },
        changed: { go_on: "A page moves with its owner. The split stays as it is." },
        taken_back: { go_on: "The split rests on what teams do and not on one page." },
      },
    ],
    tries: [],
    left: [{ contents: [1, 2], why: "They wait for the drafted type job-description, with one record for each role and what it answers for." }],
  },
  "13.5.1.3": {
    leaves: "One decision says how keeping knowledge is paid for, and a line in the budget or a look at how others pay is asked for when the choice needs one.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on how the work of keeping knowledge is paid for",
        fields: {
          id: { set: "how-keeping-knowledge-is-paid-for" },
          question: { set: "How do we pay for looking after what we know?" },
          candidates: { written: ["decision-record.answer", "spend-register.purpose", "spend-register.amount", "research-synthesis.findings"], saying: "each way to pay for it, what it costs a month in money and hours, and why it is in the running" },
          answer: { asked: "Which way of paying do you choose?" },
          reasons: { asked: "What made it better than the others: fairer, steadier or cheaper to run?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-keeping-knowledge-is-paid-for", question: "How do we pay for looking after what we know?",
          candidates: [
            { id: "own-hours", label: "Two hours a week from each of us", why: "Test value: nothing is paid beyond the 25 dollars a month of today", proposed_by: { kind: "agent", id: "capabilities-agent" } },
            { id: "small-line", label: "One line in the budget for a better tool, and one hour a week each", why: "Test value: about 40 dollars a month in place of 25, and pages are quicker to find", proposed_by: { kind: "agent", id: "capabilities-agent" } },
          ],
          answer: "small-line", reasons: [{ claim: "Test value: we lose more than two hours a week looking for old answers", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-08", status: "decided",
        },
        closes: [5, 8],
      },
      asks({
        from: "13.5.1.3", wants: ResearchSynthesis, closes: [3], drawn: ["decision-record.answer", "spend-register.purpose"], basis: ["decision-record/how-knowledge-is-governed"],
        only_when: "one of the ways costs money and nobody has looked at how others pay",
        saying: "how businesses of the same size pay for the same work, with where each finding comes from",
        about: "Test value: how do businesses of three to ten people pay for keeping their notes and guides? Out of working hours, a tool, or a person?",
      }),
      asks({
        from: "13.5.1.3", wants: Budget, closes: [1, 6], drawn: ["spend-register.amount", "spend-register.cadence", "budget.lines"], basis: ["spend-register/test-notes-tool"],
        only_when: "a way in the running needs money that the budget does not hold yet",
        saying: "what the money keeps running and why it is asked for, what each way of paying would cost each month and bring in if anything, and that the line is only added for the way chosen",
        about: "Test value: 40 dollars a month from February, in place of 25, for the one tool that holds our pages, because we lose hours looking for old answers. It brings in nothing. The other way costs no more than today.",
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
        missing: { go_on: "The result says no money goes to it today, and that hours given to it are not counted anywhere.", leaves: [] },
        good: { id: "test-notes-tool", vendor: "Test vendor", purpose: "Holds our notes", amount: 25, currency: "USD", cadence: "monthly", account: "test-bank", function: "capabilities", status: "active" },
        poor: { when: "it has been cancelled", like: { status: "cancelled" }, then: { go_on: "It is not counted as a cost of today.", leaves: [] } },
        changed: { propose_again: "When the price changes, the ways to pay are set side by side again." },
        taken_back: { go_on: "The cost of today is worked out from the lines that are left." },
      },
      {
        record: Budget, for: "whether there is room for a new line", needed: false,
        missing: { go_on: "The result says there is no budget yet, so the way that costs no money is shown first.", leaves: [] },
        good: { id: "test-2026-base", title: "Test budget for 2026", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 9000, as_of: "2026-01-01", source: "money/test-bank" }, lines: [{ category: "software", period: "2026-02", kind: "spend", amount: 120, source: "assumption: the tools we have" }] },
        poor: { when: "it plans the bad case and not the one worked to", like: { scenario: "downside" }, then: { go_on: "Its figures are given as what the business could still bear if things go badly.", leaves: [] } },
        changed: { mark: "When the budget has less room than the chosen way costs, the decision is marked." },
        taken_back: { go_on: "The decision stands, and the request waits for the next budget." },
      },
      {
        record: ResearchSynthesis, for: "how others pay, once somebody has looked", needed: false,
        missing: { go_on: "The ways to pay come from the business alone, and the result says nobody has looked at how others do it.", leaves: [] },
        good: { id: "test-how-others-pay", question: "How do small businesses pay for keeping their notes?", findings: [{ id: "hours", statement: "Test value: most use working hours and one tool", confidence: "moderate" }], conclusion: "Test value", status: "approved" },
        poor: { when: "nobody has approved it", like: { status: "draft" }, then: { go_on: "Its findings are shown as not yet checked.", leaves: [] } },
        changed: { mark: "A new finding marks the decision when it shows a way nobody had thought of." },
        taken_back: { mark: "Any way of paying that rested on it alone is marked." },
      },
    ],
    tries: [],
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
          id: "knowledge-for-test-second-city", name: "Test value: write down how we open in a new place", purpose: "Test value: the second city can open without the founder there every day", sponsor: "test-founder",
          serves: ["test-first-ten-clients"],
          dependencies: [{ on: "test-second-city", side: "holds-up", needs: "Test value: how the first place was set up, step by step", effect: "The opening waits for the founder to be free", severity: "high" }],
          deliverables: ["A list of steps for opening", "The three mistakes made the first time"], status: "proposed",
        },
        closes: [3, 5, 6],
      },
      {
        record: Metric, act: "create", one: "one measure for each piece of knowledge work, read on the initiative and not on the pages",
        only_when: "the piece of knowledge work is large enough that somebody will ask whether it was worth doing",
        fields: {
          id: { computed: ["strategic-initiative.id"], by: "the initiative and what is counted" },
          name: { written: ["strategic-initiative.name"], saying: "what is counted" },
          information_need: { written: ["strategic-initiative.name", "strategic-initiative.why"], saying: "whether having the knowledge helped this initiative" },
          kind: { set: "base" }, entity: { copied: "strategic-initiative.id" },
          attribute: { asked: "What would you see less of, or more of, if the knowledge helped?" },
          unit: { asked: "What do you count it in?" },
          target: { asked: "What figure would tell you it was worth doing?" },
          goal: { computed: ["strategic-initiative.serves"], by: "the first goal the initiative serves" },
        },
        example: {
          id: "test-second-city-calls-to-founder", name: "Calls to the founder while opening", information_need: "Test value: did the written steps let the second city open without the founder?", kind: "base",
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
        missing: { go_on: "The purpose is written from the initiative alone, and the result says its goal could not be read.", leaves: [] },
        good: { id: "test-first-ten-clients", statement: "Test value: ten clients who stay a year", kind: "venture", status: "active" },
        poor: { when: "it has been dropped", like: { status: "dropped" }, then: { go_on: "The result says the initiative serves a goal nobody holds any longer.", leaves: [] } },
        changed: { mark: "The purpose is marked, because it was worded from the old goal." },
        taken_back: { mark: "The project is marked when this was the only goal it served." },
      },
      {
        record: KnowledgeArticle, for: "what is already written down that the initiative could use", needed: false,
        missing: { go_on: "Everything the initiative needs to know is counted as not written yet.", leaves: [] },
        good: { id: "test-open-the-first-shop", title: "Test: how we opened the first shop", issue: "Test value", resolution: "Test value", review_due: "2026-06-30", status: "approved" },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { go_on: "It does not count as known. The project may start from it.", leaves: [] } },
        changed: { mark: "When a page comes to answer the need, the project is marked as perhaps not needed." },
        taken_back: { mark: "What it answered is missing again, so the project is marked as too small." },
      },
    ],
    tries: [],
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
          id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value: nobody works out the same thing twice", trigger: "The same question comes a second time", owner: "test-founder",
          steps: [
            { id: "look", do: "Look for a page before answering", by: "whoever is asked", uses: ["test-shared-notes"] }, { id: "write", do: "Write the answer down while giving it", by: "whoever answers", uses: ["test-shared-notes"] },
            { id: "try", do: "Somebody else follows the page once", by: "test-operations", control_point: true, passes_when: "They got there without asking" }, { id: "share", do: "Tell the others it is there", by: "test-operations" },
          ],
          status: "draft",
        },
        closes: [1, 2, 3, 6],
      },
      {
        record: KnowledgeArticle, act: "create", one: "one article for each method of getting an answer out of somebody's head",
        only_when: "a person could not use the method from the steps alone, and no article explains it yet",
        fields: {
          id: { set: "the method in a few words" },
          title: { set: "the name of the method, such as a talk after the work, or an interview with the one who knows" },
          issue: { written: ["postmortem.summary", "support-case.summary", "knowledge-article.title"], saying: "the kind of answer that is lost without this method, and that no article explains yet" },
          environment: { asked: "When would you use this method, and when would another one suit better?" },
          resolution: { asked: "How would you do it here, step by step?" },
          status: { set: "draft" },
        },
        example: {
          id: "test-talk-after-the-work", title: "Test value: a talk after the work", issue: "What went wrong last time is forgotten by the next time",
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
        from: "13.5.1.5", wants: Policy, closes: [5], drawn: ["decision-record.answer", "support-case.summary"], basis: ["decision-record/how-knowledge-is-governed"],
        only_when: "the rules on knowledge do not say yet what a kept answer must contain",
        saying: "what every kept answer must contain, the words it is labelled with, and when it is read again or retired",
        about: "Test value: every page says who it is for, the steps and its owner. It carries three words people would search for. It is read again after a year, or retired.",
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
        missing: { go_on: "A new business has none. The first step is then to write, and the result says no article was there to look at.", leaves: [] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", review_due: "2026-06-30", status: "approved" },
        poor: { when: "it is still a draft", like: { status: "draft" }, then: { go_on: "It shows that somebody has begun to write, and it is not pointed to as an answer.", leaves: [] } },
        changed: { go_on: "The process says how any answer is kept, and a new wording of one does not alter it." },
        taken_back: { propose_again: "When it was the article that explained a method, a new one is proposed. Any other article leaves the process as it is." },
      },
      {
        record: SupportCase, for: "questions that come back, which show where an answer was not kept", needed: false,
        missing: { go_on: "Before the first client there are none. The start of the process is written from work inside the business.", leaves: [] },
        good: { id: "test-case-2", opened: "2025-12-10T09:00:00Z", channel: "email", kind: "question", summary: "How do I change my address?", status: "resolved", repeat_of: "test-case-1" },
        poor: { when: "it is not answered yet", like: { status: "open" }, then: { go_on: "It has no answer to keep yet, so it is left out.", leaves: [] } },
        changed: { go_on: "The process is about how answers are kept, and one case does not alter it." },
        taken_back: { go_on: "The process does not rest on any one case." },
      },
      {
        record: Postmortem, for: "lessons from work done, which the process must also catch", needed: false,
        missing: { go_on: "The steps start from questions alone, and the result says no work has been looked back on.", leaves: [] },
        good: { id: "test-lost-forms", title: "Test lost forms", date: "2025-11-10", trigger: "requested", summary: "Test value: two forms were lost", contributing_causes: ["Two forms were open at once"], actions: [], lessons: ["Keep one form open"], status: "reviewed" },
        poor: { when: "no person has read it yet", like: { status: "draft" }, then: { go_on: "It shows that lessons are written, and what it says is not relied on.", leaves: [] } },
        changed: { go_on: "What one lesson says does not alter how lessons are caught." },
        taken_back: { go_on: "The process does not rest on any one look back." },
      },
      {
        record: ConfigurationItem, for: "the tools already in use, so the steps name real ones", needed: false,
        missing: { go_on: "The steps say what the tool must do and name none.", leaves: [] },
        good: { id: "test-shared-notes", name: "Test shared notes", kind: "application", owner: "test-operations", status: "active" },
        poor: { when: "it is no longer in use", like: { status: "retired" }, then: { go_on: "The steps do not name it.", leaves: [] } },
        changed: { go_on: "A new version of the same tool does not alter who does what." },
        taken_back: { mark: "Each step that uses it is marked, because the tool is gone." },
      },
    ],
    tries: [],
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
          status: { set: "proposed" },
        },
        example: {
          id: "keep-what-we-know", name: "Bring in one way of keeping what we know", purpose: "Test value: any of us finds an answer in a minute", kind: "process", sponsor: "test-founder", manager: "test-operations",
          milestones: [{ id: "first-page", name: "The first page is in it", due: "2026-01-31" }, { id: "old-pages", name: "What is worth keeping has been copied in", due: "2026-02-13" }], ends: "2026-03-02", status: "proposed",
        },
        closes: [8],
      },
      asks({
        from: "13.5.1.6", wants: ConfigurationItem, closes: [2], drawn: ["process.steps", "configuration-item.name", "configuration-item.depends_on"], basis: ["process/answers-caught-and-reused"],
        only_when: "knowledge is kept in a place that is not on the list of systems, or one on it is to be joined up or closed",
        saying: "each place where knowledge is kept today, including the ones nobody has listed, and whether it is to be kept, joined to another or replaced",
        about: "Test value: list the shared notes, the old chat and the folder of files. Keep the notes. Copy what matters out of the chat. Close the folder.",
      }),
      asks({
        from: "13.5.1.6", wants: Requirement, closes: [3, 4], drawn: ["process.steps", "goal.id", "goal.statement", "obligation.title", "obligation.basis"], basis: ["process/answers-caught-and-reused", "goal/test-first-ten-clients"],
        only_when: "a step of the process needs something the tools in use do not do, or the law asks for something",
        saying: "what the system must do for each step of the process, one requirement each, and apart from those the duties on security, privacy and keeping records it must meet",
        about: "Test value: anyone finds a page by the words a client would use. Old versions can be brought back. Client details can be removed when a client asks. Only people of the business can sign in.",
      }),
      asks({
        from: "13.5.1.6", wants: Service, closes: [5], drawn: ["process.steps", "process.owner"], basis: ["process/answers-caught-and-reused"],
        only_when: "people will use something new and need somewhere to turn",
        saying: "who will use it, and where they turn when they are stuck",
        about: "Test value: all three of us use it. Operations helps on working days, by message.",
      }),
      asks({
        from: "13.5.1.6", wants: Requisition, closes: [7], drawn: ["decision-record.answer", "configuration-item.name", "process.steps"], basis: ["decision-record/how-knowledge-is-governed"],
        only_when: "no system already paid for will do",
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
        missing: { go_on: "The request says no goal was found, and its owner has to name one before a requirement is written.", leaves: [] },
        good: { id: "test-first-ten-clients", statement: "Test value: ten clients who stay a year", kind: "venture", status: "active" },
        poor: { when: "it has been dropped", like: { status: "dropped" }, then: { go_on: "The same as when there is none.", leaves: [] } },
        changed: { go_on: "What the system must do follows from the steps, and a reworded goal does not alter them." },
        taken_back: { mark: "The request for requirements is marked, because the goal it names is gone." },
      },
      {
        record: ConfigurationItem, for: "the systems already in use", needed: false,
        missing: { go_on: "The request asks for the list to be made, and says none was found.", leaves: [] },
        good: { id: "test-shared-notes", name: "Test shared notes", kind: "application", owner: "test-operations", depends_on: ["test-sign-in"], status: "active" },
        poor: { when: "it is no longer in use", like: { status: "retired" }, then: { go_on: "It is not offered as a system to keep. The request asks whether anything worth keeping is still inside it.", leaves: [] } },
        changed: { mark: "When a system in use can now do more, the request to buy is marked as perhaps not needed." },
        taken_back: { mark: "What was to be kept is gone, so the project is marked." },
      },
      {
        record: Obligation, for: "the duties the law or a contract puts on what is kept", needed: false,
        missing: { go_on: "The request says no duty is on record and asks for that to be checked, not that there is none.", leaves: [] },
        good: { id: "test-privacy-requests", title: "Test: answer a request to remove personal details", kind: "privacy-request", authority: "Test regulator", basis: "Test law", recurrence: "once", due_date: "2026-03-01", prep_days: 5, owner: "test-founder", status: "upcoming" },
        poor: { when: "it does not apply to this business", like: { status: "not-applicable" }, then: { go_on: "It is left out of what the system must meet.", leaves: [] } },
        changed: { propose_again: "The requirement that carries the duty is worded again and proposed." },
        taken_back: { mark: "The requirement that rested on it is marked as perhaps not needed." },
      },
    ],
    tries: [],
    left: [
      { contents: [1], why: "It waits for the drafted type it-customer-need." },
      { contents: [6], why: "It waits for the drafted type project-plan, which holds what a plan takes for granted." },
    ],
  },
  "13.5.1.7": {
    leaves: "Everyone who has to learn the new way of keeping knowledge has an entry that says where they stand and what they must be able to do, and a plan to teach them is asked for when somebody cannot do their part yet.",
    writes: [
      {
        record: ProjectStakeholderRegister, act: "create", one: "one entry for each person, or each group that needs the same thing",
        fields: {
          id: { computed: ["people.people"], by: "the person or the group, with the word knowledge before it" },
          name: { computed: ["people.people"], by: "the person's name, or the name of the group" },
          role: { computed: ["process.steps", "people.people"], by: "which steps of the process they take: they write answers, try them out, or only look them up" },
          interest: { asked: "What does this person gain from it, and what does it cost them in their day?" },
          attitude: { asked: "What have they done lately that shows where they stand: do they lead it, back it, not mind, doubt it or block it?" },
          needs: { written: ["process.steps", "people.people"], saying: "what they must know before the first day, and what they must be able to do on their own after it" },
          headcount: { computed: ["people.people"], by: "how many people the entry stands for" },
        },
        example: {
          id: "knowledge-test-operations", name: "Test Operations", role: "Tries each page before it is shared", interest: "Test value: fewer interruptions, and an hour a week of reading",
          attitude: "supporter", needs: "Test value: knows where pages are kept. Can follow a page and say what is missing from it.", headcount: 1,
        },
        closes: [4, 5],
      },
      asks({
        from: "13.5.1.7", wants: TrainingPlan, closes: [1, 2, 3, 7, 8], drawn: ["process.steps", "people.people", "decision-record.answer"], basis: ["process/answers-caught-and-reused", "people/people"],
        only_when: "somebody cannot yet do a step that falls to them",
        saying: "what each person must learn, how and on which real task they practise it, by what day, the hours and money it may take, the one person who answers for it, and what is looked at before and after to see that it worked",
        about: "Test value: two of us learn to write a page others can follow. Each writes one about a real question by January 31, with the founder beside them. Two hours each and no money. The founder answers for it. Before and after, somebody else tries a page and we count what they had to ask.",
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
          steps: [{ id: "write", do: "Write the answer down", by: "whoever answers" }, { id: "try", do: "Somebody else follows the page once", by: "test-operations" }],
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
    tries: [],
    left: [{ contents: [6], why: "It waits for the drafted type change-plan, which holds each message, its channel, who says it and the day." }],
  },
  "13.5.1.8": {
    leaves: "One decision says how people are brought over to the new way of keeping knowledge, the one project gains the dates of the move, and what it needs of each person it counts on is on their entry.",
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
          answer: "One of us starts, and the others join after two weeks", reasons: [{ claim: "Test value: one of us doubts it and wants to see it work first", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-12", status: "decided",
        },
        closes: [],
      },
      {
        record: ProjectStakeholderRegister, act: "modify", one: "the entry 13.5.1.7 made for each person the change reaches, with what this change needs of them added",
        only_when: "the move counts on that person, or that person could hold it up",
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
        from: "13.5.1.8", wants: TrainingPlan, closes: [6], drawn: ["project-stakeholder-register.needs", "project-stakeholder-register.name"], basis: ["project-stakeholder-register/knowledge-test-operations"],
        only_when: "the move itself asks for something that the training for keeping knowledge does not teach",
        saying: "the training that is needed only because of the move, for whom, how it is given and before which day, beside what the plan for keeping knowledge already teaches",
        about: "Test value: before March 2 each of us moves five old pages with somebody beside us, so nobody is left with the old folder. Coaching, one hour each.",
      }),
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
    ],
    tries: [],
    left: [{ contents: [1, 2, 4, 5, 7], why: "They wait for the drafted type change-plan. The project names who stands behind the change and who leads it, and the type holds the team, the messages, what changes and what is done when support does not come." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
