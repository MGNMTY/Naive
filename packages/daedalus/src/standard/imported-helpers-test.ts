// A test made through a helper in another file is found, and an import alone is no test (./plumbing.ts, EE-556).
//   node packages/daedalus/src/standard/imported-helpers-test.ts
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { gridFindings } from "../checks/check-design-grid.ts";
import { testsIn } from "./plumbing.ts";
import type { Design } from "./shape.ts";

const HELPER = `import { test } from "node:test";
  export const on = (name: string, body: () => void) => test(name, async () => { body(); });
  function twice(label: string) { test(label, () => {}); }
  export { twice as two };`;

test("a test is found through a helper that another file exports, also under another name and handed on by a third file", () => {
  const files = new Map([["mail/helper.ts", HELPER], ["mail/all.ts", 'export { on as each } from "./helper.ts"; export * from "./helper.ts";']]);
  const found = (text: string) => [...testsIn("mail/a-test.ts", text, files)].sort();
  assert.deepEqual(found('import { on, two } from "./helper.ts"; on("one mail leaves", () => {}); two("two leave");'), ["one mail leaves", "two leave"]);
  assert.deepEqual(found('import { on as check } from "./helper.ts"; check("one mail leaves", () => {});'), ["one mail leaves"]);
  assert.deepEqual(found('import { each, two } from "./all.ts"; each("one mail leaves", () => {}); two("two leave");'), ["one mail leaves", "two leave"]);
  assert.deepEqual(found('import { on } from "./helper.ts"; const all = (name: string) => on(`all: ${name}`, () => {}); const own = (name: string) => on(name, () => {}); own("its own");'), ["all: …", "its own"]);
});

test("a file that only imports a helper, or hands a name to something that makes no test, holds no test", () => {
  const files = new Map([
    ["mail/helper.ts", `export const on = (name: string) => test(name, () => {});
      export const said = (name: string) => console.log(name);
      export const outer = (word: string) => { const said = (name: string) => test(name, () => {}); console.log(word); };`],
    ["mail/round.ts", 'export { a } from "./back.ts";'], ["mail/back.ts", 'export { a } from "./round.ts";'],
  ]);
  const found = (text: string) => testsIn("mail/a-test.ts", text, files);
  assert.deepEqual(found('import { on } from "./helper.ts";'), []);
  assert.deepEqual(found('import { on } from "./helper.ts"; const words = "one mail leaves"; console.log(on, words);'), []);
  assert.deepEqual(found('import { said } from "./helper.ts"; said("one mail leaves");'), []);
  assert.deepEqual(found('import { on } from "./gone.ts"; on("one mail leaves");'), []);
  assert.deepEqual(found('import { a } from "./round.ts"; a("one mail leaves");'), []);
  assert.deepEqual(found('import type { on } from "./helper.ts"; on("one mail leaves");'), []);
});

test("a proof that names such a test holds, and it is refused once the test file only imports the helper", () => {
  const missing = { missing: "Not asked here." };
  const design: Design = {
    id: "one-mail",
    groundwork: { done: [["node", "mail/a-test.ts"]], touches: [{ place: "records" }], decidedBefore: [], usedAs: [] },
    aspectTests: { purpose: missing, function: missing, authority: missing, behavior: missing, structure: missing, derivation: missing, effects: missing, observation: missing },
    plumbing: {},
    outside: [],
    requirements: [{ id: "once", place: "records", aspect: "function", question: "works", says: "One mail leaves.", plumbing: ["mail"], proof: { run: ["node", "--test-name-pattern=^one mail leaves", "mail/a-test.ts"] } }],
    notApplicable: [],
  };
  const proofs = (text: string) => gridFindings(design, new Map([["mail/helper.ts", HELPER], ["mail/a-test.ts", text]])).filter((f) => f.rule === "proof").map((f) => f.message);
  assert.deepEqual(proofs('import { on } from "./helper.ts"; on("one mail leaves", () => {});'), []);
  assert.deepEqual(proofs('import { on } from "./helper.ts"; // one mail leaves'), ['requirement once: no test in mail/a-test.ts is named "^one mail leaves"']);
});
