// What each Assets activity that writes no record today should write, where a record type for it exists already.
// THIS IS A SPECIFICATION. No element and no program follows it yet, and Torian has not agreed it.
// silent-activities-test.ts holds each activity to it by running it, and fails for that reason. The records a run must
// leave, word for word, are in silent-activities-runs.ts.
//
// Three rules hold for every activity here:
//   1. An activity writes only a record its own function owns, a decision or a request. A record another function owns
//      is asked for with a request that names the type it wants. The door refuses the write of a type whose data-model
//      entry has a writer, and for the others asking is this specification's choice: the owner decides what goes in.
//   2. An input that was taken back counts as missing. What waited on it waits again.
//   3. A change to a field named in `restarts` starts the process again. The id comes from what the record is about, so
//      the same record is written again while it is a draft, open or only asked for. Once a person has approved or
//      answered it, it stands as it is. What becomes of the new result beside it is not settled, so nothing here says it:
//      pull request 1809 puts that one choice, for every process, in docs/master/B15-programs/run-again.md.
import type { RecordHandle } from "../../records/record-type.ts";
import { Contract } from "../../records/types/contract.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Budget } from "../../records/types/budget.record.ts";
import { FixedAsset } from "../../records/types/fixed-asset.record.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { HazardousSubstance } from "../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../records/types/maintenance-plan.record.ts";
import { Metric } from "../../records/types/metric.record.ts";
import { MetricReading } from "../../records/types/metric-reading.record.ts";
import { Obligation } from "../../records/types/obligation.record.ts";
import { Permit } from "../../records/types/permit.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Requirement } from "../../records/types/requirement.record.ts";
import { Risk } from "../../records/types/risk.record.ts";
import { StrategicInitiative } from "../../records/types/strategic-initiative.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { TeamPlan } from "../../records/types/team-plan.record.ts";
import { WasteManifest } from "../../records/types/waste-manifest.record.ts";
import { WorkOrder } from "../../records/types/work-order.record.ts";
import type { Json } from "../../records/validate.ts";

type Fields = Readonly<Record<string, Json>>;
/** `waits`: the activity does not begin. `goes on`: it begins, and what it writes says what was not known. */
export type Does = "waits" | "goes on";
export type Input = {
  readonly record: RecordHandle;
  readonly gives: string;
  readonly missing: Does;
  readonly missingSays: string;
  /** A record that exists and is not good enough: the fields that make it so, `null` for a field left out. */
  readonly poor: { readonly when: string; readonly fields: Fields; readonly does: Does };
  /** The fields whose change starts the process again. */
  readonly restarts: readonly string[];
  /** The status that says it was taken back. Left out where the type has none: such a record is taken back by removing it. */
  readonly takenBack?: string;
};
export type Write = {
  readonly record: RecordHandle;
  readonly act: "create" | "modify";
  /** Each field it writes, and where the value comes from. */
  readonly fields: Readonly<Record<string, string>>;
  /** Written only when the decision this activity also writes is answered so. `otherwise` is an answer that needs none. */
  readonly onlyIf?: { readonly answer: string; readonly otherwise: string };
};
export type Specified = {
  readonly activity: string;
  readonly process: string;
  readonly inOneSentence: string;
  readonly inputs: readonly Input[];
  readonly writes: readonly Write[];
  /** When there is rightly nothing to write: the input that says so, and the fields that say it. */
  readonly nothingWhen?: { readonly says: string; readonly record: RecordHandle; readonly fields: Fields };
};

const ask = (wants: string, about: string, basis: string): Write => ({
  record: Request, act: "create",
  fields: { wants: `always ${wants}`, about, from: "this activity's own number", basis, raised: "the business clock", status: "requested, set by code" },
});
/** A person settles it: code opens the decision with its options, and the activity is done once a person has answered. */
const decide = (question: string, candidates: string, reasons: string, answer: { readonly class: string; readonly due: string }): Write => ({
  record: DecisionRecord, act: "create",
  fields: { question, candidates, reasons, class: `always ${answer.class}`, due: answer.due, status: "open, set by code. Only a person moves it to decided", answer: "the person who decides", "provenance.approved_by": "the person who decides" },
});
const dropped = "dropped", retired = "retired";

