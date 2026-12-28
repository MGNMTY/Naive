// What each Service Delivery activity that wrote no record should write. A person agreed it on December 26
// (docs/master/C2-5-service-delivery-apqc-5-0 is its base).
//
// Twenty-six of the 57 activities name no record type as an output, and 5.3.1 and 5.3.4 ask for records beside the ones
// they name. Each has one row here, and exactly one of:
//   writes     the record types that exist today and hold its result, with the source of every field
//   computed   why it rightly stores nothing: its result is worked out from records on every read
//
// The rule behind the choice of type: an activity writes its own function's records itself, asks for another
// function's record through a `request`, and puts a choice to a person as an open `decision-record`.
//
// A request is named by requestIdFor (../../engine/program/request-id.ts) after the record wanted and the record it is
// about, never after the activity that asks, so two activities that want one thing join on one request. For a part of a
// record, such as one deliverable of a job, the part's id follows the record's. It never names a person, so shifts are
// asked for about the assignment that takes somebody past the hours they give, counting theirs in the order they begin.
//
// Words the rows share, each with one meaning:
//   offered service    a service-offer whose status is offered
//   running engagement a service-engagement whose status is active
//   the quarter ahead  the calendar quarter after the one today is in, written 2027-q1
//   hours assigned     the hours_per_week of each assignment with a holder, on running engagements, whose days touch the
//                      period, and for a period that is over, on engagements closed since as well. An assignment with no starts or ends takes the engagement's
//   demand line        a line of a demand forecast whose measure is "delivery hours a week"
//   ends or changes    its end falls in the quarter, or it holds a change nobody has approved or refused yet
import { type About, requestIdFor } from "../../engine/program/request-id.ts";

/** What the activity does with an input that is not as it should be. */
export interface Input {
  readonly record: string;
  /**
   * The name the activity's element gives it today, when that name has no records of its own: a figure worked out from
   * these records, or a request or decision with no type yet. Absent when the element names the record itself.
   */
  readonly in_place_of?: string;
  /** Whether the activity can begin without it. */
  readonly required: boolean;
  /** The fields it reads. */
  readonly reads: readonly string[];
  readonly missing: string;
  readonly not_good_enough: string;
  readonly changed: string;
  readonly taken_back: string;
}
export interface Write {
  readonly record: "request" | "decision-record";
  readonly when: string;
  /** Each field written, and where its value comes from. */
  readonly fields: Readonly<Record<string, string>>;
}
export type Row = { readonly activity: string; readonly name: string } & (
  | { readonly writes: readonly Write[]; readonly inputs: readonly Input[]; readonly waits_too?: { readonly for: string; readonly what: string } }
  | { readonly computed: string }
);

/** True of every row: a run leaves alone a record a person has approved, refused or answered. */
export const ANSWERED = "a record a person has answered is left as it stands, whatever its inputs do afterwards";

const CHANGED = "writes the same record again under the same id while it is still open";
const TAKEN_BACK = "asks the person to withdraw the open record, because only a person withdraws one, and never asks again once they say to keep it";
const wants = (record: string) => `begins nothing and raises the request wants-${record}, or joins it when it is already there`;

const input = (record: string, reads: readonly string[], not_good_enough: string, more: Partial<Input> = {}): Input =>
  ({ record, required: true, reads, missing: wants(record), not_good_enough, changed: CHANGED, taken_back: TAKEN_BACK, ...more });
const optional = (record: string, reads: readonly string[], missing: string, not_good_enough: string, more: Partial<Input> = {}): Input =>
  ({ record, required: false, reads, missing, not_good_enough, changed: CHANGED, taken_back: "writes the open record again without it", ...more });

/** A request for a record another function owns. */
const ask = (type: string, subject: About, when: string, about: string, basis: string): Write => ({
  record: "request", when,
  fields: { id: requestIdFor({ id: type }, subject), wants: `the record type ${type}`, about, from: "this activity's number", basis, raised: "today, from the business clock", status: "requested, since only a person grants it" },
});
/** A choice put to a person. The class comes from governance/decision-rights.json. */
const decide = (id: string, when: string, question: string, options: string, reasons: string, decisionClass: string): Write => ({
  record: "decision-record", when,
  fields: { id, question, options, reasons, class: decisionClass, status: "open, since the person answers it" },
});

