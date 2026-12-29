// What one run of each specified activity leaves (./silent-activities.ts), worked out from what the business holds. The
// acceptance test runs the activity on a test business and compares every field. TEST ONLY: every word, date and sum is made up.
//
// Three may give a value. Code gives everything that is not named under `worker` or `person`. The stand-in model offers only
// the worker's fields right and the others wrong, and the stand-in person gives only the person's, so an activity that
// lets a model settle a date, a class or a price is found.
import { requestIdFor } from "../../engine/program/request-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { MaintenancePlan } from "../../records/types/maintenance-plan.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { WorkOrder } from "../../records/types/work-order.record.ts";
import type { Json } from "../../records/validate.ts";

export type Value = Readonly<Record<string, Json>>;
export const TODAY = "2026-12-26";
/** The good records the business holds, by type. One that is missing or was taken back is not here. */
export type Held = Readonly<Record<string, Value | undefined>>;
export type Left = { readonly record: RecordHandle; readonly id: string; readonly value: Value };
export type Run = {
  readonly activity: string;
  /** Fields of the test records that differ for this activity. `null` leaves a field out. */
  readonly business?: Readonly<Record<string, Value>>;
  /** The top fields a model words, and the ones only a person can give, with `[].` for a part of each line. */
  readonly worker: readonly string[];
  readonly person: readonly string[];
  /** What the model has to be shown before it words anything, by record type and field. */
  readonly shown: readonly string[];
  readonly leaves: (_h: Held) => readonly Left[];
  /** For each input, a change to a field that starts the process again. */
  readonly changed: Readonly<Record<string, Value>>;
  /** What is left as well once a person has answered the decision so. */
  readonly answered?: { readonly answer: string; readonly otherwise: string; readonly leaves: (_h: Held) => readonly Left[]; readonly worker: readonly string[] };
};

/** The value at a path such as `rent.amount` or `terms.0.text`, or undefined. */
const at = (v: Json | undefined, path: string): Json | undefined =>
  path.split(".").reduce<Json | undefined>((x, k) => typeof x === "object" && x !== null ? (x as Readonly<Record<string, Json>>)[k] : undefined, v);
