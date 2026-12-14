// Checks that everything in Naive with a state is a node kind of the venture graph (EE-305, EE-300), or is listed
// with the reason it is not. The stateful graph is the product, so an object that is not on it is a defect to fix,
// not a choice to make silently.
//
//   node packages/naive/src/checks/check-graph-coverage.ts [--json] [--report]
//
// What it reads:
//   - every node kind of the element graph (NODE_KINDS in ../engine/element-graph.ts), keyed `graph:<kind>`;
//   - every field of a record schema (packages/naive/src/records/*.schema.json) named status, state, stage, lifecycle,
//     phase, outcome, verdict, resolution or firmness, or ending in `_` and one of them (pipeline_stage), that holds an
//     enum, keyed `schema:<file>#<field path>`;
//   - the APQC scaffold (packages/apqc-scaffold), whose record schemas are TypeScript and not JSON Schema files, until
//     the fold moves it into packages/naive/src (scaffoldStatusFields): each stored record's cells, keyed
//     `scaffold:<stored record>#cells`, each status-like enum inside a record's values, keyed
//     `scaffold:<stored record>#<path>`, each baseline, keyed `scaffold:baseline/<process>`, and each process's inputs,
//     keyed `scaffold:inputs/<process>`. A copy with no scaffold (the installed package) reads none of them and does not
//     count their listed keys as stale;
//   - the venture graph's kinds (KINDS in ../engine/kinds/index.ts);
//   - graph-coverage.json beside this file: `covered`, each key with the kind that covers it, and `exceptions`, each
//     key with a reason that starts with its class (not-built, event, payload, reference, grade, classification).
//
// It fails when:
//   - a key is neither covered nor an exception (uncovered), so a new status field or a new element graph node kind
//     cannot land without a kind or a written reason;
//   - a covered key names a kind that is not in KINDS;
//   - a key is both covered and an exception, so building a kind removes its exception in the same change;
//   - a listed key no longer exists (stale), so the exceptions only shrink as their objects go;
//   - a reason is empty or does not start with a known class.
// --report prints the exceptions by class. Findings exit 1; a file that cannot be read exits 2.

import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import { describe, runMain } from "../core/effect/run.ts";
import { NODE_KINDS } from "../engine/element-graph.ts";
import { KINDS } from "../engine/kinds/index.ts";

const root = process.env.EE_ROOT?.replace(/\/?$/, "/") ?? new URL("../../../..", import.meta.url).pathname;
export const COVERAGE = "packages/naive/src/checks/graph-coverage.json";
const RECORDS = "packages/naive/src/records";

/** The field names that hold where a thing stands, alone or as the last word of a snake_case name. */
const STATUS_NAME = /(^|_)(status|state|stage|lifecycle|phase|outcome|verdict|resolution|firmness)$/;
/** Why something with a state may stay off the graph for now. Every exception names one. */
export const CLASSES = ["not-built", "event", "payload", "reference", "grade", "classification"] as const;

export interface Coverage {
  readonly says?: string;
  readonly covered: Readonly<Record<string, string>>;
  readonly exceptions: Readonly<Record<string, string>>;
}
export interface Found { readonly key: string; readonly values: readonly string[] }

const isObject = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === "object" && !Array.isArray(x);

/** Every status-like enum field in one schema, as `schema:<file>#<path>`. Pure. */
export function statusFields(file: string, schema: unknown): Found[] {
  const out: Found[] = [];
  const walk = (node: unknown, path: string): void => {
    if (!isObject(node)) return;
    if (isObject(node["properties"])) for (const [k, v] of Object.entries(node["properties"])) {
      const p = path ? `${path}.${k}` : k;
      const items = isObject(v) && isObject(v["items"]) ? v["items"] : null;
      const values = isObject(v) && Array.isArray(v["enum"]) ? v["enum"] : items && Array.isArray(items["enum"]) ? items["enum"] : null;
      if (STATUS_NAME.test(k) && values) out.push({ key: `schema:${file}#${p}`, values: values.map(String) });
      walk(v, p);
    }
    if (node["items"]) walk(node["items"], `${path}[]`);
    for (const defs of ["$defs", "definitions"]) if (isObject(node[defs])) for (const [k, v] of Object.entries(node[defs])) walk(v, `#${k}`);
    for (const many of ["oneOf", "anyOf", "allOf"]) if (Array.isArray(node[many])) for (const v of node[many]) walk(v, path);
  };
  walk(schema, "");
  return out;
}

