// What each written activity of Create and manage resource plan leaves in a business, run for real.
//   node "packages/naive/src/functions/service-delivery/5.2-manage-service-delivery-resources/5.2.2-create-and-manage-resource-plan/program-test.ts"
//
// Every record is practice text. It stands for no business and no person.
import { holds, type Leaf, type Rec } from "../../run-an-activity-for-tests.ts";
import { program } from "./program.ts";

const request = (from: string, wants: string, subject: string, basis: readonly string[], about: readonly string[]): Leaf => ({ record: "request", value: { id: `wants-${wants}--${subject}`, wants, from, basis, raised: "2026-12-01", status: "requested" }, says: { about } });
const JOB = { id: "practice-job", client: "practice-customer", title: "Practice job", status: "active", start: "2026-11-02", end: "2027-02-26", deliverables: [{ id: "report", description: "Practice report", acceptance: "The customer reads it and says yes", status: "in-progress" }] };

// 5.2.2.1: two offers need one skill the register lacks, and one needs a skill that is retired. A skill that is held, a draft
// and a retired offer call for nothing.
const OFFER = { id: "practice-review", name: "Practice review", outcome: "The customer has a report", includes: ["One report"], price_model: "fixed", status: "offered", skills: [{ skill: "practice-interviewing", level: 2 }, { skill: "practice-writing", level: 1 }] };
const SECOND = { ...OFFER, id: "practice-workshop", name: "Practice workshop", skills: [{ skill: "practice-drawing" }, { skill: "practice-interviewing", level: 3 }] };
const OFFERS = [OFFER, SECOND, { ...OFFER, id: "draft-offer", name: "Draft offer", status: "draft", skills: [{ skill: "practice-singing", level: 1 }] }, { ...OFFER, id: "retired-offer", name: "Retired offer", status: "retired", skills: [{ skill: "practice-interviewing", level: 4 }] }];
const WRITING = { id: "practice-writing", name: "Practice writing", status: "active" }, DRAWING = { id: "practice-drawing", name: "Practice drawing", status: "retired" };
const skill = (id: string, offers: readonly string[], ...about: string[]): Leaf => request("5.2.2.1", "skill", `skill--${id}`, offers.map((o) => `service-offer/${o}`), [id, ...about]);
const interviewing = skill("practice-interviewing", ["practice-review", "practice-workshop"], "Practice review", "level 2", "Practice workshop", "level 3");
const drawing = skill("practice-drawing", ["practice-workshop"], "Practice workshop", "not known"), writing = skill("practice-writing", ["practice-review"], "Practice review", "level 1");
const { skills: _skills, ...UNSKILLED } = SECOND;

holds(program, "5.2.2.1", {
  given: { "service-offer": OFFERS, skill: [WRITING, DRAWING] },
  leaves: [interviewing, drawing],
  without: [{ record: "skill", put: null, leaves: [interviewing, drawing, writing] }],
  notGoodEnough: [
    { record: "service-offer", put: [UNSKILLED], leaves: [skill("practice-interviewing", ["practice-review"], "Practice review", "level 2")], said: "Practice workshop" },
    { record: "service-offer", put: [{ ...SECOND, skills: [] }], leaves: [skill("practice-interviewing", ["practice-review"], "Practice review", "level 2")], said: "Practice workshop" },
    { record: "skill", put: [{ id: "practice-interviewing", name: "Practice interviewing", status: "proposed" }], leaves: [drawing] },
    { record: "skill", put: [{ id: "practice-interviewing", name: "Practice interviewing" }], leaves: [drawing] },
  ],
  changed: [
    { record: "service-offer", put: [{ ...OFFER, name: "Practice long review", skills: [{ skill: "practice-interviewing", level: 5 }] }], leaves: [skill("practice-interviewing", ["practice-review", "practice-workshop"], "Practice long review", "level 5", "Practice workshop", "level 3"), drawing] },
    { record: "service-offer", put: [{ ...SECOND, status: "retired", skills: [{ skill: "practice-drawing" }] }, { ...OFFER, skills: [...OFFER.skills, { skill: "practice-drawing", level: 4 }] }], leaves: [skill("practice-interviewing", ["practice-review"], "Practice review", "level 2"), skill("practice-drawing", ["practice-review"], "Practice review", "level 4")] },
    { record: "skill", put: [{ ...WRITING, status: "retired" }], leaves: [interviewing, drawing, writing] },
    { record: "skill", put: null, leaves: [interviewing, drawing, writing] },
  ],
  takenBack: [
    { record: "service-offer", put: [{ ...SECOND, skills: [{ skill: "practice-interviewing", level: 3 }] }], leaves: [drawing] },
    { record: "skill", put: [{ ...DRAWING, status: "active" }], leaves: [drawing] },
  ],
});

