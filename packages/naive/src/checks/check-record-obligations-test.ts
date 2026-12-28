// What a class obliges, each rule broken on a made-up record type, and the real data model's counts.
//   node packages/naive/src/checks/check-record-obligations-test.ts
import { valueOf } from "../functions/metamodel/element.ts";
import { pcfElements } from "../functions/metamodel/pcf-elements.ts";
import { dataOf, readDataModel } from "../records/index.ts";
import { COMPUTED_ON_READ } from "../records/computed-on-read.ts";
import { keeps, obligationsOf, unclassed, unkept, type Known } from "../records/obligations.ts";
import { shapeOfRecords } from "../store/postgres/shape/all-tables.ts";
import { BASELINE, countsOf, failures, fileProblems, keptTwice, over, rowsFor } from "./check-record-obligations.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const nothing: Known = { stored: false, dated: false, retained: false, owned: false };
const all: Known = { stored: true, dated: true, retained: true, owned: true };
const names = (data: string | undefined, known: Known) => unkept(data, known).map((o) => o.what);

// What each class obliges.
ok("a master record owes dated versions and a retention period", JSON.stringify(obligationsOf("master").map((o) => o.what)) === JSON.stringify(["dated-versions", "a-retention-period"]));
ok("an event owes never being dated, and a retention period", JSON.stringify(obligationsOf("transactional").map((o) => o.what)) === JSON.stringify(["never-dated", "a-retention-period"]));
ok("a list owes an owner and a retention period", JSON.stringify(obligationsOf("reference").map((o) => o.what)) === JSON.stringify(["an-owner-of-the-list", "a-retention-period"]));
ok("a computed record owes being stored nowhere, and owes nothing to retention", JSON.stringify(obligationsOf("derived").map((o) => o.what)) === JSON.stringify(["stored-nowhere"]));
ok("a record type with no class owes nothing, because the class is the promise", obligationsOf(undefined).length === 0 && obligationsOf("whatever").length === 0);
ok("every obligation says why the class obliges it", [...obligationsOf("master"), ...obligationsOf("transactional"), ...obligationsOf("reference"), ...obligationsOf("derived")].every((o) => o.why.length > 20));
ok("retention and a list's owner are marked as not checkable yet", obligationsOf("reference").every((o) => !o.checkable) && obligationsOf("master").find((o) => o.what === "a-retention-period")?.checkable === false);

// Each rule, broken.
ok("a master record with no dated table leaves dated versions unkept", names("master", nothing).includes("dated-versions"));
ok("a master record with a dated table keeps it", !names("master", { ...nothing, dated: true }).includes("dated-versions"));
ok("an event with a dated table breaks never-dated", names("transactional", { ...nothing, dated: true }).includes("never-dated"));
ok("an event with an undated table keeps it", !names("transactional", nothing).includes("never-dated"));
ok("a computed record with a table of its own breaks stored-nowhere", names("derived", { ...nothing, stored: true }).includes("stored-nowhere"));
ok("a computed record stored nowhere keeps every obligation it has", names("derived", nothing).length === 0);
ok("everything is kept once the repository holds everything", names("master", all).length === 0 && names("reference", all).length === 0);
ok("a dated event is the one case where keeping one obligation breaks another", keeps("dated-versions", all) && !keeps("never-dated", all));

// The counts and the failures.
const rows = rowsFor([
  { id: "goal", data: "master" },
  { id: "payment", data: "transactional" },
  { id: "glossary", data: "reference" },
  { id: "money-summary", data: "derived" },
  { id: "an-app-type" },
], (type) => ({ stored: type === "money-summary", dated: type === "payment", retained: false, owned: false }));
const counts = countsOf(rows);
ok("an unclassed record type is counted, not obliged", counts.unclassed === 1 && rows.find((r) => r.type === "an-app-type")?.unkept.length === 0);
ok("each unkept obligation is counted once per record type", counts["dated-versions"] === 1 && counts["a-retention-period"] === 3 && counts["stored-nowhere"] === 1, counts);
ok("a dated event fails, because it is a contradiction rather than a gap", failures(rows).some((f) => f.includes("payment")));
ok("a computed record with a table is reported as a person's question, not a failure", keptTwice(rows).includes("money-summary") && !failures(rows).some((f) => f.includes("money-summary")));
ok("a count at the baseline passes and one above it fails", over({ ...BASELINE }).length === 0 && over({ ...BASELINE, "stored-nowhere": BASELINE["stored-nowhere"] + 1 }).length === 1);

