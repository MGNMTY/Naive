// What each written activity of Enable service delivery resources leaves in a business, run for real.
//   node "packages/naive/src/functions/service-delivery/5.2-manage-service-delivery-resources/5.2.3-enable-service-delivery-resources/program-test.ts"
//
// Every record is practice text. It stands for no business and no person.
import { holds, type Leaf, type Rec } from "../../run-an-activity-for-tests.ts";
import { program } from "./program.ts";

const TODAY = "2026-12-01";
/** A request one of these activities has to leave. */
const asked = (from: string, wants: string, subject: string, basis: readonly string[], ...about: string[]): Leaf => ({ record: "request", value: { id: `wants-${wants}--${subject}`, wants, from, basis, raised: TODAY, status: "requested" }, says: { about } });
/** A request another activity raised. It has to stay as it stands. */
const elsewhere = (from: string, wants: string, subject: string): Rec => ({ id: `wants-${wants}--${subject}`, wants, about: "Practice request", from, basis: ["service-offer/practice-offer"], raised: "2026-11-20", status: "requested" });

const OFFER = { id: "practice-offer", name: "Practice offer", outcome: "The customer has a report", includes: ["One report"], price_model: "fixed", process: "practice-process", skills: [{ skill: "practice-skill", level: 2 }], status: "offered" };
const { process: _process, ...UNWRITTEN } = OFFER;
const { skills: _skills, ...UNSKILLED } = OFFER;

// The second offer needs more of the same skill, beside one held at exactly its level and one whose need names no level.
const SECOND = { ...OFFER, id: "second-offer", name: "Second offer", skills: [{ skill: "practice-skill", level: 3 }, { skill: "held-skill", level: 2 }, { skill: "any-skill" }] };
const DRAFT = { ...OFFER, id: "draft-offer", name: "Draft offer", skills: [{ skill: "draft-skill", level: 4 }, { skill: "practice-skill", level: 5 }], status: "draft" };
const SKILL = { id: "practice-skill", name: "Practice skill", held_by: [{ person: "practice-person", level: 1 }] };
const SKILLS = [SKILL, { id: "held-skill", name: "Held skill", held_by: [{ person: "practice-person", level: 2 }] }, { id: "any-skill", name: "Any skill", held_by: [{ person: "practice-person" }] }, { id: "draft-skill", name: "Draft skill" }];
const learn = (basis: readonly string[], ...about: string[]) => asked("5.2.3.1", "training-plan", "skill--practice-skill", [...basis.map((o) => `service-offer/${o}`), "skill/practice-skill"], ...about);
const BOTH = ["practice-offer", "second-offer"], LEARN = learn(BOTH, "level 3", "Practice skill", "Practice offer", "Second offer");

holds(program, "5.2.3.1", {
  given: { "service-offer": [OFFER, SECOND, DRAFT], skill: SKILLS, request: [elsewhere("5.2.3.3", "training-plan", "training-plan--practice-plan")] },
  leaves: [LEARN],
  without: [],
  notGoodEnough: [
    { record: "service-offer", put: [UNSKILLED], leaves: [learn(["second-offer"], "level 3", "Practice skill", "Second offer")], said: "service-offer/practice-offer" },
    { record: "service-offer", put: [{ ...OFFER, skills: [] }], leaves: [learn(["second-offer"], "level 3", "Practice skill", "Second offer")], said: "service-offer/practice-offer" },
    { record: "skill", put: [{ ...SKILL, held_by: [{ person: "practice-person" }] }], leaves: [LEARN] },
  ],
  changed: [
    { record: "service-offer", put: [{ ...SECOND, status: "retired" }], leaves: [learn(["practice-offer"], "level 2", "Practice skill", "Practice offer")] },
    { record: "service-offer", put: [{ ...OFFER, skills: [{ skill: "practice-skill" }] }], leaves: [learn(["second-offer"], "level 3", "Practice skill", "Second offer")] },
    // A skill nobody has written down is one nobody holds.
    { record: "service-offer", put: [{ ...OFFER, skills: [...OFFER.skills, { skill: "unwritten-skill", level: 1 }] }], leaves: [LEARN, asked("5.2.3.1", "training-plan", "skill--unwritten-skill", ["service-offer/practice-offer"], "level 1", "unwritten-skill", "Practice offer")] },
    { record: "skill", put: [{ ...SKILL, name: "Renamed skill" }], leaves: [learn(BOTH, "level 3", "Renamed skill", "Practice offer", "Second offer")] },
    { record: "skill", put: [{ ...SKILL, held_by: [{ person: "practice-person", level: 2 }] }], leaves: [learn(["second-offer"], "level 3", "Practice skill", "Second offer")] },
  ],
  takenBack: [
    { record: "skill", put: [{ ...SKILL, held_by: [{ person: "practice-person", level: 1 }, { person: "second-person", level: 3 }] }], leaves: [LEARN] },
    { record: "service-offer", put: [{ ...OFFER, status: "retired" }, { ...SECOND, status: "retired" }], leaves: [LEARN] },
  ],
});

