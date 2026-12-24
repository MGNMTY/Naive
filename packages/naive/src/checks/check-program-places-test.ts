// Breaks each rule of check-program-places.ts on small copies of a program, and holds the shipped list to today's code.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BASELINE, namesProgram, placeProblems, placesIn, processOf, tally, type Found } from "./check-program-places.ts";

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => { try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); } };

const types = new Map([["purpose/competitor", "competitor"], ["strategy/problem", "validation-problem"], ["product", "product"], ["strategy/vision", "vision"]]);
const FILE = "packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/program.ts";
const at = (text: string, file = FILE): Found[] => placesIn(file, text, types);
const places = (text: string): string[] => at(text).map((f) => f.place);

test("the incident (pull request 1458, 12-22 02:53 UTC): the day after the rule, a new process named what it reads by route", () => {
  const found = at(`entry: allOf(has("strategy/problem")),\ntasks: { "1.1.2.1.N1": task.worker.generate({ reads: ["strategy/problem", "product"], writes: "purpose/competitor" }) }`.replace(/^/, "const a = { ").concat(" };"));
  assert.deepEqual(found.map((f) => f.place), ["strategy/problem", "strategy/problem", "product", "purpose/competitor"]);
  const problems = placeProblems(found, {});
  assert.equal(problems.length, 3);
  const problem = problems.find((x) => x.includes("validation-problem")) ?? "";
  assert.match(problem, /program\.ts:2: 1\.1\.2 names the record type validation-problem by the string "strategy\/problem"/);
  assert.match(problem, /import ValidationProblem from packages\/naive\/src\/records\/types\/validation-problem\.record\.ts/);
});
test("a place held in a constant counts, so moving the string to the top of the file hides nothing", () => assert.deepEqual(places(`const VISION = "strategy/vision";`), ["strategy/vision"]));
test("a place with /[id] counts as its record type", () => assert.deepEqual(at(`const x = "purpose/competitor/[id]";`).map((f) => f.type), ["competitor"]));
test("a place as a map key and in a lookup counts", () => assert.deepEqual(places(`f.records.get("product"); const m = { "strategy/problem": 1 };`), ["product", "strategy/problem"]));
test("a one-word place counts only where a place goes, because the same word is also a value and a field", () => {
  assert.deepEqual(places(`has("product"); every("product", "says", p); const t = { judges: "product", of: ["product"], mayRead: ["product"] };`), ["product", "product", "product", "product", "product"]);
  assert.deepEqual(places(`field(x, "product"); const t = { kind: "product", title: "product" };`), []);
});
test("an imported type, words a person reads, an import path and a comment count none", () => {
  assert.deepEqual(places(`import { x } from "strategy/problem";\n// "strategy/problem"\nhas(placeOf(ValidationProblem)); const p = { text: "Read strategy/problem and answer." };`), []);
});
test("only a file that uses the program shapes is read", () => {
  assert.equal(namesProgram(`import { has } from "../../../engine/program/program.ts";`), true);
  assert.equal(namesProgram(`import { placeOf } from "../../../../engine/program/acts.ts";`), true);
  assert.equal(namesProgram(`import { x } from "../metamodel/element.ts";`), false);
});
test("a process keeps its entries when its file moves into a folder of its own", () => {
  assert.equal(processOf("packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/program.ts"), "1.1.2");
  assert.equal(processOf("packages/naive/src/functions/strategy/1.1-define/1.1.2-survey-market/program.ts"), "1.1.2");
  assert.equal(processOf("packages/naive/src/functions/customer-service/6.2-plan/6.2.2-manage/6.2.2.4-respond/help-articles.ts"), "6.2.2");
  assert.equal(processOf("packages/naive/src/functions/strategy/shared.ts"), "packages/naive/src/functions/strategy/shared.ts");
});
test("a listed string passes, one more of it fails", () => {
  const one = at(`has("strategy/problem");`), two = at(`has("strategy/problem"); has("strategy/problem");`);
  assert.deepEqual(placeProblems(one, { "1.1.2": { "strategy/problem": 1 } }), []);
  assert.equal(placeProblems(two, { "1.1.2": { "strategy/problem": 1 } }).length, 1);
});
test("fixing one string does not make room for another: the list names each place, not a total", () => {
  const p = placeProblems(at(`has("purpose/competitor");`), { "1.1.2": { "strategy/problem": 1 } });
  assert.equal(p.length, 2);
  assert.ok(p.some((x) => x.includes(`"purpose/competitor"`)) && p.some((x) => x.includes("lower")));
});
test("an entry for a string that is gone fails until the list is lowered", () => assert.match(placeProblems([], { "1.1.2": { "strategy/problem": 2 } })[0] ?? "", /1\.1\.2: "strategy\/problem" is listed 2 times and written 0/));
test("the tally groups by process and place", () => assert.deepEqual(tally(at(`has("strategy/problem"); has("strategy/problem"); has("product");`)), { "1.1.2": { product: 1, "strategy/problem": 2 } }));
test("the shipped list says it only shrinks", () => {
  const b = JSON.parse(readFileSync(new URL(`../../../../${BASELINE}`, import.meta.url), "utf8")) as { says: string };
  assert.match(b.says, /may only shrink/);
});

for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (results.some(([, ok]) => !ok)) process.exit(1);
