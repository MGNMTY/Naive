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

const ana = { id: "test-ana", name: "Test Ana", role: "founder", skills: ["talking to shop owners"], hours_per_week: 20 };
const ben = { id: "test-ben", name: "Test Ben", role: "marketing-and-sales-lead", skills: ["running workshops"], hours_per_week: 10 };
const team: People = { venture: "test-business", mode: "team", people: [ana, ben] };
const shops: Segment = { id: "test-shops", status: "active", name: "Test shops", definition: "Test shops whose owner does the buying", priority: "primary" };
const schools: Segment = { id: "test-schools", status: "active", name: "Test schools", definition: "Test schools that book a workshop for a class", priority: "secondary" };
const goal: Goal = { id: "test-first-ten", statement: "Win ten test shops this year", kind: "function", status: "active" };
const sale: Opportunity = { id: "test-bakery-sale", title: "Test workshop for Test Bakery", account: "test-bakery", pipeline_stage: "qualified", source: "referral", created: "2026-02-20T09:00:00Z" };
const unclear: Opportunity = { id: "test-market-interest", title: "Interest shown at a test market", pipeline_stage: "lead", source: "event", created: "2026-02-22T09:00:00Z" };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const byGroup = { id: "by-buyer-group", label: "Test Ana works the test shops and Test Ben the test schools", why: "Each works with the buyers they know best.", proposed_by: agent };
const together = { id: "shops-first", label: "Both work the test shops first", why: "All the hours go to the group the business is pursuing first.", proposed_by: agent };
const bySale = { id: "by-open-sale", label: "Test Ana works the sale to Test Bakery and Test Ben finds the next one", why: "The open sale stays with the person who talks to shop owners.", proposed_by: agent };
const byStep = { id: "by-step", label: "Test Ana speaks to the buyers and Test Ben runs the workshops they ask to see", why: "Each does the part they are used to.", proposed_by: agent };
const known = { claim: "Test Ana is used to talking to shop owners, and Test Ben to running workshops", kind: "context" as const, citations: [{ ref: "people/people.json", locator: "people[].skills" }] };
const hours = (ben: number) => ({ claim: `Test Ana gives 20 hours a week and Test Ben ${ben}`, kind: "context" as const, citations: [{ ref: "people/people.json", locator: "people[].hours_per_week" }] });
const alike = (why: string) => ({ claim: why, kind: "context" as const, citations: [{ ref: "test-shops", locator: "priority" }, { ref: "test-schools", locator: "priority" }] });
const schoolsAim = { claim: "The goal is to win test schools, which speaks for putting more hours there", kind: "context" as const, citations: [{ ref: "test-first-ten" }] };
const aim = { claim: "The goal is to win test shops, which speaks for putting more hours there", kind: "context" as const, citations: [{ ref: "test-first-ten" }] };
const open = { claim: "The sale to Test Bakery is open and needs someone on it now", kind: "context" as const, citations: [{ ref: "test-bakery-sale" }] };
const won = { claim: "The sale to Test Bakery is won, so its hours are free for the next one", kind: "context" as const, citations: [{ ref: "test-bakery-sale" }] };
const asked: DecisionRecord = { id: "sales-resource-allocation-2026-q1", question: "Which sales does each person work on?", status: "open", candidates: [byGroup, together], reasons: [known, hours(10), aim, open] };
const decided = { status: "decided" as const, answer: "shops-first", decided_by: "Test Founder", decided_at: "2026-03-02T09:00:00Z" };
const bothFirst: DecisionRecord = { ...asked, candidates: [byGroup, bySale], reasons: [known, hours(10), aim, alike("The test shops and the test schools now come first together"), open] };

