// The registry check (D11, EE-346): a new file a registry must cover fails until the registry names it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Effect, Layer } from "effect";
import { MemoryFs } from "../packages/naive/src/core/effect/fs.ts";
import { NaiveProcess, fakeProcess } from "../packages/naive/src/core/effect/process.ts";
import { checkRegistries, covers, manifestProblems, owed, report, unlisted, type Manifest, type Registry } from "./check-registries.ts";

const tests: Registry = { id: "test-steps", says: "every test runs", in: ["test.ts"], covers: ["**/*-test.ts"], except: ["company/site/**"], listed: "path" };
const checkers: Registry = { id: "naive-check", says: "every checker runs", in: ["cli.ts", "cli-test.ts"], covers: ["checks/check-*.ts"], except: ["**/*-test.ts"], listed: "stem" };
const model: Registry = { id: "data-model", says: "every JSON file is typed", in: ["data-model.json"], covers: ["**/*.json"], listed: "own-check", check: "check-data-model.ts" };
const manifest: Manifest = { says: "registries", registries: [tests, checkers, model] };
const texts = new Map([["test.ts", `["a", "node", ["src/a-test.ts"]]`], ["cli.ts", `"check-telos"`], ["cli-test.ts", `new Set(["check-types"])`]]);

test("a glob covers a file unless an except glob takes it out", () => {
  assert.equal(covers(tests, "src/b-test.ts"), true);
  assert.equal(covers(tests, "company/site/b-test.ts"), false);
  assert.equal(covers(tests, "src/b.ts"), false);
});

test("a new file a path registry covers fails until the registry names its path in quotes", () => {
  assert.deepEqual(unlisted(manifest, ["src/a-test.ts"], texts), []);
  const miss = unlisted(manifest, ["src/b-test.ts"], texts);
  assert.deepEqual(miss.map((u) => [u.registry, u.file]), [["test-steps", "src/b-test.ts"]]);
  assert.match(miss[0].says, /test\.ts does not name "src\/b-test\.ts"/);
  assert.deepEqual(unlisted(manifest, ["src/b-test.ts"], new Map([["test.ts", "src/b-test.ts unquoted"]])).length, 1);
});

test("a stem registry counts the file name in any of its files", () => {
  assert.deepEqual(unlisted(manifest, ["checks/check-telos.ts", "checks/check-types.ts"], texts), []);
  assert.deepEqual(unlisted(manifest, ["checks/check-new.ts"], texts).map((u) => u.says.split(":")[0]), ['cli.ts or cli-test.ts does not name "check-new"']);
  assert.deepEqual(unlisted(manifest, ["checks/check-new-test.ts"], texts).map((u) => u.registry), ["test-steps"]);
});

test("an own-check registry is never decided here, only named as owed for the files it covers", () => {
  assert.deepEqual(unlisted(manifest, ["x.json"], texts), []);
  assert.deepEqual(owed(manifest, ["x.json", "src/a-test.ts"]).map((o) => [o.registry.id, o.files]), [["data-model", ["x.json"]]]);
  assert.deepEqual(owed(manifest, ["src/a-test.ts"]), []);
});

test("the manifest is wrong when an id repeats, a registry or checker is missing, or an own-check names no check", () => {
  const all = () => true;
  assert.deepEqual(manifestProblems(manifest, all), []);
  const { check: _, ...noCheck } = model;
  const bad: Manifest = { says: "", registries: [tests, tests, { ...noCheck }, { ...checkers, covers: [] }] };
  assert.deepEqual(manifestProblems(bad, all), ['registry id "test-steps" is used twice', "data-model: an own-check registry names no check", "naive-check: covers no glob"]);
  assert.deepEqual(manifestProblems(manifest, (p) => p !== "test.ts" && p !== "check-data-model.ts"), ["test-steps: test.ts does not exist", "data-model: check check-data-model.ts does not exist"]);
});

test("the program reads the new files from git and fails a test file test.ts does not name", async () => {
  const files = { "/r/scripts/registries.json": JSON.stringify(manifest), "/r/test.ts": texts.get("test.ts") ?? "", "/r/cli.ts": "", "/r/cli-test.ts": "", "/r/data-model.json": "{}", "/r/check-data-model.ts": "" };
  const proc = fakeProcess((spec) => ({ status: 0, stderr: "", stdout: (spec.args ?? []).includes("origin/main...HEAD") ? "src/b-test.ts\nnew.json\n" : "" }));
  const r = await Effect.runPromise(checkRegistries("/r", "origin/main", false).pipe(Effect.provide(Layer.mergeAll(MemoryFs(files), Layer.succeed(NaiveProcess, proc)))));
  assert.deepEqual(r.unlisted.map((u) => u.file), ["src/b-test.ts"]);
  assert.deepEqual(r.owed.map((o) => o.registry), ["data-model"]);
  const lines = report(r, false);
  assert.match(lines.at(-1) ?? "", /^FAIL {2}registries: 1 problem over 2 new files$/);
  assert.match(report({ ...r, unlisted: [] }, false).at(-1) ?? "", /^pass/);
});

test("the shipped manifest decodes and names files that exist", () => {
  const shipped = JSON.parse(readFileSync(new URL("./registries.json", import.meta.url), "utf8")) as Manifest;
  const root = new URL("..", import.meta.url).pathname;
  const exists = (p: string) => { try { readFileSync(root + p); return true; } catch (e) { return (e as NodeJS.ErrnoException).code === "EISDIR"; } };
  assert.deepEqual(manifestProblems(shipped, exists), []);
  assert.equal(shipped.registries.length, 10);
});
