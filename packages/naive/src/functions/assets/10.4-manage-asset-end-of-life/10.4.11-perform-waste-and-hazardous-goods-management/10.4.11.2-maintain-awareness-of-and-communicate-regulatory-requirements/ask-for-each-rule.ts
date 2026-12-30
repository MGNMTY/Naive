// What 10.4.11.2 does: it asks Risk and Compliance, who own obligations, to register the rules that hold for each hazardous
// material the business keeps. Each material gets one request, unless a duty on record names it already. A material with no
// hazard class waits, because no rule can be tied to it, and one of which nothing is left is no longer kept.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { asking, entryOf, exitOf, live, refOf, row, sentences, settledRequest, tasksOf, type Asked, type Value } from "../../../ask-and-decide.ts";
import { type Amount, dutiesOnRecord, holds, isNamedIn, others, rulesCited, totals } from "../../what-records-say.ts";

/** The name of the request about one material, as every process names it (EE-609). */
const named = (id: string): string => requestIdFor(Obligation, { type: HazardousSubstance, id });

const all = (f: Facts): readonly Value[] => live(f, HazardousSubstance, "retired");
const amountOf = (m: Value): Amount | undefined => m["quantity"] as Amount | undefined;
const classesOf = (m: Value): readonly string[] => (m["hazard_classes"] ?? []) as readonly string[];
const materials = (f: Facts): readonly Value[] => all(f).filter((m) => classesOf(m).length > 0 && amountOf(m)?.amount !== 0);
const lacks = (f: Facts): string | null => materials(f).length ? null : "a hazardous-substance the business keeps, with its hazard class, is on record";

const wants = (f: Facts): readonly Asked[] => {
  const duties = dutiesOnRecord(f), rules = rulesCited(duties), names = all(f).map((m) => m["name"]);
  const isCovered = (m: Value): boolean => duties.some((o) => [o["title"], o["basis"]].some((text) => isNamedIn(text, m["name"], names) || holds(text, refOf(HazardousSubstance, m))));
  return materials(f).filter((m) => !isCovered(m)).map((m) => {
    const much = amountOf(m), classes = classesOf(m), kept = much ? `${row(totals([much]))} of ` : "";
    return {
      id: named(String(m["id"])),
      settled: settledRequest("10.4.11.2", "obligation", f.today, [refOf(HazardousSubstance, m)]),
      about: sentences(`The rule for keeping ${kept}${String(m["name"])}, class ${row(classes)}`, !much && "How much is kept is not on record", others(rules, "No rule is on record")),
    };
  });
};
const ask = asking({
  title: "Ask for the rules that hold for the material", reads: [HazardousSubstance], mayRead: [Obligation], wants, ids: named(""),
});

export const askForEachRule = activity({
  title: "Maintain awareness of and communicate regulatory requirements",
  entry: entryOf("a hazardous material the business keeps, with its hazard class, is on record", [HazardousSubstance], lacks),
  exit: exitOf("the rules for each material are on record or asked for, in words that hold today", [HazardousSubstance, Obligation], ask),
  tasks: tasksOf("10.4.11.2", ask),
});
