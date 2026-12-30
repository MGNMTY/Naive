// Decision ids are unique. decision.schema.json allows the same id on two entries, so a
// rebase can append a second copy of an id the log already holds. This check compares id
// strings. It decides no term.
//
//   node packages/daedalus/src/checks/check-decisions.ts [path]
//
// With no path it reads the docs/decisions/ folder, where the schema's own log is one decision per file
// (docs/decisions/<id>.json, composed by readers and not stored as one file): it fails when two files share an
// id, and when a file's id is not its name, since the name is what keeps the ids apart. A folder given as the path is
// read the same way. With a file it reads that one log's decisions array, as a venture keeps its log in one file, and
// fails on an id the array repeats.
//
// With no path, or with --root <dir>, it also holds Naive's own in-force decisions to their enforcers (EE-357): each
// names the check, test, gate or model bug path that fails when the repository disagrees with it, or says it needs
// judgment with one change that would break it and an owner. The in-force decisions that name none yet are listed in
// decision-enforcers.json, a list that may only shrink; --fix lowers it and never raises it.
//
//   enforcer-missing  an in-force decision names no enforcer and the list does not hold it
//   enforcer-stale    the list holds an id that is not an in-force decision without an enforcer
//   enforcer-absent   a check, test, gate or bug-path target is not a file in the repository
//   enforcer-unrun    a check or test target that neither test.ts nor a workflow names
//   enforcer-gate     a gate target that is not a workflow under .github/workflows/
//   enforcer-model    a bug-path target that is not a .cfg under a `models/` folder of docs/master
//   enforcer-owner    a needs-judgment owner that docs/debt/README.md does not list
//
// It reads through Files (EE-125): a file it cannot read, and a log with no decisions array, fail with CannotRun
// and exit 2, and the CLI runs that one Effect at the edge.

import { Effect } from "effect";
import { join } from "node:path";

import { CannotRun } from "../../../effect-base/src/errors.ts";
import { readJson, Files, writeJson } from "../../../effect-base/src/fs.ts";
import { handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { OWNERS, readOwners } from "./check-not-built.ts";
import { listAt, repository } from "../where.ts";

type Row = { id?: unknown };

/** What fails when the repository disagrees with a decision (decision.schema.json `enforcer`, EE-357). */
export type Enforcer =
  | { readonly kind: "check" | "test" | "gate" | "bug-path"; readonly target: string }
  | { readonly kind: "needs-judgment"; readonly breaks: string; readonly owner: string };
/** One decision as the enforcer rules read it. */
export type Decision = { readonly id: string; readonly status: string; readonly enforcer?: Enforcer };
/** What the rules know of the repository: the target files that exist, the text that runs checks, the owner ids. */
export type World = { readonly files: ReadonlySet<string>; readonly runs: string; readonly owners: ReadonlySet<string> };
/** decision-enforcers.json: the in-force decisions that name no enforcer yet. */
export type Listed = { readonly says: string; readonly missing: readonly string[] };

export const ENFORCERS = listAt("packages/daedalus/src/checks/decision-enforcers.json");
type Log = { decisions?: Row[] };

/** What one run found: the repeated ids, the files whose name is not their id, and how many entries were read. */
export type Found = { readonly dups: string[], readonly misnamed: string[], readonly files: number, readonly folder: boolean };

const read = (file: string) => readJson(file).pipe(Effect.mapError(() => new CannotRun({ message: `cannot read ${file}` })));

/** A TLC config in the `models/` folder of a view of docs/master, which is where a model sits (EE-361). */
const MODEL_CFG = /^docs\/master\/[^/]+\/models\/[^/]+\//;

/** The repeated decision ids at a path: one decision per file in a folder, else one log's decisions array. */
export const checkDecisions = Effect.fn("checkDecisions")(function* (path: string): Effect.fn.Return<Found, CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  if (yield* fs.isDirectory(path)) {
    const files = (yield* fs.list(path).pipe(Effect.orElseSucceed((): string[] => []))).filter((f) => f.endsWith(".json") && f !== "log.json" && f !== "decisions.json");
    const where = new Map<string, string[]>();
    const misnamed: string[] = [];
    for (const f of files) {
      const row = (yield* read(join(path, f))) as Row;
      const name = f.slice(0, -".json".length);
      if (typeof row?.id === "string") where.set(row.id, [...(where.get(row.id) ?? []), join(path, f)]);
      if (row?.id !== name) misnamed.push(`${join(path, f)}: its id is ${JSON.stringify(row?.id)}, not ${name}; a decision file is named <id>.json`);
    }
    const dups = [...where.entries()].filter(([, found]) => found.length > 1).map(([id, found]) => `${id} (${found.join(", ")})`);
    return { dups, misnamed, files: files.length, folder: true };
  }
  const raw = yield* read(path);
  const decisions = raw !== null && typeof raw === "object" && "decisions" in raw ? (raw as Log).decisions : undefined;
  if (!Array.isArray(decisions)) return yield* new CannotRun({ message: `${path} has no decisions array` });
  const seen = new Map<string, number>();
  for (const row of decisions) {
    if (typeof row?.id !== "string") continue;
    seen.set(row.id, (seen.get(row.id) ?? 0) + 1);
  }
  return { dups: [...seen.entries()].filter(([, n]) => n > 1).map(([id, n]) => `${id} (${n})`), misnamed: [], files: decisions.length, folder: false };
});