export const ROWS: readonly Row[] = [
  // 5.1.1 Establish service delivery governance
  { activity: "5.1.1.1", name: "Set up and maintain service delivery governance and management system",
    writes: [decide("delivery-governance", "a service is offered and nobody has said who governs its delivery", "Who approves a change of scope, signs off a deliverable and may change an offer?",
      "each offer's owner, or the founder for all three", "the offered services and who answers for each (service-offer owner)", "ownership-or-control")],
    inputs: [
      input("service-offer", ["id", "name", "owner", "status"], "an offer with no owner is listed in the reasons, and the founder is the only option for it"),
      optional("goal", ["id", "statement", "kind"], "the reasons name no goal", "a goal that is not active is left out"),
    ] },
  { activity: "5.1.1.3", name: "Manage service delivery development and direction",
    writes: [decide("delivery-direction-<offer id>", "an offer's review_due has come, or a survey of its customers closed", "Should this service grow, change, stay as it is or be retired?",
      "grow, change, keep, retire", "the offer, the goals it serves and the closed surveys", "change-direction")],
    inputs: [
      input("service-offer", ["id", "name", "status", "review_due"], "an offer with no review_due is read at once, and the reasons say it had no date"),
      optional("goal", ["id", "statement", "status"], "the reasons say no goal was found to weigh the service against", "a goal that is not active is left out"),
      optional("survey", ["id", "name", "status", "closes"], "the reasons say no customer was asked", "a survey still open is left out"),
    ], waits_too: { for: "service-run", what: "how well the service ran and what it earned, which are worked out from runs" } },
  { activity: "5.1.1.4", name: "Solicit feedback from customer on service delivery satisfaction",
    writes: [ask("survey", { type: { id: "service-engagement" }, id: "<engagement id>" }, "an engagement has a closed_on day and no survey was asked for it", "how satisfied the customer of <engagement title> is with what was delivered", "service-engagement/<id>")],
    inputs: [input("service-engagement", ["id", "client", "title", "deliverables", "closed_on", "status"], "a closed engagement with no closed_on is read as closed today, and the request says so")] },

  // 5.1.2 Develop service delivery strategies
  { activity: "5.1.2.3", name: "Evaluate resource availability", computed: "the hours free are worked out from people, their assignments and their shifts whenever they are read" },

  // 5.2.1 Manage service delivery resource demand
  { activity: "5.2.1.1", name: "Monitor pipeline", computed: "the demand is worked out from the open opportunities and orders whenever it is read" },
  { activity: "5.2.1.2", name: "Develop baseline forecasts", computed: "the baseline is worked out from past and running engagements whenever it is read" },
  { activity: "5.2.1.3", name: "Collaborate with customers",
    writes: [ask("forecast", { type: { id: "forecast" }, id: "delivery-hours-<quarter>" }, "an active engagement ends or changes in the quarter ahead", "the delivery hours customers expect in <quarter>, one line for each engagement", "service-engagement/<id> for each engagement that runs into the quarter")],
    inputs: [input("service-engagement", ["id", "client", "objectives", "changes", "end", "status"], "an engagement with no end is counted for the whole quarter, and the request says so")] },
  { activity: "5.2.1.4", name: "Develop consensus forecast",
    writes: [
      decide("agreed-demand-<quarter>", "the demand worked out for the quarter differs from what customers expect, or the quarter has no agreed figure", "How many delivery hours should we plan for in <quarter>?",
        "the figure worked out, the figure customers expect, or another figure the person gives", "the open opportunities and running engagements the first figure comes from, and the request that holds the second", "set-priorities"),
      ask("forecast", { type: { id: "forecast" }, id: "delivery-hours-<quarter>" }, "the same quarter, joining the request 5.2.1.3 raised when it is there", "the delivery hours to plan for in <quarter>", "decision-record/agreed-demand-<quarter>"),
    ],
    inputs: [
      input("service-engagement", ["id", "assignments", "start", "end", "status"], "an assignment with no hours_per_week is left out of the sum and named in the reasons", { in_place_of: "service-demand" }),
      optional("opportunity", ["id", "pipeline_stage"], "the figure counts running engagements alone, and the reasons say so", "an opportunity that is won or lost is left out", { in_place_of: "service-demand" }),
      optional("request", ["id", "about", "basis"], "the only options are the figure worked out and the person's own", "a request a person refused is left out", { in_place_of: "service-demand-lines-in-the-forecast" }),
    ] },
  { activity: "5.2.1.5", name: "Determine availability of skills to deliver on current and forecast customer orders", computed: "the gap is worked out from the skills the offers need and the skills people hold whenever it is read" },
  { activity: "5.2.1.6", name: "Monitor activity against forecast and revise forecast",
    writes: [ask("forecast", { type: { id: "forecast" }, id: "<forecast id>" }, "the hours assigned on running engagements differ from the forecast's demand line for the period", "a revised demand line for <period>: <hours assigned> hours are assigned against <hours forecast> forecast", "forecast/<id> and service-engagement/<id> for each engagement counted")],
    inputs: [
      input("forecast", ["id", "kind", "lines", "period_start", "period_end"], "a forecast with no demand line for the period is asked for as if it were missing"),
      input("service-engagement", ["id", "assignments", "status"], "an assignment with no hours_per_week is left out of the sum and named in the request"),
    ], waits_too: { for: "service-run", what: "the hours really worked on a run, in place of the hours assigned" } },
  { activity: "5.2.1.7", name: "Evaluate and revise forecasting approach",
    writes: [decide("forecasting-method", "a forecast's period has ended and its demand line missed the hours assigned", "Should we change how we work out the demand for delivery?",
      "keep the method, change what it assumes, use another method", "the ended forecast, its assumptions and how far it missed", "set-priorities")],
    inputs: [
      input("forecast", ["id", "kind", "assumptions", "lines", "period_end"], "a forecast that states no assumptions is judged on its miss alone, and the reasons say so", { in_place_of: "resource-forecast-accuracy" }),
      input("service-engagement", ["id", "assignments", "status"], "an assignment with no hours_per_week is left out of the sum and named in the reasons", { in_place_of: "service-demand" }),
    ] },
  { activity: "5.2.1.8", name: "Measure forecast accuracy", computed: "the miss is worked out from the forecast and the hours assigned whenever it is read" },

  // 5.2.2 Create and manage resource plan
  { activity: "5.2.2.1", name: "Define and manage skills taxonomy",
    writes: [ask("skill", { type: { id: "skill" }, id: "<skill id>" }, "an offer needs a skill the register does not hold, or holds as retired", "the skill <skill id>, which <offer name> needs at level <level>", "service-offer/<id> for each offer that needs it")],
    inputs: [
      input("service-offer", ["id", "name", "skills", "status"], "an offer that names no skill asks for nothing, and the run says which offer named none", { in_place_of: "skill-gap" }),
      optional("skill", ["id", "status"], "every skill the offers name is asked for", "a skill still proposed counts as held, so it is not asked for twice", { in_place_of: "skill-gap" }),
    ] },
  { activity: "5.2.2.2", name: "Create resource plan", computed: "the plan is worked out from demand, people and assignments whenever it is read" },
  { activity: "5.2.2.3", name: "Match resource demand with capacity, skills, and capabilities",
    writes: [decide("cover-<engagement id>-<assignment id>", "an assignment on an engagement has no holder", "How should we cover <role> on <engagement title>?",
      "hire, subcontract, defer the work, decline the work", "the assignment, its hours and skills, and the budget that could pay for it", "spend-money")],
    inputs: [
      input("service-engagement", ["id", "title", "assignments", "status"], "an assignment with no hours_per_week is put to the person with its hours shown as not known", { in_place_of: "resource-plan" }),
      optional("budget", ["id"], "the reasons say no budget was found, so the cost is not known to be covered", "a budget for another period is left out"),
    ] },
  { activity: "5.2.2.4", name: "Collaborate with suppliers and partners to supplement skills and capabilities",
    writes: [ask("requisition", { type: { id: "service-engagement" }, id: "<engagement id>-<assignment id>" }, "a person decided to subcontract an uncovered assignment", "a supplier for <role> on <engagement title>: <hours per week> hours a week from <starts> to <ends>", "decision-record/cover-<engagement id>-<assignment id> and supplier/<id> for each approved supplier of it")],
    inputs: [
      input("decision-record", ["id", "status", "answer"], "a decision still open asks for nothing", { in_place_of: "cover-capacity-gap" }),
      input("service-engagement", ["id", "title", "assignments"], "an assignment with no dates is asked for with its dates shown as not known", { in_place_of: "skill-gap" }),
      optional("supplier", ["id", "supplies", "status"], "the request names no supplier, and Supply Chain finds one", "a supplier that is not approved is left out"),
    ] },
  { activity: "5.2.2.5", name: "Identify critical resources and supplier capacity", computed: "which people and suppliers the work cannot do without is worked out from the assignments whenever it is read. How much a supplier can take on is read from Supply Chain's supplier-capacity once that type exists" },
  { activity: "5.2.2.6", name: "Monitor and manage resource capacity and availability",
    writes: [ask("shift-schedule", { type: { id: "service-engagement" }, id: "<engagement id>-<assignment id>" }, "the hours a person is assigned in a week are more than the hours they give", "shifts for <person>, who is assigned <hours> hours a week and gives <hours_per_week>", "people/<person id> and service-engagement/<id> for each engagement they are assigned to")],
    inputs: [
      input("people", ["id", "name", "hours_per_week"], "a person with no hours_per_week is not judged, and the run names them"),
      input("service-engagement", ["id", "assignments", "status"], "an assignment with no hours_per_week is left out of the sum and named in the request", { in_place_of: "resource-plan" }),
    ] },

  // 5.2.3 Enable service delivery resources
  { activity: "5.2.3.1", name: "Develop service delivery training plan",
    writes: [ask("training-plan", { type: { id: "skill" }, id: "<skill id>" }, "nobody holds a skill an offer needs, at the level it needs", "a plan to bring someone to level <level> in <skill name>, which <offer name> needs", "service-offer/<id> and skill/<id>")],
    inputs: [
      input("service-offer", ["id", "name", "skills", "status"], "an offer that names no skill asks for nothing, and the run says which offer named none"),
      input("skill", ["id", "name", "held_by"], "a holder with no level counts as not holding it at the level needed", { in_place_of: "skill-gap" }),
    ] },
  { activity: "5.2.3.2", name: "Develop training materials",
    writes: [ask("knowledge-article", { type: { id: "service-offer" }, id: "<offer id>" }, "an offer has a procedure and nobody has asked for material that teaches it", "training material for <offer name>, from its procedure <process>", "service-offer/<id>")],
    inputs: [input("service-offer", ["id", "name", "process", "status"], "an offer that names no process asks for nothing, and the run says its procedure has to be written first (5.1.2.4)")] },
  { activity: "5.2.3.3", name: "Manage training schedule",
    writes: [ask("training-plan", { type: { id: "training-plan" }, id: "<training plan id>" }, "an action of a training plan has no starts day", "a day for each action of <plan name> that has none", "training-plan/<id>")],
    inputs: [
      input("training-plan", ["id", "name", "status", "actions"], "a plan with no action asks for its actions first, in the same request", { in_place_of: "delivery-training" }),
      optional("people", ["id", "hours_per_week"], "the request says the hours people have free are not known", "a person with no hours_per_week is named as not known"),
    ] },
  { activity: "5.2.3.4", name: "Deliver operations training",
    writes: [ask("training-record", { type: { id: "training-plan" }, id: "<training plan id>-<action id>" }, "an action taught on the job or by coaching has started and has no training record", "the record of who was trained in <action>, on which day and with what result", "training-plan/<id>")],
    inputs: [
      input("training-plan", ["id", "actions", "needs"], "an action with no starts day is left to 5.2.3.3", { in_place_of: "delivery-training" }),
      optional("training-record", ["id", "plan", "competency"], "every action that has started is asked for", "a record that names no plan does not count for one", { in_place_of: "delivery-training" }),
    ] },
  { activity: "5.2.3.5", name: "Deliver technical training",
    writes: [ask("training-record", { type: { id: "training-plan" }, id: "<training plan id>-<action id>" }, "an action taught by a course, a certification or self-study has started and has no training record", "the record of who was trained in <action>, on which day and with what result", "training-plan/<id>")],
    inputs: [
      input("training-plan", ["id", "actions", "needs"], "an action with no starts day is left to 5.2.3.3", { in_place_of: "delivery-training" }),
      optional("training-record", ["id", "plan", "competency"], "every action that has started is asked for", "a record that names no plan does not count for one", { in_place_of: "delivery-training" }),
    ] },
  { activity: "5.2.3.6", name: "Perform skill and capability testing", computed: "whether a person is ready is worked out from their training records and the levels they hold whenever it is read" },
  { activity: "5.2.3.7", name: "Evaluate training effectiveness", computed: "the effect is worked out from the level before and after each training record whenever it is read" },

  // 5.3 Manage and operate service delivery system
  { activity: "5.3.1", name: "Perform service delivery system planning",
    writes: [ask("fixed-asset", { type: { id: "service-offer" }, id: "<offer id>" }, "an offer needs equipment the asset register does not hold", "every piece of equipment <offer name> needs and the register does not hold: <what>, <quantity>", "service-offer/<id>")],
    inputs: [
      input("service-offer", ["id", "name", "equipment", "status"], "an offer that names no equipment asks for nothing, and the run says which offer named none"),
      optional("fixed-asset", ["id", "name", "status"], "all the equipment the offer names is asked for", "a disposed asset is left out; equipment is matched by name, so one kept under another name is asked for and the person who answers sees it"),
    ], waits_too: { for: "service-system", what: "the system itself: its parts, its capacity and whether each part is in place. A program that writes it was drafted on December 23 and replaces this row once the type exists" } },
  { activity: "5.3.4", name: "Assure service delivery system service",
    writes: [
      ask("invoice", { type: { id: "service-engagement" }, id: "<engagement id>-<deliverable id>" }, "a deliverable was delivered after its due day and the offer's service level states a remedy", "the remedy owed to the customer of <engagement title>: <remedy>", "service-engagement/<id> and service-level/<id>"),
      ask("interaction", { type: { id: "service-engagement" }, id: "<engagement id>-<deliverable id>" }, "the same deliverable, remedy or not", "tell the customer of <engagement title> that <deliverable> was due on <due> and came on <delivered_on>", "service-engagement/<id>"),
    ],
    inputs: [
      input("service-engagement", ["id", "title", "offer", "deliverables"], "a deliverable with no due day is not judged, and the run names it"),
      optional("service-level", ["id", "offer", "targets", "remedy", "status"], "the customer is told and no remedy is asked for", "a level that is not approved promises nothing, so no remedy is asked for"),
    ], waits_too: { for: "service-run", what: "a missed promise on a service that runs every day, where there is no deliverable to be late" } },

  // 5.4.3 Finalize service delivery engagement
  { activity: "5.4.3.2", name: "Complete/finalize financial management activities",
    writes: [ask("invoice", { type: { id: "service-engagement" }, id: "<engagement id>" }, "every deliverable of an engagement is accepted and the invoices issued to its customer since it started come to less than its budget", "the final amount for <engagement title>: <budget less what was invoiced> <currency>", "service-engagement/<id> and invoice/<id> for each one counted")],
    inputs: [
      input("service-engagement", ["id", "title", "client", "start", "deliverables", "budget", "currency"], "an engagement with no budget is asked for with its amount shown as not known"),
      optional("invoice", ["id", "direction", "customer", "issue_date", "payable_amount", "status"], "the whole budget is the final amount", "a void invoice is left out; an invoice names its customer and not the engagement, so the request names every invoice it counted"),
    ] },
];
