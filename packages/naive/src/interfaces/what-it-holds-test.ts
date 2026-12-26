// How much of a document the business can show, counted from the records it holds.
//   node packages/naive/src/interfaces/what-it-holds-test.ts
import { standing } from "./what-it-holds.ts";
import type { Item, Row } from "../checks/check-document-contents.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const item = (fields: readonly string[]): Item => ({ item: "x", state: fields.length ? "held" : "absent", fields, fix: fields.length ? null : "add-field", note: "" });
const row = (items: readonly Item[]): Row => ({
  activity: "1.1.1.1", pcf: 1, name: "n", document: "A document", alternative: null, basis: null, source: null,
  writes: ["competitor"], contents: items,
});
const one = (items: readonly Item[], have: ReadonlyMap<string, number>) => standing([row(items)], have)[0]!;

const none = new Map<string, number>();
const some = new Map([["competitor", 2]]);

ok("a content item with no binding can never be filled", one([item([])], some).impossible === 1);
ok("a bound item whose record the business lacks is empty, not impossible", one([item(["competitor.name"])], none).empty === 1);
ok("a bound item whose record the business holds is filled", one([item(["competitor.name"])], some).filled === 1);
ok("one of several records holding it is enough", one([item(["mission.statement", "competitor.name"])], some).filled === 1);
ok("the three counts add up to the contents", (() => { const s = one([item([]), item(["competitor.name"]), item(["mission.statement"])], some); return s.filled + s.empty + s.impossible === s.of && s.of === 3; })(), one([item([]), item(["competitor.name"]), item(["mission.statement"])], some));
ok("a document with nothing bound reports none of it filled", one([item([]), item([])], some).filled === 0);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
