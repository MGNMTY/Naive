// Each dependency rule fails on a copy that breaks it.
//
//   node packages/daedalus/scripts/dependency-rules-test.ts

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { applications, check, checkApplications, checkCycles, checkForbidden, checkImportsOnly, checkLeaves, checkPrivate, checkVersions, cycles, graph } from "./dependency-rules.ts";

const root = new URL("../../..", import.meta.url).pathname;
let passed = 0;
const test = (name: string, fn: () => void): void => {
  fn();
  passed++;
  console.log(`ok ${name}`);
};

/** A small repository on disk: path to contents. Files are passed to graph() directly, so no git is needed. */
function repo(files: Record<string, string>): { dir: string; paths: string[] } {
  const dir = mkdtempSync(join(tmpdir(), "dependency-rules-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return { dir, paths: Object.keys(files) };
}

test("the repository passes as it is", () => {
  assert.deepEqual(check(root), []);
});

test("imports between units are edges, imports inside a unit and npm packages are not", () => {
  const r = repo({
    "a/x.ts": `import { y } from "./y.ts";\nimport z from "../b/z.mjs";\nimport "node:fs";\nexport * from "../b/w.ts";`,
    "a/y.ts": "export const y = 1;",
    "b/z.mjs": "export default 1;",
    "b/w.ts": `const c = await import("../c/v.ts");`,
    "c/v.ts": "export {};",
  });
  const g = graph(r.dir, r.paths);
  assert.deepEqual([...g.get("a")!], [["b", 2]]);
  assert.deepEqual([...g.get("b")!], [["c", 1]]);
  assert.deepEqual(cycles(g), []);
});

test("a package's scripts folder is a unit of its own, so a tool there may read the package without a cycle", () => {
  const r = repo({
    "packages/kit/scripts/check.ts": `import { v } from "../src/checks/view.ts";`,
    "packages/kit/src/checks/view.ts": `import "../../../app/src/engine/kind.ts";\nexport const v = 1;`,
    "packages/app/src/engine/kind.ts": `import "../../../kit/src/extension.ts";`,
    "packages/kit/src/extension.ts": "export {};",
  });
  const g = graph(r.dir, r.paths);
  assert.deepEqual([...g.get("packages/kit/scripts")!], [["packages/kit/src/checks", 1]]);
  assert.deepEqual(cycles(g), []);
});

test("a type-only import or export is not an edge, a mixed import is", () => {
  const r = repo({
    "a/x.ts": `import type { T } from "../b/t.d.ts";\nexport type { U } from "../c/u.ts";\nimport { type V, w } from "../d/w.ts";`,
    "b/t.d.ts": "export type T = 1;",
    "c/u.ts": "export type U = 1;",
    "d/w.ts": "export type V = 1; export const w = 1;",
  });
  assert.deepEqual([...graph(r.dir, r.paths).get("a")!], [["d", 1]]);
});

test("acyclic: a new cycle fails", () => {
  const r = repo({ "a/x.ts": `import "../b/y.ts";`, "b/y.ts": `import "../a/x.ts";` });
  assert.deepEqual(checkCycles(cycles(graph(r.dir, r.paths)), { known_cycles: [] }).map((f) => f.detail), ["new cycle: a b"]);
});

test("acyclic: a known cycle that grew fails", () => {
  const r = repo({ "a/x.ts": `import "../b/y.ts";`, "b/y.ts": `import "../c/z.ts";`, "c/z.ts": `import "../a/x.ts";` });
  const found = checkCycles(cycles(graph(r.dir, r.paths)), { known_cycles: [["a", "b"]] }).map((f) => f.detail);
  assert.ok(found.includes("new cycle: a b c"), JSON.stringify(found));
});

test("acyclic: a known cycle that is gone must leave the list", () => {
  const r = repo({ "a/x.ts": `import "../b/y.ts";`, "b/y.ts": "export {};" });
  const found = checkCycles(cycles(graph(r.dir, r.paths)), { known_cycles: [["a", "b"]] });
  assert.equal(found.length, 1);
  assert.match(found[0].detail, /known cycle a b is gone/);
});

test("leaf: a leaf folder that imports another unit fails, naming the import", () => {
  const r = repo({
    "packages/naive/src/records/index.ts": `import { x } from "../core/x.mjs";\nimport "./part.mjs";\nimport "node:fs";`,
    "packages/naive/src/records/part.mjs": "export {};",
    "packages/naive/src/core/x.mjs": "export const x = 1;",
  });
  const found = checkLeaves(r.dir, { "packages/naive/src/records": "imports nothing" }, r.paths).map((f) => f.detail);
  assert.deepEqual(found, ["packages/naive/src/records/index.ts imports packages/naive/src/core/x.mjs, but packages/naive/src/records imports nothing outside itself (imports nothing)"]);
});

test("leaf: a leaf folder that imports only itself and Node passes; one with no code must leave the list", () => {
  const r = repo({ "packages/naive/src/records/index.ts": `import "./part.mjs";\nimport { join } from "node:path";`, "packages/naive/src/records/part.mjs": "export {};" });
  assert.deepEqual(checkLeaves(r.dir, { "packages/naive/src/records": "imports nothing" }, r.paths), []);
  assert.match(checkLeaves(r.dir, { "packages/gone": "imports nothing" }, r.paths)[0].detail, /packages\/gone holds no code/);
});

const PLATFORM = { "packages/naive/src/platform": { units: ["packages/naive/src/core", "packages/naive/src/records", "packages/naive/src/store"], why: "layer A" } };

test("imports only: a bounded folder that imports a unit it does not name fails, naming the import", () => {
  const r = repo({
    "packages/naive/src/platform/sync.ts": `import "./merge.ts";\nimport "../core/x.ts";\nimport "../store/w.ts";\nimport { d } from "../engine/decisions.ts";`,
    "packages/naive/src/platform/merge.ts": "export {};",
    "packages/naive/src/core/x.ts": "export {};",
    "packages/naive/src/store/w.ts": "export {};",
    "packages/naive/src/engine/decisions.ts": "export const d = 1;",
  });
  assert.deepEqual(checkImportsOnly(r.dir, PLATFORM, r.paths).map((f) => f.detail), [
    "packages/naive/src/platform/sync.ts imports packages/naive/src/engine/decisions.ts, but packages/naive/src/platform imports only packages/naive/src/core, packages/naive/src/records, packages/naive/src/store (layer A)",
  ]);
});

test("imports only: a bounded folder may import a leaf, and a folder that is no leaf stays refused", () => {
  const r = repo({
    "packages/naive/src/platform/sync.ts": `import "../../../kernel/src/m.ts";\nimport "../engine/e.ts";`,
    "packages/kernel/src/m.ts": "export {};",
    "packages/naive/src/engine/e.ts": "export {};",
  });
  const refused = (leaves: readonly string[]) => checkImportsOnly(r.dir, PLATFORM, r.paths, leaves).map((f) => /imports (\S+),/.exec(f.detail)?.[1]);
  assert.deepEqual(refused([]), ["packages/kernel/src/m.ts", "packages/naive/src/engine/e.ts"]);
  assert.deepEqual(refused(["packages/kernel"]), ["packages/naive/src/engine/e.ts"]);
});

test("imports only: the repository's platform imports only core, records, store and the leaves; one with no code must leave the list", () => {
  const rules = JSON.parse(readFileSync(join(root, "packages/daedalus/scripts/dependency-rules.json"), "utf8"));
  assert.deepEqual(Object.keys(rules.imports_only), ["packages/naive/src/platform"]);
  assert.deepEqual(checkImportsOnly(root, rules.imports_only, undefined, Object.keys(rules.leaves)), []);
  assert.match(checkImportsOnly(root, { "packages/gone": { units: [], why: "x" } })[0].detail, /packages\/gone holds no code; remove it from imports_only/);
});

test("one version: two workspaces asking for different versions fail", () => {
  const r = repo({
    "package.json": JSON.stringify({ workspaces: ["app"], devDependencies: { typescript: "5.9.3" } }),
    "app/package.json": JSON.stringify({ dependencies: { react: "19.3.1" }, devDependencies: { typescript: "^5" } }),
  });
  assert.deepEqual(checkVersions(r.dir).map((f) => f.detail), ["typescript: 5.9.3 in (root); ^5 in app"]);
});

test("one version: a dependency only one package asks for passes", () => {
  const r = repo({
    "package.json": JSON.stringify({ workspaces: ["app"], devDependencies: { typescript: "5.9.3" } }),
    "app/package.json": JSON.stringify({ dependencies: { react: "19.3.1" }, devDependencies: { typescript: "5.9.3" } }),
  });
  assert.deepEqual(checkVersions(r.dir), []);
});

test("a specifier that names no file is not an edge, and require() is", () => {
  const r = repo({
    "a/x.ts": `// see import "../b/gone.ts"\nconst s = 'import("../c/nope.ts")';`,
    "a/y.cjs": `const z = require("../b/z.cjs");`,
    "b/z.cjs": "module.exports = 1;",
  });
  assert.deepEqual([...graph(r.dir, r.paths)].map(([f, e]) => [f, [...e]]), [["a", [["b", 1]]]]);
});

test("acyclic: a known cycle that grew says so", () => {
  const r = repo({ "a/x.ts": `import "../b/y.ts";`, "b/y.ts": `import "../c/z.ts";`, "c/z.ts": `import "../a/x.ts";` });
  const found = checkCycles(cycles(graph(r.dir, r.paths)), { known_cycles: [["a", "b"]] }).map((f) => f.detail);
  assert.ok(found.some((d) => /known cycle a b grew/.test(d)), JSON.stringify(found));
});

test("one version: peer dependencies count, and a workspaces glob names each package under it", () => {
  const r = repo({
    "package.json": JSON.stringify({ workspaces: { packages: ["packages/*"] }, dependencies: { react: "19.3.1" } }),
    "packages/ui/package.json": JSON.stringify({ peerDependencies: { react: "^19" } }),
    "packages/notes.md": "not a package",
  });
  assert.deepEqual(checkVersions(r.dir).map((f) => f.detail), ["react: 19.3.1 in (root); ^19 in packages/ui"]);
});

test("private: an import from outside a private folder fails, naming the file and the target", () => {
  const r = repo({
    "packages/naive/src/engine/signals/render.ts": `import "./part.ts";\nexport {};`,
    "packages/naive/src/engine/signals/part.ts": "export {};",
    "packages/naive/src/engine/signals.ts": `import "./signals/render.ts";`,
    "packages/naive/src/engine/other.ts": `import { x } from "./signals/render.ts";`,
    "packages/naive/src/router/r.ts": `const m = await import("../engine/signals/part.ts");`,
  });
  const found = checkPrivate(r.dir, { "packages/naive/src/engine/signals": "the render" }, r.paths).map((f) => f.detail);
  assert.deepEqual(found, [
    "packages/naive/src/engine/other.ts imports packages/naive/src/engine/signals/render.ts, but packages/naive/src/engine/signals is private: only its own files and packages/naive/src/engine/signals.ts may import it (the render)",
    "packages/naive/src/router/r.ts imports packages/naive/src/engine/signals/part.ts, but packages/naive/src/engine/signals is private: only its own files and packages/naive/src/engine/signals.ts may import it (the render)",
  ]);
});

test("private: its own files and its front door pass; a private folder with no code must leave the list", () => {
  const r = repo({ "a/p/x.ts": `import "./y.ts";`, "a/p/y.ts": "export {};", "a/p.mjs": `import "./p/x.ts";`, "a/q.ts": `// import "./p/gone.ts" names no file\nconst s = "./p/x.ts";` });
  assert.deepEqual(checkPrivate(r.dir, { "a/p": "why" }, r.paths), []);
  assert.match(checkPrivate(r.dir, { "a/gone": "why" }, r.paths)[0].detail, /a\/gone holds no code/);
});

test("private: an import of the real render from outside the signal engine fails the repository check", () => {
  const rules = { known_cycles: [], private: { "packages/naive/src/engine/signals": "the render" } };
  const r = repo({ "packages/naive/src/engine/signals/render.ts": "export {};", "packages/naive/src/checks/peek.ts": `import "../engine/signals/render.ts";` });
  assert.equal(checkPrivate(r.dir, rules.private, r.paths).length, 1);
  assert.equal(checkPrivate(root, rules.private).length, 0);
});


test("forbidden: blocks new imports across boundary, allows shrink-only baseline edges, fails when a listed edge is gone", () => {
  const r = repo({
    "packages/daedalus/a.ts": 'import { x } from "../naive/x.ts";\nexport const a = x;\n',
    "packages/daedalus/b.ts": 'import type { Y } from "../naive/y.ts";\nexport type B = Y;\n',
    "packages/naive/x.ts": "export const x = 1;\n",
    "packages/naive/y.ts": "export type Y = number;\n",
    "packages/daedalus/scripts/boundary.json": JSON.stringify({
      edges: [
        "packages/daedalus/a.ts -> packages/naive/x.ts",
        "packages/daedalus/gone.ts -> packages/naive/x.ts",
      ],
    }),
  });
  const findings = checkForbidden(r.dir, {
    "packages/daedalus -> packages/naive": {
      baseline: "packages/daedalus/scripts/boundary.json",
      why: "EE-511 test",
    },
  }, r.paths);
  assert.equal(findings.length, 2);
  assert.match(findings[0]!.detail, /packages\/daedalus\/b\.ts imports packages\/naive\/y\.ts, which is forbidden/);
  assert.match(findings[1]!.detail, /packages\/daedalus\/gone\.ts -> packages\/naive\/x\.ts is gone; remove it/);
});

test("application: a file that hands an application to the kernel, and what it imports, names the kernel alone, and a test file is left alone", () => {
  const kernel = "../packages/kernel/src/index.ts", r = repo({
    "packages/kernel/src/index.ts": "export const app = 1; export const start = 1;",
    "good/app.ts": `import { Effect } from "effect";\nimport { app } from "${kernel}";\nimport { k } from "./kinds.ts";\nexport const it = [app, k, Effect];`,
    "good/kinds.ts": "export const k = 1;",
    "bad/app.ts": `import {\n  app, start,\n} from "${kernel}";\nimport { k } from "./kinds.ts";\nexport const it = [app, start, k];`,
    "bad/kinds.ts": `import { readFileSync } from "node:fs";\nimport pg from "pg";\nexport const k = [readFileSync, pg];`,
    "bad/walk.ts": `import { start } from "${kernel}";\nimport "node:fs";\nexport { start };`,
    "bad/app-test.ts": `import { app } from "${kernel}";\nimport "node:fs";\nexport { app };`,
  });
  assert.deepEqual(applications(r.dir, r.paths), ["good/app.ts", "bad/app.ts"]);
  assert.deepEqual(checkApplications(r.dir, r.paths).map((f) => f.detail), ["bad/app.ts:1 takes start, which is for the host that runs it", "bad/kinds.ts:1 imports node:fs", "bad/kinds.ts:2 imports pg"]);
});

test("the repository's own applications are found", () => {
  for (const one of ["test/apps/reading-list/app.ts", "test/apps/polity/app.ts", "test/apps/journal/app.ts", "test/apps/build-kit/app.ts", "src/scenarios/studio-app.ts"]) assert.ok(applications(root).includes(`packages/kernel/${one}`), one);
});

console.log(`${passed} tests passed`);