const teach = (offer: string, ...about: string[]) => asked("5.2.3.2", "knowledge-article", `service-offer--${offer}`, [`service-offer/${offer}`], ...about);
const TEACH = teach("practice-offer", "Practice offer", "practice-process");

holds(program, "5.2.3.2", {
  // Somebody has asked for the second offer's material already.
  given: { "service-offer": [OFFER, SECOND, DRAFT], request: [elsewhere("5.1.2.6", "knowledge-article", "service-offer--second-offer")] },
  leaves: [TEACH],
  without: [],
  notGoodEnough: [
    { record: "service-offer", put: [UNWRITTEN], leaves: [], said: "service-offer/practice-offer" },
    { record: "service-offer", put: [UNWRITTEN], leaves: [], said: "5.1.2.4" },
  ],
  changed: [
    { record: "service-offer", put: [{ ...OFFER, name: "Renamed offer" }], leaves: [teach("practice-offer", "Renamed offer", "practice-process")] },
    { record: "service-offer", put: [{ ...OFFER, process: "second-process" }], leaves: [teach("practice-offer", "Practice offer", "second-process")] },
    { record: "service-offer", put: [{ ...DRAFT, status: "offered" }], leaves: [TEACH, teach("draft-offer", "Draft offer", "practice-process")] },
  ],
  takenBack: [
    { record: "service-offer", put: [{ ...OFFER, status: "retired" }], leaves: [TEACH] },
    { record: "service-offer", put: [UNWRITTEN], leaves: [TEACH] },
  ],
});

const PLAN = { id: "practice-plan", name: "Practice plan", status: "approved", needs: [{ id: "need", competency: "practice-skill" }],
  actions: [{ id: "shadowing", need: "need", method: "on-the-job" }, { id: "dated-course", need: "need", method: "course", starts: "2026-12-10" }, { id: "hiring", need: "need", method: "hire" }] };
const { actions: _actions, ...PLANLESS } = PLAN;
const DATED = { ...PLAN, actions: PLAN.actions.map((a) => ({ ...a, starts: "2026-12-10" })) };
const HOURS = [{ id: "practice-person", name: "Practice person", role: "founder", hours_per_week: 12 }, { id: "second-person", name: "Second person", role: "founder", hours_per_week: 0 }];
const { hours_per_week: _hours, ...UNKNOWN } = HOURS[1]!;
const team = (...people: Rec[]): Rec => ({ venture: "practice", mode: "team", people });
const dates = (...about: string[]) => asked("5.2.3.3", "training-plan", "training-plan--practice-plan", ["training-plan/practice-plan"], ...about);
const KNOWN = ["practice-person", "12", "second-person", "0"], UNDATED = ["Practice plan", "shadowing", "hiring"], DATES = dates(...UNDATED, ...KNOWN);