/** Where the APQC scaffold keeps what has a state: its stored record schemas, its baseline definitions and the inputs
 *  of each process. Read from its own modules, because its schemas are TypeScript. */
const SCAFFOLD = "packages/apqc-scaffold/engine";
export const SCAFFOLD_MODULES = {
  records: `${SCAFFOLD}/functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/records/index.ts`,
  baselines: `${SCAFFOLD}/baselines/baseline-1-1-1.ts`,
  inputs: `${SCAFFOLD}/effect/inputs.ts`,
} as const;
/** The prefix of every key the scaffold adds. */
export const SCAFFOLD_KEY = "scaffold:";

/** Every stateful thing in the APQC scaffold, read from its exports: `stored` (the stored record schemas), `baselines`
 *  (the baseline definitions) and `PROCESS_INPUTS` (each process's inputs). Every stored record holds cells, each
 *  unwritten or written with its writer's review draft or approved. A value type is walked as statusFields walks a JSON
 *  Schema: a property or object field with a status-like name that holds an enum is a key, and a list adds `[]`. Pure. */
export function scaffoldStatusFields(stored: unknown, baselines: unknown, inputs: unknown): Found[] {
  const out: Found[] = [];
  const named = (path: string): string => path.split(".").pop()?.replace(/\[\]$/, "") ?? "";
  const walk = (id: string, type: unknown, path: string): void => {
    if (!isObject(type)) return;
    if (type["kind"] === "enum" && Array.isArray(type["values"]) && STATUS_NAME.test(named(path))) out.push({ key: `${SCAFFOLD_KEY}${id}#${path}`, values: type["values"].map(String) });
    if (type["kind"] === "list") walk(id, type["of"], path.endsWith("[]") ? path : `${path}[]`);
    if (type["kind"] === "object" && isObject(type["fields"])) for (const [k, v] of Object.entries(type["fields"])) walk(id, v, `${path}.${k}`);
  };
  const props = (id: string, properties: unknown, at: string): void => {
    if (isObject(properties)) for (const [name, p] of Object.entries(properties)) if (isObject(p)) walk(id, p["type"], `${at}${name}`);
  };
  for (const st of Array.isArray(stored) ? stored : []) {
    if (!isObject(st) || typeof st["id"] !== "string") continue;
    out.push({ key: `${SCAFFOLD_KEY}${st["id"]}#cells`, values: [] });
    props(st["id"], st["properties"], "");
    const entry = st["entrySpec"];
    if (isObject(entry) && typeof entry["name"] === "string") props(st["id"], entry["properties"], `${entry["name"]}.`);
  }
  for (const b of Array.isArray(baselines) ? baselines : []) if (isObject(b) && typeof b["process"] === "string") out.push({ key: `${SCAFFOLD_KEY}baseline/${b["process"]}`, values: [] });
  if (isObject(inputs)) for (const process of Object.keys(inputs)) out.push({ key: `${SCAFFOLD_KEY}inputs/${process}`, values: [] });
  return out;
}

/** The scaffold's keys, or null when this copy has no scaffold. */
const scaffoldKeys = Effect.gen(function* () {
  const fs = yield* VentureFs;
  if (!(yield* fs.exists(join(root, SCAFFOLD_MODULES.records)))) return null;
  const load = (path: string) => Effect.tryPromise({
    try: (): Promise<Record<string, unknown>> => import(pathToFileURL(join(root, path)).href),
    catch: (cause) => new CannotRun({ message: `${path}: ${String(cause)}`, cause }),
  });
  const records = yield* load(SCAFFOLD_MODULES.records), baselines = yield* load(SCAFFOLD_MODULES.baselines), inputs = yield* load(SCAFFOLD_MODULES.inputs);
  return scaffoldStatusFields(records["stored"], baselines["baselines"], inputs["PROCESS_INPUTS"]).map((x) => x.key);
});