// 5.2.2.3: a place nobody fills on a running job is put to the person. A filled one, and one on a job that is not running, are not.
const PLACE = { id: "place-one", role: "practice-interviewer", skills: [{ skill: "practice-listening", level: 2 }, { skill: "practice-writing" }], starts: "2026-12-14", ends: "2027-01-01", hours_per_week: 17 };
const HOLDER = { kind: "person", id: "practice-person" }, FILLED = { id: "place-two", role: "practice-lead", holder: HOLDER, hours_per_week: 23 };
const GAP = { ...JOB, assignments: [PLACE, FILLED] };
const IDLE = ["proposed", "paused"].map((status) => ({ ...GAP, id: `${status}-job`, title: `The ${status} job`, status }));
const budget = (id: string, start: string, end: string) => ({ id, title: "Practice budget", currency: "USD", scenario: "base", start, end, opening_cash: { amount: 1000, as_of: "2026-12-01", source: "money/_summary" }, lines: [{ category: "contractors", period: start, kind: "spend", amount: 500, source: "assumption" }] });
const cover = (budgets: readonly string[], role = "practice-interviewer", hours = "17"): Leaf => ({
  record: "decision-record", value: { id: "cover-practice-job-place-one", options: ["hire", "subcontract", "defer the work", "decline the work"], class: "spend-money", status: "open" },
  says: { question: [role, "Practice job"], reasons: [role, hours, "practice-listening", "practice-writing", "service-engagement/practice-job", ...(budgets.length ? budgets.map((b) => `budget/${b}`) : ["no budget was found", "not known to be covered"])] },
});
const { hours_per_week: _hours, ...UNSTATED } = PLACE, { starts: _starts, ends: _ends, ...UNDATED } = PLACE;
// The place's days run from December to the first day of January, so a budget for either month alone could pay for it.
const DECEMBER = budget("december-budget", "2026-10", "2026-12"), JANUARY = budget("january-budget", "2027-01", "2027-12");
const BEFORE = budget("december-budget", "2026-01", "2026-11"), AFTER = budget("january-budget", "2027-02", "2027-12");

holds(program, "5.2.2.3", {
  given: { "service-engagement": [GAP, ...IDLE], budget: [DECEMBER, JANUARY] },
  leaves: [cover(["december-budget", "january-budget"])],
  without: [{ record: "budget", put: null, leaves: [cover([])] }],
  notGoodEnough: [
    { record: "service-engagement", put: [{ ...GAP, assignments: [UNSTATED, FILLED] }], leaves: [cover(["december-budget"], "practice-interviewer", "not known")] },
    { record: "budget", put: [BEFORE, AFTER], leaves: [cover([])] },
  ],
  changed: [
    { record: "service-engagement", put: [{ ...GAP, assignments: [{ ...PLACE, role: "practice-listener", hours_per_week: 29 }, FILLED] }], leaves: [cover(["december-budget", "january-budget"], "practice-listener", "29")] },
    // With no days of its own the place takes the job's, and those are over before either budget starts.
    { record: "service-engagement", put: [{ ...GAP, start: "2026-08-03", end: "2026-09-25", assignments: [UNDATED, FILLED] }], leaves: [cover([])] },
    { record: "budget", put: [BEFORE, AFTER], leaves: [cover([])] },
    { record: "budget", put: null, leaves: [cover([])] },
  ],
  takenBack: [
    { record: "service-engagement", put: [{ ...GAP, assignments: [{ ...PLACE, holder: HOLDER }, FILLED] }], leaves: [cover(["december-budget"])] },
    { record: "service-engagement", put: [{ ...GAP, status: "paused" }], leaves: [cover(["december-budget"])] },
  ],
});

