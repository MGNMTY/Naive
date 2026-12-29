// Frozen acceptance tests for open build b1-wire-schema-check (B1 R5).
// checkSchemaCatalog runs over the REAL record schemas against main's copies, in test.ts and quick-check, with a
// shrink-only baseline registered in preflight-baselines.ts.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  BASE_REF,
  BASELINE,
  SCHEMA_DIR,
  readRecordSchemaCatalog,
  runSchemaCatalogCheck,
} from "./schema-catalog-check.ts";
import { Effect } from "effect";
import { runPromise } from "../core/effect/run.ts";

// The checker is an Effect program (EE-125), so its reads and its check are Effects. settle runs an Effect on the
// venture runtime and passes a plain value through, so each assertion below reads the value either way.
type Settled<T> = T extends Effect.Effect<infer A, infer _E, infer _R> ? A : T;
const settle = <T>(value: T): Promise<Settled<T>> =>
  Effect.isEffect(value)
    ? (runPromise(value as Effect.Effect<unknown, never, never>) as Promise<Settled<T>>)
    : Promise.resolve(value as Settled<T>);

const root = join(import.meta.dirname, "../../../..");
const CHECK = "packages/naive/src/records/schema-catalog-check.ts";

const realSchemaFiles = (): string[] =>
  readdirSync(join(root, SCHEMA_DIR)).filter((f) => f.endsWith(".schema.json")).sort();

const git = (cwd: string, args: readonly string[]): string => {
  const r = spawnSync("git", [...args], { cwd, encoding: "utf8" });
  assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout;
};

/** Main's own schema files, listed by git itself, so a branch that adds a record type is still compared with all of main. */
const mainSchemaFiles = (): string[] =>
  git(root, ["ls-tree", "--name-only", BASE_REF, `${SCHEMA_DIR}/`]).split("\n").map((f) => f.slice(SCHEMA_DIR.length + 1)).filter((f) => f.endsWith(".schema.json")).sort();

/** A throwaway git repository holding copies of the real record schemas, committed once as its "main". */
function scratchRepo(): string {
  const dir = mkdtempSync(join(tmpdir(), "schema-catalog-"));
  const records = join(dir, SCHEMA_DIR);
  cpSync(join(root, SCHEMA_DIR), records, { recursive: true });
  git(dir, ["init", "-q"]);
  git(dir, ["add", "."]);
  git(dir, ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "main copies"]);
  return dir;
}

/** A breaking change to one real schema: a new required property with no default and no version bump. */
function breakOneSchema(dir: string): string {
  const file = realSchemaFiles().find((f) => {
    const s = JSON.parse(readFileSync(join(dir, SCHEMA_DIR, f), "utf8")) as { type?: string; properties?: object };
    return s.type === "object" && s.properties !== undefined;
  });
  assert.ok(file, "a real object record schema exists");
  const path = join(dir, SCHEMA_DIR, file);
  const schema = JSON.parse(readFileSync(path, "utf8")) as { required?: string[]; properties: Record<string, unknown> };
  schema.properties["wire_schema_check_probe"] = { type: "string" };
  schema.required = [...(schema.required ?? []), "wire_schema_check_probe"];
  writeFileSync(path, JSON.stringify(schema, null, 2));
  return file.replace(/\.schema\.json$/, "");
}

test("readRecordSchemaCatalog reads every real record schema in the working tree and main's copies", async () => {
  const files = realSchemaFiles();
  assert.ok(files.length > 100, `the repository holds the real record schemas (${files.length})`);
  const here = await settle(readRecordSchemaCatalog(root));
  assert.equal(here.length, files.length);
  assert.deepEqual(here.map((s) => s.type).sort(), files.map((f) => f.replace(/\.schema\.json$/, "")).sort());
  for (const s of here) assert.ok(Number.isInteger(s.version) && s.version >= 1, `${s.type} has a version`);
  const main = await settle(readRecordSchemaCatalog(root, BASE_REF));
  assert.deepEqual(main.map((s) => `${s.type}.schema.json`).sort(), mainSchemaFiles(), "main's copies are read from the git ref, not from the working tree");
});

test("runSchemaCatalogCheck runs checkSchemaCatalog over the real record schemas against main's copies and passes on main", async () => {
  const run = await settle(runSchemaCatalogCheck(root));
  assert.equal(run.checked, mainSchemaFiles().length, "every real record schema on main is compared");
  assert.deepEqual(run.errors, []);
  assert.equal(run.ok, true);
});