/** Every finding, pure, so the test can break each rule on a copy. */
export function coverageErrors(found: readonly string[], kinds: readonly string[], coverage: Coverage): string[] {
  const out: string[] = [];
  const have = new Set(found), known = new Set(kinds);
  for (const key of found) if (!(key in coverage.covered) && !(key in coverage.exceptions)) out.push(`${key}: uncovered. Make it a node kind (engine/kinds/) and list it under covered, or list it under exceptions with the reason it is not one`);
  for (const [key, kind] of Object.entries(coverage.covered)) {
    if (!known.has(kind)) out.push(`${key}: covered by ${kind}, which is not a kind in engine/kinds/index.ts`);
    if (key in coverage.exceptions) out.push(`${key}: both covered and an exception; remove the exception`);
  }
  for (const key of [...Object.keys(coverage.covered), ...Object.keys(coverage.exceptions)]) if (!have.has(key)) out.push(`${key}: listed in ${COVERAGE} but no longer exists; remove it (the exceptions only shrink)`);
  for (const [key, reason] of Object.entries(coverage.exceptions)) {
    const cls = reason.split(":")[0]?.trim() ?? "";
    if (!(CLASSES as readonly string[]).includes(cls) || !reason.slice(cls.length + 1).trim()) out.push(`${key}: its reason must start with one of ${CLASSES.join(", ")}, then a colon and a sentence`);
  }
  return out;
}

/** The keys the repository holds now: the element graph's node kinds and every schema's status fields. */
export const foundKeys = Effect.gen(function* () {
  const fs = yield* VentureFs;
  const files = (yield* fs.list(join(root, RECORDS))).filter((f) => f.endsWith(".schema.json")).sort();
  const keys: string[] = NODE_KINDS.map((k) => `graph:${k}`);
  for (const f of files) {
    const schema = yield* readJson(join(root, RECORDS, f)).pipe(Effect.mapError((e) => new CannotRun({ message: `${RECORDS}/${f}: ${describe(e)}`, cause: e })));
    keys.push(...statusFields(f, schema).map((x) => x.key));
  }
  return keys;
});

export const checkGraphCoverage = Effect.gen(function* () {
  const listed = (yield* readJson(join(root, COVERAGE)).pipe(Effect.mapError((e) => new CannotRun({ message: `${COVERAGE}: ${describe(e)}`, cause: e })))) as Coverage;
  const scaffold = yield* scaffoldKeys;
  // A copy with no scaffold cannot tell its listed keys from stale ones, so it leaves them out.
  const mine = (o: Readonly<Record<string, string>>) => Object.fromEntries(Object.entries(o).filter(([k]) => scaffold !== null || !k.startsWith(SCAFFOLD_KEY)));
  const coverage: Coverage = { ...listed, covered: mine(listed.covered), exceptions: mine(listed.exceptions) };
  const found = [...(yield* foundKeys), ...(scaffold ?? [])];
  const kinds = KINDS.map((k) => k.id as string);
  return { found, kinds, coverage, errors: coverageErrors(found, kinds, coverage) };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const json = process.argv.includes("--json"), report = process.argv.includes("--report");
  await runMain(Effect.gen(function* () {
    const r = yield* checkGraphCoverage;
    const byClass: Record<string, string[]> = {};
    for (const [key, reason] of Object.entries(r.coverage.exceptions)) (byClass[reason.split(":")[0] ?? ""] ??= []).push(key);
    const covered = Object.keys(r.coverage.covered).length, excepted = Object.keys(r.coverage.exceptions).length;
    if (json) console.log(JSON.stringify({ kinds: r.kinds, found: r.found.length, covered, exceptions: excepted, by_class: Object.fromEntries(Object.entries(byClass).map(([c, k]) => [c, k.length])), errors: r.errors }, null, 2));
    else {
      console.log(`graph coverage: ${r.found.length} stateful things, ${covered} on the venture graph (kinds: ${r.kinds.join(", ")}), ${excepted} listed with a reason`);
      if (report) for (const [c, keys] of Object.entries(byClass)) console.log(`\n${c} (${keys.length})\n  ${keys.join("\n  ")}`);
      for (const e of r.errors) console.log(`  ${e}`);
    }
    if (r.errors.length) process.exitCode = 1;
  }));
}