// 5.2.2.4: the person said to subcontract the first place, to hire for the third, and has not answered for the fourth.
const THIRD = { ...PLACE, id: "place-three", role: "practice-writer" }, FOURTH = { ...PLACE, id: "place-four", role: "practice-reader" };
const GAPS = { ...JOB, assignments: [PLACE, FILLED, THIRD, FOURTH] };
const decided = (place: string, status: string, answer?: string) => ({ id: `cover-practice-job-${place}`, question: "How should we cover this place?", options: ["hire", "subcontract", "defer the work", "decline the work"], class: "spend-money", status, ...(answer ? { answer } : {}) });
const YES = decided("place-one", "decided", "subcontract");
const supplier = (id: string, status: string, ...supplies: string[]) => ({ id, name: "Practice supplier", supplies, status });
const SUPPLIERS = [supplier("practice-agency", "approved", "practice-listening"), supplier("practice-bureau", "approved", "practice-catering", "practice-interviewer"), supplier("practice-caterer", "approved", "practice-catering"), supplier("practice-candidate", "candidate", "practice-interviewer"), supplier("practice-partner", "conditional", "practice-interviewer")];
const requisition = (place: string, suppliers: readonly string[], ...about: string[]): Leaf => request("5.2.2.4", "requisition", `service-engagement--practice-job-${place}`, [`decision-record/cover-practice-job-${place}`, ...suppliers.map((s) => `supplier/${s}`)], ["Practice job", ...about]);
const OF_IT = ["practice-agency", "practice-bureau"], TERMS = ["practice-interviewer", "17 hours a week", "2026-12-14", "2027-01-01"];

holds(program, "5.2.2.4", {
  given: { "decision-record": [YES, decided("place-three", "decided", "hire"), decided("place-four", "open"), { ...YES, id: "cover-finished-job-place-one" }], "service-engagement": [GAPS, { ...GAPS, id: "finished-job", status: "closed" }], supplier: SUPPLIERS },
  leaves: [requisition("place-one", OF_IT, ...TERMS)],
  without: [{ record: "supplier", put: null, leaves: [requisition("place-one", [], ...TERMS)] }],
  notGoodEnough: [
    { record: "decision-record", put: [decided("place-one", "open")], leaves: [] },
    { record: "decision-record", put: [decided("place-one", "deferred", "subcontract")], leaves: [] },
    { record: "service-engagement", put: [{ ...GAPS, assignments: [UNDATED] }], leaves: [requisition("place-one", OF_IT, "practice-interviewer", "17 hours a week", "not known")] },
    { record: "service-engagement", put: [{ ...GAPS, assignments: [UNSTATED] }], leaves: [requisition("place-one", OF_IT, "practice-interviewer", "not known", "2026-12-14", "2027-01-01")] },
    { record: "supplier", put: SUPPLIERS.map((s) => ({ ...s, status: s.status === "approved" ? "suspended" : s.status })), leaves: [requisition("place-one", [], ...TERMS)] },
  ],
  changed: [
    { record: "decision-record", put: [decided("place-three", "decided", "subcontract")], leaves: [requisition("place-one", OF_IT, ...TERMS), requisition("place-three", ["practice-agency"], "practice-writer", "17 hours a week", "2026-12-14", "2027-01-01")] },
    { record: "service-engagement", put: [{ ...GAPS, assignments: [{ ...PLACE, hours_per_week: 29, ends: "2027-01-29" }] }], leaves: [requisition("place-one", OF_IT, "practice-interviewer", "29 hours a week", "2026-12-14", "2027-01-29")] },
    { record: "supplier", put: [supplier("practice-candidate", "approved", "practice-interviewer")], leaves: [requisition("place-one", ["practice-agency", "practice-bureau", "practice-candidate"], ...TERMS)] },
    { record: "supplier", put: null, leaves: [requisition("place-one", [], ...TERMS)] },
  ],
  takenBack: [
    { record: "decision-record", put: [decided("place-one", "decided", "decline the work")], leaves: [requisition("place-one", OF_IT, ...TERMS)] },
    { record: "service-engagement", put: [{ ...GAPS, assignments: [{ ...PLACE, holder: HOLDER }] }], leaves: [requisition("place-one", OF_IT, ...TERMS)] },
  ],
});

