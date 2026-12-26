// 5.3.3.N2: what happened to one service run, in the words of the person who knows. The service run is the run's subject, so
// one nobody answers for holds up no other.
//
// One question takes a yes, with what the person fills in, or a no. So the three answers are three questions, and a no
// goes on to the next: was it done, was it missed, was it stopped part way. A yes ends it. Three times no leaves the run as
// it stands, because nobody can say yet.
//
// A run is asked about once its day is over. A run of a program knows the day and no hour (`Facts.today`), so on the day
// itself it cannot tell whether the hour has passed.
//
// The lifecycle has no state for a run that is called off. One whose sales order is voided while it is still due is put to a
// person at once: a yes closes it as missed, with the voided order as the reason, and 5.3.4 owes nobody anything for it. A
// no keeps it due and is written on its note, so it is not asked again.
import { modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, has, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceRun } from "../../../../records/types/service-run.record.ts";
import { all } from "../../raises.ts";
import { dayOf, runOf, runsIn, SHORTFALL, shortfallProblem, VOIDED } from "./what-a-run-says.ts";

const AT = "5.3.3.N2", KEPT = "Still to be delivered though its sales order was voided";
const stateOf = (r: ServiceRun): string => r.status ?? "due";
/** Whether the time a run was to take is over. */
const over = (r: ServiceRun, f: Facts): boolean => dayOf(r.due_end ?? r.due) < f.today;
const unsettled = (r: Rec, f: Facts): boolean => ["due", "interrupted"].includes(stateOf(runOf(r))) && over(runOf(r), f);
const calledOff = (r: Rec, f: Facts): boolean => stateOf(runOf(r)) === "due" && !runOf(r).note?.includes(KEPT)
  && all(f, SalesOrder).some((o) => o.id === runOf(r).sales_order && o.value["status"] === "void");

const shows = (r: Rec, f: Facts): string => {
  const run = runOf(r), offer = all(f, ServiceOffer).find((o) => o.id === run.offer), stops = run.interruptions ?? [];
  return [`${String(offer?.value["name"] ?? run.offer)} for ${run.customer}, due at ${run.due}${run.sales_order ? `, on order ${run.sales_order}` : ""}.`, ...(stops.length ? [`It was stopped: ${stops.map((s) => s.what).join("; ")}.`] : []), ...(run.note ? [run.note] : [])].join(" ");
};
const toCome = (at: string | undefined, f: Facts): boolean => at !== undefined && dayOf(at) > f.today;

/** Why a run cannot have been done the way a person says. */
const notDone = (r: Rec, f: Facts): string | null => {
  const run = runOf(r);
  if (!run.performers?.some((p) => p.trim()) && !run.supplier?.trim()) return "it does not say who did it: give the performers, or the supplier when somebody outside did it";
  if (run.started_at && run.ended_at && Date.parse(run.ended_at) < Date.parse(run.started_at)) return "it ended before it started";
  return toCome(run.started_at, f) || toCome(run.ended_at, f) ? "it gives a day that has not come yet" : null;
};
const common = { reads: [ServiceRun], mayRead: [ServiceOffer, SalesOrder, ServiceLevel], shows } as const;

export const recordRuns = activity({
  title: "Record what happened to a run",
  entry: has(placeOf(ServiceRun)),
  exit: { says: "every run whose day is over is done, missed or interrupted", reads: [placeOf(ServiceRun)], check: (f) => {
    const open = runsIn(f).filter((r) => stateOf(r) === "due" && over(r, f)).map((r) => r.id);
    return open.length ? { ok: false, why: `${open.join(", ")} was due and nobody has said what happened to it` } : { ok: true, why: runsIn(f).map((r) => `${r.id} is ${stateOf(r)}`).join(", ") };
  } },
  tasks: {
    [`${AT}.N1`]: task.person({
      title: "Close a run whose order was voided", act: modify(ServiceRun, ["status", "shortfall", "note"]), ...common,
      asks: { id: `${AT}.N1.voided`, text: "The sales order of this run was voided before the run was recorded. Yes closes it as missed, with the voided order as the reason and nobody at fault, and nothing is owed for it. No keeps it, because it was delivered or still will be." },
      only: calledOff, confirm: { status: "missed", shortfall: { what: VOIDED, caused_by: "other" } },
      shows: (r, f) => `${shows(r, f)} Order ${String(runOf(r).sales_order)} was voided.`,
      reject: (why, r) => { const { note } = runOf(r); return { note: `${note ? `${note.replace(/\.?\s*$/, "")}. ` : ""}${KEPT}${why.trim() ? `: ${why.trim()}` : ""}` }; },
    }),
    [`${AT}.N2`]: task.person({
      title: "Say whether a run was done", act: modify(ServiceRun, ["status", "performers", "supplier", "started_at", "ended_at", "evidence", "steps_done", "confirmed_by", "confirmed_on", "note"]), ...common,
      asks: { id: `${AT}.N2.done`, text: "The day of this run is over. Was it delivered? Yes needs who did it, when it began and when it was over, and takes what shows it as evidence. No asks next whether it was missed or stopped part way." },
      only: unsettled, confirm: { status: "done" }, fill: ["started_at", "ended_at"], mayFill: ["performers", "supplier", "evidence", "steps_done", "confirmed_by", "confirmed_on", "note"], refuses: notDone,
    }),
    [`${AT}.N3`]: task.person({
      title: "Say whether a run was missed", act: modify(ServiceRun, ["status", "shortfall", "note"]), ...common,
      asks: { id: `${AT}.N3.missed`, text: `This run was not delivered as sold. Was it missed for good? Yes needs why, and cannot be taken back. ${SHORTFALL} No leaves it open.` },
      only: unsettled, confirm: { status: "missed" }, fill: ["shortfall"], mayFill: ["note"], refuses: shortfallProblem,
    }),
    [`${AT}.N4`]: task.person({
      title: "Say whether a run was stopped part way", act: modify(ServiceRun, ["status", "interruptions", "shortfall", "performers", "supplier", "started_at", "note"]), ...common,
      asks: { id: `${AT}.N4.stopped`, text: `This run was neither done nor missed. Was it begun and stopped part way? Yes needs each stop as {"at": when, "what": what stopped it}, and leaves it to be finished or given up later. It takes the shortfall too. ${SHORTFALL} No leaves the run as it stands, because nobody can say yet.` },
      // One that is stopped already was asked about above, and stays as it is.
      only: (r, f) => unsettled(r, f) && stateOf(runOf(r)) === "due", confirm: { status: "interrupted" }, fill: ["interruptions"], mayFill: ["shortfall", "performers", "supplier", "started_at", "note"],
      refuses: (r, f) => {
        const { interruptions = [], shortfall, started_at } = runOf(r);
        if (!interruptions.length || interruptions.some((x) => !x.what.trim())) return "it does not say what stopped it";
        return interruptions.some((x) => toCome(x.at, f)) || toCome(started_at, f) ? "it gives a day that has not come yet" : shortfall ? shortfallProblem(r, f) : null;
      },
    }),
  },
});
