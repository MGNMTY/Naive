// The placement check, the architecture graph, plan, scaffold and the extension (EE-354, EE-353, D14), on in-memory
// repositories. The first test replays docs/master/daedalus/models/arch-graph/registry.cfg: a folder is created and no list is
// updated, so a check that read a list would pass. This one walks every folder and fails.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Graph, Layer } from "effect";
import { MemoryFs, memoryFs, Files } from "../../kernel/src/ports/fs.ts";
import { ProcessFake } from "../../kernel/src/ports/process.ts";
import { e1, e3 } from "../../naive/src/platform/extensions/rules.ts";
import { architectureGraph, moduleNode, viewNode } from "./graph.ts";
import { DAEDALUS } from "./extension.ts";
import type { ModuleManifest } from "./manifest.ts";
import { plan, scaffold } from "./plan.ts";
import { checkPlacement, compare, lowerList, moduleFolders, place, readRepository, type Listed, type Manifest, type Repository } from "./placement.ts";

const ok = (value: ModuleManifest): Manifest => ({ kind: "ok", value });
const none: Manifest = { kind: "none" };
const repo = (files: readonly string[], manifests: Record<string, Manifest>, views = ["D14", "C2.8"]): Repository =>
  ({ files, manifests: new Map(Object.entries(manifests)), views: new Set(views) });
const states = (r: Repository): Record<string, string> => Object.fromEntries(place(r).map((p) => [p.path, p.state]));
const empty: Listed = { says: "", failing: {} };

const placed = repo(
  ["README.md", "packages/README.md", "packages/daedalus/README.md", "packages/daedalus/module.json", "packages/daedalus/src/kinds.ts"],
  { packages: ok({ realizes: ["D14"], zone: "product" }), "packages/daedalus": ok({ realizes: ["D14"], zone: "product" }) },
);

test("registry.cfg's bug path: a new folder no list names is found by the walk and fails as an orphan", () => {
  const added = repo([...placed.files, "packages/daedalus/stray/README.md", "packages/daedalus/stray/x.ts"], { ...Object.fromEntries(placed.manifests), "packages/daedalus/stray": none });
  assert.equal(states(added)["packages/daedalus/stray"], "orphan");
  const errors = compare(place(added), empty);
  assert.equal(errors.length, 1);
  assert.match(errors[0]!, /packages\/daedalus\/stray/);
});

test("module folders: every folder with a README.md or module.json and every top-level folder, never the root, never a plain subfolder", () => {
  assert.deepEqual(moduleFolders(["README.md", "a/x.ts", "b/README.md", "b/c/y.ts", "b/d/module.json", "b/d/README.md", ".github/workflows/t.yml"]).sort(), [".github", "a", "b", "b/d"]);
});

test("a vendored module owns every folder below it, so the vendored tree's own READMEs are no modules", () => {
  const files = [
    "tools/README.md", "tools/module.json", "tools/repos/module.json", "tools/repos/effect/README.md",
    "tools/repos/effect/packages/effect/README.md", "tools/repos/effect/packages/effect/src/Effect.ts",
  ];
  const tools = ok({ realizes: ["D14"], zone: "tools" as const });
  const vendored = repo(files, { tools, "tools/repos": ok({ realizes: ["D14"], zone: "tools", vendored: true }) });
  assert.deepEqual(Object.keys(states(vendored)).sort(), ["tools", "tools/repos"]);
  assert.equal(states(vendored)["tools/repos"], "built");
  assert.deepEqual(compare(place(vendored), empty), []);
  // Without the mark every folder of the tree that holds a README is a module of its own, and an orphan.
  const unmarked = repo(files, { tools, "tools/repos": ok({ realizes: ["D14"], zone: "tools" }) });
  assert.equal(states(unmarked)["tools/repos/effect"], "orphan");
  assert.equal(states(unmarked)["tools/repos/effect/packages/effect"], "orphan");
});

test("a declared module in its zone's folder is built with code and scaffolded without", () => {
  assert.equal(states(placed)["packages/daedalus"], "built");
  const bare = repo(["packages/x/README.md", "packages/x/module.json"], { packages: ok({ realizes: ["D14"], zone: "product" }), "packages/x": ok({ realizes: ["D14"], zone: "product" }) });
  assert.equal(states(bare)["packages/x"], "scaffolded");
});

test("a module outside its zone's folder is misplaced, and fails", () => {
  const r = repo(["scripts/README.md", "scripts/a.ts", "scripts/module.json"], { scripts: ok({ realizes: ["D14"], zone: "tools" }) });
  assert.equal(states(r)["scripts"], "misplaced");
  assert.equal(compare(place(r), empty).length, 1);
});

test("a manifest naming only a view not on main, or one that does not decode, leaves the module an orphan", () => {
  const gone = repo(["packages/README.md", "packages/a.ts"], { packages: ok({ realizes: ["D99"], zone: "product" }) });
  assert.equal(states(gone)["packages"], "orphan");
  const bad = repo(["packages/README.md", "packages/module.json"], { packages: { kind: "invalid", why: "zone: expected product, company or tools" } });
  assert.equal(states(bad)["packages"], "orphan");
  assert.match(place(bad)[0]!.why, /zone/);
});

