// 5.3.3.N1: one service run for each run a customer bought. An issued sales order says what was bought and how many, and
// by which day at most. It never says when a run starts, and a service run cannot be written without that. So a person is
// asked, as an open decision, and code makes the runs from the answer. It is answered where every decision is, so an order
// nobody has dates for yet holds up no other.
//
// A line is for the offer whose product it names, because a line has no other way to name one. It is counted in runs when
// its unit is the one the service system is counted in, or it has none. Counted in anything else, such as months, the
// person's answer says how many runs it makes.
//
//   an input is missing            nothing is asked, and the run says which
//   changed while the question     the question is written again, unless a person has answered it
//   taken back                     the question says that nothing needs it, so whoever reads it can withdraw it
//   changed after the runs exist   they stay as they are, and the run says what no longer agrees
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { allOf, task, type Activity, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceRun } from "../../../../records/types/service-run.record.ts";
import { ServiceSystem } from "../../../../records/types/service-system.record.ts";
import { all, raising, ref, type Decide } from "../../raises.ts";
import { runsIn } from "./what-a-run-says.ts";

const AT = "5.3.3.N1", NAMES = "service-runs-";
/** The answer that says a line is delivered another way. */
const NONE = "none of it is delivered as a run";
const IDLE = "Nothing needs this answer any more, so it can be withdrawn.";

/** One line of an order for a service that can be run now. Its runs are numbered under `key`. */
interface Bought {
  readonly key: string; readonly order: SalesOrder; readonly line: SalesOrder["lines"][number]; readonly customer: string;
  readonly offer: ServiceOffer; readonly system: ServiceSystem;
  /** How many runs it is, or null when the order counts something else. */
  readonly count: number | null;
}
const values = <T>(rs: readonly Rec[]): readonly T[] => rs.map((r) => r.value as unknown as T);
const same = (a: string | undefined, b: string | undefined): boolean => a?.trim().toLowerCase() === b?.trim().toLowerCase();

/** The live systems of an offer, less one that another live one took over from. */
const systemsOf = (f: Facts, offer: string): readonly ServiceSystem[] => {
  const live = values<ServiceSystem>(all(f, ServiceSystem)).filter((s) => s.offer === offer && s.status === "live");
  return live.filter((s) => !live.some((x) => x.replaces === s.id));
};

/** Every line that can be run, and what is said of each that cannot. */
const boughtIn = (f: Facts): { readonly bought: readonly Bought[]; readonly left: readonly string[] } => {
  const bought: Bought[] = [], left: string[] = [];
  for (const order of values<SalesOrder>(all(f, SalesOrder)).filter((o) => o.status === "issued")) {
    if (order.engagement) { left.push(`${ref(SalesOrder, order)} is delivered as service-engagement/${order.engagement}, so no run is made for it`); continue; }
    for (const line of order.lines) {
      const at = `${ref(SalesOrder, order)}, line ${line.id},`;
      if (line.quantity === 0) continue;
      if (!line.product) { left.push(`${at} names no product, so the offer it is for is not known`); continue; }
      const offers = values<ServiceOffer>(all(f, ServiceOffer)).filter((o) => o.product === line.product && o.status !== "draft"), [offer] = offers;
      // A line for something that is no service is delivered elsewhere.
      if (!offer) continue;
      if (offers.length > 1) { left.push(`${at} names the product of more than one offer: ${offers.map((o) => o.id).join(", ")}`); continue; }
      if (!order.customer) { left.push(`${ref(SalesOrder, order)} names no customer, so no run is made for it`); continue; }
      const systems = systemsOf(f, offer.id), [system] = systems;
      if (!system) { left.push(`${ref(ServiceOffer, offer)} has no live system, so no run is made for ${ref(SalesOrder, order)}`); continue; }
      if (systems.length > 1) { left.push(`${ref(ServiceOffer, offer)} has more than one live system: ${systems.map((s) => s.id).join(", ")}, and nothing says which one ${ref(SalesOrder, order)} is run on`); continue; }
      const inRuns = Number.isInteger(line.quantity) && (line.unit === undefined || same(line.unit, system.capacity?.unit));
      // Two hyphens part the names, so no order and line ever share a key with another order and line.
      bought.push({ key: `${order.id}--${line.id}`, order, line, customer: order.customer, offer, system, count: inRuns ? line.quantity : null });
    }
  }
  return { bought, left };
};