holds(program, "5.2.3.3", {
  given: { "training-plan": [PLAN, { ...DATED, id: "dated-plan", name: "Dated plan" }, { ...PLAN, id: "old-plan", name: "Old plan", status: "superseded" }, { ...PLANLESS, id: "retired-plan", name: "Retired plan", status: "retired" }],
    people: [team(...HOURS)], request: [elsewhere("5.2.3.1", "training-plan", "skill--practice-skill")] },
  leaves: [DATES],
  without: [{ record: "people", put: null, leaves: [dates(...UNDATED, "not known")] }],
  notGoodEnough: [
    { record: "training-plan", put: [PLANLESS], leaves: [dates("Practice plan", "actions", ...KNOWN)] },
    { record: "training-plan", put: [{ ...PLAN, actions: [] }], leaves: [dates("Practice plan", "actions", ...KNOWN)] },
    { record: "people", put: [team(HOURS[0]!, UNKNOWN)], leaves: [dates(...UNDATED, "practice-person", "12", "second-person", "not known")] },
  ],
  changed: [
    { record: "training-plan", put: [{ ...PLAN, name: "Renamed plan" }], leaves: [dates("Renamed plan", "shadowing", "hiring", ...KNOWN)] },
    { record: "training-plan", put: [{ ...PLAN, id: "second-plan", name: "Second plan", status: "draft" }], leaves: [DATES, asked("5.2.3.3", "training-plan", "training-plan--second-plan", ["training-plan/second-plan"], "Second plan", "shadowing", "hiring", ...KNOWN)] },
    { record: "people", put: [team({ ...HOURS[0]!, hours_per_week: 7 }, HOURS[1]!)], leaves: [dates(...UNDATED, "practice-person", "7", "second-person", "0")] },
    { record: "people", put: null, leaves: [dates(...UNDATED, "not known")] },
  ],
  takenBack: [
    { record: "training-plan", put: [DATED], leaves: [DATES] },
    { record: "training-plan", put: [{ ...PLAN, status: "superseded" }], leaves: [DATES] },
  ],
});

/**
 * One taught action of each kind an activity answers for, each closing a need of its own: one that starts today with no
 * record, one with a record, and one of tomorrow. The neighbour's action and a hire have started too.
 */
const taught = (at: string, other: string, method: string, second: string, notHere: string): void => {
  const action = (id: string, how: string, starts?: string) => ({ id, need: `${id}-need`, method: how, ...(starts ? { starts } : {}) });
  const TAUGHT = { id: "practice-plan", name: "Practice plan", status: "approved", needs: ["today", "recorded", "tomorrow", "elsewhere", "hiring"].map((id) => ({ id: `${id}-need`, competency: `${id}-skill` })),
    actions: [action("today", method, TODAY), action("recorded", second, "2026-11-02"), action("tomorrow", method, "2026-12-02"), action("elsewhere", notHere, "2026-11-02"), action("hiring", "hire", "2026-11-02")] };
  // The same action in another plan, which the record does not name.
  const SECOND_PLAN = { ...TAUGHT, id: "second-plan", name: "Second plan", actions: [action("recorded", second, "2026-11-30")] };
  const but = (id: string, starts?: string) => ({ ...TAUGHT, actions: TAUGHT.actions.map((a) => a.id === id ? action(id, a.method, starts) : a) });
  const RECORD = { id: "practice-record", person: "practice-person", title: "Practice training", verb: "completed", completed_on: "2026-11-20", competency: "recorded-skill", plan: "practice-plan" };
  const { plan: _plan, ...UNPLANNED } = RECORD, { competency: _competency, ...UNNAMED } = RECORD;
  const record = (id: string, plan = "practice-plan") => asked(at, "training-record", `training-plan--${plan}-${id}`, [`training-plan/${plan}`], id);
  const NOW = record("today"), LATE = record("recorded", "second-plan"), EVERY = [NOW, LATE, record("recorded")];

  holds(program, at, {
    given: { "training-plan": [TAUGHT, SECOND_PLAN], "training-record": [RECORD], request: [elsewhere(other, "training-record", "training-plan--practice-plan-elsewhere")] },
    leaves: [NOW, LATE],
    without: [{ record: "training-record", put: null, leaves: EVERY }],
    notGoodEnough: [
      { record: "training-plan", put: [but("today")], leaves: [LATE] },
      { record: "training-record", put: [UNPLANNED], leaves: EVERY },
      { record: "training-record", put: [UNNAMED], leaves: EVERY },
    ],
    changed: [
      { record: "training-plan", put: [but("tomorrow", "2026-11-30")], leaves: [NOW, LATE, record("tomorrow")] },
      { record: "training-record", put: [{ ...RECORD, competency: "tomorrow-skill" }], leaves: EVERY },
      { record: "training-record", put: null, leaves: EVERY },
    ],
    takenBack: [
      { record: "training-record", put: [{ ...RECORD, id: "second-record", competency: "today-skill" }], leaves: [NOW] },
      { record: "training-plan", put: [but("today", "2026-12-02")], leaves: [NOW] },
      // Both at once, so a person is asked about each.
      { record: "training-plan", put: [but("today"), { ...SECOND_PLAN, actions: [] }], leaves: [NOW, LATE] },
    ],
  });
};
taught("5.2.3.4", "5.2.3.5", "on-the-job", "coaching", "course");
taught("5.2.3.5", "5.2.3.4", "course", "certification", "coaching");
