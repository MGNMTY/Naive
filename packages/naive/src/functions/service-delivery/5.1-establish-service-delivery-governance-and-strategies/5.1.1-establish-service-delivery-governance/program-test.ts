// What each written activity of Establish service delivery governance leaves in a business, run for real.
//   node "packages/naive/src/functions/service-delivery/5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/program-test.ts"
//
// Every record is practice text. It stands for no business and no person.
import assert from "node:assert/strict";
import { test } from "node:test";
import { holds, problemsOf, type Case, type Leaf, type Rec } from "../../run-an-activity-for-tests.ts";
import { program } from "./program.ts";

const JOB = { id: "practice-job", client: "practice-customer", title: "Practice job", status: "closed", closed_on: "2026-11-28", closed_by: "practice-person", deliverables: [{ id: "report", description: "Practice report", acceptance: "The customer reads it and says yes", status: "accepted" }] };
const { closed_on: _closedOn, ...UNDATED } = JOB;
const { closed_by: _closedBy, ...REOPENED } = { ...UNDATED, status: "active" };
const survey = (...about: string[]): Leaf => ({ record: "request", value: { id: "wants-survey--service-engagement--practice-job", wants: "survey", from: "5.1.1.4", basis: ["service-engagement/practice-job"], raised: "2026-12-01", status: "requested" }, says: { about } });

const OFFER = { id: "practice-review", name: "Practice review", outcome: "The customer has a report", includes: ["One report"], price_model: "fixed", owner: "practice-person", status: "offered" };
const { owner: _owner, ...UNOWNED } = OFFER;
const SECOND = { ...OFFER, id: "second-review", name: "Second review", owner: "practice-lead" };
const DRAFT = { ...OFFER, id: "third-review", name: "Third review", status: "draft" };
const GOAL = { id: "practice-goal", statement: "Every practice job ends in a report", kind: "function", status: "active" };
const MET = { ...GOAL, id: "second-goal", statement: "The first practice job is done", status: "met" };
/** The end of the reasons when the last one cites this record, so one left out is seen not to follow it. */
const last = (cited: string): string => `"${cited}"}]}]`;

const governance = (...reasons: string[]): Leaf => ({ record: "decision-record", value: { id: "delivery-governance", options: ["each offer's owner", "the founder for all three"], class: "ownership-or-control", status: "open" }, says: { question: ["change of scope", "deliverable", "offer"], reasons } });
const [OWNED, LEAD] = [["Practice review", "practice-person", "service-offer/practice-review"], ["Second review", "practice-lead", "service-offer/second-review"]] as const;

holds(program, "5.1.1.1", {
  given: { "service-offer": [OFFER, SECOND, DRAFT], goal: [GOAL, MET] },
  leaves: [governance(...OWNED, ...LEAD, GOAL.statement, "function", last("goal/practice-goal"))],
  without: [{ record: "goal", put: null, leaves: [governance(...OWNED, ...LEAD, last("service-offer/second-review"))] }],
  notGoodEnough: [
    { record: "service-offer", put: [UNOWNED], leaves: [governance("Practice review", "founder", "service-offer/practice-review", ...LEAD, last("goal/practice-goal"))] },
    { record: "service-offer", put: [{ ...OFFER, status: "retired" }, { ...SECOND, status: "draft" }], leaves: [], said: "the records call for nothing" },
    { record: "goal", put: [{ ...GOAL, status: "proposed" }], leaves: [governance(...OWNED, ...LEAD, last("service-offer/second-review"))] },
  ],
  changed: [
    { record: "service-offer", put: [{ ...OFFER, owner: "another-practice-person" }], leaves: [governance("another-practice-person", ...LEAD)] },
    { record: "service-offer", put: [{ ...DRAFT, status: "offered" }], leaves: [governance(...OWNED, ...LEAD, "Third review", "service-offer/third-review")] },
    { record: "goal", put: [{ ...GOAL, statement: "Every practice job ends on its day" }], leaves: [governance(...OWNED, "Every practice job ends on its day", "goal/practice-goal")] },
    { record: "goal", put: null, leaves: [governance(...OWNED, ...LEAD, last("service-offer/second-review"))] },
  ],
  takenBack: [{ record: "service-offer", put: [{ ...OFFER, status: "retired" }, { ...SECOND, status: "retired" }], leaves: [governance(...OWNED, ...LEAD, last("goal/practice-goal"))] }],
});

/** Its review day is today, so it has come. The day after has not. */
const DUE = { ...OFFER, review_due: "2026-12-01" }, LATER = { ...SECOND, review_due: "2026-12-02" };
const PAST = [{ ...DRAFT, review_due: "2026-11-01" }, { ...DRAFT, id: "fourth-review", name: "Fourth review", status: "retired", review_due: "2026-11-01" }];
const SURVEY = { id: "practice-survey", name: "Practice survey", status: "completed", closes: "2026-11-20", questions: [{ id: "happy", text: "Was the report useful?", answer: "scale-0-10" }] };
const OPEN = { ...SURVEY, id: "second-survey", name: "Practice open survey", status: "active", closes: "2026-12-10" };

