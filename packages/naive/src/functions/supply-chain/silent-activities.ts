// What Supply Chain's silent activities should write: the specification Torian agreed on 2026-12-26. 40 of the 121 activities had nothing
// that wrote a record. 18 of them can, and this file says what each writes and from what. Four wait for a type or a field
// another function owns, and 18 are worked out each time they are read, so they rightly store nothing.
// On 2026-12-27 Torian agreed that Supply Chain writes its own demand forecasts, for Finance to read (EE-658), so 4.1.2.1 and 4.1.2.5 write one instead of asking for it.
// `silent-activities-test.ts` runs the 18 on a real Postgres, by the cases in `silent-activities-cases.ts`.
import type { RecordHandle } from "../../records/record-type.ts";
import { BillOfMaterials } from "../../records/types/bill-of-materials.record.ts";
import { ContinuityPlan } from "../../records/types/continuity-plan.record.ts";
import { CorrectiveAction } from "../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../records/types/forecast.record.ts";
import { Inspection } from "../../records/types/inspection.record.ts";
import { Interaction } from "../../records/types/interaction.record.ts";
import { InventoryItem } from "../../records/types/inventory-item.record.ts";
import { Invoice } from "../../records/types/invoice.record.ts";
import { Lease } from "../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../records/types/maintenance-plan.record.ts";
import { Metric } from "../../records/types/metric.record.ts";
import { Opportunity } from "../../records/types/opportunity.record.ts";
import { Process } from "../../records/types/process.record.ts";
import { ProcurementPlan } from "../../records/types/procurement-plan.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { SalesOrder } from "../../records/types/sales-order.record.ts";
import { Shipment } from "../../records/types/shipment.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { WorkOrder } from "../../records/types/work-order.record.ts";

/** One record an activity reads, and what the activity does when it is not as it should be. */
export type Reads = {
  readonly record: RecordHandle;
  /** The fields it uses, as paths into the record. */
  readonly fields: readonly [string, ...string[]];
  readonly missing: string;
  readonly notGoodEnough: string;
  readonly changed: string;
  readonly takenBack: string;
};

/** What one silent activity should write. */
export type Writes = {
  readonly activity: string;
  /** The type that exists today and holds it: a request to whoever owns the record wanted, a decision a person makes, or Supply Chain's own demand forecast. */
  readonly writes: typeof Request | typeof DecisionRecord | typeof Forecast;
  /** For a request, the types it may ask for. */
  readonly wants?: readonly [RecordHandle, ...RecordHandle[]];
  /** What one record is for, and how its id is made, so that a second run finds it and writes nothing. A request is named after the
   *  record wanted and what it is about, `wants-<type>--<the subject's type>--<its id>` (`requestIdFor`), and never after the activity that asks. */
  readonly one: string;
  readonly id: string;
  /** What each field holds beside `id`, and `from` and `status`, which are the activity and `requested`, or for a decision `open` and for a forecast `draft`. */
  readonly holds: Readonly<Record<string, string>>;
  readonly reads: readonly [Reads, ...Reads[]];
  /** What the activity's document needs that this does not give, and why. */
  readonly leavesOut?: string;
};

/** A request that is waiting is not edited, and only a person withdraws one. */
const STANDS = "the record already written stays as it is, and only a person withdraws it";
/** A figure in the words moved while the request still waits. What happens once a person has approved it is not said here. */
const AGAIN = "while the request waits, a second one is raised whose id ends in --for-changed-since (EE-654), and its basis names the first";
/** The same for a forecast: it is a new version, and the one before it stays as it is until a person approves the new one (EE-633, rule 2). */
const ANOTHER = "while the forecast is still a draft, a second one is written with -2 after its id, and its words name the first; a figure a person changed in the draft is theirs and raises nothing";
/** What every demand forecast of this function holds beside its figures. */
const FORECAST = { kind: "demand", scenario: "`base`", period_start: "the first day of its first month", period_end: "the last day of its last month", granularity: "month" } as const;
const NOTHING = "nothing is written";
// A record a person has answered is never written again, whatever moved. Whether a new one is raised beside it is not said.

