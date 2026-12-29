// What 10.4.11.6 does: it puts to a person how each hazardous material leaves, and to whom. The law bears on the choice, so
// only a person makes it. A material with no hazard class waits, because no way out can be judged for it. One of which nothing is left is passed over.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { deciding, entryOf, exitOf, live, refOf, settledDecision, tasksOf, type Value, type Wants } from "../../../ask-and-decide.ts";

type Quantity = { readonly amount: number; readonly unit: string };
const materials = (f: Facts): readonly Value[] => live(f, HazardousSubstance, "retired").filter((m) => Array.isArray(m["hazard_classes"]) && m["hazard_classes"].length > 0 && (m["quantity"] as Quantity | undefined)?.amount !== 0);
const lacks = (f: Facts): string | null => materials(f).length ? null : "a hazardous-substance with a hazard class, of which something is left, is on record";

const wants: Wants = (f) => materials(f).map((m) => {
  const takers = live(f, Supplier, "retired"), much = m["quantity"] as Quantity | undefined, classes = m["hazard_classes"] as readonly string[], leaves = m["expires"];
  return {
    id: `way-out-of-${String(m["id"])}`,
    settled: settledDecision(`How does ${String(m["name"])} leave, and to whom?`, "legal-or-terms", typeof leaves === "string" ? leaves : undefined),
    shows: {
      material: { ref: refOf(HazardousSubstance, m), name: m["name"], hazard_classes: classes, quantity: much ?? "not on record", must_leave_by: leaves ?? "no day is on record" },
      takers: takers.length ? takers.map((t) => ({ ref: refOf(Supplier, t), name: t["name"], standing: t["status"] === "approved" ? "approved" : "not approved yet" })) : "no taker is on record, so finding one comes first",
      may_cite: [refOf(HazardousSubstance, m), ...takers.map((t) => refOf(Supplier, t))],
    },
    mustSay: [...classes, ...(much ? [`${much.amount} ${much.unit}`] : []), ...(typeof leaves === "string" ? [leaves] : []), refOf(HazardousSubstance, m), ...takers.flatMap((t) => [`${String(t["name"])} is ${t["status"] === "approved" ? "approved" : "not approved yet"}`, refOf(Supplier, t)])],
    onlyWhile: [...(takers.some((t) => t["status"] !== "approved") ? [] : ["not approved yet"]), ...takers.flatMap((t) => [`${String(t["name"])} is approved`, `${String(t["name"])} is not approved yet`])],
  };
});
const decide = deciding({
  title: "Put to a person how the material leaves", reads: [HazardousSubstance], mayRead: [Supplier], wants, ways: ["back-to-supplier", "reused", "recycled", "treated", "disposed"], ids: "way-out-of-",
  words: "Give one candidate for each way out, with the ids back-to-supplier, reused, recycled, treated and disposed, proposed by the agent assets-agent. Each says who takes it, and says so where the taker is not approved yet or nobody is known. Give a reason for the amount, the hazard class and the day it must leave, and one for the standing of each taker, each citing the record it comes from. Use each phrase of must_say word for word. Add nothing that is not shown, and choose nothing.",
});

export const chooseHowItLeaves = activity({
  title: "Determine disposition and associated processing",
  entry: entryOf("a hazardous material with its hazard class is on record, and something of it is left", [HazardousSubstance], lacks),
  exit: exitOf("a person has said how each material leaves", [HazardousSubstance, Supplier], decide),
  tasks: tasksOf("10.4.11.6", decide),
});
