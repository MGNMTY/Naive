// The stack register check (EE-355, C2.8 section 10.2): each rule fails on a copy that breaks it, and a register that
// agrees with its manifests and pin files passes.
//
//   node packages/daedalus/scripts/check-stack-register-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Exit, Layer } from "effect";
import { MemoryFs } from "../../kernel/src/ports/fs.ts";
import { Process, fakeProcess } from "../../kernel/src/ports/process.ts";
import { REGISTER, checkStackRegister, report, type Result } from "./check-stack-register.ts";

type Json = Record<string, unknown>;
const entry = (name: string, kind: string, version: string, view = "none", standard: string | null = null) =>
  ({ name, kind, version, purpose: `what ${name} is for`, view, standard, status: "adopted", decision: null });

/** A temporary root that agrees with itself: two tracked manifests, a vendored one, the three pin files, three views and one standard. */
const base = () => ({
  register: {
    says: "the stack register",
    entries: [
      entry("typescript", "language", "5.9.3", "A0"),
      entry("lean4", "language", "v4.35.0", "A0"),
      entry("tla+", "language", "1.7.4", "D11"),
      entry("node", "runtime", ">=22.19.0"),
      entry("effect", "library", "4.2.1", "A0"),
      entry("next", "library", "16.4.6", "A0", "nextjs-app-router"),
      entry("mathlib", "library", "v4.35.0"),
    ],
  } as { says: string; entries: Json[] },
  root: { name: "naive-framework", dependencies: { effect: "4.2.1" }, devDependencies: { typescript: "5.9.3" }, peerDependencies: { effect: "4.2.1" }, engines: { node: ">=22.19.0" } } as Json,
  site: { name: "naive-site", dependencies: { "naive-framework": "file:..", next: "16.4.6" }, devDependencies: { typescript: "5.9.3" } } as Json,
  files: {
    "/r/tools/repos/effect/package.json": JSON.stringify({ name: "vendored", dependencies: { "left-pad": "1.3.0" } }),
    "/r/packages/naive/lean/lean-toolchain": "leanprover/lean4:v4.35.0\n",
    "/r/packages/naive/lean/lakefile.toml": 'name = "naive"\n\n[[require]]\nname = "mathlib"\nscope = "leanprover-community"\nrev = "v4.35.0"\n\n[[lean_lib]]\nname = "Naive"\n',
    "/r/packages/daedalus/scripts/tla.ts": 'export const TLA2TOOLS_PIN = {\n  version: "1.7.4",\n  url: "https://example.org/tla2tools.jar",\n} as const;\n',
    "/r/docs/master/A0-architecture-drivers/README.md": "# A0\n",
    "/r/docs/master/C2-8-it-apqc-8-0/README.md": "# C2.8\n",
    "/r/docs/master/D11-build-readiness/README.md": "# D11\n",
    "/r/docs/master/daedalus/models/build/README.md": "# not a view\n",
    "/r/packages/naive/src/terms/standards/nextjs-app-router.json": JSON.stringify({ id: "nextjs-app-router" }),
  } as Record<string, string>,
});
type Fixture = ReturnType<typeof base>;
type Change = (_fixture: Fixture) => void;

const tracked = "README.md\npackage.json\ntools/repos/effect/package.json\npackages/daedalus/scripts/tla.ts\nsite/package.json\n";

const run = (change: Change = () => {}) => {
  const f = base();
  change(f);
  const files: Record<string, string> = {
    ...f.files,
    [`/r/${REGISTER}`]: JSON.stringify(f.register),
    "/r/package.json": JSON.stringify(f.root),
    "/r/site/package.json": JSON.stringify(f.site),
  };
  for (const [k, v] of Object.entries(files)) if (v === "") delete files[k];
  const proc = fakeProcess(() => ({ status: 0, stderr: "", stdout: tracked }));
  return Effect.runPromiseExit(checkStackRegister("/r").pipe(Effect.provide(Layer.mergeAll(MemoryFs(files), Layer.succeed(Process, proc)))));
};
const result = async (change?: Change): Promise<Result> => {
  const exit = await run(change);
  if (Exit.isFailure(exit)) assert.fail(`the check could not run: ${String(exit.cause)}`);
  return exit.value;
};
const only = (r: Result, rule: string) => r.problems.filter((p) => p.startsWith(`${rule} `));

test("a register that agrees with every tracked manifest and pin file passes, and counts the entries that name no view", async () => {
  const r = await result();
  assert.deepEqual(r.problems, []);
  assert.equal(r.entries, 7);
  assert.deepEqual([...r.manifests].sort(), ["package.json", "site/package.json"]);
  assert.deepEqual([...r.none].sort(), ["mathlib", "node"]);
  assert.match(report(r).at(-1) ?? "", /^pass/);
});

test("a vendored manifest under tools/repos/ and a package of this repository named by another need no entry", async () => {
  const r = await result();
  assert.equal(r.problems.some((p) => /left-pad|naive-framework/.test(p)), false);
});

