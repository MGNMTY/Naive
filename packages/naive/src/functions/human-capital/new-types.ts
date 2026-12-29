// The record types Human Capital's documents need, as Torian agreed them on 2026-12-26: the specification, read by no
// generator. Each was drafted on 2026-12-23 and is held here to one rule: a record is a fact the business asserts, never a
// document, a section of one, or a figure worked out from other records.
//
//   FACTS         the types that pass, and why each is a fact. new-record-types.json holds their fields, their class, who
//                 writes them and the contents of document-contents.json each one settles
//   FOLDED        a draft that is part of another record, and where its fields go
//   WORKED_OUT    a draft, or a field of one, that code works out, so nothing stores it
//   CHOICES       both answers worked, so a person picked. Each has the answer Torian gave
//   ELSEWHERE     a type our documents wait for that another function's draft, or a shared one, owns. We do not add it
//
// new-types-test.ts holds this page to the register and the record schemas. new-types-acceptance-test.ts fails for each type
// until it is built.

/** Why each type is a fact, and the type on main that comes nearest with a field it would need and does not have. */
export type Fact = { readonly fact: string; readonly near: { readonly type: string; readonly lacks: string } };

export const FACTS: Readonly<Record<string, Fact>> = {
  "assessment-tool": { fact: "what every candidate is asked and how it is marked, put in force by a person before it is used", near: { type: "detector", lacks: "must_not_ask" } },
  "background-check": { fact: "each step of one check on its day: the notice, the written yes, the report and the answer", near: { type: "trade-screening", lacks: "consent" } },
  "bargaining-round": { fact: "what each side asked for and offered, and when, in one round of talks", near: { type: "deal", lacks: "offers[].cost_from" } },
  "benefit-claim": { fact: "one claim as the provider holds it, copied in and never edited here", near: { type: "support-case", lacks: "answer_due" } },
  "benefit-enrollment": { fact: "one person's choice on one benefit as the provider holds it, copied in and never edited here", near: { type: "people", lacks: "people[].benefits" } },
  "candidate-assessment": { fact: "what one judge saw in one candidate, written before the judges talk", near: { type: "judgment", lacks: "candidate" } },
  "career-plan": { fact: "what one person wants from their work here, and the steps they and their guide agreed on", near: { type: "training-plan", lacks: "wants" } },
  "compensation-plan": { fact: "what the business pays for work, which benefits and leave it gives and by which rule, put in force by a person", near: { type: "policy", lacks: "bands" } },
  departure: { fact: "why and when one person leaves, and what is still open before they do", near: { type: "people", lacks: "people[].left_on" } },
  "employee-certificate": { fact: "what one person may do, on whose word, and until which day, with each renewal and suspension", near: { type: "training-record", lacks: "renewals" } },
  "employee-journey": { fact: "who answers for each moment an employee goes through, and how it is meant to go", near: { type: "customer-journey", lacks: "stages[].owner" } },
  "employee-suggestion": { fact: "what someone said, in their own words, and the answer they were given", near: { type: "support-case", lacks: "answer" } },
  "employer-promise": { fact: "what the business promises those who work here, approved by a person before anyone is told", near: { type: "value-proposition", lacks: "not_true_yet" } },
  "employment-contract": { fact: "what was agreed with one person, or with those who speak for a group, about their work, signed by both sides", near: { type: "contract", lacks: "pay" } },
  "inclusion-plan": { fact: "what keeps people out, and who does what about it by when", near: { type: "strategic-initiative", lacks: "barriers" } },
  "job-family": { fact: "which jobs are alike and the levels in order, as a person placed them", near: { type: "role", lacks: "steps" } },
  "job-requisition": { fact: "one seat a person approved for hiring, and how it is searched for", near: { type: "team-plan", lacks: "recruiting[].ways" } },
  "leave-of-absence": { fact: "one leave one person takes, what they were told, the days and the way back", near: { type: "shift-schedule", lacks: "right" } },
  "performance-review": { fact: "what a manager found about one person's work over one period, signed, with the person's answer", near: { type: "goal", lacks: "reviewer" } },
  "recruiting-event": { fact: "one event the business held: when, for which openings, at what cost, and how many came", near: { type: "campaign", lacks: "requisitions" } },
  "succession-plan": { fact: "how badly the business would miss one role, as a person judged it on a day, and who could step in", near: { type: "continuity-plan", lacks: "successor_by" } },
  "work-assignment": { fact: "one person's move to another place or post, as it was agreed", near: { type: "project", lacks: "papers" } },
};

