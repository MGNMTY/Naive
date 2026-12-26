// What 3.5.1.7 "Determine sales resource allocation" is to write. It is specified and not built: the element names an owed
// decision, and nothing opens it, so who works on which sales is never asked and never kept.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { Pipeline } from "../../../../shared/owed.ts";
import { E3_5_1_7 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const team: People = { venture: "test-business", mode: "team", people: [
  { id: "test-ana", name: "Test Ana", role: "founder", skills: ["talking to shop owners"], hours_per_week: 20 },
  { id: "test-ben", name: "Test Ben", role: "marketing-and-sales-lead", skills: ["running workshops"], hours_per_week: 10 },
] };
const shops: Segment = { id: "test-shops", status: "active", name: "Test shops", definition: "Test shops with one owner and no buyer of their own", priority: "primary" };
const schools: Segment = { id: "test-schools", status: "active", name: "Test schools", definition: "Test schools that book a workshop for a class", priority: "secondary" };
const goal: Goal = { id: "test-first-ten", statement: "Win ten test shops this year", kind: "function", status: "active" };
const sale: Opportunity = { id: "test-bakery-sale", title: "Test workshop for Test Bakery", account: "test-bakery", pipeline_stage: "qualified", source: "referral", created: "2026-04-01T09:00:00Z" };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const byGroup = { id: "by-buyer-group", label: "Test Ana works the test shops and Test Ben the test schools", why: "Each works with the buyers they know best.", proposed_by: agent };
const together = { id: "shops-first", label: "Both work the test shops first", why: "All the hours go to the group the business is pursuing first.", proposed_by: agent };
const bySale = { id: "by-open-sale", label: "Test Ana works the sale to Test Bakery and Test Ben finds the next one", why: "The open sale stays with the person who talks to shop owners.", proposed_by: agent };
const known = { claim: "Test Ana is used to talking to shop owners, and Test Ben to running workshops", kind: "context" as const, citations: [{ ref: "people/people.json", locator: "people[].skills" }] };
const aim = { claim: "The goal is to win test shops, which speaks for putting more hours there", kind: "context" as const, citations: [{ ref: "test-first-ten" }] };
const open = { claim: "The sale to Test Bakery is open and needs someone on it now", kind: "context" as const, citations: [{ ref: "test-bakery-sale" }] };
const won = { claim: "The sale to Test Bakery is won, so its hours are free for the next one", kind: "context" as const, citations: [{ ref: "test-bakery-sale" }] };
const asked: DecisionRecord = { id: "sales-resource-allocation-test", question: "Which sales does each person work on?", status: "open", candidates: [byGroup, together], reasons: [known, aim, open] };

export const specification: Specification = {
  activity: E3_5_1_7,
  says: "Naive drafts a few ways to share the sales work among the people who sell, with the reasons for each, and keeps them as one open decision that a person answers; how much is in the pipeline stays worked out from the open sales.",
  inputs: [
    input(People, ["mode", "people"], {
      missing: { answer: "wait", days: 14, says: "Nobody can be given work until the business has said who is in it, so it waits for the list of people and asks for it after 14 days." },
      notGoodEnough: { answer: "stop", when: "one person does everything", says: "With one person there is nothing to share out, so no question is asked." },
      changed: { answer: "start-again", says: "When someone joins, leaves or has other hours, the ways to share the work are drafted again. An answer a person already gave stays, and the new draft waits beside it." },
      takenBack: { answer: "wait", days: 14, says: "Without a list of people there is nobody to share the work among." },
    }),
    input(Segment, ["name", "status", "priority"], {
      missing: { answer: "go-on", says: "The work can be shared by open sale when no groups of buyers are named yet." },
      notGoodEnough: { answer: "go-on", when: "no group has a priority", says: "The groups are treated alike, and the draft says so." },
      changed: { answer: "start-again", says: "Another group coming first can move people, so an open question gets new options. A settled one stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A retired group gets nobody, and the work is shared over what is left." },
    }),
    input(Goal, ["statement", "status"], {
      missing: { answer: "go-on", says: "The options can still be judged by what each person can do and which sales are open." },
      notGoodEnough: { answer: "go-on", when: "the goal is only proposed", says: "A goal nobody has agreed is not used as a reason." },
      changed: { answer: "start-again", says: "Another goal can favour another option, so the reasons on an open question are drafted again. A settled one stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A dropped goal is left out of the reasons, and the options stand." },
    }),
    input(Opportunity, ["title", "account", "pipeline_stage"], {
      missing: { answer: "go-on", says: "With no open sale the work is shared by group of buyers." },
      notGoodEnough: { answer: "go-on", when: "the sale does not say who the buyer is", says: "One unclear sale does not stop the rest from being shared out." },
      changed: { answer: "start-again", says: "A sale that is won, lost or new changes where the hours are needed, so the reasons on an open question are drafted again. A settled one stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A lost sale needs nobody, so it is left out." },
    }),
  ],
  notYet: [{ input: Pipeline, meanwhile: "The pipeline is worked out from the opportunities, so the activity reads those." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["sales-resource-allocation"] }), DecisionRecord, {
    id: { by: "code", from: [], says: "It starts with sales-resource-allocation, so an open question is found again and not asked twice." },
    question: { by: "code", from: [], says: "The same question each time: which sales each person works on." },
    status: { by: "code", from: [], says: "It starts open, and only a person moves it on." },
    candidates: { by: "worker", from: ["people.people[].skills", "people.people[].hours_per_week", "segment.name", "segment.priority", "opportunity.title"], says: "Two or three ways to share the work, each naming who works on what and why. Code refuses a person who is not on the list." },
    reasons: { by: "worker", from: ["people.people[].skills", "goal.statement", "opportunity.pipeline_stage"], says: "What speaks for and against the options, each with the record it rests on and no worked out total." },
  })],
  closes: ["The allocation chosen, who approved it and why"],
  example: {
    business: [rec(People, team), rec(Segment, shops), rec(Segment, schools), rec(Goal, goal), rec(Opportunity, sale)],
    leaves: [rec(DecisionRecord, asked)],
    missing: [
      { input: People, set: null },
      { input: Segment, set: null, leaves: [rec(DecisionRecord, { ...asked, candidates: [bySale] })] },
      { input: Goal, set: null, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, open] })] },
      { input: Opportunity, set: null, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, aim] })] },
    ],
    notGoodEnough: [{ input: People, set: { mode: "solo", people: [team.people[0]] } }],
    changed: [{ input: Opportunity, set: { pipeline_stage: "won" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, aim, won] })] }],
    takenBack: [{ input: Goal, set: { status: "dropped" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, open] })] }],
  },
};
