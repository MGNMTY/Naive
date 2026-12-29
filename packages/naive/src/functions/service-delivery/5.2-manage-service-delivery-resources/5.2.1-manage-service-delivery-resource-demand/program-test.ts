// What each written activity of Manage service delivery resource demand leaves in a business, run for real.
//   node "packages/naive/src/functions/service-delivery/5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/program-test.ts"
//
// Every record is practice text. It stands for no business and no person. Today is 2026-12-01, so the quarter ahead is
// 2027-q1, from 2027-01-01 to 2027-03-31.
import { holds, type Leaf, type Rec } from "../../run-an-activity-for-tests.ts";
import { program } from "./program.ts";

const HOLDER = { kind: "person", id: "practice-person" };
const job = (id: string, more: Rec): Rec => ({ id, client: "practice-customer", title: `Practice ${id}`, status: "active", deliverables: [{ id: "report", description: "Practice report", acceptance: "The customer reads it and says yes", status: "planned" }], ...more });
const change = (id: string, status: string) => ({ id, change: "Practice change", status });
/** The one request a run leaves for a forecast. */
const forecastWanted = (from: string, subject: string, basis: readonly string[], ...about: string[]): Leaf => ({ record: "request", value: { id: `wants-forecast--forecast--${subject}`, wants: "forecast", from, basis, raised: "2026-12-01", status: "requested" }, says: { about } });

// 5.2.1.3. The ending job is the only one that ends in the quarter. The long and the spring job run into it and neither ends nor changes there.
const ENDING = job("ending-job", { start: "2026-10-01", end: "2027-03-31", objectives: [{ id: "quick", statement: "Practice answers come in a day" }] });
const LONG = job("long-job", { client: "second-customer", start: "2026-10-01", end: "2027-06-30", changes: [change("agreed-change", "approved"), change("refused-change", "rejected")] });
const SPRING = job("spring-job", { client: "third-customer", start: "2027-03-31", end: "2027-12-31" });
const { end: _end, ...ENDLESS } = LONG;
const { end: _endingEnd, ...NEVER_ENDING } = ENDING;
const IN_QUARTER = ["service-engagement/ending-job", "service-engagement/long-job", "service-engagement/spring-job"];
const expected = (...about: string[]): Leaf => forecastWanted("5.2.1.3", "delivery-hours-2027-q1", IN_QUARTER, "2027-q1", "ending-job", "practice-customer", "long-job", "second-customer", "spring-job", "third-customer", ...about);

holds(program, "5.2.1.3", {
  given: { "service-engagement": [ENDING, LONG, SPRING,
    job("before-job", { start: "2026-10-01", end: "2026-12-31" }), job("after-job", { start: "2027-04-01", end: "2027-12-31", changes: [change("later-change", "requested")] }),
    job("paused-job", { status: "paused", start: "2026-10-01", end: "2027-02-01" }), job("proposed-job", { status: "proposed", start: "2027-01-01", end: "2027-02-01" })] },
  leaves: [expected("2027-03-31", "Practice answers come in a day", "2027-06-30")],
  without: [],
  notGoodEnough: [
    { record: "service-engagement", put: [ENDLESS], leaves: [expected("no end")] },
    { record: "service-engagement", put: [NEVER_ENDING], leaves: [] },
  ],
  changed: [
    { record: "service-engagement", put: [{ ...ENDING, end: "2027-01-01" }], leaves: [expected("2027-01-01")] },
    { record: "service-engagement", put: [{ ...ENDING, end: "2027-08-31", changes: [change("open-change", "requested")] }], leaves: [expected("2027-08-31", "open-change")] },
  ],
  takenBack: [
    { record: "service-engagement", put: [{ ...ENDING, end: "2027-04-01", changes: [change("open-change", "approved")] }], leaves: [expected()] },
    { record: "service-engagement", put: [{ ...ENDING, end: "2026-12-31" }], leaves: [expected()] },
    { record: "service-engagement", put: [{ ...ENDING, status: "closed" }], leaves: [expected()] },
  ],
});

