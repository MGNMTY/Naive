// What 10.2.2.1 does: it puts to a person how each planned build is contracted. No field of a plan's line says that it is a
// build, so every line counts as one unless it takes the place of a register item, was ordered already, or is leased,
// rented, bought used or put off.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { deciding, entryOf, exitOf, live, refOf, settledDecision, tasksOf, type Value, type Wants } from "../../../ask-and-decide.ts";
import { costOf, heldTo, linesOf, list, money, nameOf, type Planned, plansOf, sayingWhatWaits, standing, text } from "../../planned-purchases.ts";

const CONTRACT = "contract-for-";
/** The ways to contract a build, by the id an answer names. */
const WAYS = { "design-and-work": "one builder for the design and the work", "finished-design": "one builder for a finished design", "separate-trades": "separate trades, which the business runs itself" };
const UNAPPROVED = "not approved yet", NO_RISK = "No risk of the build is on record", NOT_HANDLED = "nothing says how it is handled";
const OWN_PLACE = "The place is taken to be the business's own", NO_USE = "The lease does not say what the space may be used for";

const all = (f: Facts): readonly Planned[] => linesOf(plansOf(f));
const builds = (f: Facts): readonly Planned[] => all(f).filter(({ line }) => !text(line, "replaces") && !(Array.isArray(line["purchase_orders"]) && line["purchase_orders"].length) && !["lease", "used", "rent", "defer"].includes(text(line, "funding") ?? ""));
const lacks = (f: Facts): string | null => !all(f).length ? "a maintenance-plan lists a planned build" : builds(f).length && !builds(f).some((p) => costOf(p.line)) ? "a planned build in the maintenance-plan has a cost" : null;
const waits = (f: Facts): readonly string[] => builds(f).filter((p) => !costOf(p.line)).map((p) => `${String(p.line["item"])} waits, because it has no cost yet`);

/** A supplier who does building work, by what it says it supplies. A suspended one takes no new orders. */
const BUILDING = /\b(building work|builders?|construct\w*|contractor|fit(ting)?[- ]?outs?|carpent\w*|joiner\w*|electrician|electrical work|plumb\w*|roof\w*|mason\w*|plaster\w*|refurbish\w*|renovat\w*)\b/i;
const builders = (f: Facts): readonly Value[] => live(f, Supplier, "retired").filter((s) => s["status"] !== "suspended" && Array.isArray(s["supplies"]) && s["supplies"].some((x) => BUILDING.test(String(x))));
/** What could upset this build: a risk that names its plan, a builder or a lease, and an operational one that names nothing. */
const risksOf = (f: Facts, refs: readonly string[]): readonly Value[] => live(f, Risk, "closed").filter((r) => {
  const about = Array.isArray(r["related"]) ? r["related"].map((x) => String(x).replace(/\.json$/, "")) : [];
  return about.length ? about.some((x) => refs.some((ref) => x.endsWith(`/${ref.split("/")[1]}`))) : r["category"] === "operational";
});
/** A lease on a place. One on a machine or a car says nothing about a build. */
const places = (f: Facts): readonly Value[] => live(f, Lease, "ended").filter((l) => l["kind"] === "premises" || l["kind"] === "coworking");
/** What a lease lets its spaces be used for, and that it does not say so where it does not. */
const usesOf = (l: Value): readonly string[] => { const spaces = list(l, "premises"); return spaces.length ? spaces.map((s) => text(s, "permitted_use") ?? NO_USE) : [NO_USE]; };

const wants: Wants = (f) => {
  const lines = all(f), who = builders(f), leases = places(f);
  return builds(f).flatMap((p) => {
    const cost = costOf(p.line), id = `${CONTRACT}${nameOf(f, CONTRACT, lines, p)}`, by = text(p.line, "need_by"), plan = refOf(MaintenancePlan, p.plan);
    if (!cost || standing(f, id) === "withdrawn") return [];
    const known = [plan, ...who.map((s) => refOf(Supplier, s)), ...leases.map((l) => refOf(Lease, l))], risks = risksOf(f, known);
    return [{
      id, settled: settledDecision(`How is ${String(p.line["item"])} contracted?`, "spend-money", by ?? undefined),
      shows: {
        ways: WAYS, build: { ref: plan, ...p.line, costs: money(cost), need_by: by ?? "no day is on record" },
        builders: who.length ? who.map((s) => ({ ref: refOf(Supplier, s), name: s["name"], supplies: s["supplies"], standing: s["status"] === "candidate" ? UNAPPROVED : s["status"] })) : "no supplier on record says it does building work, so name none",
        risks: risks.length ? risks.map((r) => ({ ref: refOf(Risk, r), title: r["title"], handled_by: text(r, "treatment_plan") ?? NOT_HANDLED })) : NO_RISK,
        leases: leases.length ? leases.map((l) => ({ ref: refOf(Lease, l), spaces: l["premises"] ?? [], use: usesOf(l) })) : OWN_PLACE,
        may_cite: [...known, ...risks.map((r) => refOf(Risk, r))],
      },
      mustSay: [
        money(cost), ...(by ? [by] : []), plan, ...who.map((s) => String(s["name"])), ...(who.some((s) => s["status"] === "candidate") ? [UNAPPROVED] : []),
        ...(risks.length ? risks.flatMap((r) => [String(r["title"]), text(r, "treatment_plan") ?? NOT_HANDLED, refOf(Risk, r)]) : [NO_RISK]),
        ...(leases.length ? leases.flatMap((l) => [...usesOf(l), refOf(Lease, l)]) : [OWN_PLACE]),
      ],
      onlyWhile: [UNAPPROVED, NO_RISK, NOT_HANDLED, OWN_PLACE, NO_USE],
    }];
  });
};
const decide = heldTo(deciding({
  title: "Put to a person how a build is contracted", reads: [MaintenancePlan], mayRead: [Supplier, Risk, Lease, DecisionRecord], wants, ids: CONTRACT,
  words: "Give one candidate for each of the ways shown, with the way's own id, proposed by the agent assets-agent. Where one builder does the work, name the builders shown who could, and say of each one that is not approved yet that it is not. Give a reason for what the build costs and the day it is needed, one for each risk with how it is handled, and one for each lease with what the space may be used for, each citing the record it comes from. Where no risk or no lease is on record, say so in the words shown. Add nothing that is not shown, and choose nothing.",
}), Object.keys(WAYS), wants);

export const chooseHowItIsContracted = activity({
  title: "Develop construction strategy",
  entry: entryOf("a planned build has a cost", [MaintenancePlan], lacks),
  exit: sayingWhatWaits(exitOf("a person has said how each build is contracted", [MaintenancePlan, Supplier, Risk, Lease], decide), waits),
  tasks: tasksOf("10.2.2.1", decide),
});
