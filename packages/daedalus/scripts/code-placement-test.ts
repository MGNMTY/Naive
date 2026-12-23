// Acceptance tests for the code placement check (EE-523): each rule breaks on a copy, and each awkward shape passes.
//
//   node packages/daedalus/scripts/code-placement-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Effect, Layer } from "effect";
import { MemoryFs, NodeFs } from "../../kernel/src/ports/fs.ts";
import { NodeProcessLive, ProcessFake } from "../../kernel/src/ports/process.ts";
import { BASELINES } from "./preflight-baselines.ts";
import { checkCodePlacement, compare, LIST, lowerList, lowestCommon, messageOf, misplaced, readTree, treeOf, usersOf, verdicts, type Reason, type Tree } from "./code-placement.ts";
import { parseLayers } from "./layer-rules.ts";

const root = new URL("../../..", import.meta.url).pathname;
const N = "packages/naive/src";
const LAYERS_TEXT = JSON.stringify({
  layers: {},
  may_import: { A: ["A"], B: ["A", "B"], C: ["A", "B", "C"], D: ["A", "B", "C", "D"] },
  tests: "-test\\.ts$",
  excluded: {},
  paths: { "packages/naive": "B", [`${N}/platform`]: "A", [`${N}/interfaces`]: "C" },
});

/** A tree from paths to texts: every path is tracked, and the .ts files are its code. */
const tree = (files: Record<string, string>): Tree =>
  treeOf(Object.keys(files), new Map(Object.entries(files).filter(([f]) => f.endsWith(".ts"))), parseLayers(LAYERS_TEXT));
const uses = (...paths: string[]) => paths.map((p, i) => `import { a${i} } from "${p}";`).join("\n");
const reason = (t: Tree, file: string): Reason | "misplaced" => {
  const v = verdicts(t).get(file)!;
  return v._tag === "misplaced" ? "misplaced" : v.reason;
};
const homes = (t: Tree) => misplaced(t).map((m) => [m.file, m.how, m.home]);

test("the lowest folder that contains every user, by whole folder names", () => {
  assert.equal(lowestCommon(["a/b/c", "a/b/d/e"]), "a/b");
  assert.equal(lowestCommon(["a/b"]), "a/b");
  assert.equal(lowestCommon(["a/bc", "a/b"]), "a");
});

test("a file one function alone uses, kept in the engine, is off to one side", () => {
  const t = tree({ [`${N}/engine/cascade.ts`]: "", [`${N}/functions/sales/marketing/copy.ts`]: uses("../../../engine/cascade.ts") });
  assert.deepEqual(homes(t), [[`${N}/engine/cascade.ts`, "off to one side", `${N}/functions/sales/marketing`]]);
  assert.equal(messageOf(misplaced(t)[0]!), `${N}/engine/cascade.ts is off to one side: it belongs in ${N}/functions/sales/marketing, because its only user is ${N}/functions/sales/marketing/copy.ts`);
});

test("a helper at a function's root that one process alone reads is too high, and one two processes read is at home", () => {
  const one = { [`${N}/functions/it/help.ts`]: "", [`${N}/functions/it/README.md`]: "", [`${N}/functions/it/8-1/a.ts`]: uses("../help.ts") };
  assert.deepEqual(homes(tree(one)), [[`${N}/functions/it/help.ts`, "too high", `${N}/functions/it/8-1`]]);
  assert.equal(reason(tree({ ...one, [`${N}/functions/it/8-2/b.ts`]: uses("../help.ts") }), `${N}/functions/it/help.ts`), "at-home");
});

test("code two functions use belongs to the business, above them, so the engine holds it", () => {
  const two = { [`${N}/functions/it/a.ts`]: uses("../../engine/x.ts"), [`${N}/functions/finance/b.ts`]: uses("../../engine/x.ts") };
  assert.equal(reason(tree({ [`${N}/engine/x.ts`]: "", ...two }), `${N}/engine/x.ts`), "below-home");
  const outside = tree({ "packages/naive/importers/x.ts": "", [`${N}/functions/it/a.ts`]: uses("../../../importers/x.ts"), [`${N}/functions/finance/b.ts`]: uses("../../../importers/x.ts") });
  assert.deepEqual(homes(outside), [["packages/naive/importers/x.ts", "off to one side", N]]);
});

test("a type-only import is a use, and an import inside a comment is not", () => {
  const t = tree({ [`${N}/core/shape.ts`]: "", [`${N}/engine/a.ts`]: `import type { S } from "../core/shape.ts";`, [`${N}/terms/b.ts`]: `// import { s } from "../core/shape.ts";` });
  assert.deepEqual(homes(t), [[`${N}/core/shape.ts`, "off to one side", `${N}/engine`]]);
});

