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
import { asking, entryOf, exitOf, live, refOf, row, sentences, settledRequest, tasksOf, type Asked, type Value } from "../../../ask-and-decide.ts";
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
const lacks = (f: Facts): string | null => !rules(f).length ? "an obligation other than a tax is on record" : !materials(f).length ? "a hazardous-substance is on record" : null;

const wants = (f: Facts): readonly Asked[] => {
  if (lacks(f)) return [];
  const loads = live(f, WasteManifest, "void"), received = loads.flatMap((l) => typeof l["received"] === "string" ? [l["received"]] : []), open = loads.length - received.length;
  const kept = (m: Value): string => `how ${String(m["name"])} is kept${typeof m["location"] === "string" ? ` in ${m["location"]}` : ", at a place that is not on record"}`;
  const scope = `${row(materials(f).map(kept))}, against ${row([...new Set(rules(f).map((o) => String(o["basis"])))])}`;
  return [{
    id: named(f),
    settled: settledRequest("10.4.11.4", "audit", f.today, [...rules(f).map((v) => refOf(Obligation, v)), ...materials(f).map((v) => refOf(HazardousSubstance, v)), ...loads.map((v) => refOf(WasteManifest, v))]),
    about: sentences(
      `${scope.charAt(0).toUpperCase()}${scope.slice(1)}`,
      received.length > 0 && (received.length === 1 ? `One load was received on ${received[0]}` : `${received.length} loads were received, on ${row(received)}`),
      open > 0 && (open === 1 ? "One load was sent and nobody has signed for it" : `${open} loads were sent and nobody has signed for them`),
      !loads.length && "No load was sent",
    ),
  }];
};
const ask = asking({
  title: "Ask for an audit of how hazardous materials are kept", reads: [Obligation, HazardousSubstance], mayRead: [WasteManifest], wants, ids: BY_YEAR,
});

export const askForAnAudit = activity({
  title: "Manage compliance audits",
  entry: entryOf("a duty other than a tax and a hazardous material are on record", [Obligation, HazardousSubstance], lacks),
  exit: exitOf("the audit is asked for, in words that hold today", [Obligation, HazardousSubstance, WasteManifest], ask),
  tasks: tasksOf("10.4.11.4", ask),
});