// 5.2.1.4. 20 and 10 hours on the first job, whose last day is the first of the quarter, and 8 on the second from its last day.
const LEAD = { id: "lead", role: "practice-lead", holder: HOLDER, hours_per_week: 20 };
const { hours_per_week: _leadHours, ...LEAD_NO_HOURS } = LEAD;
const HELPER = { id: "helper", role: "practice-helper", hours_per_week: 10 }, BEFORE = { id: "before", role: "practice-helper", holder: HOLDER, ends: "2026-12-31", hours_per_week: 5 };
const FIRST = job("first-job", { start: "2026-10-01", end: "2027-01-01", assignments: [LEAD, HELPER, BEFORE] });
const SECOND = job("second-job", { start: "2026-10-01", end: "2027-12-31", assignments: [{ id: "specialist", role: "practice-specialist", holder: HOLDER, starts: "2027-03-31", hours_per_week: 8 }, { id: "after", role: "practice-helper", starts: "2027-04-01", hours_per_week: 3 }] });
const OPEN = { id: "open-opportunity", title: "Practice opportunity", pipeline_stage: "proposal", source: "inbound", created: "2026-11-02T09:00:00Z" };
const CUSTOMERS = { id: "wants-forecast--forecast--delivery-hours-2027-q1", wants: "forecast", about: "the delivery hours customers expect in 2027-q1", from: "5.2.1.3", basis: ["service-engagement/first-job"], raised: "2026-11-30", status: "requested" };
const agreed = (hours: number, asCustomersExpect: boolean, ...reasons: string[]): Leaf => ({ record: "decision-record",
  value: { id: "agreed-demand-2027-q1", options: [`the figure worked out: ${hours} hours a week`, ...(asCustomersExpect ? ["the figure customers expect"] : []), "another figure"], class: "set-priorities", status: "open" },
  says: { question: ["2027-q1"], reasons: ["service-engagement/first-job", "service-engagement/second-job", "8 hours a week", ...(asCustomersExpect ? ["request/wants-forecast--forecast--delivery-hours-2027-q1"] : []), ...reasons] }, never: { reasons: ["lost-opportunity", "paused-job"] } });
const toPlanFor = forecastWanted("5.2.1.4", "delivery-hours-2027-q1", ["decision-record/agreed-demand-2027-q1"], "2027-q1");

holds(program, "5.2.1.4", {
  given: {
    "service-engagement": [FIRST, SECOND, job("paused-job", { status: "paused", assignments: [{ ...LEAD, hours_per_week: 40 }] })],
    opportunity: [OPEN, { ...OPEN, id: "lost-opportunity", pipeline_stage: "lost" }],
    request: [CUSTOMERS, { ...CUSTOMERS, id: "wants-survey--service-engagement--first-job", wants: "survey", about: "how satisfied the customer is", from: "5.1.1.4" }],
  },
  leaves: [agreed(38, true, "30 hours a week", "opportunity/open-opportunity")],
  without: [
    { record: "opportunity", put: null, leaves: [agreed(38, true, "running engagements alone")] },
    { record: "request", put: null, leaves: [agreed(38, false, "opportunity/open-opportunity"), toPlanFor] },
  ],
  notGoodEnough: [
    { record: "service-engagement", put: [{ ...FIRST, assignments: [LEAD_NO_HOURS, HELPER, BEFORE] }], leaves: [agreed(18, true, "10 hours a week", "lead", "left out")] },
    { record: "opportunity", put: [{ ...OPEN, pipeline_stage: "won" }], leaves: [agreed(38, true, "running engagements alone")] },
    { record: "request", put: [{ ...CUSTOMERS, status: "rejected" }], leaves: [agreed(38, false)] },
    // The request was withdrawn because nothing called for it, and asked again under a new id when something did.
    { record: "request", put: [{ ...CUSTOMERS, status: "withdrawn", note: "withdrawn because nothing called for it" }, { ...CUSTOMERS, id: `${CUSTOMERS.id}-again` }], leaves: [agreed(38, true, `request/${CUSTOMERS.id}-again`)] },
  ],
  changed: [
    { record: "service-engagement", put: [{ ...FIRST, assignments: [{ ...LEAD, hours_per_week: 25 }, HELPER, BEFORE] }], leaves: [agreed(43, true, "35 hours a week")] },
    { record: "opportunity", put: [{ ...OPEN, id: "second-opportunity", pipeline_stage: "lead" }], leaves: [agreed(38, true, "opportunity/open-opportunity", "opportunity/second-opportunity")] },
    { record: "opportunity", put: null, leaves: [agreed(38, true, "running engagements alone")] },
    { record: "request", put: [{ ...CUSTOMERS, status: "rejected" }], leaves: [agreed(38, false)] },
    { record: "request", put: null, leaves: [agreed(38, false), toPlanFor] },
  ],
  takenBack: [{ record: "service-engagement", put: [{ ...FIRST, status: "closed" }, { ...SECOND, status: "closed" }], leaves: [agreed(38, true)] }],
});