test("a test, a demo, a check and a script hold no file in place", () => {
  const t = tree({
    [`${N}/engine/x.ts`]: "", [`${N}/engine/x-test.ts`]: uses("./x.ts"), [`${N}/interfaces/demo/d.ts`]: uses("../../engine/x.ts"),
    [`${N}/checks/check-x.ts`]: uses("../engine/x.ts"), "packages/naive/scripts/s.ts": uses("../src/engine/x.ts"),
  });
  assert.equal(usersOf(t).size, 0);
  assert.equal(reason(t, `${N}/engine/x.ts`), "unused");
  assert.equal(reason(t, `${N}/checks/check-x.ts`), "command");
});

test("a registration never places a file alone, and widens the home beside a use", () => {
  const table = { [`${N}/engine/x.ts`]: "", [`${N}/router/table.ts`]: `export const run = ["engine/x.ts"];`, [`${N}/interfaces/cli/naive.ts`]: uses("../../engine/x.ts") };
  assert.equal(reason(tree(table), `${N}/engine/x.ts`), "registered");
  const lone = { [`${N}/engine/x.ts`]: "", [`${N}/engine/README.md`]: "", [`${N}/engine/parts/a.ts`]: uses("../x.ts") };
  assert.equal(reason(tree(lone), `${N}/engine/x.ts`), "misplaced");
  assert.equal(reason(tree({ ...lone, [`${N}/terms/table.ts`]: `const run = "engine/x.ts";` }), `${N}/engine/x.ts`), "below-home");
});

test("a generated file stays where its generator writes it", () => {
  const t = tree({ [`${N}/records/types/bug.record.ts`]: "// Written by importers/x.ts from the data model. Never edited by hand.", [`${N}/functions/it/a.ts`]: uses("../../records/types/bug.record.ts") });
  assert.equal(reason(t, `${N}/records/types/bug.record.ts`), "generated");
});

test("a door moves with its folder: an index, the module named like the folder beside it, the only code beside data", () => {
  const user = (p: string) => ({ [`${N}/router/a.ts`]: uses(p) });
  assert.equal(reason(tree({ [`${N}/engine/kinds/index.ts`]: "", ...user("../engine/kinds/index.ts") }), `${N}/engine/kinds/index.ts`), "door");
  assert.equal(reason(tree({ [`${N}/engine/signals.ts`]: "", [`${N}/engine/signals/render.ts`]: "", ...user("../engine/signals.ts") }), `${N}/engine/signals.ts`), "door");
  const only = { "packages/naive/frameworks/telos/adapter.ts": "", "packages/naive/frameworks/telos/framework.json": "{}", ...user("../../frameworks/telos/adapter.ts") };
  assert.equal(reason(tree(only), "packages/naive/frameworks/telos/adapter.ts"), "door");
  assert.equal(reason(tree({ ...only, "packages/naive/frameworks/telos/more.ts": "" }), "packages/naive/frameworks/telos/adapter.ts"), "misplaced");
});

test("a collector of three folders' indexes sits above them", () => {
  const parts = Object.fromEntries(["a", "b", "c"].map((f) => [`${N}/functions/${f}/index.ts`, ""]));
  const all = uses("../a/index.ts", "../b/index.ts", "../c/index.ts");
  const t = tree({ ...parts, [`${N}/functions/meta/all.ts`]: all, "packages/naive/importers/gen.ts": uses("../src/functions/meta/all.ts") });
  assert.equal(reason(t, `${N}/functions/meta/all.ts`), "collector");
});

test("a file another package imports is its package's surface", () => {
  const t = tree({ "packages/kernel/src/ports/fs.ts": "", "packages/daedalus/src/a.ts": uses("../../kernel/src/ports/fs.ts") });
  assert.equal(reason(t, "packages/kernel/src/ports/fs.ts"), "package-surface");
});

test("a documented inner unit may offer a file built on its own files, and not a file that uses none of them", () => {
  const base = { [`${N}/engine/recipes/README.md`]: "", [`${N}/engine/recipes/types.ts`]: "", [`${N}/router/search.ts`]: uses("../engine/recipes/knobs.ts") };
  assert.equal(reason(tree({ ...base, [`${N}/engine/recipes/knobs.ts`]: uses("./types.ts") }), `${N}/engine/recipes/knobs.ts`), "offered");
  assert.equal(reason(tree({ ...base, [`${N}/engine/recipes/knobs.ts`]: "" }), `${N}/engine/recipes/knobs.ts`), "misplaced");
});

