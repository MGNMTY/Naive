// What 3.4.5 "Establish customer management measures" is to write. It is specified and not built: the element names a
// decision on the measures and its program has no work in it, so the customer figures of 3.3.5 have no measure to follow.
import { create } from "../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { owed } from "../../../../records/record-type.ts";
import { StakeholderProfile } from "../../../shared/owed.ts";
import { E3_4_5 } from "../../handles.ts";
import { input, rec, writes, type Specification } from "../../what-an-activity-writes.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

const needs = (what: string): Segment["profile"] => ({ needs: [what] });
const segment: Segment = { id: "test-cafes", name: "Test cafes", definition: "A test cafe with one shop and no buyer of its own", status: "active", priority: "primary", profile: needs("An answer within a day when a table breaks") };
const supportCase: SupportCase = { id: "test-case-1", opened: "2026-05-04T09:00:00Z", first_response: "2026-05-04T15:00:00Z", channel: "email", kind: "problem", customer: "test-cafe", summary: "A test table came with a loose leg", status: "resolved" };
const segmentFile = "marketing/segments/test-cafes.json", caseFile = "support/cases/test-case-1.json";

/** The open decision, with the target and the line for the first answer, why each set is offered and the files it rests on. */
const measures = (line: string, why: string, evidence: string[]): DecisionRecord => {
  const speed = `Hours to the first answer: from the time a support case is opened to its first response, averaged each week. ${line}`;
  return {
    id: "customer-management-measures-test", question: "Which measures show how well customers are kept, and at what reading does the business act?", status: "open", decides: { record: "metric" },
    candidates: [
      { id: "speed", label: speed, why, proposed_by: { kind: "agent", id: "marketing-and-sales-agent" }, evidence },
      { id: "speed-and-return", label: `${speed} Customers who come back: the share who order again within 90 days, counted each month from the sales orders. The target is 50 percent, and under 30 the business acts.`, why: "The second measure shows whether customers stay, which a quick answer alone does not.", proposed_by: { kind: "agent", id: "marketing-and-sales-agent" }, evidence },
    ],
  };
};
const DAY = "The target is 24 hours, and over 48 the business acts.", TWO_DAYS = "The target is 48 hours, and over 96 the business acts.";
const NEED = "Test cafes need an answer within a day, and each case holds both times.";
const decision = measures(DAY, NEED, [segmentFile, caseFile]);
const noSegment = measures(TWO_DAYS, "Each case holds both times. No segment being pursued says what customers need, so the target is a first guess.", [caseFile]);

export const specification: Specification = {
  activity: E3_4_5,
  says: "Establishing the customer management measures opens one decision that sets out which measures could show how well customers are kept, how each is worked out, its target and the reading at which the business acts; a person chooses, and the figures themselves are worked out later and not kept here.",
  inputs: [
    input(Segment, ["id", "name", "status", "priority", "profile"], {
      missing: { answer: "go-on", says: "Customers can be looked after before they are grouped, so the measures are offered for all customers, and each target is called a first guess." },
      notGoodEnough: { answer: "go-on", when: "no segment is primary, or its needs are not written", says: "The measures are offered for all customers, because nothing says whose needs come first." },
      changed: { answer: "start-again", says: "Other needs change the target and the reading at which the business acts, so an open decision is brought up to date. One a person has settled stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A retired segment is not pursued any more, so its needs set no target, and the measures are offered for all customers." },
    }),
    input(SupportCase, ["id", "opened", "first_response", "customer"], {
      missing: { answer: "go-on", says: "A measure is best chosen before the first case comes in, so the decision is opened and says the target is untested." },
      notGoodEnough: { answer: "go-on", when: "the case has no time of first response", says: "The measure can still be chosen, and the decision says that the time has to be recorded before it can be counted." },
      changed: { answer: "start-again", says: "A case that gains or loses a time changes what can be counted, so the reasons in an open decision are brought up to date. One a person has settled stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A case that was filed by mistake is left out, and the measures do not rest on any one case." },
    }),
  ],
  notYet: [
    { input: StakeholderProfile, meanwhile: "What customers need is read from the profile of the primary segment." },
    { input: ProductMarketFit, meanwhile: "Whether customers stay is offered as a count of repeat orders, and not as continued use of the product." },
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["customer-management-measures"] }), DecisionRecord, {
    question: { by: "code", from: [], says: "Always the same question, so the business has one decision on its customer measures and not several." },
    status: { by: "code", from: [], says: "It starts open. Only a person settles it." },
    decides: { by: "code", from: [], says: "It settles which metrics are kept for customers." },
    candidates: { by: "worker", from: ["segment.id", "segment.name", "segment.priority", "segment.profile.needs[]", "support-case.id", "support-case.opened", "support-case.first_response"], says: "Two or more sets of measures to choose from. Each says how the measure is worked out, from which records, how often it is read, its target and the reading at which the business acts. Code refuses a measure with no such reading." },
  })],
  closes: [
    "The exact definition and how the figure is worked out",
    "The target and how often it is read",
  ],
  example: {
    business: [rec(Segment, segment), rec(SupportCase, supportCase)],
    leaves: [rec(DecisionRecord, decision)],
    missing: [
      { input: Segment, set: null, leaves: [rec(DecisionRecord, noSegment)] },
      { input: SupportCase, set: null, leaves: [rec(DecisionRecord, measures(DAY, "Test cafes need an answer within a day. No case has come in yet, so the target is untested.", [segmentFile]))] },
    ],
    notGoodEnough: [{ input: SupportCase, set: { first_response: undefined }, leaves: [rec(DecisionRecord, measures(DAY, "Test cafes need an answer within a day. The time of the first response has to be recorded on each case first.", [segmentFile, caseFile]))] }],
    changed: [{ input: Segment, set: { profile: needs("An answer within two days when a table breaks") }, leaves: [rec(DecisionRecord, measures(TWO_DAYS, "Test cafes need an answer within two days, and each case holds both times.", [segmentFile, caseFile]))] }],
    takenBack: [{ input: Segment, set: { status: "retired" }, leaves: [rec(DecisionRecord, noSegment)] }],
  },
};