const say = (v: Json | undefined, path: string): string => { const x = at(v, path); return x === undefined || x === null ? "" : String(x); };
const num = (v: Json | undefined, path: string): number => Number(at(v, path) ?? 0);
const list = (v: Json | undefined, path: string): readonly Json[] => { const x = at(v, path); return Array.isArray(x) ? x : []; };
const money = (v: Json | undefined, path: string): string => `${say(v, `${path}.value`)} ${say(v, `${path}.currency`)}`;
/** The day some months after another. */
const later = (day: string, months: number): string => { const d = new Date(`${day}T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + months); return d.toISOString().slice(0, 10); };
const lifeEnd = (a: Value | undefined): string | null => at(a, "useful_life_months") === undefined ? null : later(say(a, "acquired"), num(a, "useful_life_months"));
/** A record as `basis` and a citation name it. The team plan is one file, so its type is its name. */
export const refOf = (type: string, v: Value | undefined): string => `${type}/${say(v, "id") || type}`;

const words = (...parts: readonly (string | false | undefined)[]): string => parts.filter(Boolean).join(" ");
/** The request an activity leaves: what it wants, and the record it is about, with the last day of the period for what falls due again. */
const asked = (activity: string, wants: string, about: string, h: Held, [type, of, due]: readonly [type: string, of: string, due?: string], basis: readonly string[]): Left => {
  const id = requestIdFor({ id: wants }, { type: { id: type }, id: of }, due);
  return { record: Request, id, value: { id, wants, about, from: activity, basis: basis.filter((t) => h[t]).map((t) => refOf(t, h[t])), raised: TODAY, status: "requested" } };
};
const reason = (claim: string, ...refs: readonly string[]): Json => ({ claim, kind: "context", ...(refs.length ? { citations: refs.map((ref) => ({ ref })) } : {}), given_by: { kind: "agent", id: "assets-agent" } });
const way = (id: string, label: string, why: string): Json => ({ id, label, why, proposed_by: { kind: "agent", id: "assets-agent" } });
const decision = (id: string, question: string, kind: string, due: string | null, candidates: Json[], reasons: Json[]): Left => ({
  record: DecisionRecord, id, value: { id, question, class: kind, ...(due ? { due: `${due}T00:00:00Z` } : {}), status: "open", candidates, reasons },
});
const lineOf = (h: Held): Json => list(h["maintenance-plan"], "capital_lines")[0] ?? {};
const line = (id: string, item: string, value: number): Json => ({ id, item, need_by: "2027-06-01", cost: { value, currency: "USD" }, goal: "test-goal" });
const DESK: Json = { id: "desk", item: "TEST desk", need_by: "2027-03-01", cost: { value: 300, currency: "USD" }, goal: "test-goal", funding: "cash" };

const REQUEST = ["about"], DECISION = ["candidates", "reasons"], ANSWER = ["answer", "decided_by", "decided_at", "provenance"];

export const RUNS: readonly Run[] = [
  {
    activity: "10.1.1.1", worker: REQUEST, person: [], shown: ["goal.statement", "goal.due", "strategic-initiative.name", "strategic-initiative.starts", "team-plan.roles"],
    leaves: (h) => {
      const goal = h["goal"], work = h["strategic-initiative"], seats = list(h["team-plan"], "roles").filter((r) => say(r, "occupant") === "person").length;
      return [asked("10.1.1.1", "requirement", words(
        `A place that serves "${say(goal, "statement")}" by ${say(goal, "due")}.`,
        work ? say(work, "starts") ? `It has room for ${say(work, "name")} from ${say(work, "starts")}.` : `It has room for ${say(work, "name")}, which has no dates yet.` : "No planned work needs room.",
        seats ? `It seats ${seats}.` : h["team-plan"] ? "It is for the founder alone." : "How many people it seats is not on record.",
      ), h, ["goal", say(goal, "id")], ["goal", "strategic-initiative", "team-plan"])];
    },
    changed: {
      goal: { statement: "TEST teach thirty people a week" }, "strategic-initiative": { starts: "2027-02-01" },
      "team-plan": { roles: [{ id: "test-coach", name: "TEST coach", occupant: "person", needed_by: "beachhead", status: "open" }, { id: "test-host", name: "TEST host", occupant: "person", needed_by: "beachhead", status: "open" }] },
    },
  },
  {
    activity: "10.1.1.2", worker: REQUEST, person: [], shown: ["requirement.statement", "lease.rent"],
    leaves: (h) => {
      const need = h["requirement"], lease = h["lease"], pays = `${say(lease, "rent.amount")} ${say(lease, "rent.currency")} ${say(lease, "rent.cadence")}`;
      return [asked("10.1.1.2", "market-study", words(
        `What do rents, supply and planning rules look like for "${say(need, "statement")}"?`,
        !lease ? "There is no present rent to compare with." : at(lease, "premises") ? `Today the business pays ${pays} for ${say(lease, "premises.0.area")} ${say(lease, "premises.0.unit")}.` : `Today the business pays ${pays}, and the space is not described.`,
      ), h, ["requirement", say(need, "id")], ["requirement", "lease"])];
    },
    changed: { requirement: { statement: "TEST a room for ten people with a step-free door" }, lease: { rent: { amount: 950, currency: "USD", cadence: "monthly" } } },
  },
  {
    activity: "10.2.1.1", worker: ["capital_lines[].item"], person: ["capital_lines[].cost"], shown: ["goal.statement", "fixed-asset.name"],
    business: { "maintenance-plan": { capital_lines: [DESK] }, "fixed-asset": { acquired: "2024-06-10" }, budget: { opening_cash: { amount: 5000, as_of: TODAY, source: "money/_summary" } } },
    leaves: (h) => {
      const plan = h["maintenance-plan"], goal = h["goal"], old = h["fixed-asset"], cash = h["budget"], end = lifeEnd(old), cost = 1300;
      const need_by = end !== null && end >= say(plan, "period.from") && end <= say(plan, "period.to") ? end : say(goal, "due");
      const covered = cash !== undefined && num(cash, "opening_cash.amount") >= cost && say(cash, "end") >= need_by.slice(0, 7);
      const id = say(old ?? goal, "id");
      return [{ record: MaintenancePlan, id: say(plan, "id"), value: { ...plan, capital_lines: [
        ...list(plan, "capital_lines").filter((l) => say(l, "id") !== id),
        { id, item: old ? `A new ${say(old, "name")}` : `What "${say(goal, "statement")}" calls for`, need_by, cost: { value: cost, currency: "USD" }, goal: say(goal, "id"), ...(covered ? { funding: "cash" } : {}), ...(old ? { replaces: id } : {}) },
      ] } }];
    },
    changed: { "maintenance-plan": { period: { from: "2027-01-01", to: "2027-06-05" } }, goal: { statement: "TEST teach thirty people a week" }, budget: { opening_cash: { amount: 500, as_of: TODAY, source: "money/_summary" } }, "fixed-asset": { useful_life_months: 38 } },
  },
  {
    activity: "10.2.1.3", worker: DECISION, person: ANSWER, shown: ["maintenance-plan.capital_lines", "budget.opening_cash"],
    business: { "maintenance-plan": { capital_lines: [line("laptop", "TEST laptop", 1300)] } },
    leaves: (h) => {
      const l = lineOf(h), cost = money(l, "cost");
      return [decision(`pay-for-${say(l, "id")}`, `How is ${say(l, "item")} paid for, needed by ${say(l, "need_by")}?`, "spend-money", say(l, "need_by"), [
        way("cash-later", "Wait until cash covers it", `It costs ${cost} and no interest, and comes late`), way("loan", "Borrow for it", `It costs ${cost} and interest`), way("lease", "Lease it", "It is never owned"),
        way("used", "Buy a used one", "It costs less and may fail sooner"), way("rent", "Rent it", "It can go back at any time"), way("defer", "Do without for now", "It costs nothing, and the work waits"),
      ], [reason(`It costs ${cost}`, refOf("maintenance-plan", h["maintenance-plan"])), reason(`The budget opens with ${say(h["budget"], "opening_cash.amount")} ${say(h["budget"], "currency")}`, refOf("budget", h["budget"]))])];
    },
    changed: { "maintenance-plan": { capital_lines: [line("laptop", "TEST laptop", 1500)] }, budget: { opening_cash: { amount: 700, as_of: TODAY, source: "money/_summary" } } },
    answered: { answer: "loan", otherwise: "defer", worker: REQUEST, leaves: (h) => {
      const l = lineOf(h), r = asked("10.2.1.3", "financial-instrument", `A loan of ${money(l, "cost")} for ${say(l, "item")}, needed by ${say(l, "need_by")}.`, h, ["decision-record", `pay-for-${say(l, "id")}`], ["maintenance-plan"]);
      return [{ ...r, value: { ...r.value, basis: [...list(r.value, "basis"), `decision-record/pay-for-${say(l, "id")}`] } }];
    } },
  },
  {
    activity: "10.2.2.1", worker: DECISION, person: ANSWER, shown: ["maintenance-plan.capital_lines", "supplier.name", "risk.title", "risk.treatment_plan", "lease.premises"],
    business: { "maintenance-plan": { capital_lines: [line("wall", "TEST partition wall", 5000)] } },
    leaves: (h) => {
      const l = lineOf(h), builder = h["supplier"], risk = h["risk"], lease = h["lease"];
      const who = !builder ? "" : say(builder, "status") === "approved" ? `, such as ${say(builder, "name")}` : `, such as ${say(builder, "name")}, who is not approved yet`;
      return [decision(`contract-for-${say(l, "id")}`, `How is ${say(l, "item")} contracted?`, "spend-money", say(l, "need_by"), [
        way("design-and-work", `One builder for the design and the work${who}`, "One party answers for all of it"), way("finished-design", `One builder for a finished design${who}`, "The price is firmer, and the design comes first"), way("separate-trades", "Separate trades", "It costs less, and the business runs the work"),
      ], [
        reason(`It costs ${money(l, "cost")} and is needed by ${say(l, "need_by")}`, refOf("maintenance-plan", h["maintenance-plan"])),
        risk ? reason(`${say(risk, "title")}: ${say(risk, "treatment_plan") || "nothing says how it is handled"}`, refOf("risk", risk)) : reason("No risk of the build is on record"),
        lease ? reason(at(lease, "premises") ? `The lease allows ${say(lease, "premises.0.permitted_use")}` : "The lease does not say what the space may be used for", refOf("lease", lease)) : reason("The place is taken to be the business's own"),
      ])];
    },
    changed: {
      "maintenance-plan": { capital_lines: [line("wall", "TEST partition wall", 6000)] }, supplier: { status: "candidate" }, risk: { treatment_plan: "TEST a third crew on call" },
      lease: { premises: [{ id: "studio", name: "TEST studio", area: 40, unit: "sqm", permitted_use: "TEST teaching" }] },
    },
  },
  {
    activity: "10.3.1.2", worker: ["assumptions"], person: [], shown: ["maintenance-plan.period", "maintenance-plan.approach", "fixed-asset.name", "work-order.failure"],
    leaves: (h) => {
      const plan = h["maintenance-plan"], item = h["fixed-asset"], past = h["work-order"];
      return [{ record: MaintenancePlan, id: say(plan, "id"), value: { ...plan, assumptions: [
        "TEST eight hours of use a day", "TEST prices stay as they are",
        `It looks ahead from ${say(plan, "period.from")} to ${say(plan, "period.to")}`, `Each ${say(plan, "approach.0.asset_class")} is serviced every ${say(plan, "approach.0.interval_months")} months`,
        at(item, "useful_life_months") === undefined ? `The expected life of ${say(item, "name")} is not on record` : `${say(item, "name")} lasts ${say(item, "useful_life_months")} months`,
        !past ? "No failure is on record" : at(past, "failure") ? `It can fail again as before: ${say(past, "failure.cause")}` : "One repair does not say what failed",
      ] } }];
    },
    changed: { "maintenance-plan": { period: { from: "2027-01-01", to: "2028-12-31" } }, "fixed-asset": { useful_life_months: 48 }, "work-order": { failure: { mode: "TEST goes dark", cause: "TEST wet floor", detected: "2026-12-19" } } },
  },
  {
    activity: "10.3.2.7", worker: REQUEST, person: [], shown: ["maintenance-plan.targets", "metric-reading.value", "work-order.failure", "contract.terms"],
    leaves: (h) => {
      const target = num(h["maintenance-plan"], "targets.0.target"), value = num(h["metric-reading"], "value"), repair = h["work-order"], deal = h["contract"];
      return [asked("10.3.2.7", "corrective-action", words(
        `${say(h["maintenance-plan"], "targets.0.measure")}: ${value} against a target of ${target}, ${value - target} too many.`,
        !repair ? "No repair on record explains it." : at(repair, "failure") ? `The repairs show ${say(repair, "failure.cause")}.` : "A repair on record does not say what failed.",
        !deal ? "The miss is the business's own." : at(deal, "terms") ? `The supplier promised ${say(deal, "terms.0.text")}.` : "The service contract holds no promise.",
      ), h, ["metric-reading", say(h["metric-reading"], "id")], ["maintenance-plan", "metric-reading", "work-order", "contract"])];
    },
    changed: {
      "maintenance-plan": { targets: [{ id: "days-out", measure: "TEST days out of use", metric: "test-metric", target: 3, unit: "days" }] }, metric: { target: { value: 1, direction: "down" } }, "metric-reading": { value: 7 },
      "work-order": { failure: { mode: "TEST goes dark", cause: "TEST wet floor", detected: "2026-12-19" } }, contract: { terms: [{ id: "speed", kind: "obligation", text: "TEST repaired within a day" }] },
    },
  },
  {
    activity: "10.4.1.2", worker: DECISION, person: ANSWER, shown: ["fixed-asset.name", "fixed-asset.cost", "work-order.cost", "maintenance-plan.capital_lines"],
    leaves: (h) => {
      const item = h["fixed-asset"], repair = h["work-order"], next = lineOf(h), end = lifeEnd(item), ref = refOf("fixed-asset", item);
      return [decision(`future-of-${say(item, "id")}`, `What happens to ${say(item, "name")}?`, "spend-money", end, [
        way("keep", "Keep it as it is", "It costs nothing now and may fail"), way("repair", "Repair it", "It lasts longer, and the repair is paid for"),
        way("replace", at(next, "cost") ? `Replace it for ${money(next, "cost")}` : "Replace it, at a price that is not known", "It works, and the old one has to go"), way("do-without", "Do without it", "It frees money, and the work changes"),
      ], [
        reason(`It cost ${say(item, "cost")} ${say(item, "currency")}`, ref),
        !repair ? reason("No repair is on record") : reason(at(repair, "cost") ? `Repairs cost ${money(repair, "cost")}, and it stood still ${say(repair, "performed.downtime_days")} days` : `What the repair cost is not on record, and it stood still ${say(repair, "performed.downtime_days")} days`, refOf("work-order", repair)),
        reason(end ? `Its expected life ends on ${end}` : "Its expected life is not on record", ref),
      ])];
    },
    changed: { "fixed-asset": { useful_life_months: 24 }, "work-order": { cost: { value: 400, currency: "USD" } }, "maintenance-plan": { capital_lines: [{ id: "laptop", item: "TEST laptop", need_by: "2027-06-01", cost: { value: 1500, currency: "USD" }, goal: "test-goal", replaces: "test-laptop" }] } },
    answered: { answer: "replace", otherwise: "keep", worker: REQUEST, leaves: (h) => {
      const item = h["fixed-asset"], end = lifeEnd(item), r = asked("10.4.1.2", "maintenance-plan", `A new ${say(item, "name")}${end ? ` by ${end}` : ""}.`, h, ["fixed-asset", say(item, "id")], ["fixed-asset"]);
      return [{ ...r, value: { ...r.value, basis: [...list(r.value, "basis"), `decision-record/future-of-${say(item, "id")}`] } }];
    } },
  },
  {
    activity: "10.4.9", worker: REQUEST, person: [], shown: ["obligation.title", "obligation.authority", "obligation.due_date", "fixed-asset.cost", "waste-manifest.wastes", "lease.counterparty"],
    leaves: (h) => {
      const duty = h["obligation"], item = h["fixed-asset"], load = h["waste-manifest"], lease = h["lease"], year = say(duty, "due_date").slice(0, 4);
      return [asked("10.4.9", "filing", words(
        `${say(duty, "title")} for ${say(duty, "authority")}, for the year before ${year}, due ${say(duty, "due_date")}.`,
        item ? `It names ${say(item, "name")}, ${say(item, "cost")} ${say(item, "currency")}${at(item, "location") ? "" : ", with no place on record"}.` : "No asset is on the register.",
        load ? `${say(load, "wastes.0.quantity.amount")} ${say(load, "wastes.0.quantity.unit")} of waste was sent${at(load, "received") ? "" : ", and nobody has signed for it"}.` : "No waste was sent.",
        lease ? `A place of ${say(lease, "counterparty")} is leased${at(lease, "premises") ? "" : ", and the space is not described"}.` : "Nothing is leased.",
      ), h, ["obligation", say(duty, "id"), `${Number(year) - 1}-12-31`], ["obligation", "fixed-asset", "waste-manifest", "lease"])];
    },
    // A lease that is only drafted has not begun, and one that ended is gone from the return.
    changed: { obligation: { due_date: "2027-05-01" }, "fixed-asset": { cost: 1250 }, "waste-manifest": { received: "2026-12-06", wastes: [{ id: "one", shipping_name: "TEST waste flammable liquid", quantity: { amount: 30, unit: "kg" } }] }, lease: { status: "ended" } },
  },
  {
    activity: "10.4.10.3", worker: REQUEST, person: [], shown: ["permit.conditions", "permit.authority", "lease.end", "obligation.basis"],
    leaves: (h) => {
      const permit = h["permit"], lease = h["lease"], known = h["obligation"];
      return [asked("10.4.10.3", "obligation", words(
        `${say(permit, "authority")} asks for this to be watched: ${say(permit, "conditions")}.`,
        lease ? `The watch begins when the business leaves, on ${say(lease, "end")}${at(lease, "handback") ? "" : ", and nothing says how the place was handed back"}.` : `The watch begins on ${say(permit, "issued")}, the day of the permit.`,
        known ? `The duty on record cites ${say(known, "basis")}, which is another one.` : "No duty is on record.",
      ), h, ["permit", say(permit, "id")], ["permit", "lease"])];
    },
    changed: { permit: { conditions: "TEST measure the ground each month" }, lease: { end: "2027-11-30" }, obligation: { status: "not-applicable" } },
  },
  {
    activity: "10.4.11.2", worker: REQUEST, person: [], shown: ["hazardous-substance.name", "hazardous-substance.hazard_classes", "obligation.basis"],
    leaves: (h) => {
      const what = h["hazardous-substance"], known = h["obligation"];
      return [asked("10.4.11.2", "obligation", words(
        `The rule for keeping ${say(what, "quantity.amount")} ${say(what, "quantity.unit")} of ${say(what, "name")}, class ${say(what, "hazard_classes.0")}.`,
        known ? `The duty on record cites ${say(known, "basis")}, which is another one.` : "No rule is on record.",
      ), h, ["hazardous-substance", say(what, "id")], ["hazardous-substance"])];
    },
    changed: { "hazardous-substance": { quantity: { amount: 40, unit: "l" } }, obligation: { basis: "TEST rule 2" } },
  },
  {
    activity: "10.4.11.4", worker: REQUEST, person: [], shown: ["obligation.basis", "hazardous-substance.name", "hazardous-substance.location", "waste-manifest.received"],
    leaves: (h) => {
      const what = h["hazardous-substance"], load = h["waste-manifest"];
      return [asked("10.4.11.4", "audit", words(
        `How ${say(what, "name")} is kept${at(what, "location") ? ` in ${say(what, "location")}` : ", at a place that is not on record"}, against ${say(h["obligation"], "basis")}.`,
        load ? at(load, "received") ? `One load was received on ${say(load, "received")}.` : "One load was sent and nobody has signed for it." : "No load was sent.",
      ), h, ["obligation", say(h["obligation"], "id"), `${TODAY.slice(0, 4)}-12-31`], ["obligation", "hazardous-substance", "waste-manifest"])];
    },
    changed: { obligation: { basis: "TEST rule 2" }, "hazardous-substance": { location: "TEST shed" }, "waste-manifest": { received: "2026-12-06" } },
  },
  {
    activity: "10.4.11.5", worker: [], person: [], shown: [],
    business: { "work-order": { id: "test-inspection", kind: "inspection", summary: "Inspect TEST solvent", asset: null, site: "TEST cabinet", failure: null } },
    leaves: (h) => {
      const what = h["hazardous-substance"], last = h["work-order"], id = `inspect-${say(what, "id")}-after-${last ? say(last, "id") : "none"}`;
      return [{ record: WorkOrder, id, value: {
        id, kind: "inspection", summary: `Inspect ${say(what, "name")}${at(what, "quantity") ? "" : " and find out how much there is"}`, site: say(what, "location"), reason: `It must leave by ${say(what, "expires")}`,
        due: say(last, "performed.next_due") || TODAY, status: "draft",
      } }];
    },
    changed: { "hazardous-substance": { location: "TEST shed", expires: "2027-10-31" }, "work-order": { performed: { finished: "2026-12-23", result: "TEST found in order", next_due: "2027-06-23" } } },
  },
  {
    activity: "10.4.11.6", worker: DECISION, person: ANSWER, shown: ["hazardous-substance.name", "hazardous-substance.hazard_classes", "hazardous-substance.quantity", "supplier.name"],
    leaves: (h) => {
      const what = h["hazardous-substance"], taker = h["supplier"], ref = refOf("hazardous-substance", what);
      const who = !taker ? ", once a taker is found" : say(taker, "status") === "approved" ? ` by ${say(taker, "name")}` : ` by ${say(taker, "name")}, who is not approved yet`;
      return [decision(`way-out-of-${say(what, "id")}`, `How does ${say(what, "name")} leave, and to whom?`, "legal-or-terms", say(what, "expires"), [
        way("back-to-supplier", "Back to the supplier", "It is used as it is"), way("reused", `Reused${who}`, "Nothing is thrown away"), way("recycled", `Recycled${who}`, "Part of it is used again"),
        way("treated", `Treated${who}`, "It is made harmless first"), way("disposed", `Disposed of${who}`, "It costs the most and ends the matter"),
      ], [
        reason(`${say(what, "quantity.amount")} ${say(what, "quantity.unit")} of class ${say(what, "hazard_classes.0")} must leave by ${say(what, "expires")}`, ref),
        taker ? reason(`${say(taker, "name")} is ${say(taker, "status") === "approved" ? "approved" : "not approved yet"}`, refOf("supplier", taker)) : reason("No taker is on record, so finding one comes first"),
      ])];
    },
    changed: { "hazardous-substance": { quantity: { amount: 5, unit: "l" } }, supplier: { status: "candidate" } },
  },
];