export const SPECIFIED: readonly Specified[] = [
  {
    activity: "10.1.1.1", process: "10.1.1", inOneSentence: "It asks Strategy to record each thing a place must do, traced to the goal behind it.",
    inputs: [
      { record: Goal, gives: "what the business is after, and by when", missing: "waits", missingSays: "With no goal there is nothing a place could serve.", poor: { when: "the goal is only proposed", fields: { status: "proposed" }, does: "waits" }, restarts: ["statement", "due", "status"], takenBack: dropped },
      { record: StrategicInitiative, gives: "planned work that needs room", missing: "goes on", missingSays: "The need rests on the goal alone.", poor: { when: "it has no dates", fields: { starts: null, ends: null }, does: "goes on" }, restarts: ["starts", "ends", "status"], takenBack: dropped },
      { record: TeamPlan, gives: "how many people need a seat", missing: "goes on", missingSays: "The need is written for the founder alone, and says so.", poor: { when: "no role in it is held by a person", fields: { roles: [{ id: "test-role", occupant: "agent", needed_by: "scale", status: "open" }] }, does: "goes on" }, restarts: ["roles"] },
    ],
    writes: [ask("requirement", "what the place must do, in one sentence, and the date the goal gives it", "the goal, and the initiative and team plan when they were read")],
  },
  {
    activity: "10.1.1.2", process: "10.1.1", inOneSentence: "It asks Marketing and Sales for a study of rents, supply and planning rules where the business could work.",
    inputs: [
      { record: Requirement, gives: "the kind and size of space to look at", missing: "waits", missingSays: "Nobody can say which market to study.", poor: { when: "it does not bind the assets function", fields: { constrains: ["products"] }, does: "waits" }, restarts: ["statement", "status"], takenBack: "deleted" },
      { record: Lease, gives: "where the business is today and what it pays", missing: "goes on", missingSays: "The study has no present rent to compare with, and the request says so.", poor: { when: "the space let is not described", fields: { premises: null }, does: "goes on" }, restarts: ["end", "rent", "status"], takenBack: "ended" },
    ],
    writes: [ask("market-study", "the area, the kind of space and the question the study must answer", "the requirement, and the lease when there is one")],
  },
  {
    activity: "10.2.1.1", process: "10.2.1", inOneSentence: "It adds each large thing to buy, lease or build to the maintenance plan's list of planned purchases.",
    inputs: [
      { record: MaintenancePlan, gives: "the plan the line is added to", missing: "waits", missingSays: "There is no plan to add a line to. 10.3.1.1 makes it.", poor: { when: "it has no period, so no line can be told to fall inside it", fields: { period: null }, does: "waits" }, restarts: ["period"], takenBack: retired },
      { record: Goal, gives: "why the thing is needed", missing: "waits", missingSays: "The schema refuses a line with no goal.", poor: { when: "the goal is only proposed", fields: { status: "proposed" }, does: "waits" }, restarts: ["statement", "status"], takenBack: dropped },
      { record: Budget, gives: "whether cash covers it", missing: "goes on", missingSays: "The line leaves funding out, and 10.2.1.3 asks a person.", poor: { when: "it ends before the thing is needed", fields: { end: "2027-01" }, does: "goes on" }, restarts: ["opening_cash", "lines", "end"] },
      { record: FixedAsset, gives: "the item the new one takes the place of", missing: "goes on", missingSays: "The line leaves replaces out, which means the thing is new.", poor: { when: "it has no expected life", fields: { useful_life_months: null }, does: "goes on" }, restarts: ["useful_life_months", "status"], takenBack: "disposed" },
    ],
    writes: [{ record: MaintenancePlan, act: "modify", fields: {
      "capital_lines[].id": "code, from the item it replaces, or the goal", "capital_lines[].item": "what the goal, or the item that is wearing out, calls for", "capital_lines[].need_by": "code: the end of the old item's life when that falls inside the plan's period, else the goal's due date", "capital_lines[].cost": "a quote received, or a figure a person gives. Never a model's figure",
      "capital_lines[].goal": "the goal it serves", "capital_lines[].funding": "cash when the budget covers it, else left for 10.2.1.3", "capital_lines[].replaces": "the item it takes the place of",
    } }],
  },
  {
    activity: "10.2.1.3", process: "10.2.1", inOneSentence: "It puts to a person how a purchase that cash does not cover is paid for, and asks Finance for the loan when that is the answer.",
    inputs: [
      { record: MaintenancePlan, gives: "the purchase, its cost and the day it is needed", missing: "waits", missingSays: "There is nothing to pay for.", poor: { when: "the line has no cost", fields: { capital_lines: [{ id: "laptop", item: "TEST laptop", need_by: "2027-06-01", goal: "test-goal" }] }, does: "waits" }, restarts: ["capital_lines"], takenBack: retired },
      { record: Budget, gives: "what cash covers", missing: "waits", missingSays: "Nobody can tell whether the money has to come from outside.", poor: { when: "it ends before the thing is needed", fields: { end: "2027-01" }, does: "waits" }, restarts: ["lines", "opening_cash"] },
    ],
    writes: [
      decide("how to pay for the line, by its item and date", "one for each way open: cash later, loan, lease, used, rent or defer, each with what it costs", "the line's cost, and what the budget leaves in that month", { class: "spend-money", due: "the line's need_by" }),
      { ...ask("financial-instrument", "the amount, what it buys and the day it is needed", "the plan and the decision"), onlyIf: { answer: "loan", otherwise: "defer" } },
    ],
  },
  {
    activity: "10.2.2.1", process: "10.2.2", inOneSentence: "It puts to a person how a build is contracted: one builder for all of it, or separate trades.",
    inputs: [
      { record: MaintenancePlan, gives: "what is built, for how much and by when", missing: "waits", missingSays: "There is nothing to build.", poor: { when: "the line has no cost", fields: { capital_lines: [{ id: "laptop", item: "TEST laptop", need_by: "2027-06-01", goal: "test-goal" }] }, does: "waits" }, restarts: ["capital_lines"], takenBack: retired },
      { record: Supplier, gives: "the builders the business may use", missing: "goes on", missingSays: "The options name kinds of builder and no builder.", poor: { when: "it is not approved yet", fields: { status: "candidate" }, does: "goes on" }, restarts: ["status"], takenBack: retired },
      { record: Risk, gives: "what could upset the build", missing: "goes on", missingSays: "The reasons say that no risk of the build was on record.", poor: { when: "it says nothing of how it is handled", fields: { treatment_plan: null }, does: "goes on" }, restarts: ["treatment_plan", "status"], takenBack: "closed" },
      { record: Lease, gives: "whether the landlord must agree", missing: "goes on", missingSays: "The place is taken to be the business's own, and the reasons say so.", poor: { when: "the lease does not say what the space may be used for", fields: { premises: null }, does: "goes on" }, restarts: ["premises", "status"], takenBack: "ended" },
    ],
    writes: [decide("which way the build is contracted", "one for each way: one builder for design and work, one builder for a finished design, or separate trades", "the cost, the date, the risks and the builders on record, each cited", { class: "spend-money", due: "the line's need_by" })],
  },
  {
    activity: "10.3.1.2", process: "10.3.1", inOneSentence: "It writes what the maintenance forecast takes for granted into the maintenance plan. The forecast itself is computed and never stored.",
    inputs: [
      { record: MaintenancePlan, gives: "how often each kind of asset is serviced", missing: "waits", missingSays: "There is no plan to write the assumptions into.", poor: { when: "it has no approach for any kind of asset", fields: { approach: null }, does: "waits" }, restarts: ["approach", "period"], takenBack: retired },
      { record: FixedAsset, gives: "each item, its age and its expected life", missing: "waits", missingSays: "There is nothing to forecast for.", poor: { when: "it has no expected life", fields: { useful_life_months: null }, does: "goes on" }, restarts: ["useful_life_months", "acquired", "status"], takenBack: "disposed" },
      { record: WorkOrder, gives: "what has failed before", missing: "goes on", missingSays: "An assumption says that no failure was on record.", poor: { when: "a finished repair does not say what failed", fields: { failure: null }, does: "goes on" }, restarts: ["failure", "performed"], takenBack: "cancelled" },
    ],
    writes: [{ record: MaintenancePlan, act: "modify", fields: { "assumptions[]": "one sentence for each thing taken for granted: how far ahead it looks, hours of use, price rises, and each expected life or past failure that was not on record" } }],
  },
  {
    activity: "10.3.2.7", process: "10.3.2", inOneSentence: "It asks Risk and Compliance for a corrective action when a maintenance target is missed.",
    inputs: [
      { record: MaintenancePlan, gives: "the target and the metric it is read on", missing: "waits", missingSays: "There is no target to miss.", poor: { when: "the target names no metric", fields: { targets: [{ id: "days-out", measure: "TEST days out of use", target: 2 }] }, does: "waits" }, restarts: ["targets"], takenBack: retired },
      { record: Metric, gives: "which way is better", missing: "waits", missingSays: "A figure above the target could be good or bad.", poor: { when: "it does not say which way is better", fields: { target: null }, does: "waits" }, restarts: ["target"], takenBack: retired },
      { record: MetricReading, gives: "the figure for the period", missing: "waits", missingSays: "Nothing was measured yet.", poor: { when: "it rests on no observation", fields: { count: 0 }, does: "waits" }, restarts: ["value"] },
      { record: WorkOrder, gives: "the failures behind the figure", missing: "goes on", missingSays: "The request says that no repair on record explains the figure.", poor: { when: "a finished repair does not say what failed", fields: { failure: null }, does: "goes on" }, restarts: ["failure"], takenBack: "cancelled" },
      { record: Contract, gives: "what the service supplier promised", missing: "goes on", missingSays: "The miss is the business's own.", poor: { when: "it holds no term", fields: { terms: null }, does: "goes on" }, restarts: ["terms"], takenBack: "void" },
    ],
    writes: [ask("corrective-action", "the target, the figure, how far apart they are and what the repairs show", "the plan and the reading, and each work order or contract that was cited")],
    nothingWhen: { says: "the figure meets the target", record: MetricReading, fields: { value: 1 } },
  },
  {
    activity: "10.4.1.2", process: "10.4.1", inOneSentence: "It puts to a person whether an old item is kept, repaired, replaced or done without, and asks for a planned purchase when it is replaced.",
    inputs: [
      { record: FixedAsset, gives: "the item, what it cost and how much life it has left", missing: "waits", missingSays: "There is no item to judge.", poor: { when: "it has no expected life", fields: { useful_life_months: null }, does: "goes on" }, restarts: ["useful_life_months", "status"], takenBack: "disposed" },
      { record: WorkOrder, gives: "what repairs have cost and how long it stood still", missing: "goes on", missingSays: "The reasons say that no repair was on record.", poor: { when: "a finished repair has no cost", fields: { cost: null }, does: "goes on" }, restarts: ["cost", "performed"], takenBack: "cancelled" },
      { record: MaintenancePlan, gives: "what a new one would cost", missing: "goes on", missingSays: "The option to replace says that its price is not known.", poor: { when: "it has no planned purchase", fields: { capital_lines: null }, does: "goes on" }, restarts: ["capital_lines"], takenBack: retired },
    ],
    writes: [
      decide("what happens to the item, by its name", "one for each choice: keep, repair, replace, do without, each with what it gains and risks", "what was paid for it, what repairs have cost, the days it stood still and the life left, each cited", { class: "spend-money", due: "the end of the item's life" }),
      { ...ask("maintenance-plan", "the item to replace and the day the new one is needed", "the item and the decision"), onlyIf: { answer: "replace", otherwise: "keep" } },
    ],
  },
  {
    activity: "10.4.9", process: "10.4.9", inOneSentence: "It asks Risk and Compliance to file each return an authority wants about the business's assets and waste.",
    inputs: [
      { record: Obligation, gives: "the return, who wants it and when", missing: "waits", missingSays: "No authority is known to want one.", poor: { when: "it is not a duty to report", fields: { kind: "renewal" }, does: "waits" }, restarts: ["due_date", "basis", "status"], takenBack: "not-applicable" },
      { record: FixedAsset, gives: "what the business holds, what it cost and when it came", missing: "goes on", missingSays: "The request says that no asset is on the register.", poor: { when: "it has no place", fields: { location: null }, does: "goes on" }, restarts: ["cost", "status"], takenBack: "disposed" },
      { record: WasteManifest, gives: "the waste sent away", missing: "goes on", missingSays: "The request says that no waste was sent.", poor: { when: "the receiver has not signed it", fields: { received: null }, does: "goes on" }, restarts: ["wastes", "received"], takenBack: "void" },
      { record: Lease, gives: "property held that belongs to someone else", missing: "goes on", missingSays: "The request says that nothing is leased.", poor: { when: "the space let is not described", fields: { premises: null }, does: "goes on" }, restarts: ["status"], takenBack: "ended" },
    ],
    writes: [ask("filing", "the return, the authority, the period and the day it is due", "the obligation, and each asset, manifest and lease whose figures go into it")],
  },
  {
    activity: "10.4.10.3", process: "10.4.10", inOneSentence: "It asks Risk and Compliance to register the duty to keep watching a place after the business has left it.",
    inputs: [
      { record: Permit, gives: "what the authority asks to be watched", missing: "waits", missingSays: "No authority has asked for anything to be watched.", poor: { when: "it carries no condition", fields: { conditions: null }, does: "waits" }, restarts: ["conditions", "status"], takenBack: "cancelled" },
      { record: Lease, gives: "the day the business left", missing: "goes on", missingSays: "The watch is taken to begin when the permit was issued.", poor: { when: "it does not say how the place was handed back", fields: { handback: null }, does: "goes on" }, restarts: ["status", "end"] },
      { record: Obligation, gives: "the duties already on record, so none is asked for twice", missing: "goes on", missingSays: "The duty is new.", poor: { when: "it cites no rule", fields: { basis: "TEST not known yet" }, does: "goes on" }, restarts: ["status"], takenBack: "not-applicable" },
    ],
    writes: [ask("obligation", "what must be watched, how often, for how long and who asks", "the permit, and the lease when there is one")],
    nothingWhen: { says: "a duty on record already cites the permit", record: Obligation, fields: { basis: "TEST-42" } },
  },
  {
    activity: "10.4.11.2", process: "10.4.11", inOneSentence: "It asks Risk and Compliance to register each rule that holds for a hazardous material the business keeps.",
    inputs: [
      { record: HazardousSubstance, gives: "the material and its hazard classes", missing: "waits", missingSays: "The business keeps no hazardous material.", poor: { when: "it has no hazard class, so no rule can be tied to it", fields: { hazard_classes: null }, does: "waits" }, restarts: ["hazard_classes", "quantity", "status"], takenBack: retired },
      { record: Obligation, gives: "the rules already on record, so none is asked for twice", missing: "goes on", missingSays: "Every rule is new.", poor: { when: "it cites no rule", fields: { basis: "TEST not known yet" }, does: "goes on" }, restarts: ["basis", "status"], takenBack: "not-applicable" },
    ],
    writes: [ask("obligation", "the rule by its title and citation, what it demands and the material it holds for", "the material")],
    nothingWhen: { says: "a rule on record already names the material", record: Obligation, fields: { title: "TEST rule for keeping TEST solvent" } },
  },
  {
    activity: "10.4.11.4", process: "10.4.11", inOneSentence: "It asks Risk and Compliance for an audit of how hazardous materials and waste are kept.",
    inputs: [
      { record: Obligation, gives: "the rules to check against", missing: "waits", missingSays: "There is nothing to audit against.", poor: { when: "it is a tax duty and says nothing about materials", fields: { kind: "tax" }, does: "waits" }, restarts: ["basis", "status"], takenBack: "not-applicable" },
      { record: HazardousSubstance, gives: "what is kept, and where", missing: "waits", missingSays: "There is nothing to audit.", poor: { when: "it does not say where it is kept", fields: { location: null }, does: "goes on" }, restarts: ["location", "status"], takenBack: retired },
      { record: WasteManifest, gives: "the loads sent away", missing: "goes on", missingSays: "The request says that no load was sent.", poor: { when: "the receiver has not signed it", fields: { received: null }, does: "goes on" }, restarts: ["received", "discrepancy"], takenBack: "void" },
    ],
    writes: [ask("audit", "the place, the materials and the rules in scope", "each obligation, material and manifest in scope")],
  },
  {
    activity: "10.4.11.5", process: "10.4.11", inOneSentence: "It opens a work order to inspect where hazardous material is kept. What is due to leave is computed and never stored.",
    inputs: [
      { record: HazardousSubstance, gives: "the material, where it is kept and the day it must leave", missing: "waits", missingSays: "There is nothing to inspect.", poor: { when: "it does not say how much there is, which the inspection finds out", fields: { quantity: null }, does: "goes on" }, restarts: ["quantity", "expires", "location", "status"], takenBack: retired },
      { record: WorkOrder, gives: "when the last inspection said the next is due", missing: "goes on", missingSays: "The first inspection is due at once.", poor: { when: "the last one does not say when the next is due", fields: { performed: { finished: "2026-12-23", result: "TEST found in order" } }, does: "goes on" }, restarts: ["performed"], takenBack: "cancelled" },
    ],
    writes: [{ record: WorkOrder, act: "create", fields: { kind: "always inspection", summary: "the materials to look at, by name, since a work order has no field for them", site: "where the material is kept", reason: "the rule, or the day the material must leave", due: "the last inspection's next date, or today", status: "draft, set by code. A person approves it" } }],
    nothingWhen: { says: "none of the material is left", record: HazardousSubstance, fields: { quantity: { amount: 0, unit: "l" } } },
  },
  {
    activity: "10.4.11.6", process: "10.4.11", inOneSentence: "It puts to a person how a hazardous material leaves, and to whom.",
    inputs: [
      { record: HazardousSubstance, gives: "the material, its classes and how much there is", missing: "waits", missingSays: "There is nothing to send away.", poor: { when: "it has no hazard class, so no way out can be judged", fields: { hazard_classes: null }, does: "waits" }, restarts: ["hazard_classes", "quantity", "expires", "status"], takenBack: retired },
      { record: Supplier, gives: "who may take it", missing: "goes on", missingSays: "The options name ways and no taker, and finding one is said to come first.", poor: { when: "it is not approved yet", fields: { status: "candidate" }, does: "goes on" }, restarts: ["status"], takenBack: retired },
    ],
    writes: [decide("which way the material leaves, by its name", "one for each way: back to the supplier, reused, recycled, treated or disposed of, each with who takes it", "the classes, the amount, the day it must leave and the taker's standing, each cited", { class: "legal-or-terms", due: "the day the material must leave" })],
  },
];

