// What 10.4.11.4 does: it asks Risk and Compliance, who own audits, for one of how hazardous materials and waste are kept.
// One request a year holds the places, the materials and the rules in scope.
import { activity } from "../../../../../engine/program/program.ts";
import { placeOf } from "../../../../../engine/program/acts.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { Audit } from "../../../../../records/types/audit.record.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { WasteManifest } from "../../../../../records/types/waste-manifest.record.ts";
import { asking, entryOf, exitOf, live, refOf, settledRequest, tasksOf, type Value, type Wants } from "../../../ask-and-decide.ts";
import type { Facts } from "../../../../../engine/program/program.ts";

const rules = (f: Facts): readonly Value[] => live(f, Obligation, "not-applicable").filter((o) => o["kind"] !== "tax");
const materials = (f: Facts): readonly Value[] => live(f, HazardousSubstance, "retired");
/** What the names of all its requests begin with: a day of this millennium. An audit another process asks for by its subject alone begins with a letter there, so neither reads the other's back. */
const BY_YEAR = `${requestIdFor(Audit)}--2`;
/** What the names of this year's requests begin with: one audit a year covers every rule, so it is named by the last day of the year. */
const inYear = (year: string): string => `${requestIdFor(Audit)}--${year}-12-31--${Obligation.id}--`;
/** The name of this year's request, as every process names it (EE-609): by the first rule, and by the one it had when it was first asked. */
const named = (f: Facts): string => {
  const year = f.today.slice(0, 4), asked = (f.records.get(placeOf(Request)) ?? []).find((r) => r.id.startsWith(inYear(year)));
  return asked?.id ?? requestIdFor(Audit, { type: Obligation, id: rules(f).map((o) => String(o["id"])).sort()[0] ?? "" }, `${year}-12-31`);
};
const lacks = (f: Facts): string | null => !rules(f).length ? "an obligation says how hazardous materials are kept" : !materials(f).length ? "a hazardous-substance is on record" : null;

const wants: Wants = (f) => {
  if (lacks(f)) return [];
  const loads = live(f, WasteManifest, "void"), text = (x: unknown): readonly string[] => typeof x === "string" ? [x] : [];
  return [{
    id: named(f),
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
  title: "Ask for an audit of how hazardous materials are kept", reads: [Obligation, HazardousSubstance], mayRead: [WasteManifest], wants, ids: BY_YEAR,
  words: "Say in `about` what the audit covers, in plain sentences: each material and the place it is kept, each rule it is held to, and the loads sent away. Use each phrase of must_say word for word. Add nothing that is not shown.",
});

export const askForAnAudit = activity({
  title: "Manage compliance audits",
  entry: entryOf("a rule for hazardous materials and a material the business keeps are on record", [Obligation, HazardousSubstance], lacks),
  exit: exitOf("the audit is asked for, in words that hold today", [Obligation, HazardousSubstance, WasteManifest], ask),
  tasks: tasksOf("10.4.11.4", ask),
});