test("a dependency a manifest names in any field fails until the register names it", async () => {
  for (const field of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
    const r = await result((f) => { f.site[field] = { ...(f.site[field] as Json | undefined), "left-pad": "1.3.0" }; });
    const found = only(r, "unlisted");
    assert.equal(found.length, 1, `${field}: ${r.problems.join("; ")}`);
    assert.match(found[0]!, /^unlisted left-pad\b.*site\/package\.json/);
  }
  const engines = await result((f) => { f.site.engines = { bun: ">=1.0.0" }; });
  assert.match(only(engines, "unlisted")[0] ?? "", /^unlisted bun\b/);
  assert.match(report(engines).at(-1) ?? "", /^FAIL/);
});

test("a manifest that pins another version than the register fails, each manifest on its own", async () => {
  const r = await result((f) => { (f.root.devDependencies as Json).typescript = "5.9.2"; });
  const found = only(r, "version");
  assert.equal(found.length, 1, r.problems.join("; "));
  assert.match(found[0]!, /^version typescript\b.*5\.9\.2.*package\.json/);
  assert.doesNotMatch(found[0]!, /site\/package\.json/);
  const engines = await result((f) => { (f.root.engines as Json).node = ">=24.0.0"; });
  assert.match(only(engines, "version")[0] ?? "", /^version node\b/);
});

test("an entry no manifest or pin file names is stale", async () => {
  const r = await result((f) => { f.register.entries.push(entry("react", "library", "19.3.1")); });
  assert.equal(only(r, "stale").length, 1);
  assert.match(only(r, "stale")[0]!, /^stale react\b/);
});

test("a language, runtime or library held by a pin file is checked against that file's version", async () => {
  const lean = await result((f) => { f.files["/r/packages/naive/lean/lean-toolchain"] = "leanprover/lean4:v4.36.0\n"; });
  assert.match(only(lean, "version")[0] ?? "", /^version lean4\b.*v4\.36\.0/);
  const mathlib = await result((f) => { f.files["/r/packages/naive/lean/lakefile.toml"] = f.files["/r/packages/naive/lean/lakefile.toml"]!.replace('rev = "v4.35.0"', 'rev = "v4.36.0"'); });
  assert.match(only(mathlib, "version")[0] ?? "", /^version mathlib\b/);
  const tla = await result((f) => { f.files["/r/packages/daedalus/scripts/tla.ts"] = f.files["/r/packages/daedalus/scripts/tla.ts"]!.replace('"1.7.4"', '"1.8.0"'); });
  assert.match(only(tla, "version")[0] ?? "", /^version tla\+/);
  const gone = await result((f) => { f.files["/r/packages/daedalus/scripts/tla.ts"] = ""; f.files["/r/packages/naive/lean/lean-toolchain"] = ""; });
  assert.deepEqual(only(gone, "stale").map((p) => p.split(" ")[1]).sort(), ["lean4", "tla+"]);
});

test("an entry's view must be a docs/master view id or none", async () => {
  const r = await result((f) => { f.register.entries[4]!.view = "Z9"; });
  assert.match(only(r, "view")[0] ?? "", /^view effect\b.*Z9/);
  const folder = await result((f) => { f.register.entries[4]!.view = "models"; });
  assert.equal(only(folder, "view").length, 1);
  const c28 = await result((f) => { f.register.entries[4]!.view = "C2.8"; });
  assert.deepEqual(c28.problems, []);
});

test("an entry's standard, when not null, must be a standards catalog id", async () => {
  const r = await result((f) => { f.register.entries[5]!.standard = "nextjs-pages-router"; });
  assert.match(only(r, "standard")[0] ?? "", /^standard next\b.*nextjs-pages-router/);
});

test("a name the register lists twice fails", async () => {
  const r = await result((f) => { f.register.entries.push(entry("effect", "library", "4.2.1", "A0")); });
  assert.match(only(r, "duplicate")[0] ?? "", /^duplicate effect\b/);
});

test("a register that does not have the entry shape cannot be checked", async () => {
  const exit = await run((f) => { f.register.entries[0]!.kind = "framework"; });
  assert.equal(Exit.isFailure(exit), true);
  if (Exit.isFailure(exit)) assert.match(String(exit.cause), /CannotRun/);
});

test("every place that names a Postgres version is held to the register's: the database tests, and each one CI starts or installs", async () => {
  const at = (tests: string, image: string, shard: string, verifier: string): Change => (f) => {
    f.register.entries.push(entry("postgres", "runtime", "18"));
    f.files["/r/packages/naive/src/store/postgres/postgres-for-tests.ts"] = `export const POSTGRES_VERSION = "${tests}";\n`;
    f.files["/r/.github/workflows/test.yml"] = `      # not postgresql-9\n          sudo apt-get install -y postgresql-${shard}\n        image: postgres:${image}\n          MENTURA_EVAL_DATABASE_URL: postgres://mentura@localhost:5432/x\n`;
    f.files["/r/.github/workflows/verifier-agent.yml"] = `          sudo apt-get install -y postgresql-${verifier}\n`;
  };
  assert.deepEqual((await result(at("18", "18", "18", "18"))).problems, []);
  for (const change of [at("16", "18", "18", "18"), at("18", "16", "18", "18"), at("18", "18", "16", "18"), at("18", "18", "18", "16")]) {
    const r = await result(change);
    assert.equal(r.problems.length, 1, r.problems.join("; "));
    assert.match(r.problems[0]!, /^version postgres 16 in /);
  }
});
