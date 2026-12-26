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

const about = (day: string, who: string): string => `A test driver for the early round to the test school, if we win: can drive a van and be out before 7:00, on school mornings. ${who} A contractor would do until the school has renewed once. Needed by ${day}, so the search has to start before we know the result.`;
const nobody = "The team plan has a baker and no driver.";
const ask: Request = { id: "staff-for-test-school-bread-driver", wants: "team-plan", about: about("2026-05-01", nobody), from: "3.5.3.8", basis: ["opportunity/test-school-bread", "team-plan/test-business"], raised: "2026-03-05", status: "requested" };

export const specification: Specification = {
  activity: E3_5_3_8,
  says: "Working out who a bid needs raises one request to the team plan for each role the work calls for and nobody fills, saying what the person must be able to do, whether to hire or contract, and the day they are needed; roles already filled are read from the team plan and written nowhere else.",
  inputs: [
    input(Opportunity, ["id", "title", "qualification", "expected_close", "pipeline_stage"], {
      missing: { answer: "stop", says: "With no sale on record there is no work to find people for." },
      notGoodEnough: { answer: "ask-its-maker", days: 3, when: "nothing says what the buyer will judge us on or when the deal should close", says: "A role needs a task and a day, so whoever works the sale is asked for both." },
      changed: { answer: "start-again", says: "When the day moves, so does the day the person is needed, so a request nobody has answered is brought up to date. An answered one stays, and a new one is raised beside it." },
      takenBack: { answer: "stop", says: "Nobody should be found for a sale that is lost." },
    }),
    input(TeamPlan, ["venture", "roles", "recruiting"], {
      missing: { answer: "go-on", says: "Without a team plan nobody can be shown to fill the role, so it is asked for, and the request says that there is no plan yet." },
      notGoodEnough: { answer: "go-on", when: "the plan has the role and it is still open", says: "The role is known and empty, so the request names it and adds the day this work needs it filled." },
      changed: { answer: "start-again", says: "A role that has been filled needs no request, and one that has come free does." },
      takenBack: { answer: "go-on", says: "It is treated as if there were no plan, and the request says so." },
    }),
  ],
  writes: [writes(create(Request, "id", { ids: ["staff-for"] }), Request, {
    wants: { by: "code", from: [], says: "Always the team plan, which Human capital owns." },
    about: { by: "worker", from: ["opportunity.title", "opportunity.qualification.decision_criteria", "opportunity.expected_close", "team-plan.roles[].name", "team-plan.roles[].status", "team-plan.recruiting[].kind"], says: "One role in plain words: what the person does and must be able to do, that nobody fills it, whether to hire or contract, and the day they are needed. Code fills in the day." },
    from: { by: "code", from: [], says: "This activity." },
    basis: { by: "code", from: ["opportunity.id", "team-plan.venture"], says: "The records the request rests on." },
    raised: { by: "code", from: [], says: "The day it is raised." },
    status: { by: "code", from: [], says: "Requested. The owner of the team plan answers it." },
  })],
  stillNeeds: [{ type: "service-solution", says: "Every role the work needs with its hours by week or month, and what the staffing numbers assume." }],
  closes: [
    "The vacancies left, and whether to hire or contract for each",
    "The date each vacancy has to be filled by, with time to recruit",
  ],
  example: {
    business: [rec(Opportunity, sale), rec(TeamPlan, team)],
    leaves: [rec(Request, ask)],
    missing: [
      { input: Opportunity, set: null },
      { input: TeamPlan, set: null, leaves: [rec(Request, { ...ask, about: about("2026-05-01", "There is no team plan yet."), basis: ["opportunity/test-school-bread"] })] },
    ],
    notGoodEnough: [
      { input: Opportunity, set: { qualification: undefined, expected_close: null } },
      { input: TeamPlan, set: { roles: [...team.roles, { id: "test-driver", name: "Test driver", occupant: "person", needed_by: "scale", status: "open" }] }, leaves: [rec(Request, { ...ask, about: about("2026-05-01", "The team plan has the role, and it is still open.") })] },
    ],
    changed: [{ input: Opportunity, set: { expected_close: "2026-06-01" }, leaves: [rec(Request, { ...ask, about: about("2026-06-01", nobody) })] }],
    takenBack: [{ input: Opportunity, set: { pipeline_stage: "lost" } }],
  },
};
