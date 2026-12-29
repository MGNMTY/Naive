// What 10.4.11.2 does: it asks Risk and Compliance, who own obligations, to register the rules that hold for each hazardous
// material the business keeps. Each material gets one request, unless a duty on record names it already. A material with no
// hazard class waits, because no rule can be tied to it, and one of which nothing is left is no longer kept.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { asking, entryOf, exitOf, live, refOf, settledRequest, tasksOf, type Value, type Wants } from "../../../ask-and-decide.ts";
import { type Amount, dutiesOnRecord, holds, isNamedIn, rulesCited, totals } from "../../what-records-say.ts";

/** The name of the request about one material, as every process names it (EE-609). */
const named = (id: string): string => requestIdFor(Obligation, { type: HazardousSubstance, id });

const all = (f: Facts): readonly Value[] => live(f, HazardousSubstance, "retired");
const amountOf = (m: Value): Amount | undefined => m["quantity"] as Amount | undefined;
const classesOf = (m: Value): readonly string[] => (m["hazard_classes"] ?? []) as readonly string[];
const materials = (f: Facts): readonly Value[] => all(f).filter((m) => classesOf(m).length > 0 && amountOf(m)?.amount !== 0);
const lacks = (f: Facts): string | null => materials(f).length ? null : "a hazardous-substance the business keeps, with its hazard class, is on record";

const wants: Wants = (f) => {
  const duties = dutiesOnRecord(f), rules = rulesCited(duties), names = all(f).map((m) => m["name"]);
  const isCovered = (m: Value): boolean => duties.some((o) => [o["title"], o["basis"]].some((text) => isNamedIn(text, m["name"], names) || holds(text, refOf(HazardousSubstance, m))));
  return materials(f).filter((m) => !isCovered(m)).map((m) => {
    const much = amountOf(m), kept = much ? totals([much]) : ["how much is kept is not on record"];
    return {
      id: named(String(m["id"])),
      settled: settledRequest("10.4.11.2", "obligation", f.today, [refOf(HazardousSubstance, m)]),
      shows: { material: m["name"], hazard_classes: classesOf(m), kept, other_rules_on_record: rules.length ? rules : "No rule is on record that says anything of a material" },
      mustSay: [String(m["name"]), ...classesOf(m), ...kept, ...(rules.length ? rules : ["No rule is on record"])],
      onlyWhile: ["how much is kept is not on record", "No rule is on record"],
    };
  });
};
const ask = asking({
  title: "Ask for the rules that hold for the material", reads: [HazardousSubstance], mayRead: [Obligation], wants, ids: named(""),
  words: "Say in `about`, in plain sentences, that the rules for keeping this material are to be found and registered, each by its title, its citation and what it demands. Name the material, how much of it is kept and each of its hazard classes. Then name the rules the duties on record cite, and say that they do not name this material, or say that none is on record. Use every phrase of must_say word for word. Never name a law or a rule that is not shown, and add nothing else.",
});

export const askForEachRule = activity({
  title: "Maintain awareness of and communicate regulatory requirements",
  entry: entryOf("a hazardous material the business keeps, with its hazard class, is on record", [HazardousSubstance], lacks),
  exit: exitOf("the rules for each material are on record or asked for, in words that hold today", [HazardousSubstance, Obligation], ask),
  tasks: tasksOf("10.4.11.2", ask),
});
