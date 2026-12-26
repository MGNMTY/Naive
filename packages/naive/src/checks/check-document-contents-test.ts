// Every rule of the contents check, broken on a copy of one row.
//   node packages/naive/src/checks/check-document-contents-test.ts
import { readDataModel } from "../records/index.ts";
import { definesPath, findingsFor, splitField, type Item, type Row } from "./check-document-contents.ts";

const known = new Set(readDataModel().records.map((r) => r.id));
let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

const item = (over: Partial<Item> = {}): Item =>
  ({ item: "What each rival offers", state: "held", fields: ["competitor.offering"], fix: null, note: "", ...over });
const row = (i: Item): Row => ({
  activity: "1.1.1.1", pcf: 19945, name: "Identify competitors", document: "Competitive analysis",
  alternative: null, basis: "sourced", source: null, writes: ["competitor", "research-synthesis"], contents: [i],
});
const findings = (i: Item) => findingsFor(row(i), known);

ok("a record type and its field path are split at the first dot", JSON.stringify(splitField("icp-profile.jobs[].name")) === JSON.stringify({ type: "icp-profile", path: "jobs[].name" }));
ok("a field with no dot is not a field of a record type", splitField("offering") === null);
ok("a field the schema defines is found", definesPath("competitor", "offering"));
ok("a field inside a list is found", definesPath("competitor", "does"));
ok("a field the schema does not define is not found", !definesPath("competitor", "strategy_it_is_running"));
ok("a type with no schema defines nothing", !definesPath("initiative-performance", "anything"));

ok("a held item whose field exists passes", findings(item()).length === 0, findings(item()));
ok("a field the schema does not define fails", findings(item({ fields: ["competitor.tactics"] })).some((f) => f.includes("does not define")), findings(item({ fields: ["competitor.tactics"] })));
ok("a record type the data model lacks fails", findings(item({ fields: ["rival-profile.name"] })).some((f) => f.includes("no record type")), findings(item({ fields: ["rival-profile.name"] })));
ok("a held item on a record the activity does not write fails", findings(item({ fields: ["mission.statement"] })).some((f) => f.includes("the activity writes")), findings(item({ fields: ["mission.statement"] })));
ok("a partly held item may name a record the activity does not write", findings(item({ state: "partly", fields: ["mission.statement"], fix: "other-record" })).length === 0);
ok("an item said to be held that names no field fails", findings(item({ fields: [] })).some((f) => f.includes("names no field")));
ok("an absent item that still names a field fails", findings(item({ state: "absent", fields: ["competitor.offering"], fix: "add-field" })).some((f) => f.includes("still names")));
ok("an unheld item with no way to close it fails", findings(item({ state: "absent", fields: [], fix: null })).some((f) => f.includes("no way to close")));
ok("a held item that still names a fix fails", findings(item({ fix: "add-field" })).some((f) => f.includes("still names a fix")));
ok("a field that is not a field path fails", findings(item({ fields: ["competitor.what they do"] })).some((f) => f.includes("does not define")), findings(item({ fields: ["competitor.what they do"] })));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