export const FOLDED: Readonly<Record<string, { readonly into: string; readonly why: string }>> = {
  "outplacement-help": { into: "departure", why: "there is at most one for each departure and it says nothing without it, so it is the departure's field new_work" },
  "test-sitting": { into: "training-record", why: "training-record already holds who sat, the day, the marks and passed or failed. The documents need two more fields of it: result.test_version and result.watched_by" },
};

export const WORKED_OUT: Readonly<Record<string, string>> = {
  "benefit-reconciliation": "it compares the provider's enrollments with the pay run, so code works it out on every read",
  "inclusion-plan.today": "counts of groups are metric readings. No metric can hold back a group too small to show yet, and that rule belongs to the metric",
  "inclusion-plan.results.figure": "it is a metric reading of the aim's own metric",
  "career-plan.directions.calls_for.has": "whether the person has a skill is read from the skill register",
  "recruiting-event.brought": "who applied, was interviewed and was taken on is counted from the requisition's candidates",
};

export const CHOICES: Readonly<Record<string, { readonly question: string; readonly either: string; readonly or: string; readonly agreed: string }>> = {
  "employment-contract": {
    question: "Where are the terms of an employee's work kept?",
    either: "In today's contract, which already has the kind employment. It would gain pay, benefits, hours and what an offer depends on, and it belongs to External Relationships.",
    or: "In a record of its own under people/, which only those who may see pay can read, while contract keeps contractors.",
    agreed: "A record of its own, beside the one contract type for every outside party. Reading rights go by record type, so whoever may read supplier contracts in one shared type could read everyone's pay.",
  },
  "compensation-plan": {
    question: "Is what the business pays its people one record or several?",
    either: "One plan holds the pay levels and the benefits, paid leave and other leave rights among them, and a person puts both in force at once, as with a budget or a policy. Each program is a people-program of its own, which then needs a field for its cost.",
    or: "Each pay level and each benefit is a record of its own, so a benefit can change without a new plan, and an enrollment points at the benefit itself.",
    agreed: "One plan, with each program apart. Pay levels and benefits stand all year, while a program starts, ends and is approved on its own.",
  },
  "job-description": {
    question: "Where are a job's tasks and what they take kept?",
    either: "On the role, because they are facts about it. The job description is then a document drawn from the role.",
    or: "In a record of its own, with versions the holder and the manager agree to, while the role keeps only its name and authority.",
    agreed: "On the role. The tasks are facts about the job, and a record is not a document.",
  },
};

/** The types other drafts own, and how many contents of our documents wait for each. */
export const ELSEWHERE: Readonly<Record<string, { readonly owner: string; readonly contents: number }>> = {
  consent: { owner: "shared", contents: 2 },
  "data-erasure": { owner: "shared", contents: 3 },
  "employee-case": { owner: "shared", contents: 14 },
  "employee-communication": { owner: "shared", contents: 10 },
  "employee-survey-response": { owner: "shared", contents: 3 },
  "internal-message": { owner: "shared", contents: 3 },
  "message-receipt": { owner: "shared", contents: 4 },
  "people-program": { owner: "shared", contents: 17 },
  "regulatory-record": { owner: "shared", contents: 1 },
  relationship: { owner: "shared", contents: 24 },
  "reward-given": { owner: "shared", contents: 7 },
  "skill-check": { owner: "shared", contents: 2 },
  "time-entry": { owner: "finance", contents: 3 },
  "training-program": { owner: "shared", contents: 14 },
  "user-account": { owner: "it", contents: 1 },
};