// 5.2.1.6 and 5.2.1.7. A demand line is asked for engagement by engagement, so the lines of one period are added up.
const line = (period: string, quantity: number, measure = "delivery hours a week") => ({ period, measure, quantity });
const forecast = (id: string, period_start: string, period_end: string, lines: readonly Rec[], more: Rec = {}): Rec => ({ id, kind: "demand", scenario: "base", period_start, period_end, lines, ...more });

// 5.2.1.6. 20 hours from the first job and 12 from the later one are assigned in the quarter, against 25 and 15 forecast.
const AHEAD = (...lines: readonly Rec[]): Rec => forecast("practice-ahead", "2027-01-01", "2027-03-31", lines);
const LATER = (specialist: Rec): Rec => job("later-job", { start: "2026-10-01", end: "2027-12-31", assignments: [{ id: "specialist", role: "practice-specialist", holder: HOLDER, starts: "2027-03-31", ...specialist }, { id: "after", role: "practice-helper", holder: HOLDER, starts: "2027-04-01", hours_per_week: 3 }] });
const revised = (hours: number, against: number, ...about: string[]): Leaf => forecastWanted("5.2.1.6", "practice-ahead", ["forecast/practice-ahead", "service-engagement/first-job", "service-engagement/later-job"], "2027-q1", `${hours} hours are assigned against ${against} forecast`, ...about);

holds(program, "5.2.1.6", {
  given: {
    forecast: [AHEAD(line("2027-q1", 25), line("2027-q1", 15), line("2027-q1", 500, "units")),
      // As forecast: 20 hours and the 5 that end with December.
      forecast("practice-december", "2026-12-01", "2026-12-31", [line("2026-12", 25)]),
      forecast("practice-ended", "2026-07-01", "2026-09-30", [line("2026-q3", 99)]), forecast("practice-cash", "2027-01-01", "2027-03-31", [line("2027-q1", 99)], { kind: "cash" }), forecast("practice-replaced", "2027-01-01", "2027-03-31", [line("2027-q1", 99)], { status: "superseded" })],
    "service-engagement": [FIRST, LATER({ hours_per_week: 12 }), job("paused-job", { status: "paused", assignments: [{ ...LEAD, hours_per_week: 40 }] })],
  },
  leaves: [revised(32, 40)],
  without: [],
  notGoodEnough: [
    { record: "forecast", put: [AHEAD(line("2027-q1", 500, "units"))], leaves: [forecastWanted("5.2.1.6", "practice-ahead", ["forecast/practice-ahead", "service-engagement/first-job", "service-engagement/later-job"], "practice-ahead", "2027-01-01", "2027-03-31", "no demand line")] },
    { record: "service-engagement", put: [LATER({})], leaves: [forecastWanted("5.2.1.6", "practice-ahead", ["forecast/practice-ahead", "service-engagement/first-job"], "2027-q1", "20 hours are assigned against 40 forecast", "specialist", "later-job", "left out")] },
  ],
  changed: [
    { record: "forecast", put: [AHEAD(line("2027-q1", 30), line("2027-q1", 15))], leaves: [revised(32, 45)] },
    // Month by month: January and March are as forecast, and nobody is assigned in February.
    { record: "forecast", put: [AHEAD(line("2027-01", 20), line("2027-02", 6), line("2027-03", 12))], leaves: [forecastWanted("5.2.1.6", "practice-ahead", ["forecast/practice-ahead"], "2027-02", "0 hours are assigned against 6 forecast")] },
    { record: "service-engagement", put: [LATER({ hours_per_week: 14 })], leaves: [revised(34, 40)] },
  ],
  takenBack: [
    { record: "forecast", put: [AHEAD(line("2027-q1", 17), line("2027-q1", 15))], leaves: [revised(32, 40)] },
    { record: "service-engagement", put: [LATER({ hours_per_week: 20 })], leaves: [revised(32, 40)] },
  ],
});