const plan = (fields: Reads["fields"], notGoodEnough = "a plan that is not an approved distribution plan is not read"): Reads =>
  ({ record: ProcurementPlan, fields: ["kind", "status", ...fields], missing: NOTHING, notGoodEnough, changed: STANDS, takenBack: STANDS });

export const SILENT: readonly Writes[] = [
  {
    activity: "4.1.1.8", writes: Request, wants: [Process],
    one: "product with an approved bill of materials", id: "wants-process--product--<product>",
    holds: { about: "that a written procedure is needed for making the product, and which bill of materials it follows", basis: "the bill of materials" },
    reads: [{ record: BillOfMaterials, fields: ["product", "status"], missing: "nothing is made here, so nothing is written", notGoodEnough: "a bill that is not approved is not read", changed: STANDS, takenBack: STANDS }],
    leavesOut: "one request for each step of making it, which needs production-strategy",
  },
  {
    activity: "4.1.2.1", writes: Forecast,
    one: "product and month, for the next whole month", id: "demand-of-<product>-<month>-baseline",
    holds: { ...FORECAST, lines: "the one figure, which is the mean of the units ordered in each of the last three closed months", assumptions: "that mean, which months it is of, and every sales order counted" },
    reads: [{
      record: SalesOrder, fields: ["status", "issue_date", "lines[].product", "lines[].quantity"], missing: "nothing is written, because there are no past sales to work from",
      notGoodEnough: "a draft or void order, and a line that names no product, are not counted; with fewer than three closed months the mean is of those there are, and the words say how many", changed: ANOTHER, takenBack: ANOTHER,
    }],
    leavesOut: "how far out the figure could be, because a line has no low and high",
  },
  {
    activity: "4.1.2.2", writes: Request, wants: [Forecast],
    one: "thing a customer said about an open opportunity", id: "wants-forecast--interaction--<interaction>-customer",
    holds: { about: "what the customer said, in their own words", basis: "the interaction and the opportunity" },
    reads: [
      { record: Interaction, fields: ["direction", "opportunity", "outcome"], missing: NOTHING, notGoodEnough: "one that came from us, or that kept no words, is not read", changed: STANDS, takenBack: STANDS },
      { record: Opportunity, fields: ["pipeline_stage"], missing: "the interaction is not read", notGoodEnough: "a won or lost one is not read", changed: STANDS, takenBack: STANDS },
    ],
    leavesOut: "a forecast of the customer's own, because nobody but a person can say how many units and which month their words come to; 4.1.2.3 puts them to one",
  },
  {
    activity: "4.1.2.3", writes: DecisionRecord,
    one: "demand forecast this process drafted", id: "agreed-<forecast>",
    holds: { question: "how many units the business plans for", options: "the forecast's own figures, and another figure the person gives", note: "what the figures rest on, and what customers said, from the requests 4.1.2.2 raised" },
    reads: [
      { record: Forecast, fields: ["status", "lines[].period", "lines[].product", "lines[].quantity", "assumptions[]"], missing: NOTHING, notGoodEnough: "one that is no longer a draft is not put to anyone", changed: STANDS, takenBack: STANDS },
      { record: Request, fields: ["from", "status", "about"], missing: "the words say that no customer said anything", notGoodEnough: "a rejected or withdrawn request is not read", changed: STANDS, takenBack: STANDS },
    ],
    leavesOut: "approving the forecast, which a person does on the forecast itself",
  },
  {
    activity: "4.1.2.5", writes: Forecast,
    one: "forecast with a month still open, and the latest closed month outside the line a person set", id: "demand-revised-<forecast>-<month>",
    holds: { ...FORECAST, scenario: "the scenario of the forecast it revises", lines: "the months not closed yet, with the baseline's mean of the last three closed months for each product that missed, and every other product as it was", assumptions: "for each miss what was forecast, what was ordered, and how far apart they are as a share of what was ordered, when anything was; then the forecast it revises and every sales order counted" },
    reads: [
      { record: Forecast, fields: ["kind", "status", "lines[].period", "lines[].measure", "lines[].product", "lines[].quantity"], missing: NOTHING, notGoodEnough: "one that is not an approved demand forecast is not read, nor is a line that counts anything but units, such as Service Delivery's hours; one with no month still open has nothing left to revise", changed: STANDS, takenBack: STANDS },
      { record: SalesOrder, fields: ["status", "issue_date", "lines[].product", "lines[].quantity"], missing: "no order in a closed month counts as none sold, and the words say that nothing was ordered", notGoodEnough: "a draft or void order is not counted", changed: ANOTHER, takenBack: ANOTHER },
      { record: Metric, fields: ["bands.breach"], missing: "nothing is written, because only a person sets the line (metric demand-forecast-error)", notGoodEnough: "a metric with no breach line is the same as none", changed: STANDS, takenBack: STANDS },
    ],
  },
  {
    activity: "4.1.2.6", writes: DecisionRecord,
    one: "product whose forecast missed the line in each of the last three closed months", id: "forecast-method-<product>",
    holds: { question: "whether to forecast the product another way", options: "keep the way it is done; use the same month last year; a person gives the figure", note: "the three months, with what was forecast and what was ordered" },
    reads: [
      { record: Forecast, fields: ["kind", "status", "lines[].period", "lines[].measure", "lines[].product", "lines[].quantity"], missing: NOTHING, notGoodEnough: "fewer than three closed months is too few to judge a method by, so nothing is written", changed: STANDS, takenBack: STANDS },
      { record: SalesOrder, fields: ["status", "issue_date", "lines[].product", "lines[].quantity"], missing: "no order in a closed month counts as none sold, and the words say that nothing was ordered", notGoodEnough: "a draft or void order is not counted", changed: STANDS, takenBack: STANDS },
      { record: Metric, fields: ["bands.breach"], missing: NOTHING, notGoodEnough: "a metric with no breach line is the same as none", changed: STANDS, takenBack: STANDS },
    ],
  },
  {
    activity: "4.1.5.3", writes: Request, wants: [Lease],
    one: "place an approved distribution plan holds stock at", id: "wants-lease--procurement-plan--<plan>-<place>",
    holds: { about: "how many cases, and how many cubic metres they fill", basis: "the plan, and every item on it the business has a record of" },
    reads: [
      { ...plan(["demand[].place", "demand[].item", "demand[].quantity"], "a plan that is not an approved distribution plan, and a line with no place or item, are not read"), changed: AGAIN },
      { record: InventoryItem, fields: ["packaging[].level", "packaging[].units", "packaging[].length_mm", "packaging[].width_mm", "packaging[].height_mm"], missing: "the words name the item as one with no size", notGoodEnough: "an item with no case size is named as one with no size", changed: AGAIN, takenBack: AGAIN },
    ],
    leavesOut: "whether the place already has the room, which needs distribution-limit",
  },
  {
    activity: "4.1.7.1", writes: DecisionRecord,
    one: "lane of an approved distribution plan on which a delivery went wrong", id: "distribution-network-<plan>-<lane>",
    holds: { question: "what to do about the lane", options: "keep it; change the carrier; stop using it", note: "how many of its deliveries went wrong, out of how many" },
    reads: [
      plan(["lanes[].id", "lanes[].from_place", "lanes[].to_place"]),
      { record: Shipment, fields: ["planned_in.plan", "from_place", "to_place", "outcome"], missing: NOTHING, notGoodEnough: "one with no outcome yet, or that names no plan, is not counted", changed: STANDS, takenBack: STANDS },
    ],
    leavesOut: "the cost of the lane against another one, which is worked out by 4.1.5.11 and not built",
  },
  {
    activity: "4.1.7.2", writes: Request, wants: [Supplier],
    one: "lane a person decided to change the carrier of", id: "wants-supplier--procurement-plan--<plan>-lane-<lane>",
    holds: { about: "that a new carrier is needed, from where to where, and on what day it was decided", basis: "the decision and the plan" },
    reads: [
      { record: DecisionRecord, fields: ["status", "answer"], missing: NOTHING, notGoodEnough: "one that is still open, or answered another way, is not read", changed: STANDS, takenBack: STANDS },
      plan(["lanes[].id", "lanes[].from_place", "lanes[].to_place"]),
    ],
  },
  {
    activity: "4.2.1.3", writes: Request, wants: [ContinuityPlan],
    one: "supplier in use that is the only source or that is classed bottleneck or strategic", id: "wants-continuity-plan--supplier--<supplier>",
    holds: { about: "why the supplier matters, and which items come from it", basis: "the supplier and those items" },
    reads: [
      { record: Supplier, fields: ["status", "single_source", "risk_class"], missing: NOTHING, notGoodEnough: "a candidate, suspended or retired supplier is not read", changed: STANDS, takenBack: STANDS },
      { record: InventoryItem, fields: ["supplier"], missing: "the words say no item names it", notGoodEnough: "a retired item is not named", changed: STANDS, takenBack: STANDS },
    ],
  },
  {
    activity: "4.3.1.5", writes: Request, wants: [MaintenancePlan, WorkOrder],
    one: "for a plan, the class of production equipment with no approved plan; for a work order, the machine and the day its next service is due", id: "wants-maintenance-plan--maintenance-plan--production-equipment, or wants-work-order--fixed-asset--<asset>-<day>",
    holds: { about: "which machines have no plan, or which machine is due and when", basis: "the machines, or the machine and the last work order" },
    reads: [
      { record: FixedAsset, fields: ["category", "status"], missing: NOTHING, notGoodEnough: "one that is disposed of or in storage is not read", changed: STANDS, takenBack: STANDS },
      { record: MaintenancePlan, fields: ["status", "approach[].asset_class"], missing: "a plan is asked for, and no work order", notGoodEnough: "a plan that is not approved is the same as none", changed: STANDS, takenBack: "a plan is asked for, and what was asked before stays" },
      { record: WorkOrder, fields: ["status", "asset", "performed.next_due"], missing: "no work order is asked for", notGoodEnough: "one that is not fulfilled gives no next day", changed: "another day is another service, so a request is raised for it and the first stays", takenBack: STANDS },
    ],
    leavesOut: "a time when the machine is free, which is worked out from the operations of the production orders",
  },
  {
    activity: "4.3.1.6", writes: Request, wants: [WorkOrder],
    one: "machine that is in repair with nobody asked to repair it", id: "wants-work-order--fixed-asset--<asset>-repair-<day the run saw it>",
    holds: { about: "which machine is out of use", basis: "the machine" },
    reads: [
      { record: FixedAsset, fields: ["category", "status"], missing: NOTHING, notGoodEnough: "one that is not production equipment is not read", changed: STANDS, takenBack: STANDS },
      { record: WorkOrder, fields: ["asset", "kind", "status"], missing: "one is asked for", notGoodEnough: "a rejected, fulfilled or cancelled one does not count as asked", changed: "nothing is asked for while it is still to be done", takenBack: "one is asked for" },
      { record: Request, fields: ["from", "status", "basis"], missing: "one is asked for", notGoodEnough: "a request that no longer waits does not count as asked", changed: "nothing more is asked for while it waits", takenBack: "one is asked for" },
    ],
    leavesOut: "what broke and since when, which needs plant-event",
  },
  {
    activity: "4.3.3.6", writes: Request, wants: [CorrectiveAction],
    one: "inspection that rejected something or sent it to be made again", id: "wants-corrective-action--inspection--<inspection>",
    holds: { about: "what was inspected, the verdict, and each characteristic that failed with how many units", basis: "the inspection and the lot" },
    reads: [{ record: Inspection, fields: ["verdict", "item", "lot", "readings[].characteristic", "readings[].units_failed"], missing: NOTHING, notGoodEnough: "one that accepted, with a concession or without, is not read; one with no readings is asked about with its verdict alone", changed: STANDS, takenBack: STANDS }],
    leavesOut: "the cause itself, which a person accepts and corrective-action.root_cause holds",
  },
  {
    activity: "4.3.4.1", writes: DecisionRecord,
    one: "business that traces anything by lot", id: "lot-numbering",
    holds: { question: "how lots are numbered", options: "the day and a count; the product, the day and a count; the supplier's own lot number and a count", note: "the name of each item traced by lot" },
    reads: [{ record: InventoryItem, fields: ["status", "traced_by"], missing: NOTHING, notGoodEnough: "an item that is retired or is not traced by lot is not read", changed: STANDS, takenBack: STANDS }],
  },
  {
    activity: "4.4.1.3", writes: Request, wants: [Supplier],
    one: "logistics requirement that nobody has been given", id: "wants-supplier--procurement-plan--<plan>-requirement-<requirement>",
    holds: { about: "the requirement, and the promise it serves", basis: "the plan" },
    reads: [plan(["requirements[].id", "requirements[].requirement", "requirements[].promise", "requirements[].met_by"])],
  },
  {
    activity: "4.4.1.6", writes: Request, wants: [Metric],
    one: "of delivered on time, delivered in full and transport cost per unit, each one with no measure", id: "wants-metric--metric--<delivered-on-time, delivered-in-full or transport-cost-per-unit>",
    holds: { about: "the measure, and how it is worked out: the share of deliveries that arrived by the day promised, the share of deliveries that arrived with nothing short, damaged or refused, or the cost of carriage over the units delivered", basis: "the plan" },
    reads: [
      plan(["name"]),
      { record: Metric, fields: ["status"], missing: "the measure is asked for", notGoodEnough: "a retired one is the same as none", changed: STANDS, takenBack: "the measure is asked for" },
    ],
  },
  {
    activity: "4.4.4.3", writes: Request, wants: [FixedAsset],
    one: "planned run with nothing to drive it", id: "wants-fixed-asset--procurement-plan--<plan>-<run>",
    holds: { about: "which run, from where, and why its vehicle cannot go", basis: "the plan, and the vehicle when the business has a record of it" },
    reads: [
      plan(["dispatches[].id", "dispatches[].vehicle", "dispatches[].carrier", "dispatches[].from_place"], "a plan that is not an approved distribution plan, and a run a carrier makes, are not read"),
      { record: FixedAsset, fields: ["status"], missing: "a vehicle that is not among the business's assets cannot go", notGoodEnough: "one in repair or disposed of cannot go", changed: STANDS, takenBack: "it cannot go" },
    ],
    leavesOut: "who may drive and for how long",
  },
  {
    activity: "4.4.4.4", writes: Request, wants: [Invoice],
    one: "received invoice that bills again what an earlier one billed", id: "wants-invoice--invoice--<invoice>-billed-twice",
    holds: { about: "the supplier's number and both invoices", basis: "both invoices" },
    reads: [{ record: Invoice, fields: ["direction", "status", "supplier", "invoice_number", "issue_date"], missing: NOTHING, notGoodEnough: "a void or issued one, and one with no number or supplier, is not read", changed: STANDS, takenBack: STANDS }],
    leavesOut: "the rate and the weight against the shipment, because no invoice names its shipment",
  },
];

/** The silent activities that wait: for a type Assets owns, for what sending a standard to a maker writes, and for the lines and the review day External Relationships gives contract. */
export const WAITING: Readonly<Record<string, readonly string[]>> = {
  "workplace-layout": ["4.1.1.9"],
  "quality-standard": ["4.1.8.3"],
  "contract": ["4.2.3.3", "4.2.3.4"],
};

/** The silent activities whose output is worked out each time it is read, so storing it would keep a second copy. */
export const WORKED_OUT: readonly string[] = [
  "4.1.2.4", "4.1.2.7", "4.1.4.1", "4.1.5.8", "4.1.5.11", "4.1.5.12", "4.2.1.4", "4.2.1.5", "4.2.5.4", "4.3.1.1",
  "4.3.2.6", "4.3.3.5", "4.4.1.5", "4.4.2.3", "4.4.3.1", "4.4.3.3", "4.4.4.2", "4.4.5.4",
];