const direction = (offer: Rec, ...reasons: string[]): Leaf => ({ record: "decision-record", value: { id: `delivery-direction-${String(offer["id"])}`, options: ["grow", "change", "keep", "retire"], class: "change-direction", status: "open" }, says: { question: [String(offer["name"])], reasons: [String(offer["name"]), `service-offer/${String(offer["id"])}`, ...reasons] } });
const SERVES = [GOAL.statement, "goal/practice-goal"], ASKED = ["Practice survey", "2026-11-20", last("survey/practice-survey")];

holds(program, "5.1.1.3", {
  given: { "service-offer": [DUE, ...PAST], goal: [GOAL, MET], survey: [SURVEY, OPEN] },
  leaves: [direction(DUE, "2026-12-01", ...SERVES, ...ASKED)],
  without: [
    { record: "goal", put: null, leaves: [direction(DUE, "2026-12-01", "no goal was found", ...ASKED)] },
    { record: "survey", put: null, leaves: [direction(DUE, "2026-12-01", ...SERVES, "no customer was asked")] },
  ],
  notGoodEnough: [
    { record: "service-offer", put: [OFFER], leaves: [direction(OFFER, "no date", ...SERVES, ...ASKED)] },
    { record: "service-offer", put: [{ ...DUE, status: "draft" }], leaves: [], said: "the records call for nothing" },
    { record: "goal", put: [{ ...GOAL, status: "dropped" }], leaves: [direction(DUE, "no goal was found", ...ASKED)] },
    { record: "survey", put: [{ ...SURVEY, status: "cancelled" }], leaves: [direction(DUE, ...SERVES, "no customer was asked")] },
  ],
  changed: [
    { record: "service-offer", put: [{ ...DUE, name: "Practice long review", review_due: "2026-11-30" }], leaves: [direction({ ...DUE, name: "Practice long review" }, "2026-11-30", ...SERVES, ...ASKED)] },
    // A second service on the same day, raised beside the first by the closed survey.
    { record: "service-offer", put: [LATER], leaves: [direction(DUE, "2026-12-01", ...SERVES, ...ASKED), direction(LATER, "2026-12-02", ...SERVES, ...ASKED)] },
    { record: "goal", put: [{ ...GOAL, statement: "Every practice job ends on its day" }], leaves: [direction(DUE, "Every practice job ends on its day", ...ASKED)] },
    { record: "goal", put: null, leaves: [direction(DUE, "no goal was found", ...ASKED)] },
    { record: "survey", put: [{ ...OPEN, status: "completed" }], leaves: [direction(DUE, ...SERVES, "Practice survey", "survey/practice-survey", "Practice open survey", last("survey/second-survey"))] },
    { record: "survey", put: null, leaves: [direction(DUE, ...SERVES, "no customer was asked")] },
  ],
  takenBack: [{ record: "service-offer", put: [{ ...DUE, status: "retired" }], leaves: [direction(DUE, "2026-12-01", ...SERVES, ...ASKED)] }],
});

// A service whose review is still ahead is raised by a closed survey and by nothing else, so its cause goes when the survey does.
const RAISED = direction(LATER, "2026-12-02", ...SERVES, ...ASKED);
const BY_SURVEY: Case = {
  given: { "service-offer": [LATER], goal: [GOAL], survey: [SURVEY, OPEN] },
  leaves: [RAISED],
  without: [{ record: "survey", put: null, leaves: [], said: "the records call for nothing" }],
  notGoodEnough: [{ record: "survey", put: [{ ...SURVEY, status: "active" }], leaves: [], said: "the records call for nothing" }],
  changed: [],
  takenBack: [{ record: "survey", put: null, leaves: [RAISED] }, { record: "survey", put: [{ ...SURVEY, status: "active" }], leaves: [RAISED] }],
};
test("5.1.1.3: a closed survey raises a service whose review day is still ahead", async () => assert.deepEqual(await problemsOf(program, "5.1.1.3", BY_SURVEY, []), []));

holds(program, "5.1.1.4", {
  given: { "service-engagement": [JOB, { ...REOPENED, id: "running-job", title: "Running job" }] },
  leaves: [survey("Practice job", "satisfied")],
  without: [],
  notGoodEnough: [{ record: "service-engagement", put: [UNDATED], leaves: [survey("Practice job", "not recorded")] }],
  changed: [{ record: "service-engagement", put: [{ ...JOB, title: "Practice second job" }], leaves: [survey("Practice second job")] }],
  takenBack: [{ record: "service-engagement", put: [REOPENED], leaves: [survey("Practice job")] }],
});