const START = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
/** The starts an answer gives, or null when a part of it is not one. */
const startsIn = (answer: unknown): readonly string[] | null => {
  const parts = String(answer ?? "").split(/(?:[\s,;]|\band\b)+/).filter(Boolean);
  return parts.length && parts.every((p) => START.test(p) && !Number.isNaN(Date.parse(p))) ? parts : null;
};

/** The question about a line from its nth run on. One withdrawn because nothing needed it is closed, so it is asked anew under the next name. */
const questionAt = (f: Facts, b: Bought, n: number): { readonly id: string; readonly record: Rec | undefined } => {
  const name = `${NAMES}${b.key}--${n}`, records = new Map(all(f, DecisionRecord).map((r) => [r.id, r]));
  let id = name;
  for (let k = 1; records.get(id)?.value["status"] === "withdrawn" && String(records.get(id)?.value["question"]).startsWith(IDLE); k++) id = `${name}--again-${k}`;
  return { id, record: records.get(id) };
};

interface Planned { readonly starts: readonly { readonly n: number; readonly due: string; readonly by: string }[]; /** The question that is still to be answered, and the number of the run it begins at. */ readonly ask: { readonly id: string; readonly from: number } | null; readonly left: string | null }
/** What the answers given so far say of one line. */
const plannedFor = (f: Facts, b: Bought): Planned => {
  const starts: { readonly n: number; readonly due: string; readonly by: string }[] = [];
  while (b.count === null ? !starts.length : starts.length < b.count) {
    const from = starts.length + 1, { id, record } = questionAt(f, b, from), status = record?.value["status"], at = `${DecisionRecord.id}/${id}`;
    if (status === "withdrawn") return { starts, ask: null, left: `${at} was withdrawn by a person, so no run is made from it` };
    if (status !== "decided") return { starts, ask: { id, from }, left: null };
    if (record?.value["answer"] === NONE) return { starts, ask: null, left: `${at} says that ${NONE}` };
    const given = startsIn(record?.value["answer"]);
    if (!given || (b.count !== null && starts.length + given.length > b.count)) return { starts, ask: null, left: `${at} gives no start that can be read for each run, with its time zone and no more than ${b.count ?? "were bought"}, so no run is made from it until it is answered again` };
    for (const due of given) starts.push({ n: starts.length + 1, due, by: at });
  }
  return { starts, ask: null, left: null };
};

const questionsIn = (f: Facts): readonly Decide[] => boughtIn(f).bought.flatMap((b): readonly Decide[] => {
  const { ask } = plannedFor(f, b), { order, line, offer, system, count } = b;
  if (!ask) return [];
  const what = `${line.quantity} ${line.unit ?? (line.quantity === 1 ? "run" : "runs")}`, left = count === null ? 0 : count - ask.from + 1, { promised_by, requested_by } = order.delivery ?? {};
  const days = [...(promised_by ? [`promised by ${promised_by}`] : []), ...(requested_by ? [`wanted by ${requested_by}`] : [])];
  return [{
    id: ask.id, class: "set-priorities",
    question: [
      `When does each run of ${offer.name} start that ${b.customer} bought on order ${order.id}, line ${line.id}${days.length ? `, ${days.join(" and ")}` : ""}?`,
      count === null ? `The order says ${what}, which does not say how many runs that is, so give a start for every one.` : ask.from > 1 ? `${left} of the ${what} ${left === 1 ? "has" : "have"} no start yet.` : `It is ${what}.`,
      "Give each start with its day, its hour and its time zone, as YYYY-MM-DDThh:mm followed by Z or by +hh:mm, with a comma between them. You may give some now, and you are asked for the rest.",
    ].join(" "),
    options: ["the start of each run", NONE],
    reasons: [
      { claim: `Order ${order.id} is issued and buys ${what}: ${line.description}`, kind: "context", from: [ref(SalesOrder, order)] },
      { claim: `${system.name} is the live system ${offer.name} is delivered on`, kind: "context", from: [ref(ServiceOffer, offer), ref(ServiceSystem, system)] },
    ],
  }];
});

