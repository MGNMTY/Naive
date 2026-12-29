// What 10.4.9 does: it asks Risk and Compliance, who own filings, to file each return an authority wants. Each duty to
// report, file or pay tax that is still to be met gets one request for each period it falls due. The request names what the
// business still holds of what it had by the end of that period and the waste it sent away in it, and adds them up.
import { activity, type Facts } from "../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { WasteManifest } from "../../../../records/types/waste-manifest.record.ts";
import { asking, entryOf, exitOf, live, refOf, settledRequest, tasksOf, type Value, type Wants } from "../../ask-and-decide.ts";
import { type Amount, totals } from "../what-records-say.ts";

/**
 * The name of the request about one duty, as every process names it (EE-609). One that comes back is named by the last day
 * of the period it is for, so a due day that moves
 * changes what the request says. It asks for a second one only when it moves so far that another period comes before it.
 */
const named = (duty: Value, p: Period): string => requestIdFor(Filing, { type: Obligation, id: String(duty["id"]) }, p.to);

const RETURNS: readonly unknown[] = ["report", "filing", "tax"];
/** One that was met is not asked for again. Its next one has a new due date. */
const duties = (f: Facts): readonly Value[] => live(f, Obligation, "not-applicable").filter((o) => RETURNS.includes(o["kind"]) && o["status"] !== "met");
const lacks = (f: Facts): string | null => duties(f).length ? null : "an obligation to report, file or pay tax is still to be met";

type Period = { readonly says: string; readonly from?: string; readonly to?: string };
const day = (y: number, month: number, d: number): string => new Date(Date.UTC(y, month, d)).toISOString().slice(0, 10);
/** The last whole year, quarter or month before the day a return is due. A duty that comes once does not say its period. */
const periodOf = (duty: Value): Period => {
  const due = String(duty["due_date"]), y = Number(due.slice(0, 4)), m = Number(due.slice(5, 7)) - 1, every = duty["recurrence"];
  if (every === "annual") return { says: `the year before ${y}`, from: day(y - 1, 0, 1), to: day(y, 0, 0) };
  if (every !== "quarterly" && every !== "monthly") return { says: "the period is not on record" };
  const months = every === "quarterly" ? 3 : 1, end = m - m % months, from = day(y, end - months, 1), to = day(y, end, 0);
  return { says: `from ${from} to ${to}`, from, to };
};
/** Whether something had begun by the end of the period. */
const begun = (on: unknown, p: Period): boolean => typeof on !== "string" || p.to === undefined || on <= p.to;
/** Whether a load went in the period. One with no day on it is left in, for a person to place. */
const sent = (load: Value, p: Period): boolean => { const on = load["shipped"] ?? load["received"]; return begun(on, p) && (typeof on !== "string" || p.from === undefined || on >= p.from); };
/** What some of them do not say, as words: nothing when each says it. */
const gap = (missing: number, of: number, one: string, many: string): readonly string[] => missing === 0 ? [] : [of === 1 ? one : many];

const wants: Wants = (f) => duties(f).map((duty) => {
  const p = periodOf(duty), title = String(duty["title"]), authority = String(duty["authority"]), due = String(duty["due_date"]);
  const items = live(f, FixedAsset, "disposed").filter((a) => begun(a["acquired"], p));
  const loads = live(f, WasteManifest, "void").filter((l) => l["status"] !== "draft" && sent(l, p));
  const leases = live(f, Lease, "ended").filter((l) => l["status"] !== "proposed" && begun(l["start"], p));
  const wastes = loads.flatMap((l) => l["wastes"] as readonly Value[]), weighed = wastes.flatMap((w) => w["quantity"] ? [w["quantity"] as Amount] : []);
  const worth = totals(items.map((a) => ({ amount: Number(a["cost"]), unit: String(a["currency"]) }))), waste = totals(weighed);
  const noPlace = items.filter((a) => !a["location"]).length, unsigned = loads.filter((l) => !l["received"]).length, bare = leases.filter((l) => !(l["premises"] as Value[] | undefined)?.length).length, unweighed = wastes.length - weighed.length;
  const gaps = [
    ...gap(noPlace, items.length, "with no place on record", `${noPlace} of ${items.length} items have no place on record`),
    ...gap(unweighed, wastes.length, "how much waste was sent is not on record", `${unweighed} of ${wastes.length} wastes do not say how much was sent`),
    ...gap(unsigned, loads.length, "nobody has signed for it", `nobody has signed for ${unsigned} of ${loads.length} loads`),
    ...gap(bare, leases.length, "the space is not described", `${bare} of ${leases.length} leases do not describe the space`),
  ];
  return {
    id: named(duty, p),
    settled: settledRequest("10.4.9", "filing", f.today, [refOf(Obligation, duty), ...items.map((v) => refOf(FixedAsset, v)), ...loads.map((v) => refOf(WasteManifest, v)), ...leases.map((v) => refOf(Lease, v))]),
    shows: {
      return: { title, authority, period: p.says, due },
      items: items.length ? { cost_together: worth, each: items.map((a) => ({ name: a["name"], cost: a["cost"], currency: a["currency"], acquired: a["acquired"], place: a["location"] ?? "no place on record" })) } : "No asset is on the register",
      waste: loads.length ? { amount_together: waste, loads: loads.map((l) => ({ wastes: l["wastes"], shipped: l["shipped"] ?? "no day on record", received: l["received"] ?? "nobody has signed for it" })) } : "No waste was sent",
      leased: leases.length ? leases.map((l) => ({ from: l["counterparty"], premises: l["premises"] ?? "the space is not described" })) : "Nothing is leased",
      not_on_record: gaps,
    },
    mustSay: [title, authority, p.says, due, ...(items.length ? [...items.map((a) => String(a["name"])), ...worth] : ["No asset is on the register"]), ...(loads.length ? waste : ["No waste was sent"]), ...(leases.length ? leases.map((l) => String(l["counterparty"])) : ["Nothing is leased"]), ...gaps],
    onlyWhile: ["No asset is on the register", "No waste was sent", "Nothing is leased", "with no place on record", "how much waste was sent is not on record", "nobody has signed for it", "the space is not described", /\d+ of \d+ (items have no place|wastes do not say|leases do not describe)/, /nobody has signed for \d+ of \d+ loads/],
  };
});
const ask = asking({
  title: "Ask for each return an authority wants", reads: [Obligation], mayRead: [FixedAsset, WasteManifest, Lease], wants, ids: `${requestIdFor(Filing)}--`,
  words: "Say in `about`, in plain sentences, which return is to be filed, for which authority, for what period and by what day. Then name each item the business holds and what they cost together, the waste that was sent and how much it came to, and each party it leases from. Say what is not on record. Use every phrase of must_say word for word. Add nothing that is not shown, and never say what the law requires beyond it.",
});

export const askForEachReturn = activity({
  title: "Provide government reporting",
  entry: entryOf("a duty to report to an authority is on record and still to be met", [Obligation], lacks),
  exit: exitOf("each return an authority wants is asked for, in words that hold today", [Obligation, FixedAsset, WasteManifest, Lease], ask),
  tasks: tasksOf("10.4.9.N1", ask),
});