test("the list: a listed failure passes, a new one fails, a fixed one is stale, and lowering only removes", () => {
  const r = repo(["scripts/README.md", "scripts/a.ts", "beta/x.md"], { scripts: none, beta: none });
  const p = place(r);
  const listed: Listed = { says: "", failing: { scripts: "orphan", beta: "orphan", gone: "orphan" } };
  assert.deepEqual(compare(p, { says: "", failing: { scripts: "orphan", beta: "orphan" } }), []);
  assert.equal(compare(p, { says: "", failing: { scripts: "orphan" } }).length, 1);
  assert.equal(compare(p, listed).length, 1);
  assert.deepEqual(lowerList(p, listed).failing, { scripts: "orphan", beta: "orphan" });
  assert.deepEqual(lowerList(p, empty).failing, {});
  assert.equal(compare(p, { says: "", failing: { scripts: "misplaced", beta: "orphan" } }).length, 1);
});

test("the graph sits on the machine's node ids: views contain modules, modules realize views", () => {
  const g = architectureGraph(placed.views, place(placed));
  const nodes = [...Graph.values(Graph.nodes(g))];
  assert.ok(nodes.some((n) => n.id === viewNode("D14")));
  assert.ok(nodes.some((n) => n.id === moduleNode("packages/daedalus") && n.kind === "daedalus:module" && n.state === "built"));
  const kinds = [...Graph.values(Graph.edges(g))].map((e) => e.data.kind).sort();
  assert.deepEqual(kinds, ["contains", "contains", "realizes", "realizes"]);
});

test("the plan lists every module not built, failing ones first", () => {
  const r = repo(["packages/README.md", "packages/a.ts", "packages/x/README.md", "scripts/README.md"], {
    packages: ok({ realizes: ["D14"], zone: "product" }), "packages/x": ok({ realizes: ["D14"], zone: "product" }), scripts: none,
  });
  assert.deepEqual(plan(place(r)).map((s) => [s.path, s.state]), [["scripts", "orphan"], ["packages/x", "scaffolded"]]);
});

test("scaffold writes the README and manifest in the zone's folder, changes nothing on a rerun, and refuses a misplaced path", async () => {
  const fs = memoryFs({});
  const layer = Layer.succeed(Files, fs);
  const m: ModuleManifest = { realizes: ["D14"], zone: "product" };
  const first = await Effect.runPromise(Effect.provide(scaffold("/r", "packages/kit", m), layer));
  assert.deepEqual([...first.wrote].sort(), ["packages/kit/README.md", "packages/kit/module.json"]);
  assert.deepEqual(JSON.parse(fs.files.get("/r/packages/kit/module.json")!), m);
  const again = await Effect.runPromise(Effect.provide(scaffold("/r", "packages/kit", m), layer));
  assert.deepEqual(again.wrote, []);
  const refused = await Effect.runPromise(Effect.result(Effect.provide(scaffold("/r", "scripts/kit", m), layer)));
  assert.equal(refused._tag, "Failure");
});

test("the walk reads git's file list, the manifests and the views, and the check runs against the list at the root it is given", async () => {
  const files = ["README.md", "packages/README.md", "packages/module.json", "packages/a.ts", "beta/x.md", "docs/master/D14-the-build-method-in-effect/README.md"];
  const fsLayer = MemoryFs({
    "/r/packages/module.json": JSON.stringify({ realizes: ["D14"], zone: "product" }),
    "/r/docs/master/D14-the-build-method-in-effect/README.md": "# D14",
    "/r/packages/daedalus/src/placement.json": JSON.stringify({ says: "", failing: { beta: "orphan", docs: "orphan", "docs/master/D14-the-build-method-in-effect": "orphan" } }),
  });
  const git = ProcessFake((spec) => spec.command === "git" && spec.cwd === "/r" ? { status: 0, stdout: files.join("\n") + "\n", stderr: "" } : { cannotRun: "unexpected" });
  const layer = Layer.merge(fsLayer, git);
  const r = await Effect.runPromise(Effect.provide(readRepository("/r"), layer));
  assert.deepEqual([...r.views], ["D14"]);
  assert.deepEqual(r.manifests.get("packages"), { kind: "ok", value: { realizes: ["D14"], zone: "product" } });
  const c = await Effect.runPromise(Effect.provide(checkPlacement("/r"), layer));
  assert.deepEqual(c.errors, []);
});

test("the extension decodes, names every id daedalus:<id>, and lets no one but a person fire a person's act", () => {
  assert.equal(DAEDALUS.id, "daedalus");
  const core = { kinds: new Set<string>(), recordTypes: new Set<string>(), elements: new Set(["8.5.2", "8.5.3", "8.5.4"]), personActs: new Set<string>() };
  assert.deepEqual(e1([DAEDALUS], core), []);
  assert.deepEqual(e3(DAEDALUS, core), []);
  assert.deepEqual(DAEDALUS.kinds.map((k) => k.id).sort(), ["daedalus:check", "daedalus:module", "daedalus:requirement", "daedalus:standard", "daedalus:view"]);
});
