// Acceptance tests for the core-kit port (EE-420). Frozen: a builder fills bundle in
// packages/naive/src/platform/extensions/bundled.ts and daedalusBundle in packages/daedalus/scripts/check-extensions.ts,
// moves checkExtensions onto Bundled, deletes packages/naive/src/engine/extensions.ts, and never edits this file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { Effect } from "effect";
import { DAEDALUS } from "../src/extension.ts";
import { Bundled, bundle } from "../../naive/src/platform/extensions/bundled.ts";
import { Extension } from "../../naive/src/platform/extensions/extension.ts";
import { NodeFs } from "../../kernel/src/ports/fs.ts";
import { checkExtensions } from "../../naive/src/engine/kinds/extension-install-check.ts";
import { daedalusBundle } from "./check-extensions.ts";

const root = new URL("../../..", import.meta.url).pathname;

test("bundle provides the extensions and released versions it is given; with no layer the bundle is empty", async () => {
  const given = await Effect.runPromise(Effect.provide(Effect.service(Bundled), bundle([DAEDALUS], [DAEDALUS])));
  assert.deepEqual(given.extensions.map((x) => x.id), [DAEDALUS.id]);
  assert.deepEqual(given.released.map((x) => x.id), [DAEDALUS.id]);
  const none = await Effect.runPromise(Effect.service(Bundled));
  assert.deepEqual([none.extensions.length, none.released.length], [0, 0]);
});

test("the build kit's bundle is Daedalus, with no released version yet", async () => {
  const given = await Effect.runPromise(Effect.provide(Effect.service(Bundled), daedalusBundle));
  assert.deepEqual(given.extensions.map((x) => x.id), [DAEDALUS.id]);
  assert.deepEqual(given.released, []);
});

test("checkExtensions reads the bundle in scope: a broken extension provided by a layer is reported", async () => {
  const broken = Extension.make({ id: "brokenext", version: "0.1.0", platform: ">=0.6.0", realizes: ["99.99.99"], kinds: [], recordTypes: [], checks: [], programs: [], connectors: [], variationPoints: [], migrations: [] });
  const found = await Effect.runPromise(checkExtensions().pipe(Effect.provide(bundle([broken])), Effect.provide(NodeFs)));
  assert.ok(found.some((p) => p.rule === "E2" && p.extension === "brokenext"), JSON.stringify(found));
  assert.deepEqual(await Effect.runPromise(checkExtensions().pipe(Effect.provide(daedalusBundle), Effect.provide(NodeFs))), []);
});

test("no file of the product imports the build kit, and the core's old bundle list is gone", () => {
  const files = execFileSync("git", ["ls-files", "packages/naive"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter((f) => /\.(ts|mts|mjs)$/.test(f));
  const importsKit = /(?:from|import)\s*\(?\s*["'][^"']*\/daedalus\//;
  const offenders = files.filter((f) => { try { return importsKit.test(readFileSync(`${root}${f}`, "utf8")); } catch { return false; } });
  assert.deepEqual(offenders, []);
  assert.ok(!files.includes("packages/naive/src/engine/extensions.ts"));
});