/** Each run the answers call for that is not there yet. */
const runsWanted = (f: Facts): readonly Rec[] => {
  const there = new Set(all(f, ServiceRun).map((r) => r.id));
  return boughtIn(f).bought.flatMap((b) => plannedFor(f, b).starts.map(({ n, due }) => {
    const id = `${b.key}--${n}`, { place } = b.order.delivery ?? {};
    return { id, value: { id, status: "due", offer: b.offer.id, system: b.system.id, customer: b.customer, sales_order: b.order.id, due, ...(place ? { place } : {}) } };
  })).filter((r) => !there.has(r.id));
};

/** What a planned run no longer agrees with. It stays as it is, because only a person knows what the customer was told. */
const outOfStep = (f: Facts): readonly string[] => {
  const due = runsIn(f).filter((r) => (r.status ?? "due") === "due"), live = new Set(all(f, ServiceSystem).filter((s) => s.value["status"] === "live").map((s) => s.id));
  return [
    ...due.filter((r) => !live.has(r.system)).map((r) => `${ref(ServiceRun, r)} is still due and ${ServiceSystem.id}/${r.system} is not live`),
    ...boughtIn(f).bought.flatMap((b) => due.flatMap((r) => {
      const n = r.id.startsWith(`${b.key}--`) ? Number(r.id.slice(b.key.length + 2)) : NaN, start = plannedFor(f, b).starts.find((s) => s.n === n);
      if (Number.isNaN(n)) return [];
      if (b.count !== null && n > b.count) return [`${ref(ServiceRun, r)} is more than ${ref(SalesOrder, b.order)} buys now`];
      return start && start.due !== r.due && !r.moved?.length ? [`${ref(ServiceRun, r)} is due at ${r.due} and ${start.by} now says ${start.due}`] : [];
    })),
  ];
};

const needs = [SalesOrder, ServiceOffer, ServiceSystem] as const, ids = { ids: [NAMES] } as const;
const asked = raising(AT, "Plan each run a customer has bought", [{ raises: "decisions", title: "Ask when each run a customer has bought starts", needs, names: [NAMES], wanted: questionsIn }],
  (f) => { const { bought, left } = boughtIn(f); return [...left, ...bought.flatMap((b) => plannedFor(f, b).left ?? []), ...outOfStep(f)]; });

export const planRuns: Activity = {
  ...asked,
  exit: allOf({ says: "each start a person gave has its run", reads: [placeOf(ServiceRun)], check: (f) => {
    const lacks = runsWanted(f).map((r) => r.id);
    return lacks.length ? { ok: false, why: `not planned: ${lacks.join(", ")}` } : { ok: true, why: `${runsIn(f).length} runs on record` };
  } }, asked.exit),
  tasks: {
    [`${AT}.N1`]: asked.tasks[`${AT}.N1`]!,
    [`${AT}.N2`]: asked.tasks[`${AT}.N2`]!,
    // This activity runs for the whole business, so it asks no person here: one who never answers would hold up every new
    // order (B15 PS-5). The question says it itself in place of the withdrawal the other activities ask about.
    [`${AT}.N3`]: task.code.compute({
      title: "Say on a question nothing calls for any more that it can be withdrawn", act: modify(DecisionRecord, ["question"], ids), reads: needs,
      compute: (f) => {
        const wanted = new Set(questionsIn(f).map((q) => q.id));
        return all(f, DecisionRecord).filter((r) => r.id.startsWith(NAMES) && r.value["status"] === "open" && !wanted.has(r.id) && !String(r.value["question"]).startsWith(IDLE))
          .map((r) => ({ id: r.id, value: { ...r.value, question: `${IDLE} It asked: ${String(r.value["question"])}` } }));
      },
    }),
    [`${AT}.N4`]: task.code.compute({ title: "Make each run a person gave a start for", act: create(ServiceRun), reads: needs, mayRead: [DecisionRecord], compute: runsWanted }),
  },
};
