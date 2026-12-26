/**
 * The shared kernel is out of this repository (EE-539): its package and its seven views are gone, nothing imports it,
 * and the two packages that stayed, effect-base and statechart, import neither product.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "..");
const SKIP = new Set(["node_modules", "dist", ".git", ".claude"]);
const LEFT = ["door-and-entry-classes", "durable-work", "hosts-and-boxes", "projections-and-reads", "purpose-and-context", "releases-and-consumers", "timeline"];

/** Every TypeScript file below a folder of the repository. */
const sources = (folder: string): string[] => existsSync(join(root, folder))
  ? readdirSync(join(root, folder), { withFileTypes: true }).flatMap((e) =>
    SKIP.has(e.name) ? [] : e.isDirectory() ? sources(join(folder, e.name)) : e.isFile() && e.name.endsWith(".ts") ? [join(folder, e.name)] : [])
  : [];

/** The files of this repository a source file imports by a relative path. */
const imports = (file: string): string[] =>
  [...readFileSync(join(root, file), "utf8").matchAll(/^\s*(?:import|export)\b[^;]*?["'](\.{1,2}\/[^"']+)["']/gm)]
    .map((m) => relative(root, resolve(root, dirname(file), m[1]!)));

const importersOf = (folder: string, files: readonly string[]): string[] =>
  files.filter((f) => imports(f).some((i) => i.startsWith(`${folder}/`)));

test("the kernel's package and the seven views that describe what left are gone", () => {
  assert.equal(existsSync(join(root, "packages/kernel")), false, "packages/kernel is here");
  assert.deepEqual(LEFT.filter((view) => existsSync(join(root, "docs/master/kernel", view))), []);
});

test("the kernel's code that only its own tests used is gone, with its three models (EE-581)", () => {
  const code = ["archive", "durable-design-test", "messages", "messages-test", "kernel-goal", "kernel-goal-test"].map((f) => `packages/naive/src/platform/graph/${f}.ts`);
  const models = ["archive", "causal-order", "closing-receiver"].flatMap((m) => [`docs/master/kernel/models/${m}`, `packages/daedalus/corpus/cases/model-${m}.json`]);
  assert.deepEqual([...code, ...models].filter((path) => existsSync(join(root, path))), []);
});

test("no source file imports the kernel's package", () => {
  assert.deepEqual(importersOf("packages/kernel", [...sources("packages"), ...sources("scripts")]), []);
});

test("effect-base and statechart are here, and neither imports a product", () => {
  const base = sources("packages/effect-base"), chart = sources("packages/statechart");
  assert.ok(base.length > 0, "packages/effect-base holds no source");
  assert.ok(chart.length > 0, "packages/statechart holds no source");
  for (const kept of ["packages/effect-base", "packages/statechart"]) for (const product of ["packages/naive", "packages/daedalus"])
    assert.ok(importersOf(kept, sources(product)).length > 0, `${product} imports nothing of ${kept}, so the reader of imports is broken or ${kept} is not shared`);
  for (const product of ["packages/naive", "packages/daedalus"]) assert.deepEqual(importersOf(product, [...base, ...chart]), []);
  assert.deepEqual(importersOf("packages/statechart", base), []);
});