test("a route reaches down into a function: it neither pulls the function's file out nor widens the home of one function's code", () => {
  const route = { [`${N}/router/orchestration/r.ts`]: uses("../../functions/it/x.ts", "../../engine/y.ts") };
  assert.equal(reason(tree({ [`${N}/functions/it/x.ts`]: "", ...route }), `${N}/functions/it/x.ts`), "routed");
  const t = tree({ [`${N}/engine/y.ts`]: "", [`${N}/functions/it/a.ts`]: uses("../../engine/y.ts"), ...route });
  assert.deepEqual(homes(t), [[`${N}/engine/y.ts`, "off to one side", `${N}/functions/it`]]);
});

test("a file only a route uses is told both places it may go", () => {
  const t = tree({ [`${N}/engine/y.ts`]: "", [`${N}/router/orchestration/r.ts`]: uses("../../engine/y.ts") });
  assert.match(messageOf(misplaced(t)[0]!), /belongs in packages\/naive\/src\/router\/orchestration \(or, when it serves one function, in that function's folder/);
});

test("no file is told to move to a folder of another layer", () => {
  const t = tree({ [`${N}/platform/merge.ts`]: "", [`${N}/engine/a.ts`]: uses("../platform/merge.ts"), [`${N}/engine/show.ts`]: "", [`${N}/interfaces/mcp/s.ts`]: uses("../../engine/show.ts") });
  assert.equal(reason(t, `${N}/platform/merge.ts`), "other-layer");
  assert.equal(reason(t, `${N}/engine/show.ts`), "other-layer");
});

test("compare fails on a new file and on a stale line, and --fix only lowers", () => {
  const found = misplaced(tree({ [`${N}/engine/x.ts`]: "", [`${N}/functions/it/a.ts`]: uses("../../engine/x.ts") }));
  const at = (...files: string[]) => ({ says: "s", files });
  assert.deepEqual(compare(found, at(`${N}/engine/x.ts`)), []);
  assert.deepEqual(compare(found, at()), [messageOf(found[0]!)]);
  assert.match(compare([], at("gone.ts"))[0]!, /gone\.ts is listed in .* no longer misplaced/);
  assert.deepEqual(lowerList(found, at("gone.ts")), at());
  assert.deepEqual(lowerList(found, at("gone.ts", `${N}/engine/x.ts`)), at(`${N}/engine/x.ts`));
});

test("the check reads the tree git lists, a new file not yet added included, and skips a deleted one", async () => {
  const files: Record<string, string> = {
    "/r/packages/daedalus/scripts/layers.json": LAYERS_TEXT, [`/r/${LIST}`]: JSON.stringify({ says: "s", files: [] }),
    [`/r/${N}/engine/x.ts`]: "", [`/r/${N}/functions/it/a.ts`]: uses("../../engine/x.ts"),
  };
  const listed = [...Object.keys(files).map((f) => f.slice(3)), `${N}/engine/deleted.ts`].join("\n");
  const calls: (readonly string[])[] = [];
  const git = ProcessFake((spec) => { calls.push(spec.args ?? []); return { status: 0, stdout: listed, stderr: "" }; });
  const r = await Effect.runPromise(checkCodePlacement("/r").pipe(Effect.provide(Layer.merge(MemoryFs(files), git))));
  assert.ok(calls[0]!.includes("--others"));
  assert.deepEqual(r.errors.length, 1);
  assert.equal(r.found[0]!.file, `${N}/engine/x.ts`);
});

test("this repository: the list is registered, sorted and exact, and the rule catches the cascade, used by marketing alone", async () => {
  assert.ok(BASELINES.some((b) => b.file === LIST), `${LIST} is not in BASELINES`);
  const listed = JSON.parse(readFileSync(join(root, LIST), "utf8")) as { files: string[] };
  assert.deepEqual(listed.files, [...listed.files].sort());
  const real = await Effect.runPromise(readTree(root).pipe(Effect.provide(Layer.merge(NodeFs, NodeProcessLive))));
  assert.deepEqual(compare(misplaced(real), { says: "", files: listed.files }), []);
  // The past mistake, rebuilt in this checkout's own tree so it still fails after the file moves: the draft cascade in
  // the engine, whose one user is marketing's copy command.
  const copy = `${N}/functions/marketing-and-sales/marketing/copy.ts`;
  const code = new Map(real.code).set(`${N}/engine/draft-cascade.ts`, "").set(copy, `${real.code.get(copy)}\n${uses("../../../engine/draft-cascade.ts")}`);
  const found = misplaced(treeOf([...real.files, `${N}/engine/draft-cascade.ts`], code, real.layers));
  assert.equal(found.find((m) => m.file === `${N}/engine/draft-cascade.ts`)?.home, `${N}/functions/marketing-and-sales/marketing`);
});