export const specification: Specification = {
  activity: E3_5_1_7,
  says: "Once a quarter Naive drafts two or three ways to share the sales work among the people who sell, with the reasons for each, and keeps them as one open decision that a person answers; how much is in the pipeline stays worked out from the open sales.",
  inputs: [
    input(People, ["mode", "people"], {
      missing: { answer: "wait", days: 14, says: "Nobody can be given work until the business has said who is in it, so it waits for the list of people and asks for it after 14 days." },
      notGoodEnough: { answer: "stop", when: "one person does everything, or only one is on the list", says: "With one person there is nothing to share out, so no question is asked." },
      changed: { answer: "start-again", says: "When someone joins, leaves or has other hours, the ways to share the work are drafted again. An answer a person already gave stays, and a new proposal waits beside it." },
      takenBack: { answer: "wait", days: 14, says: "Without a list of people there is nobody to share the work among." },
    }),
    input(Segment, ["name", "definition", "status", "priority"], {
      missing: { answer: "go-on", says: "The work can still be shared by open sale or by the part of the work each person does, so there are two ways to choose from." },
      notGoodEnough: { answer: "go-on", when: "no group has a priority", says: "The groups are treated alike and the reasons say so. Putting one group first is then no option." },
      changed: { answer: "start-again", says: "Another group coming first can move people, so an open question gets new options. A settled one stays, and a new proposal waits beside it." },
      takenBack: { answer: "go-on", says: "A retired group gets nobody, and the work is shared over what is left." },
    }),
    input(Goal, ["statement", "status"], {
      missing: { answer: "go-on", says: "The options can still be judged by what each person can do and which sales are open." },
      notGoodEnough: { answer: "go-on", when: "the goal is only proposed", says: "A goal nobody has agreed is not used as a reason." },
      changed: { answer: "start-again", says: "Another goal can favour another option, so the reasons on an open question are drafted again. A settled one stays, and a new proposal waits beside it." },
      takenBack: { answer: "go-on", says: "A dropped goal is left out of the reasons, and the options stand." },
    }),
    input(Opportunity, ["title", "account", "pipeline_stage"], {
      missing: { answer: "go-on", says: "With no open sale the work is shared by group of buyers." },
      notGoodEnough: { answer: "go-on", when: "the sale does not say who the buyer is", says: "That sale is left out, and the rest is shared out." },
      changed: { answer: "start-again", says: "A sale that is won, lost or new changes where the hours are needed, so the reasons on an open question are drafted again. A settled one stays, and a new proposal waits beside it." },
      takenBack: { answer: "go-on", says: "A lost sale needs nobody, so it is left out." },
    }),
  ],
  notYet: [{ input: Pipeline, meanwhile: "The pipeline is worked out from the opportunities, so the activity reads those." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["sales-resource-allocation"] }), DecisionRecord, {
    id: { by: "code", from: [], says: "It starts with sales-resource-allocation, then the year and the quarter, so it is asked once a quarter and an open question is found again." },
    question: { by: "code", from: [], says: "The same question each time: which sales each person works on." },
    status: { by: "code", from: [], says: "It starts open, and only a person moves it on." },
    candidates: { by: "worker", from: ["people.people[].skills", "people.people[].hours_per_week", "segment.name", "segment.definition", "segment.priority", "opportunity.title"], says: "Two or three ways to share the work, each naming who works on what and why. There are never fewer than two, because two people can always split it by group, by sale or by the part each does. Code refuses a person who is not on the list." },
    reasons: { by: "worker", from: ["people.people[].skills", "people.people[].hours_per_week", "goal.statement", "segment.priority", "opportunity.title", "opportunity.pipeline_stage"], says: "What speaks for and against the options, each with the record it rests on and no worked out total." },
  }, { fields: ["candidates", "reasons"], until: "a person has answered it", after: { field: "proposed", says: "An answer a person gave stays as it is. The id of the option that fits now waits here until a person takes it or leaves it. An option that is new is first added to the candidates, and none is taken off." } })],
  closes: [],
  example: {
    business: [rec(People, team), rec(Segment, shops), rec(Segment, schools), rec(Goal, goal), rec(Opportunity, sale), rec(Opportunity, unclear)],
    leaves: [rec(DecisionRecord, asked)],
    missing: [
      { input: People, set: null },
      { input: Segment, set: null, leaves: [rec(DecisionRecord, { ...asked, candidates: [bySale, byStep] })] },
      { input: Goal, set: null, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, hours(10), open] })] },
      { input: Opportunity, set: null, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, hours(10), aim] })] },
    ],
    notGoodEnough: [
      { input: People, set: { mode: "solo", people: [ana] } },
      { input: People, set: { people: [ana] } },
      { input: Segment, set: { priority: undefined }, leaves: [rec(DecisionRecord, { ...asked, candidates: [byGroup, bySale], reasons: [known, hours(10), aim, alike("Nobody has said which group of buyers comes first, so they are treated alike"), open] })] },
      { input: Goal, set: { status: "proposed" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, hours(10), open] })] },
      { input: Opportunity, set: { account: undefined }, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, hours(10), aim] })] },
    ],
    changed: [
      { input: People, set: { people: [ana, { ...ben, hours_per_week: 30 }] }, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, hours(30), aim, open] })] },
      { input: Segment, set: { priority: "primary" }, leaves: [rec(DecisionRecord, bothFirst)] },
      { input: Goal, set: { statement: "Win ten test schools this year" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, hours(10), schoolsAim, open] })] },
      { input: Opportunity, set: { pipeline_stage: "won" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, hours(10), aim, won] })] },
    ],
    takenBack: [
      { input: People, set: { people: [] } },
      { input: Segment, set: { status: "retired" }, leaves: [rec(DecisionRecord, { ...asked, candidates: [bySale, byStep] })] },
      { input: Goal, set: { status: "dropped" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, hours(10), open] })] },
      { input: Opportunity, set: { pipeline_stage: "lost" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [known, hours(10), aim] })] },
    ],
    answered: [
      { record: DecisionRecord, set: decided, then: { input: Segment, set: { priority: "primary" }, leaves: [rec(DecisionRecord, { ...asked, ...decided, proposed: { answer: "by-buyer-group", drafted_by: agent } })] } },
      // The model has new reasons ready too, and the ones the person saw stay.
      { record: DecisionRecord, set: decided, then: { input: Segment, set: { priority: "primary" }, modelSays: [rec(DecisionRecord, { ...asked, candidates: [byGroup, together, bySale], reasons: bothFirst.reasons, proposed: { answer: "by-open-sale", drafted_by: agent } })], leaves: [rec(DecisionRecord, { ...asked, ...decided, candidates: [byGroup, together, bySale], proposed: { answer: "by-open-sale", drafted_by: agent } })] } },
    ],
  },
};