/** The silent activities this does not specify, and why. */
export const LEFT: readonly { readonly activity: string; readonly why: "it computes, and rightly stores nothing" | "the record it should write has no type yet"; readonly needs?: string; readonly says: string }[] = [
  { activity: "10.2.1.2", why: "it computes, and rightly stores nothing", says: "How far each project is from its plan is worked out from project records. Why it is off is Finance's drafted variance-explanation." },
  { activity: "10.4.1.1", why: "it computes, and rightly stores nothing", says: "Age and life left are worked out from the asset register each time they are read." },
  { activity: "10.1.2.1", why: "the record it should write has no type yet", needs: "workplace-layout", says: "No record holds the rooms a business needs." },
  { activity: "10.2.2.2", why: "the record it should write has no type yet", needs: "construction-plan", says: "No record says what must be true for a stage of a build to count as finished." },
  { activity: "10.2.2.4", why: "the record it should write has no type yet", needs: "construction-plan", says: "No record holds what a finished thing must do." },
  { activity: "10.2.2.5", why: "the record it should write has no type yet", needs: "construction-plan", says: "No record holds what each piece of work takes." },
  { activity: "10.2.3.1", why: "the record it should write has no type yet", needs: "construction-plan", says: "No record holds the pieces of work and their order." },
  { activity: "10.2.3.2", why: "the record it should write has no type yet", needs: "construction-plan", says: "It can ask Supply Chain for a requisition today, but what to ask for is in the construction plan." },
  { activity: "10.4.6", why: "the record it should write has no type yet", needs: "part-disposition", says: "No record holds one part taken from one asset." },
];
