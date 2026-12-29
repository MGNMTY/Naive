// The real record schema catalog check (B1 R5, open build b1-wire-schema-check).
//
// - readRecordSchemaCatalog reads every real record schema, the *.schema.json files directly in
//   packages/naive/src/records, at the working tree or at a git ref (origin/main for main's copies). A schema's
//   record type is its file name without .schema.json, and its version is its top-level "x-schema-version" when it
//   has one, else 1.
// - registeredMigrations reads the pure v -> v + 1 record migrations the repository registers. None is registered
//   today, so it returns an empty list.
// - runSchemaCatalogCheck runs checkSchemaCatalog (schema-migrations.ts) with main's copies as "before" and the
//   working tree as "after", turns each finding into the line "<type>: v<from> to v<to>: <reasons joined by '; '>",
//   and compares those lines with the shrink-only baseline schema-catalog-baseline.json the way
//   check-contact-details.ts does: a finding the baseline lacks fails, and a baseline line no longer found fails
//   until the baseline is lowered.
// - A schema the branch left as it was where it left main is read as main has it now, so what main changed since is no
//   finding on a branch that has not joined main yet. One the branch changed is held to main's newest copy.
// - The command line reads --base <ref> (default origin/main), prints the verdict and exits 1 when the result is not
//   ok. It is a step of node test.ts, whose arguments also name "packages/naive/src/records", so quick-check runs it
//   when any record schema changes.
//
// An Effect program (EE-125): files are read through VentureFs, main's copies are read by git through NaiveProcess
// (git ls-tree and git cat-file --batch), and a read that cannot run fails with a tagged error. The reads and the
// check are offered as Effects; only the command line at the bottom runs one.

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun, type IoError, type NotFound, ParseError, type Refused } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { runProcess } from "../core/effect/process.ts";
import { describe, runPromise } from "../core/effect/run.ts";
import { checkSchemaCatalog } from "./schema-migrations.ts";
import type { JsonSchemaObject, RecordMigration, RecordSchemaVersion } from "./schema-version.ts";

export const SCHEMA_DIR = "packages/naive/src/records";
export const BASELINE = "packages/naive/src/records/schema-catalog-baseline.json";
export const BASE_REF = "origin/main";

export interface SchemaCatalogRun {
  readonly ok: boolean;
  /** How many record schemas of the base the check compared. */
  readonly checked: number;
  /** Every finding of checkSchemaCatalog, one line each. */
  readonly findings: readonly string[];
  /** Findings the baseline does not list, and baseline lines no longer found. */
  readonly errors: readonly string[];
}

const SUFFIX = ".schema.json";

type Services = "kernel/Files" | "kernel/Process";

const cannot = (message: string, cause?: unknown): CannotRun => new CannotRun({ message, cause });

/** Runs git in root and fails with CannotRun when git cannot start or exits nonzero. */
const git = Effect.fnUntraced(function* (root: string, args: readonly string[], input?: string) {
  const r = yield* runProcess({ feature: "record schema catalog check", command: "git", args, cwd: root, ...(input === undefined ? {} : { input }) });
  if (r.status !== 0) return yield* Effect.fail(cannot(`git ${args.join(" ")} failed in ${root}: ${r.stderr.trim()}`));
  return r.stdout;
});

/** The files directly in SCHEMA_DIR at a git ref, as name and content, read by git ls-tree and git cat-file --batch. */
const schemasAtRef = Effect.fnUntraced(function* (root: string, ref: string): Effect.fn.Return<Map<string, string>, CannotRun | Refused, "kernel/Process"> {
  const listed = yield* git(root, ["ls-tree", `${ref}:${SCHEMA_DIR}`]);
  const names = listed.split("\n").flatMap((line) => {
    const tab = line.indexOf("\t");
    if (tab < 0) return [];
    const kind = line.slice(0, tab).split(" ")[1];
    const name = line.slice(tab + 1);
    return kind === "blob" && name.endsWith(SUFFIX) ? [name] : [];
  }).sort();
  const out = new Map<string, string>();
  if (names.length === 0) return out;
  const batch = yield* git(root, ["cat-file", "--batch"], names.map((n) => `${ref}:${SCHEMA_DIR}/${n}`).join("\n") + "\n");
  // Each object is "<oid> <type> <size>\n<contents>\n", and size counts bytes, so the batch is walked as bytes.
  const bytes = Buffer.from(batch, "utf8");
  let p = 0;
  for (const name of names) {
    const nl = bytes.indexOf(0x0a, p);
    const header = nl < 0 ? "" : bytes.subarray(p, nl).toString("utf8");
    const size = Number(header.split(" ")[2]);
    if (nl < 0 || header.endsWith(" missing") || !Number.isInteger(size)) {
      return yield* Effect.fail(cannot(`git cat-file --batch could not read ${SCHEMA_DIR}/${name} at ${ref}: ${header}`));
    }
    out.set(name, bytes.subarray(nl + 1, nl + 1 + size).toString("utf8"));
    p = nl + 1 + size + 1;
  }
  return out;
});

/** The *.schema.json files directly in SCHEMA_DIR in the working tree, as name and content. */
const schemasInTree = Effect.fnUntraced(function* (root: string) {
  const fs = yield* VentureFs;
  const dir = join(root, SCHEMA_DIR);
  const out = new Map<string, string>();
  for (const e of (yield* fs.listEntries(dir)).filter((e) => !e.isDirectory && e.name.endsWith(SUFFIX))) {
    out.set(e.name, yield* fs.readText(join(dir, e.name)));
  }
  return out;
});