// 5.2.2.6: the week today is in runs from Monday 2026-11-30 to Sunday 2026-12-06. One person is over their hours, one is
// exactly at them, one gives none and has none, and one has not said.
const person = (id: string, name: string, hours?: number) => ({ id, name, role: "practice-role", ...(hours === undefined ? {} : { hours_per_week: hours }) });
const BUSY = person("practice-busy", "Practice busy", 30), EVEN = person("practice-even", "Practice even", 21), NONE = person("practice-none", "Practice none", 0), UNASKED = person("practice-unasked", "Practice unasked");
// Once a business names its people only one of them may answer, so the practice person who answers is always among them.
const team = (...people: readonly Rec[]) => [{ venture: "practice", mode: "team", people: [person("practice-person", "Practice person", 40), ...people] }];
const place = (id: string, holder: string, hours: number | null, more: Rec = {}) => ({ id, role: `practice-${id}`, holder: { kind: "person", id: holder }, ...(hours === null ? {} : { hours_per_week: hours }), ...more });
const ONE = { ...JOB, id: "job-one", title: "Practice job one", assignments: [
  place("lead", "practice-busy", 19, { ends: "2026-11-30" }), place("over", "practice-busy", 40, { ends: "2026-11-29" }), place("review", "practice-even", 21), place("chat", "practice-unasked", 50),
  // A supplier's own id may be the same as a person's.
  place("machine", "practice-busy", 41, { holder: { kind: "supplier", id: "practice-busy" } }), { id: "empty", role: "practice-empty", hours_per_week: 42 },
] };
const TWO = { ...JOB, id: "job-two", title: "Practice job two", assignments: [place("draft", "practice-busy", 12.5, { starts: "2026-12-06" }), place("later", "practice-busy", 43, { starts: "2026-12-07" })] };
const JOBS = [ONE, TWO, { ...TWO, id: "ended-job", title: "Ended job", end: "2026-11-29", assignments: [place("past", "practice-busy", 44)] }, { ...TWO, id: "proposed-job", title: "Proposed job", status: "proposed" }];
/** The request for one person's shifts. It is named for the place that takes them past their hours, never for the person. */
const shifts = (who: typeof BUSY, past: string, jobs: readonly string[], ...about: string[]): Leaf => request("5.2.2.6", "shift-schedule", `service-engagement--${past}`, [`people/${who.id}`, ...jobs.map((j) => `service-engagement/${j}`)], [who.name, ...about]);
const busy = shifts(BUSY, "job-two-draft", ["job-one", "job-two"], "31.5 hours a week", "gives 30");

holds(program, "5.2.2.6", {
  given: { people: team(BUSY, EVEN, NONE, UNASKED), "service-engagement": JOBS },
  leaves: [busy],
  without: [],
  notGoodEnough: [
    { record: "people", put: team(person("practice-busy", "Practice busy"), EVEN), leaves: [], said: "Practice busy" },
    { record: "service-engagement", put: [{ ...TWO, assignments: [...TWO.assignments, place("unstated", "practice-busy", null)] }], leaves: [shifts(BUSY, "job-two-draft", ["job-one", "job-two"], "31.5 hours a week", "gives 30", "practice-unstated", "Practice job two")] },
    // The hours left are fewer than the person gives, and a place that states none adds none.
    { record: "service-engagement", put: [{ ...TWO, assignments: [place("draft", "practice-busy", null)] }], leaves: [] },
  ],
  changed: [
    { record: "people", put: team({ ...BUSY, hours_per_week: 25 }, { ...EVEN, hours_per_week: 20 }, NONE, UNASKED), leaves: [shifts(BUSY, "job-two-draft", ["job-one", "job-two"], "31.5 hours a week", "gives 25"), shifts(EVEN, "job-one-review", ["job-one"], "21 hours a week", "gives 20")] },
    { record: "service-engagement", put: [{ ...TWO, assignments: [place("draft", "practice-busy", 14), place("help", "practice-none", 2)] }], leaves: [shifts(BUSY, "job-two-draft", ["job-one", "job-two"], "33 hours a week", "gives 30"), shifts(NONE, "job-two-help", ["job-two"], "2 hours a week", "gives 0")] },
    // One more place beside those that were too many already is said in the same request.
    { record: "service-engagement", put: [{ ...TWO, assignments: [...TWO.assignments, place("extra", "practice-busy", 5, { starts: "2026-12-06" })] }], leaves: [shifts(BUSY, "job-two-draft", ["job-one", "job-two"], "36.5 hours a week", "gives 30")] },
  ],
  takenBack: [
    { record: "people", put: team({ ...BUSY, hours_per_week: 31.5 }, EVEN, NONE, UNASKED), leaves: [busy] },
    { record: "service-engagement", put: [{ ...TWO, status: "closed" }], leaves: [busy] },
  ],
});
