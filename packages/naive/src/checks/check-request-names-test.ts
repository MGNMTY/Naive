// Breaks the rule of check-request-names.ts on small copies of a program, holds the shipped list to what it may do, and
// runs the one task of Strategy 1.1.5 that asks for a record, to see the name it gives.
//   node packages/naive/src/checks/check-request-names-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { requestIdFor } from "../engine/program/request-id.ts";
import { program as restructure } from "../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/program.ts";
import type { Rec } from "../engine/program/program.ts";
import { CorporateTransaction } from "../records/types/corporate-transaction.record.ts";
import { Ownership } from "../records/types/ownership.record.ts";
import { BASELINE, nameProblems, namesIn, type Baseline } from "./check-request-names.ts";

const FILE = "packages/naive/src/functions/strategy/1.1-define/1.1.4-establish/program.ts";
const IMPORT = `import { requestIdFor } from "../../../../engine/program/request-id.ts";\n`;
const how = (text: string): string[] => namesIn(FILE, text).map((f) => f.place);
const request = (id: string) => `const ask = (r) => ({ id: "x", value: { ${id}, wants: "ownership", about: "TEST ONLY", from: "1.1.5.3" } });`;

test("a name made from the asker, the date or a count is found, with its file, line and process", () => {
  assert.deepEqual(namesIn(FILE, `${IMPORT}const ids = 1;\nconst f = (r) => { const id = \`carry-out-\${r.id}\`; return { id, value: { id, wants: "ownership", from: "1.1.5.3" } }; };`),
    [{ file: FILE, line: 3, process: "1.1.4", place: "`carry-out-${r.id}`" }]);
  assert.deepEqual(how(request(`id: "asks-9-8-3-1"`)), [`"asks-9-8-3-1"`]);
  assert.deepEqual(how(request("id: `vision-${wants}-${n + 1}`")), ["`vision-${wants}-${n + 1}`"]);
});
test("a name written by hand in the right words is found too, because only the function keeps two wants apart", () => {
  assert.deepEqual(how(request("id: `wants-ownership-${r.id}`")), ["`wants-ownership-${r.id}`"]);
});
test("a name a helper is handed or makes is found, whatever the helper is called", () => {
  assert.deepEqual(how(`const ask = (id, wants) => ({ id, wants, about: "TEST ONLY" });`), ["id"]);
  assert.deepEqual(how(request("id: requestIdOf(r)")), ["requestIdOf(r)"]);
  assert.deepEqual(how(`const requestIdFor = (t) => "mine";\n${request("id: requestIdFor(Ownership)")}`), ["requestIdFor(Ownership)"], "one of its own, by the same name");
});
test("a name requestIdFor makes is not found, in place or in a constant", () => {
  assert.deepEqual(how(IMPORT + request("id: requestIdFor(Ownership, { type: CorporateTransaction, id: r.id })")), []);
  assert.deepEqual(how(`${IMPORT}const f = (r) => { const id = requestIdFor(Ownership); return { id, value: { id, wants: "ownership", about: "TEST ONLY" } }; };`), []);
});
test("a name written by hand that ends in a kind outside the list is found, whether it is a request's id or only looked for", () => {
  const name = "wants-ownership--corporate-transaction--sell-studio--for-";
  assert.deepEqual(how(request(`id: "${name}cheaper"`)), [`"${name}cheaper"`], "once, and not twice");
  assert.deepEqual(how(`const asked = (rs) => rs.some((r) => r.id === "${name}cheaper");`), [`"${name}cheaper"`]);
  assert.deepEqual(how("const asked = (rs, d, why) => rs.some((r) => r.id === `wants-ownership--corporate-transaction--${d}--for-${why}`);"), ["`wants-ownership--corporate-transaction--${d}--for-${why}`"], "nobody can say it is on the list");
  assert.deepEqual(how(`const asked = (rs) => rs.some((r) => r.id === "${name}advice"); // ${name}cheaper`), []);
  assert.deepEqual(how(IMPORT + request(`id: requestIdFor(Ownership, { type: CorporateTransaction, id: r.id, for: "advice" })`)), []);
});
test("a constant of another function by the same name does not answer for this one", () => {
  assert.deepEqual(how(`${IMPORT}const g = () => { const id = requestIdFor(Ownership); return id; };\nconst f = (id) => ({ id, wants: "ownership", from: "1.1.5.3" });`), ["id"]);
});
test("a task whose model writes requests is found by its id, however it names the place", () => {
  for (const at of [`writes: "operations/requests"`, "writes: REQUESTS", "writes: placeOf(Request)", "act: create(Request)"])
    assert.deepEqual(how(`const REQUESTS = "operations/requests";\nconst tasks = { "1.1.1.5.N2": task.worker.generate({ title: "Raise it", ${at}, prompt }) };`), ["1.1.1.5.N2, named by the model"], at);
  assert.deepEqual(how(`${IMPORT}const tasks = { N2: task.worker.generate({ title: "Raise it", act: create(Request), prompt, finish: (d, f) => ({ id: requestIdFor(Obligation, f.subject), value: d.value }) }) };`), [], "code names what the model wrote");
  assert.deepEqual(how(`const tasks = { N2: task.worker.generate({ title: "Reword it", act: modify(Request, ["about"]), prompt }) };`), [], "it changes a request that has its name");
});
test("what only speaks of a request is not one", () => {
  assert.deepEqual(how(`const ASKS = [{ wants: "marketing-message", ask: "Write it" }]; const seen = asks.some((r) => r.value.from === "1.1.5.3" && r.value.wants === "ownership"); // { id, wants, from }`), []);
});
test("a listed name passes, one more fails and says what to call, and a name that is gone fails until the list is lowered", () => {
  const one = namesIn(FILE, request("id: `vision-${n}`")), listed = { "1.1.4": { "`vision-${n}`": 1 } };
  assert.deepEqual(nameProblems(one, listed), []);
  assert.match(nameProblems([...one, ...one], listed).join(), /program\.ts:1: 1\.1\.4 names a request by `vision-\$\{n\}`.*requestIdFor/);
  assert.match(nameProblems([], listed).join(), /1\.1\.4.*--lower/);
  assert.equal(nameProblems(namesIn(FILE, request("id: `other-${n}`")), listed).length, 2, "mending one makes no room for another");
});
test("the shipped list says it only shrinks, and Strategy 1.1.5 is not on it", () => {
  const b = JSON.parse(readFileSync(new URL(`../../../../${BASELINE}`, import.meta.url), "utf8")) as Baseline;
  assert.match(b.says, /may only shrink/);
  assert.equal(b.names["1.1.5"], undefined);
});
test("Strategy 1.1.5 asks for the ownership record in the name of the deal it is about", () => {
  const deal = { id: "sell-studio", value: { id: "sell-studio", name: "TEST ONLY", kind: "divestiture", status: "active", target: "TEST ONLY" } };
  const facts = { today: "2026-12-26", met: new Set<string>(), verdicts: new Map(), records: new Map([["strategy/corporate-transactions", [deal]]]) };
  const asked = Object.values(restructure.activities).flatMap((a) => Object.values(a.tasks)).flatMap((t) => (t.kind === "compute" && t.writes === "operations/requests" ? t.compute(facts) as readonly Rec[] : []));
  const id = requestIdFor(Ownership, { type: CorporateTransaction, id: deal.id });
  assert.deepEqual(asked.map((r) => [r.id, r.value["id"], r.value["wants"]]), [[id, id, "ownership"]]);
});