/** Every enforcer finding, one line each, with its rule first. Pure, so a test can break each rule on a copy. */
export function enforcerErrors(decisions: readonly Decision[], world: World, listed: Listed): string[] {
  const out: string[] = [];
  const held = new Set(listed.missing);
  for (const d of [...decisions].sort((a, b) => a.id.localeCompare(b.id))) {
    const e = d.enforcer;
    if (e === undefined) {
      if (d.status === "in-force" && !held.has(d.id)) out.push(`enforcer-missing ${d.id} is in force and names no enforcer; name the check, test, gate or bug path that fails when the repository disagrees with it, or needs-judgment with a breaking change and an owner`);
      continue;
    }
    if (e.kind === "needs-judgment") {
      if (!world.owners.has(e.owner)) out.push(`enforcer-owner ${d.id} names owner ${e.owner}, which docs/debt/README.md does not list`);
      continue;
    }
    if (e.kind === "gate" && !/^\.github\/workflows\/[^/]+\.ya?ml$/.test(e.target)) { out.push(`enforcer-gate ${d.id} names gate ${e.target}, which is not a workflow under .github/workflows/`); continue; }
    if (e.kind === "bug-path" && !(MODEL_CFG.test(e.target) && e.target.endsWith(".cfg"))) { out.push(`enforcer-model ${d.id} names bug path ${e.target}, which is not a TLC config in the models folder of a view of docs/master`); continue; }
    if (!world.files.has(e.target)) { out.push(`enforcer-absent ${d.id} names ${e.kind} ${e.target}, which is not a file in the repository`); continue; }
    if ((e.kind === "check" || e.kind === "test") && !world.runs.includes(e.target)) out.push(`enforcer-unrun ${d.id} names ${e.kind} ${e.target}, which neither test.ts nor a workflow runs, so it enforces nothing`);
  }
  const byId = new Map(decisions.map((d) => [d.id, d]));
  for (const id of listed.missing) {
    const d = byId.get(id);
    if (d === undefined || d.status !== "in-force" || d.enforcer !== undefined) {
      out.push(`enforcer-stale ${id} is listed in ${ENFORCERS} but ${d === undefined ? "is no decision" : d.status !== "in-force" ? `is ${d.status}` : "names an enforcer"}; lower the list (it only shrinks, --fix does it)`);
    }
  }
  return out;
}

/** The list lowered to the ids still missing, never raised. Pure. */
export function lowered(decisions: readonly Decision[], listed: Listed): Listed {
  const still = new Set(decisions.filter((d) => d.status === "in-force" && d.enforcer === undefined).map((d) => d.id));
  return { says: listed.says, missing: listed.missing.filter((id) => still.has(id)) };
}

