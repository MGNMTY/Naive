// What each written activity of Establish service delivery governance leaves in a business, run for real.
//   node "packages/naive/src/functions/service-delivery/5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/program-test.ts"
//
// Every record is practice text. It stands for no business and no person.
import { holds, type Leaf } from "../../run-an-activity-for-tests.ts";
import { program } from "./program.ts";

const JOB = { id: "practice-job", client: "practice-customer", title: "Practice job", status: "closed", closed_on: "2026-11-28", closed_by: "practice-person", deliverables: [{ id: "report", description: "Practice report", acceptance: "The customer reads it and says yes", status: "accepted" }] };
const { closed_on: _closedOn, ...UNDATED } = JOB;
const { closed_by: _closedBy, ...REOPENED } = { ...UNDATED, status: "active" };
const survey = (...about: string[]): Leaf => ({ record: "request", value: { id: "wants-survey-practice-job", wants: "survey", from: "5.1.1.4", basis: ["service-engagement/practice-job"], raised: "2026-12-01", status: "requested" }, says: { about } });

holds(program, "5.1.1.4", {
  given: { "service-engagement": [JOB, { ...REOPENED, id: "running-job", title: "Running job" }] },
  leaves: [survey("Practice job", "satisfied")],
  without: [],
  notGoodEnough: [{ record: "service-engagement", put: [UNDATED], leaves: [survey("Practice job", "not recorded")] }],
  changed: [{ record: "service-engagement", put: [{ ...JOB, title: "Practice second job" }], leaves: [survey("Practice second job")] }],
  takenBack: [{ record: "service-engagement", put: [REOPENED], leaves: [survey("Practice job")] }],
});
