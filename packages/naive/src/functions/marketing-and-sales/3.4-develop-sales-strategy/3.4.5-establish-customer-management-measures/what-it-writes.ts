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
const answeredCase: SupportCase = { id: "test-case-1", opened: "2026-05-04T09:00:00Z", first_response: "2026-05-04T15:00:00Z", channel: "email", kind: "problem", summary: "A test table came with a loose leg", status: "resolved" };
const newCase: SupportCase = { id: "test-case-2", opened: "2026-06-01T08:00:00Z", first_response: null, channel: "email", kind: "question", summary: "How to clean a test table", status: "new" };
const SEGMENT = "marketing/segments/test-cafes.json", CASE = "support/cases/test-case-1.json";

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const speed = (line: string): string => `Hours to the first answer: from the time a support case is opened to its first response, averaged each week over the cases that have one. ${line}`;
const RETURN = "Customers who come back: the share who order again within 90 days, counted each month from the sales orders, in percent. The business acts when the share is lower than the month before.";
/** The open decision, with the target and the reading for the first answer, why it is offered and the files it rests on. */
const measures = (line: string, why: string, evidence: string[]): DecisionRecord => ({
  id: "customer-management-measures", question: "Which measures show how well customers are kept, and at what reading does the business act?", status: "open", decides: { record: "metric" },
  candidates: [
    { id: "speed", label: speed(line), why, proposed_by: agent, evidence },
    { id: "speed-and-return", label: `${speed(line)} ${RETURN}`, why: `${why} The second measure shows whether customers stay, which a quick answer alone does not.`, proposed_by: agent, evidence },
  ],
  provenance: { drafted_by: agent },
});
const within = (hours: number): string => `The target is ${hours} hours, and the business acts when two weeks running are over it.`;
const NO_TARGET = "No target is set, and the business acts when a week is slower than the one before.";
const TIMES = "The support cases on record hold both times.", NEED = "Test cafes need an answer within a day when a table breaks.";
const decision = measures(within(24), `${NEED} ${TIMES}`, [SEGMENT, CASE]);
const noNeed = measures(NO_TARGET, `${TIMES} No segment that comes first says what its customers need, so no target is proposed.`, [CASE]);
const noCase = measures(within(24), `${NEED} No support case is on record yet, so there is nothing to count until one comes in.`, [SEGMENT]);
const noTimes = measures(within(24), `${NEED} No support case has the time of its first response yet, so there is nothing to count until one does.`, [SEGMENT]);

/** The measure in use with its new target, offered beside the one a person chose. */
const slower = { id: "speed-2026-06-01", label: speed(within(48)), why: `Test cafes need an answer within two days when a table breaks. ${TIMES}`, proposed_by: agent, evidence: [SEGMENT, CASE] };

export const specification: Specification = {
  activity: E3_4_5,
  says: "Establishing the customer management measures opens one decision that sets out which measures could show how well customers are kept, how each is worked out, its target where a need on record gives one, and the reading at which the business acts; a person chooses, and the figures themselves are worked out later and not kept here.",
  inputs: [
    input(Segment, ["id", "name", "status", "priority", "profile"], {
      missing: { answer: "go-on", says: "Customers can be looked after before they are grouped, so the measures are offered for all customers with no target, because nothing on record says what customers need." },
      notGoodEnough: { answer: "go-on", when: "no segment is primary, or its needs are not written", says: "Nothing says whose needs come first, so the measures are offered for all customers with no target." },
      changed: { answer: "start-again", says: "Other needs change the target, so an open decision is brought up to date. One a person has settled stays, and the new wording waits beside it." },
      takenBack: { answer: "go-on", says: "A retired segment is not pursued any more, so its needs set no target, and the measures are offered for all customers." },
    }),
    input(SupportCase, ["id", "opened", "first_response"], {
      missing: { answer: "go-on", says: "A measure is best chosen before the first case comes in, so the decision is opened and says there is nothing to count yet." },
      notGoodEnough: { answer: "go-on", when: "the case has no time of first response", says: "It is left out, and the others still count. If none has the time, the decision says that there is nothing to count yet." },
      changed: { answer: "start-again", says: "A case that is the first to gain a time, or the last to lose it, changes what can be counted, so the reasons in an open decision are brought up to date. It changes no measure, so a decision a person has settled stays as it is." },
      takenBack: { answer: "go-on", says: "A case that was filed by mistake and removed is left out, and the measures do not rest on any one case." },
    }),
  ],
  notYet: [
    { input: StakeholderProfile, meanwhile: "What customers need is read from the profile of the primary segment." },
    { input: ProductMarketFit, meanwhile: "Whether customers stay is offered as a count of repeat orders, and not as continued use of the product." },
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["customer-management-measures"] }), DecisionRecord, {
    id: { by: "code", from: [], says: "Always customer-management-measures, so the business has one decision on its customer measures and not several." },
    question: { by: "code", from: [], says: "Always the same question." },
    status: { by: "code", from: [], says: "It starts open. Only a person settles it." },
    decides: { by: "code", from: [], says: "It settles which metrics are kept for customers." },
    candidates: { by: "worker", from: ["segment.id", "segment.name", "segment.profile.needs[]", "support-case.id", "support-case.opened", "support-case.first_response"], says: "Two or more sets of measures to choose from. Each says how the measure is worked out, from which records, how often it is read and the reading at which the business acts. A target is named only when a need on record gives one. Code refuses a measure with no such reading." },
    provenance: { by: "code", from: [], says: "Says that an agent drafted the wording." },
  }, { fields: ["candidates"], until: "a person has decided", after: { field: "proposed", says: "The measure chosen stays in use. The same choice with its new target is added to the candidates, with the day at the end of its id, and that id waits here for a person." } })],
  closes: [
    "The exact definition and how the figure is worked out",
    "The target and how often it is read",
  ],
  example: {
    now: "2026-06-01T09:00:00Z",
    business: [rec(Segment, segment), rec(SupportCase, answeredCase), rec(SupportCase, newCase)],
    leaves: [rec(DecisionRecord, decision)],
    missing: [
      { input: Segment, set: null, leaves: [rec(DecisionRecord, noNeed)] },
      { input: SupportCase, set: null, leaves: [rec(DecisionRecord, noCase)] },
    ],
    notGoodEnough: [
      { input: Segment, set: { profile: undefined }, leaves: [rec(DecisionRecord, noNeed)] },
      { input: SupportCase, set: { first_response: undefined }, leaves: [rec(DecisionRecord, noTimes)] },
    ],
    changed: [
      { input: Segment, set: { profile: needs("An answer within two days when a table breaks") }, leaves: [rec(DecisionRecord, measures(within(48), `Test cafes need an answer within two days when a table breaks. ${TIMES}`, [SEGMENT, CASE]))] },
      { input: SupportCase, set: { first_response: null }, leaves: [rec(DecisionRecord, noTimes)] },
    ],
    takenBack: [
      { input: Segment, set: { status: "retired" }, leaves: [rec(DecisionRecord, noNeed)] },
      { input: SupportCase, set: null, leaves: [rec(DecisionRecord, noCase)] },
    ],
    answered: [{ record: DecisionRecord, set: { status: "decided", answer: "speed" }, then: { input: Segment, set: { profile: needs("An answer within two days when a table breaks") }, leaves: [rec(DecisionRecord, { ...decision, status: "decided", answer: "speed", candidates: [...decision.candidates ?? [], slower], proposed: { answer: slower.id, drafted_by: agent } })] } }],
  },
};