const parseSchema = (path: string, text: string): Effect.Effect<JsonSchemaObject & { "x-schema-version"?: unknown }, ParseError> =>
  Effect.try({ try: () => JSON.parse(text) as JsonSchemaObject & { "x-schema-version"?: unknown }, catch: (cause) => new ParseError({ path, cause }) });

/** The real record schemas at the working tree (ref undefined) or at a git ref such as origin/main. */
export const readRecordSchemaCatalog = Effect.fn("readRecordSchemaCatalog")(function* (
  root: string,
  ref?: string,
): Effect.fn.Return<readonly RecordSchemaVersion[], CannotRun | Refused | ParseError | IoError | NotFound, Services> {
  return yield* catalogOf(ref === undefined ? yield* schemasInTree(root) : yield* schemasAtRef(root, ref), ref === undefined ? `${join(root, SCHEMA_DIR)}/` : `${ref}:${SCHEMA_DIR}/`);
});

/** The schemas of one place, each with its type and version. `where` is what a parse error puts before the file's name. */
const catalogOf = Effect.fnUntraced(function* (contents: ReadonlyMap<string, string>, where: string): Effect.fn.Return<readonly RecordSchemaVersion[], ParseError> {
  const catalog: RecordSchemaVersion[] = [];
  for (const file of [...contents.keys()].sort()) {
    const schema = yield* parseSchema(`${where}${file}`, contents.get(file) ?? "");
    const v = schema["x-schema-version"];
    catalog.push({
      type: file.slice(0, -SUFFIX.length),
      version: typeof v === "number" && Number.isInteger(v) && v >= 1 ? v : 1,
      schema,
    });
  }
  return catalog;
});

/** The pure v -> v + 1 record migrations the repository registers. */
export function registeredMigrations(_root: string): readonly RecordMigration[] {
  return [];
}

/** The baseline's listed findings; an absent baseline lists nothing. */
const listedFindings = Effect.fnUntraced(function* (root: string) {
  const fs = yield* VentureFs;
  const path = join(root, BASELINE);
  if (!(yield* fs.exists(path))) return [] as readonly string[];
  const text = yield* fs.readText(path);
  const parsed = yield* Effect.try({ try: () => JSON.parse(text) as { findings?: unknown }, catch: (cause) => new ParseError({ path, cause }) });
  return Array.isArray(parsed.findings) ? parsed.findings.filter((l): l is string => typeof l === "string") : [];
});

/** The working tree's schemas as they will stand joined with the base: one the branch left as it was where it left the base is the base's own. */
const schemasJoined = Effect.fnUntraced(function* (root: string, base: string) {
  const joined = yield* schemasInTree(root), theirs = yield* schemasAtRef(root, base);
  // With no common commit nothing tells whose change a difference is, so the branch answers for all of it, as it did.
  const fork = yield* git(root, ["merge-base", base, "HEAD"]).pipe(Effect.map((t) => t.trim()), Effect.orElseSucceed(() => base));
  const before = yield* schemasAtRef(root, fork);
  for (const name of new Set([...theirs.keys(), ...before.keys()])) {
    if (joined.get(name) !== before.get(name)) continue;
    const now = theirs.get(name);
    if (now === undefined) joined.delete(name); else joined.set(name, now);
  }
  return joined;
});

/** checkSchemaCatalog over the real record schemas against the base ref's copies, judged against the baseline. */
const judgeSchemaCatalog = Effect.fnUntraced(function* (root: string, base: string): Effect.fn.Return<SchemaCatalogRun, unknown, Services> {
  const before = yield* readRecordSchemaCatalog(root, base);
  const after = yield* catalogOf(yield* schemasJoined(root, base), `${join(root, SCHEMA_DIR)}/`);
  const result = checkSchemaCatalog(before, after, registeredMigrations(root));
  const findings = result.findings.map((f) => `${f.type}: v${f.fromVersion} to v${f.toVersion}: ${f.reasons.join("; ")}`);
  const listed = yield* listedFindings(root);
  const present = new Set(findings);
  const allowed = new Set(listed);
  const errors = [
    ...findings.filter((f) => !allowed.has(f)).map((f) => `${f}: new, not listed in ${BASELINE}`),
    ...listed.filter((l) => !present.has(l)).map((l) => `${l}: listed in ${BASELINE} but no longer found; lower the list (it only shrinks)`),
  ];
  return { ok: errors.length === 0, checked: result.checked, findings, errors };
});

const reason = (e: unknown): string =>
  typeof e === "object" && e !== null && "message" in e && typeof e.message === "string" ? e.message : describe(e as never);

/** checkSchemaCatalog over the real record schemas against the base ref's copies, judged against the baseline. A read that cannot run is an error, so the check fails closed. */
export const runSchemaCatalogCheck = Effect.fn("runSchemaCatalogCheck")(function* (
  root: string,
  base: string = BASE_REF,
): Effect.fn.Return<SchemaCatalogRun, never, Services> {
  return yield* judgeSchemaCatalog(root, base).pipe(
    Effect.catch((e) => Effect.succeed<SchemaCatalogRun>({ ok: false, checked: 0, findings: [], errors: [`schema catalog check could not run: ${reason(e)}`] })),
  );
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf("--base");
  const base = i >= 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1]! : BASE_REF;
  const result = await runPromise(runSchemaCatalogCheck(process.cwd(), base));
  console.log(
    result.ok
      ? `schema catalog: ${result.checked} record schemas checked against ${base}, no finding outside the baseline`
      : `schema catalog: ${result.errors.join("; ")}`,
  );
  if (!result.ok) process.exitCode = 1;
}