// 5.2.1.7. 20 hours from the first job, 9 from the later one and 2 from one closed since were assigned in the third quarter of 2026, against 25 and 15 forecast.
const ENDED = (lines: readonly Rec[], more: Rec = { assumptions: ["Practice customers renew"] }): Rec => forecast("practice-ended", "2026-07-01", "2026-09-30", lines, more);
const SUMMER = [line("2026-q3", 25), line("2026-q3", 15)];
const EARLIER = job("first-job", { start: "2026-07-01", end: "2027-01-01", assignments: [LEAD, HELPER, { id: "after", role: "practice-helper", holder: HOLDER, starts: "2026-12-01", hours_per_week: 7 }] });
const LAST_DAY = (specialist: Rec): Rec => job("later-job", { start: "2026-07-01", end: "2027-12-31", assignments: [{ id: "specialist", role: "practice-specialist", holder: HOLDER, starts: "2026-09-30", ends: "2026-09-30", ...specialist }] });
const method = (forecastHours: number, assigned: number, ...reasons: string[]): Leaf => ({ record: "decision-record",
  value: { id: "forecasting-method", question: "Should we change how we work out the demand for delivery?", options: ["keep the method", "change what it assumes", "use another method"], class: "set-priorities", status: "open" },
  says: { reasons: ["forecast/practice-ended", "service-engagement/first-job", "2026-q3", String(forecastHours), String(assigned), `missed by ${forecastHours - assigned}`, ...reasons] } });

const FINISHED = job("finished-job", { status: "closed", start: "2026-06-01", end: "2026-12-31", closed_on: "2026-09-30", closed_by: "practice-person", assignments: [{ ...LEAD, hours_per_week: 2 }] });

holds(program, "5.2.1.7", {
  given: {
    forecast: [ENDED(SUMMER),
      // Ended and right, ending today and so not ended, and no forecast of demand.
      forecast("practice-exact", "2026-10-01", "2026-11-30", [line("practice autumn", 20)]), forecast("practice-today", "2026-10-01", "2026-12-01", [line("practice autumn", 99)]),
      forecast("practice-cash", "2026-07-01", "2026-09-30", [line("2026-q3", 99)], { kind: "cash" }), forecast("practice-units", "2026-07-01", "2026-09-30", [line("2026-q3", 99, "units")])],
    "service-engagement": [EARLIER, LAST_DAY({ hours_per_week: 9 }), FINISHED, job("paused-job", { status: "paused", assignments: [{ ...LEAD, hours_per_week: 40 }] })],
  },
  leaves: [method(40, 31, "Practice customers renew", "service-engagement/later-job")],
  without: [],
  notGoodEnough: [
    { record: "forecast", put: [ENDED(SUMMER, {})], leaves: [method(40, 31, "no assumptions")] },
    { record: "service-engagement", put: [LAST_DAY({})], leaves: [method(40, 22, "specialist", "left out", "service-engagement/later-job")] },
  ],
  changed: [
    { record: "forecast", put: [ENDED([line("2026-q3", 30), line("2026-q3", 15)], { assumptions: ["Practice customers wait"] })], leaves: [method(45, 31, "Practice customers wait")] },
    { record: "service-engagement", put: [LAST_DAY({ hours_per_week: 11 })], leaves: [method(40, 33)] },
  ],
  takenBack: [
    { record: "forecast", put: [ENDED([line("2026-q3", 16), line("2026-q3", 15)])], leaves: [method(40, 31)] },
    { record: "service-engagement", put: [LAST_DAY({ hours_per_week: 18 })], leaves: [method(40, 31)] },
  ],
});
