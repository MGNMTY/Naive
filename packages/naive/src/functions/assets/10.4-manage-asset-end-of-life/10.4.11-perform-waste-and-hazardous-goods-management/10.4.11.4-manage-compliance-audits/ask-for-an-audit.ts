// What 10.4.11.4 does: it asks Risk and Compliance, who own audits, for one of how hazardous materials and waste are kept.
// One request a year holds the places, the materials and the rules in scope.
import { activity } from "../../../../../engine/program/program.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { WasteManifest } from "../../../../../records/types/waste-manifest.record.ts";
import { asking, entryOf, exitOf, live, refOf, settledRequest, tasksOf, type Value, type Wants } from "../../../ask-and-decide.ts";
import type { Facts } from "../../../../../engine/program/program.ts";

const rules = (f: Facts): readonly Value[] => live(f, Obligation, "not-applicable").filter((o) => o["kind"] !== "tax");
const materials = (f: Facts): readonly Value[] => live(f, HazardousSubstance, "retired");
const lacks = (f: Facts): string | null => !rules(f).length ? "an obligation says how hazardous materials are kept" : !materials(f).length ? "a hazardous-substance is on record" : null;

const wants: Wants = (f) => {
  if (lacks(f)) return [];
  const loads = live(f, WasteManifest, "void"), text = (x: unknown): readonly string[] => typeof x === "string" ? [x] : [];
  return [{
    id: `audit-for-hazardous-materials-${f.today.slice(0, 4)}`,
    settled: settledRequest("10.4.11.4", "audit", f.today, [...rules(f).map((v) => refOf(Obligation, v)), ...materials(f).map((v) => refOf(HazardousSubstance, v)), ...loads.map((v) => refOf(WasteManifest, v))]),
    shows: {
      rules: rules(f).map((o) => o["basis"]),
      materials: materials(f).map((m) => ({ name: m["name"], kept_in: m["location"] ?? "not on record" })),
      loads: loads.length ? loads.map((l) => ({ received: l["received"] ?? "nobody has signed for it" })) : "No load was sent",
    },
    mustSay: [...rules(f).flatMap((o) => text(o["basis"])), ...materials(f).flatMap((m) => [...text(m["name"]), ...(typeof m["location"] === "string" ? [m["location"]] : ["a place that is not on record"])]), ...loads.flatMap((l) => text(l["received"])), ...(loads.length ? [] : ["No load was sent"]), ...(loads.some((l) => !l["received"]) ? ["nobody has signed for it"] : [])],
    onlyWhile: ["No load was sent", "nobody has signed for it", "a place that is not on record"],
  }];
};
const ask = asking({
  title: "Ask for an audit of how hazardous materials are kept", reads: [Obligation, HazardousSubstance], mayRead: [WasteManifest], wants, ids: "audit-for-hazardous-materials-",
  words: "Say in `about` what the audit covers, in plain sentences: each material and the place it is kept, each rule it is held to, and the loads sent away. Use each phrase of must_say word for word. Add nothing that is not shown.",
});

export const askForAnAudit = activity({
  title: "Manage compliance audits",
  entry: entryOf("a rule for hazardous materials and a material the business keeps are on record", [Obligation, HazardousSubstance], lacks),
  exit: exitOf("the audit is asked for, in words that hold today", [Obligation, HazardousSubstance, WasteManifest], ask),
  tasks: tasksOf("10.4.11.4", ask),
});
