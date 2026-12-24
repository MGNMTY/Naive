// The check that every way a kernel model breaks has a test that names it, broken on copies.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { MemoryFs, NodeFs } from "../../../kernel/src/ports/fs.ts";
import { failing, findings, LIST, MODELS, named, readFailureTests } from "./check-failure-tests.ts";

const README = "| File | Holds |\n|---|---|\n| [`Kind.tla`](Kind.tla) | The rules |\n| `design.cfg` | Holds: NoAnomaly |\n| `no-stamp.cfg` | Breaks `NoAnomaly` in 3 steps |\n| `late.cfg` | Breaks `Once` |\n";
const repo = (title: string, configs: readonly string[] = []) => ({
  [`/r/${MODELS}/kind/README.md`]: README,
  "/r/packages/kernel/src/door/door-test.ts": `import x from "y";\ntest("${title}", () => {});\n`,
  "/r/packages/kernel/src/door/door.ts": "// (models/kind, late) in code is no test\n",
  [`/r/${LIST}`]: JSON.stringify({ says: "s", configs }),
});
const judged = (files: Record<string, string>) => Effect.runPromise(readFailureTests("/r").pipe(
  Effect.map(({ configs, tests, list }) => findings(configs, tests, list.configs)), Effect.provide(MemoryFs(files))));

test("a row that says a config breaks is a way to fail, and the design's own config is not", () => {
  assert.deepEqual(failing("kind", README), ["kind/no-stamp", "kind/late"]);
});

test("a title names one config, several of one model, or two models", () => {
  assert.deepEqual(named('test("it holds (models/kind, no-stamp)", () => {'), ["kind/no-stamp"]);
  assert.deepEqual(named("  it('it holds (models/kind, no-stamp, late and other)', body);"), ["kind/no-stamp", "kind/late", "kind/other"]);
  assert.deepEqual(named('test("it holds (models/kind, late) and so does this (models/timer, unkeyed)", () => {'), ["kind/late", "timer/unkeyed"]);
  assert.deepEqual(named('  { aspect: "effects", it: "it holds (models/kind, late and no-stamp)", run: x },'), ["kind/late", "kind/no-stamp"]);
  assert.deepEqual(named('// test (models/kind, late)\nconst x = "models/kind, late";'), []);
});

test("a test beside a package's source names a config as one in it does", async () => {
  assert.deepEqual(await judged({ ...repo("it holds (models/kind, late)"), "/r/packages/kernel/test/apps/polity-test.ts": 'it("it stops (models/kind, no-stamp)", body);\n' }), []);
});

test("a config no test names fails, unless the list holds it", async () => {
  assert.deepEqual((await judged(repo("it holds (models/kind, late)"))).map((f) => f.slice(0, 36)), ["no test names models/kind, no-stamp: "].map((f) => f.slice(0, 36)));
  assert.deepEqual(await judged(repo("it holds (models/kind, late)", ["kind/no-stamp"])), []);
});

test("a line of the list whose config has a test now, or is gone, must leave it", async () => {
  const wrong = await judged(repo("it holds (models/kind, late and no-stamp)", ["kind/late", "kind/gone"]));
  assert.equal(wrong.length, 2);
  assert.match(wrong[0]!, /lists kind\/late, which a test names now/);
  assert.match(wrong[1]!, /lists kind\/gone, which is no failing config/);
});

test("a title that names no failing config fails, naming its file", async () => {
  const wrong = await judged(repo("it holds (models/kind, late and nostamp)", ["kind/no-stamp"]));
  assert.deepEqual(wrong, ["packages/kernel/src/door/door-test.ts names models/kind, nostamp, which is no failing config of a kernel model"]);
});

test("a repository with no failing config cannot pass", async () => {
  const none = { ...repo("x"), [`/r/${MODELS}/kind/README.md`]: "| `design.cfg` | Holds |" };
  await assert.rejects(judged(none), /holds no failing config/);
});

test("the repository passes as it is", async () => {
  const { configs, tests, list } = await Effect.runPromise(readFailureTests(new URL("../../../..", import.meta.url).pathname).pipe(Effect.provide(NodeFs)));
  assert.deepEqual(findings(configs, tests, list.configs), []);
});