/** The enforcer findings for the repository at root, and the list as --fix would write it. */
export const checkEnforcers = Effect.fn("checkEnforcers")(function* (root: string): Effect.fn.Return<{ errors: string[]; next: Listed }, CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const dir = join(root, "docs/decisions");
  const names = (yield* fs.list(dir).pipe(Effect.orElseSucceed((): string[] => []))).filter((f) => f.endsWith(".json") && f !== "log.json" && f !== "decisions.json");
  const decisions: Decision[] = [];
  for (const f of names) {
    const row = (yield* read(join(dir, f))) as { id?: unknown; status?: unknown; enforcer?: Enforcer };
    if (typeof row?.id === "string") decisions.push({ id: row.id, status: String(row.status), ...(row.enforcer ? { enforcer: row.enforcer } : {}) });
  }
  const listed = (yield* read(join(root, ENFORCERS))) as Listed;
  if (!Array.isArray(listed?.missing)) return yield* new CannotRun({ message: `${ENFORCERS} has no missing array` });
  const files = new Set<string>();
  for (const d of decisions) {
    const e = d.enforcer;
    if (e !== undefined && e.kind !== "needs-judgment" && (yield* fs.exists(join(root, e.target)))) files.add(e.target);
  }
  const workflows = (yield* fs.list(join(root, ".github/workflows")).pipe(Effect.orElseSucceed((): string[] => []))).filter((f) => /\.ya?ml$/.test(f));
  const texts = [yield* fs.readText(join(root, "test.ts")).pipe(Effect.orElseSucceed(() => ""))];
  for (const w of workflows) texts.push(yield* fs.readText(join(root, ".github/workflows", w)).pipe(Effect.orElseSucceed(() => "")));
  // A repository with no owners' page has no owners: an enforcer that names one is then a finding.
  const owners = new Set((yield* fs.exists(join(root, OWNERS))) ? yield* readOwners(root) : []);
  return { errors: enforcerErrors(decisions, { files, runs: texts.join("\n"), owners }, listed), next: lowered(decisions, listed) };
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const fix = args.includes("--fix");
  const positional = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--root");
  const repo = repository();
  const root = at >= 0 ? args[at + 1]! : repo;
  const path = positional[0] ?? join(root, "docs/decisions");
  const enforce = positional.length === 0;
  const program = Effect.gen(function* () {
    const { dups, misnamed, files, folder } = yield* checkDecisions(path);
    const ids = [...dups.map((d) => `duplicate decision id: ${d}`), ...misnamed];
    if (ids.length > 0 && handOver(ids)) return;
    if (folder) {
      if (dups.length > 0) console.error(`duplicate decision id: ${dups.join("; ")}`);
      for (const m of misnamed) console.error(m);
      if (dups.length > 0 || misnamed.length > 0) { process.exitCode = 1; return; }
    } else if (dups.length > 0) { console.error(`duplicate decision id: ${dups.join(", ")}`); process.exitCode = 1; return; }
    if (!enforce) { console.log(folder ? `ok (${files} decision files)` : "ok"); return; }
    const { errors, next } = yield* checkEnforcers(root);
    if (handOver(errors, `${files} decision files`)) return;
    if (fix) {
      yield* writeJson(join(root, ENFORCERS), next).pipe(Effect.mapError((e) => new CannotRun({ message: `cannot write ${ENFORCERS}`, cause: e })));
      const left = errors.filter((e) => !e.startsWith("enforcer-stale"));
      for (const e of left) console.error(e);
      if (left.length > 0) { process.exitCode = 1; return; }
    } else {
      for (const e of errors) console.error(e);
      if (errors.length > 0) { process.exitCode = 1; return; }
    }
    console.log(`ok (${files} decision files; ${next.missing.length} in force name no enforcer yet, listed in ${ENFORCERS})`);
  });
  await runMain(program.pipe(Effect.catchTag("CannotRun", (e) => Effect.sync(() => { console.error(e.message); process.exitCode = 2; }))));
}
