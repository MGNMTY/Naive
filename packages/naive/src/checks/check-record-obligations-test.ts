// What a class obliges, each rule broken on a made-up record type, and the real data model's counts.
//   node packages/naive/src/checks/check-record-obligations-test.ts
import { valueOf } from "../functions/metamodel/element.ts";
import { pcfElements } from "../functions/metamodel/pcf-elements.ts";
import { dataOf, readDataModel } from "../records/index.ts";
import { keeps, obligationsOf, unclassed, unkept, type Known } from "../records/obligations.ts";
import { shapeOfRecords } from "../store/postgres/shape/all-tables.ts";
import { BASELINE, countsOf, failures, keptTwice, over, rowsFor } from "./check-record-obligations.ts";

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
ok("the unclassed record types are the ones the baseline counts", unclassed(model.records as never).length === BASELINE.unclassed, unclassed(model.records as never).length);

// The money summary is computed from the money accounts and the budget, so the same figures must not be kept twice.
const shape = shapeOfRecords();
ok("the money summary is computed, so it owes nothing but being stored nowhere", names(dataOf("money-summary") ?? undefined, { ...nothing, stored: true }).join() === "stored-nowhere", dataOf("money-summary"));
ok("the money summary has no table of its own, and the shape says it is because it is computed", !shape.tables.some((t) => t.type === "money-summary") && (shape.owed.find((o) => o.type === "money-summary")?.why.includes("computed from other records") ?? false), shape.owed.find((o) => o.type === "money-summary"));
const summaryOutputs = pcfElements.flatMap((e) => (valueOf(e.outputs) ?? [])
  .filter((o) => o.record.id === "money-summary").map((o) => `${e.id} ${o.type}`));
ok("every activity that puts out the money summary computes it, and none stores it", summaryOutputs.includes("9.7.2.1 computed") && summaryOutputs.every((o) => o.endsWith(" computed")), summaryOutputs);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