// The real data model.
const model = readDataModel();
ok("every record type the data model holds is read", rowsFor(model.records as never, () => nothing).length === model.records.length);
// The seven computed record types this build relies on, each with its class: the first four are worked out on read, the
// other three are derived and still kept in a file. How many types have no class is not this build's fact:
// check-record-obligations.ts holds that total to its baseline, exactly.
const RELIED_ON: Readonly<Record<string, string>> = {
  "activity-summary": "derived", "competitive-landscape": "derived", "decision-impact": "derived", "idea-graph": "derived",
  "money-summary": "derived", "venture-package": "derived", "where-used": "derived",
};
for (const [type, data] of Object.entries(RELIED_ON)) {
  const held = model.records.filter((r) => r.id === type).map((r) => r.data ?? "none");
  ok(`${type} is in the data model once, and its class is ${data}`, held.join() === data, held);
}
ok("every type worked out on read is one of the seven named here", COMPUTED_ON_READ.every((type) => Object.hasOwn(RELIED_ON, type)), COMPUTED_ON_READ);
const real = rowsFor(model.records as never, () => nothing);
const classed = real.filter((r) => obligationsOf(r.data ?? undefined).length > 0).map((r) => r.type);
const without = unclassed(model.records as never);
ok("a record type has a class or has none, and each is counted once", classed.length + without.length === real.length
  && new Set([...classed, ...without]).size === real.length && countsOf(real).unclassed === without.length, [classed.length, without.length, real.length]);

// The money summary is computed from the money accounts and the budget, so the same figures must not be kept twice.
const shape = shapeOfRecords();
ok("the money summary is computed, so it owes nothing but being stored nowhere", names(dataOf("money-summary") ?? undefined, { ...nothing, stored: true }).join() === "stored-nowhere", dataOf("money-summary"));
ok("the money summary has no table of its own, and the shape says it is because it is computed", !shape.tables.some((t) => t.type === "money-summary") && (shape.owed.find((o) => o.type === "money-summary")?.why.includes("computed from other records") ?? false), shape.owed.find((o) => o.type === "money-summary"));
const summaryOutputs = pcfElements.flatMap((e) => (valueOf(e.outputs) ?? [])
  .filter((o) => o.record.id === "money-summary").map((o) => `${e.id} ${o.type}`));
ok("every activity that puts out the money summary computes it, and none stores it", summaryOutputs.includes("9.7.2.1 computed") && summaryOutputs.every((o) => o.endsWith(" computed")), summaryOutputs);

// The record types that are worked out when they are read (EE-639): none has a table, and none has a file.
for (const type of ["activity-summary", "competitive-landscape", "decision-impact", "idea-graph"]) {
  ok(`${type} is worked out when it is read, so it is computed and has no table of its own`, (COMPUTED_ON_READ as readonly string[]).includes(type) && dataOf(type) === "derived"
    && !shape.tables.some((t) => t.type === type) && (shape.owed.find((o) => o.type === type)?.why.includes("computed from other records") ?? false), shape.owed.find((o) => o.type === type));
}
const model5 = [
  { id: "idea-graph", data: "derived", paths: ["instance/**/ideas/graph.json", "packages/naive/src/records/examples/**/ideas/graph.json"] },
  { id: "money-summary", data: "derived", paths: ["packages/naive/src/records/examples/**/money/_summary.json"] },
  { id: "goal", data: "master", paths: ["packages/naive/src/records/examples/**/strategy/goals/*.json"] },
];
const graph = "packages/naive/src/records/examples/x/ideas/graph.json";
ok("a file at the address of a type that is worked out on read fails, and is named", fileProblems(model5, ["idea-graph"], [graph, "packages/naive/src/records/examples/x/strategy/goals/a.json"]).join().includes(graph)
  && fileProblems(model5, ["idea-graph"], [graph]).length === 1, fileProblems(model5, ["idea-graph"], [graph]));
ok("a file of a computed type that is not on the list yet does not fail", fileProblems(model5, ["idea-graph"], ["packages/naive/src/records/examples/x/money/_summary.json"]).length === 0);
ok("a type on the list that is not computed fails, and so does one the data model does not hold", fileProblems(model5, ["goal"], []).length === 1 && fileProblems(model5, ["nobody"], []).length === 1);

// The money summary is computed from the money accounts and the budget, so the same figures must not be kept twice.
const shape = shapeOfRecords();
ok("the money summary is computed, so it owes nothing but being stored nowhere", names(dataOf("money-summary") ?? undefined, { ...nothing, stored: true }).join() === "stored-nowhere", dataOf("money-summary"));
ok("the money summary has no table of its own, and the shape says it is because it is computed", !shape.tables.some((t) => t.type === "money-summary") && (shape.owed.find((o) => o.type === "money-summary")?.why.includes("computed from other records") ?? false), shape.owed.find((o) => o.type === "money-summary"));
const summaryOutputs = pcfElements.flatMap((e) => (valueOf(e.outputs) ?? [])
  .filter((o) => o.record.id === "money-summary").map((o) => `${e.id} ${o.type}`));
ok("every activity that puts out the money summary computes it, and none stores it", summaryOutputs.includes("9.7.2.1 computed") && summaryOutputs.every((o) => o.endsWith(" computed")), summaryOutputs);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
