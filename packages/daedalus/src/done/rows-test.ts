// Holds the rows that read a design (items.ts) to what the design check really prints. The rest of this folder's tests use
// stand-ins, which say whatever a row expects, so a row that waits for words the check never prints would pass them.
//   node packages/daedalus/src/done/rows-test.ts
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";
import { runPromise } from "../../../kernel/src/ports/run.ts";
import { runProcess } from "../../../kernel/src/ports/process.ts";
import { ASPECTS, LAYERS, QUESTIONS, type Design, type Place, type Question } from "../standard/shape.ts";
import { leftOut } from "./every-layer.ts";
import { ITEMS, type Proof } from "./items.ts";
import { verdictOf } from "./prove.ts";

const GRID = "packages/daedalus/src/checks/check-design-grid.ts";
/** Every proof that runs the design check, with its item. */
const READS = ITEMS.flatMap((item) => item.proofs.filter((p) => p.run.includes(GRID)).map((proof) => ({ id: item.id, proof })));

const root = mkdtempSync(join(tmpdir(), "rows-"));
after(() => rmSync(root, { recursive: true, force: true }));
const put = (file: string, text: string): void => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };

const asks = Object.keys(QUESTIONS) as [Question, ...Question[]];
/** The smallest design the check calls done: one layer, every question answered, every proof on our own machine. */
const finished: Design = {
  id: "small",
  groundwork: { done: [["node", "small-test.ts"]], touches: [{ place: "records" }], decidedBefore: [], usedAs: [] },
  aspectTests: Object.fromEntries(ASPECTS.map((a) => [a, { run: ["node", "small-test.ts"] }])) as unknown as Design["aspectTests"],
  plumbing: { contact: { layer: "records", kind: "table", file: "small.sql", name: "contact" } },
  outside: [],
  requirements: ASPECTS.map((aspect) => ({ id: aspect, place: "records" as const, aspect, question: "works" as const, says: `The ${aspect} holds.`, plumbing: ["contact"], proof: { run: ["node", "small-test.ts"] } })),
  notApplicable: ASPECTS.map((aspect) => ({ place: "records" as const, aspect, questions: asks.filter((q) => q !== "works") as [Question, ...Question[]], because: `Nothing else is asked of the ${aspect}.` })),
};
const blank: Design = { ...finished, requirements: finished.requirements.slice(1) };
put("small.sql", "create table contact (id text);\n");
put("small-test.ts", "test(\"it holds\", () => {});\n");

/** Runs a row's own command on these designs, one for each file it names, with only the root changed. */
const seen = async (proof: Proof, designs: (_file: string) => Design) => {
  for (const file of proof.run.filter((a) => a.endsWith(".design.ts"))) put(file, `export const design = ${JSON.stringify(designs(file))};\n`);
  const run = await runPromise(runProcess({ feature: "done", command: "node", args: [resolve(import.meta.dirname, "../../../..", GRID), ...proof.run.slice(2), "--root", root], cwd: root }));
  return { verdict: run.status === 0 ? "pass" as const : "fail" as const, text: run.stdout + run.stderr };
};

test("items 4, 5, 6, 7 and 10 read the design check", () => assert.deepEqual([...new Set(READS.map((r) => r.id))], [4, 5, 6, 7, 10]));

/** A design that names these places and nothing more. */
const naming = (places: readonly Place[]): Design => ({ ...finished, groundwork: { ...finished.groundwork, touches: places.map((place) => (place.includes(" -> ") ? { place, passes: ["a word"] } : { place })) as unknown as Design["groundwork"]["touches"] } });
const ring = LAYERS.map((l, n): Place => `${l} -> ${LAYERS[(n + 1) % LAYERS.length]!}`);

test("whichever one layer a design of the platform leaves out, that layer and no other is named", () => {
  assert.deepEqual(leftOut(naming([...LAYERS, ...ring])), []);
  for (const gone of LAYERS) assert.deepEqual(leftOut(naming([...LAYERS.filter((l) => l !== gone), ...ring])), [`the layer ${gone} is left out`]);
});

test("whichever one layer no connection reaches, that layer and no other is named", () => {
  for (const alone of LAYERS) {
    const others = LAYERS.filter((l) => l !== alone);
    const joined = others.map((l, n): Place => `${l} -> ${others[(n + 1) % others.length]!}`);
    assert.deepEqual(leftOut(naming([...LAYERS, ...joined])), [`no connection reaches the layer ${alone}`]);
  }
});

for (const { id, proof } of READS) {
  test(`item ${id} accepts what the check prints for finished designs, and nothing else`, async () => {
    const good = await seen(proof, () => finished);
    assert.equal(good.verdict, "pass", good.text);
    assert.deepEqual(verdictOf(good, proof.says, null).verdict, "ok", good.text);
    const last = proof.run.at(-1)!;
    const bad = await seen(proof, (file) => (file === last ? blank : finished));
    assert.equal(bad.verdict, "fail");
    assert.ok(!proof.says.every((s) => bad.text.includes(s)), "a design with a blank must not print the finished line");
  });
}
