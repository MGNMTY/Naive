// What 3.5.3.8 "Identify staffing requirements" is to write. It is specified and not built: the element still writes
// nothing, so a role a bid needs and nobody fills is never asked for. The team plan itself belongs to Human capital.
import { create } from "../../../../../engine/program/acts.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { E3_5_3_8 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const sale: Opportunity = {
  id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02", expected_close: "2026-05-01",
  qualification: { decision_criteria: "Bread before 7:30 each school day" },
};
const team: TeamPlan = { venture: "test-business", roles: [{ id: "test-baker", name: "Test baker", occupant: "person", needed_by: "validation", status: "filled" }] };
const withDriver = (status: "open" | "filled"): TeamPlan["roles"] => [...team.roles, { id: "test-driver", name: "Test driver", occupant: "person", needed_by: "scale", status }];

const about = (day: string, who: string): string => `A test driver for Daily bread for the test school, if we win it: gets the bread there before 7:30 each school day. ${who} A contractor would do until we know that we have won. Needed by ${day}, the day the sale is expected to close.`;
const nobody = "The team plan has a test baker and no driver.", noPlan = "There is no team plan yet, so nobody is shown to do this.";
const ask: Request = { id: "wants-team-plan-test-school-bread-other-roles", wants: "team-plan", about: about("2026-05-01", nobody), from: "3.5.3.8", basis: ["opportunity/test-school-bread", "team-plan/test-business"], raised: "2026-03-02", status: "requested" };
/** The same need once the plan has the role, so the request carries that role's id. */
const openRole = rec(Request, { ...ask, id: "wants-team-plan-test-school-bread-test-driver", about: about("2026-05-01", "The team plan has the role of test driver, and it is still open.") });
const noTeam = [rec(Request, { ...ask, about: about("2026-05-01", noPlan), basis: ["opportunity/test-school-bread"] })];

export const specification: Specification = {
  activity: E3_5_3_8,
  says: "Working out who a bid needs raises a request to the team plan for each role the work calls for that the plan has open, and one more for the roles the plan does not have, saying what the person must be able to do, whether to hire or contract, and the day they are needed; roles already filled are read from the team plan and written nowhere else.",
  inputs: [
    input(Opportunity, ["id", "title", "qualification", "expected_close", "pipeline_stage"], {
      missing: { answer: "stop", says: "With no sale on record there is no work to find people for." },
      notGoodEnough: { answer: "ask-its-maker", days: 3, when: "nothing says what the buyer will judge us on or when the deal should close", says: "A role needs a task and a day, so whoever works the sale is asked for both." },
      changed: { answer: "start-again", says: "When the day moves, so does the day the person is needed, so a request nobody has answered is brought up to date. An answered one stays, and a new one is raised beside it." },
      takenBack: { answer: "stop", says: "Nobody should be found for a sale that is lost." },
    }),
    input(TeamPlan, ["venture", "roles"], {
      missing: { answer: "go-on", says: "Without a team plan nobody can be shown to fill the role, so it is asked for, and the request says that there is no plan yet." },
      notGoodEnough: { answer: "go-on", when: "the plan has the role and it is still open", says: "The role is known and empty, so the request names it and adds the day this work needs it filled." },
      changed: { answer: "start-again", says: "A role that has come free needs a request. A role the plan has gained and not filled gets a request under its own id. The open request for roles the plan did not have is then drawn up again without it. When no role is left on an open request, because the last was filled or moved, it says so, and a person can withdraw it." },
      takenBack: { answer: "go-on", says: "It is treated as if there were no plan, and the request says so." },
    }),
  ],
  writes: [writes(create(Request, "id", { ids: ["wants-team-plan-"] }), Request, {
    id: { by: "code", from: ["opportunity.id", "team-plan.roles[].id"], says: "It starts with wants-team-plan, then the sale. A role the team plan has open adds the id it has there. All the roles the plan does not have go on one request, which ends in other-roles, so the open one is found again by the sale alone and another wording never raises a second." },
    wants: { by: "code", from: [], says: "Always the team plan, which Human capital owns." },
    about: { by: "worker", from: ["opportunity.title", "opportunity.qualification.decision_criteria", "opportunity.expected_close", "team-plan.roles[].name", "team-plan.roles[].status"], says: "The role in plain words, or each role when the plan does not have them: what the person does and must be able to do, that nobody fills it, whether to hire or contract, and the day they are needed, as the sale gives it." },
    from: { by: "code", from: [], says: "This activity." },
    basis: { by: "code", from: ["opportunity.id", "team-plan.venture"], says: "The records the request rests on." },
    raised: { by: "code", from: [], says: "The day it is raised." },
    status: { by: "code", from: [], says: "Requested. The owner of the team plan answers it." },
  }, { fields: ["about", "basis"], until: "the owner of the team plan has answered it", after: { beside: "The same id with the day the new one is raised at its end." } })],
  stillNeeds: [
    { type: "service-solution", says: "Every role the work needs with its hours by week or month (takes.people[].role, takes.people[].spread[]), and what the staffing numbers assume (assumptions[])." },
    { type: "opportunity.service", says: "Which service the sale led to, so that the people assigned to it can be read from there." },
  ],
  closes: ["The vacancies left, and whether to hire or contract for each"],
  example: {
    business: [rec(Opportunity, sale), rec(TeamPlan, team)],
    leaves: [rec(Request, ask)],
    missing: [
      { input: Opportunity, set: null },
      { input: TeamPlan, set: null, leaves: noTeam },
    ],
    notGoodEnough: [
      { input: Opportunity, set: { qualification: undefined, expected_close: null } },
      { input: TeamPlan, set: { roles: withDriver("open") }, leaves: [openRole] },
    ],
    changed: [
      { input: Opportunity, set: { expected_close: "2026-06-01" }, leaves: [rec(Request, { ...ask, about: about("2026-06-01", nobody) })] },
      { input: TeamPlan, set: { roles: withDriver("open") }, leaves: [rec(Request, { ...ask, about: "The role of test driver for Daily bread for the test school is in the team plan now and has a request of its own, so a person can withdraw this one." }), openRole] },
      { input: TeamPlan, set: { roles: withDriver("filled") }, leaves: [rec(Request, { ...ask, about: "The role of test driver for Daily bread for the test school has been filled since this was asked, so a person can withdraw the request." })] },
    ],
    takenBack: [
      { input: Opportunity, set: { pipeline_stage: "lost" } },
      { input: TeamPlan, set: null, leaves: noTeam },
    ],
    answered: [{ record: Request, set: { status: "approved" }, then: {
      input: Opportunity, set: { expected_close: "2026-06-01" }, now: "2026-03-09T09:00:00Z",
      leaves: [rec(Request, { ...ask, id: "wants-team-plan-test-school-bread-other-roles-2026-03-09", about: about("2026-06-01", nobody), raised: "2026-03-09" })],
    } }],
  },
};