test("a breaking change to a real record schema without a version bump is a finding against main's copies", async () => {
  const dir = scratchRepo();
  try {
    assert.equal((await settle(runSchemaCatalogCheck(dir, "HEAD"))).ok, true, "unchanged copies pass");
    const type = breakOneSchema(dir);
    const run = await settle(runSchemaCatalogCheck(dir, "HEAD"));
    assert.equal(run.ok, false);
    assert.ok(run.findings.some((f) => f.startsWith(`${type}:`)), `the finding names ${type}: ${run.findings.join(" | ")}`);
    assert.ok(run.errors.some((e) => e.includes(type) && /new/.test(e)), "a finding the baseline lacks is new");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a baseline line that is no longer found fails until the shrink-only baseline is lowered", async () => {
  const dir = scratchRepo();
  try {
    writeFileSync(join(dir, BASELINE), JSON.stringify({ says: "may only shrink", findings: ["gone-type: v1 to v1: stale"] }));
    const run = await settle(runSchemaCatalogCheck(dir, "HEAD"));
    assert.equal(run.ok, false);
    assert.ok(run.errors.some((e) => e.includes("gone-type") && /no longer found/.test(e)));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the command line exits nonzero while a breaking change to a real record schema is unlisted", () => {
  const dir = scratchRepo();
  try {
    const type = breakOneSchema(dir);
    const r = spawnSync("node", [join(root, CHECK), "--base", "HEAD"], { cwd: dir, encoding: "utf8" });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout + r.stderr, new RegExp(type), "the output names the changed record type");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the shrink-only baseline exists, says it may only shrink, and is registered in preflight-baselines.ts", () => {
  const listed = JSON.parse(readFileSync(join(root, BASELINE), "utf8")) as { says?: string; findings?: unknown };
  assert.match(listed.says ?? "", /may only shrink/);
  assert.ok(Array.isArray(listed.findings));
  // Read as text, not imported: a product file may not import the build kit (core-kit-port-test.ts).
  const registry = readFileSync(join(root, "packages/daedalus/scripts/preflight-baselines.ts"), "utf8");
  const registryText = registry.slice(registry.indexOf("export const BASELINES"));
  const entries = [...registryText.slice(0, registryText.indexOf("\n];")).matchAll(/\bb\(\s*"([^"]+)"\s*,\s*"([^"]+)"/g)];
  const entry = entries.find(([, file]) => file === BASELINE);
  assert.ok(entry, `${BASELINE} is registered in preflight-baselines.ts`);
  assert.equal(entry[2], CHECK);
});

test("test.ts runs the check over the real record schemas, and quick-check selects it when a record schema changes", () => {
  // Read as text, not imported: importing the root test.ts from a product test makes a new dependency cycle.
  const runner = readFileSync(join(root, "test.ts"), "utf8");
  const table = runner.slice(runner.indexOf("export const steps"));
  const steps = [...table.slice(0, table.indexOf("\n];")).matchAll(/^\s*\["(?:[^"\\]|\\.)*",\s*"[^"]*",\s*\[([^\]]*)\]/gm)]
    .map((m) => [...m[1]!.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((a) => a[1]));
  const step = steps.find((args) => args[0] === CHECK);
  assert.ok(step, "test.ts has a step that runs schema-catalog-check.ts");
  assert.ok(step.includes(SCHEMA_DIR), "the step names packages/naive/src/records so quick-check runs it on a schema change");
  // In a copy, never in the folder other steps read at the same time (schema-catalog-probe-test.ts).
  const dir = scratchRepo();
  try {
    for (const f of ["test.ts", "scripts/quick-check.ts", "packages/daedalus/scripts", "packages/daedalus/src/testing"]) cpSync(join(root, f), join(dir, f), { recursive: true });
    git(dir, ["add", "."]); git(dir, ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "the quick check"]);
    git(dir, ["branch", "-f", "main"]); git(dir, ["checkout", "-q", "-b", "work"]);
    writeFileSync(join(dir, SCHEMA_DIR, "wire-schema-check-probe.schema.json"), JSON.stringify({ type: "object" }));
    const r = spawnSync("node", ["scripts/quick-check.ts", "--list"], { cwd: dir, encoding: "utf8" });
    assert.match(r.stdout + r.stderr, /record schema catalog \(B1 R5\): checkSchemaCatalog/, "quick-check lists the schema catalog check");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
