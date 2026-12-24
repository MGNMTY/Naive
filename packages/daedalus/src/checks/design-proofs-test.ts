// Holds design-proofs.ts to EE-542: a claim is proven only by something that ran, and a claim with nothing to run is shown.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect, Layer } from "effect";
import { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { Files, NodeFs } from "../../../kernel/src/ports/fs.ts";
import { ProcessFake } from "../../../kernel/src/ports/process.ts";
import { runPromise } from "../../../kernel/src/ports/run.ts";
import { claimsIn, proofLines, runProofs, type Claim, type Proof } from "./design-proofs.ts";
import { tablesIn } from "./gap-tables.ts";

const rows = (...answers: string[]) => tablesIn("a.md", "B9", ["## Gap table", "", "| # | State | Answer |", "|---|---|---|", ...answers.map((a, i) => `| ${i + 1} | ${a} |`)].join("\n"));
const claim = (n: number, ...proofs: Proof[]): Claim => ({ file: "a.md", at: n, n, proofs });
const TEST = "packages/x/a-test.ts", MODEL = "docs/master/B9-x/models/held";

test("an answered row is proven by a linked test or model; code, prose and a quoted path prove nothing", () => {
  const tables = rows(
    "answered | It holds ([test](../../../packages/x/a-test.ts))",
    "answered | It holds ([model](models/held/Held.tla#L4), [again](models/held/README.md))",
    "answered | It is there ([code](../../../packages/x/a.ts))",
    "answered | We are sure, see `packages/x/a-test.ts`",
    "open | not built",
    "not applicable | no effect",
  );
  assert.deepEqual(claimsIn(tables, "B9-x").map((c) => [c.n, c.proofs]), [[1, [{ is: "test", path: TEST }]], [2, [{ is: "model", path: MODEL }]], [3, []], [4, []]]);
});
test("a linked test is run: one that passes holds, one that fails is named with what failed, and one that is gone is missing", async () => {
  const at = await runPromise(Effect.gen(function* () {
    const fs = yield* Files;
    const dir = yield* fs.makeTempDirectory("design-proofs-");
    yield* fs.writeText(join(dir, "good-test.ts"), 'import { test } from "node:test";\ntest("it holds", () => {});\n');
    yield* fs.writeText(join(dir, "bad-test.ts"), 'import { test } from "node:test";\ntest("the money moves once", () => { throw new Error("twice"); });\n');
    return dir;
  }));
  const of = (path: string): Proof => ({ is: "test", path });
  const ran = await runPromise(runProofs([claim(1, of("good-test.ts")), claim(2, of("bad-test.ts"), of("good-test.ts")), claim(3, of("gone-test.ts"))], at).pipe(Effect.ensuring(Effect.ignore(Effect.flatMap(Files, (fs) => fs.remove(at))))));
  assert.deepEqual(ran.map((r) => [r.proof.path, r.is]), [["good-test.ts", "holds"], ["bad-test.ts", "fails"], ["gone-test.ts", "missing"]]);
  assert.match(ran[1]!.why, /the money moves once/);
});
test("a linked model is run on its design config; one that breaks fails, and one TLC cannot run never counts as holding", async () => {
  const model = claim(1, { is: "model", path: "docs/master/kernel/models/held-draft" });
  const root = join(import.meta.dirname, "../../../..");
  const asked: string[] = [];
  const run = (stdout: string, status = 0) => Effect.runPromise(runProofs([model], root).pipe(
    Effect.catchTag("CannotRun", (e: CannotRun) => Effect.succeed(e._tag)),
    Effect.provide(Layer.mergeAll(NodeFs, ProcessFake((spec) => { asked.push((spec.args ?? []).join(" ")); return { status, stdout, stderr: "no java" }; }))),
  ));
  const is = (r: Awaited<ReturnType<typeof run>>) => (typeof r === "string" ? r : r.map((x) => x.is));
  assert.deepEqual([is(await run("holds\n")), is(await run("breaks\n")), is(await run("", 2))], [["holds"], ["fails"], "CannotRun"]);
  assert.equal(asked[0], "packages/daedalus/scripts/tla.ts docs/master/kernel/models/held-draft design.cfg");
});
test("a row shown only by a model is named, because a model that holds says nothing of the code", () => {
  const model: Proof = { is: "model", path: MODEL }, good: Proof = { is: "test", path: "good-test.ts" };
  const lines = proofLines([claim(1, model), claim(2, model, good)], [{ proof: model, is: "holds", why: "" }, { proof: good, is: "holds", why: "" }]);
  assert.deepEqual(lines.slice(1), ["    model only: line 1, row 1: the design holds, and no linked test shows the code does"]);
});
test("the report counts a row as proven only when all it links holds, and names each unproven row and each failure", () => {
  const good: Proof = { is: "test", path: "good-test.ts" }, bad: Proof = { is: "test", path: "bad-test.ts" };
  const lines = proofLines([claim(1, good), claim(2, good, bad), claim(3)], [{ proof: good, is: "holds", why: "" }, { proof: bad, is: "fails", why: "twice" }]);
  assert.match(lines[0]!, /1 of 3/);
  assert.deepEqual(lines.slice(1), ["    fails: bad-test.ts: twice", "    unproven: line 3, row 3 links no test and no model"]);
  assert.deepEqual(proofLines([], []), []);
});
