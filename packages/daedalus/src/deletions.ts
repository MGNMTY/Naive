// The deletions check (D11, EE-361): a five-step entry's `delete` line is a decision that some files go, and nothing
// else checks they went. It walks the entries in docs/master/five-step/ that a build record in either build folder
// cites, and git's file list, and fails on a delete line that still matches a file unless deletions.json lists it as
// pending. An entry no build cites yet is a plan, not started, so it is not read. The build that first cites an entry
// lists its undone deletions in the same change; after that the list may only shrink: each pull request that carries
// out a deletion lowers it, so the list at its skeleton commit fails this check until the files are gone.
//
//   node packages/daedalus/src/deletions.ts [--root <dir>] [--fix]
//
// --fix lowers deletions.json to the lines that still match a file; it never adds a line.

import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files, writeJson } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { describe, handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { globRegExp } from "../../naive/src/records/index.ts";
import { buildRecords } from "./builds.ts";
import { listAt } from "./where.ts";

/** The baseline beside this file. */
export const PENDING = listAt("packages/daedalus/src/deletions.json");
/** Where five-step entries live. */
export const FIVE_STEP = "docs/master/five-step";
const Cites = Schema.Struct({ five_step: Schema.String });

/** The part of a five-step entry this check reads: its id and its lines' globs and verdicts. */
export const Entry = Schema.Struct({
  id: Schema.String,
  lines: Schema.Array(Schema.Struct({ paths: Schema.String, verdict: Schema.String })),
});
export type Entry = typeof Entry.Type;

/** The baseline: by entry id, the delete globs that still match files, each carried out by a later pull request. */
export const Pending = Schema.Struct({
  says: Schema.String,
  pending: Schema.Record(Schema.String, Schema.Array(Schema.String)),
});
export type Pending = typeof Pending.Type;

/** One delete line that still matches files. */
export interface Undone {
  readonly entry: string;
  readonly paths: string;
  readonly files: readonly string[];
}

/** Every delete line of every entry that still matches a file. Pure. */
export function undone(entries: readonly Entry[], files: readonly string[]): Undone[] {
  return entries.flatMap((e) => e.lines.filter((l) => l.verdict === "delete").map((l) => {
    const re = globRegExp(l.paths);
    return { entry: e.id, paths: l.paths, files: files.filter((f) => re.test(f)) };
  })).filter((u) => u.files.length > 0);
}

/** The undone lines the list does not name, and the list's lines that are done or name no entry's delete line. Pure. */
export function compare(undone: readonly Undone[], list: Pending): string[] {
  const out: string[] = [];
  for (const u of undone) {
    if (!(list.pending[u.entry] ?? []).includes(u.paths)) out.push(`${u.entry} ${u.paths}: a delete line that still matches ${u.files.length} file(s), ${u.files[0]} first, and ${PENDING} does not list it; delete the files`);
  }
  for (const [entry, globs] of Object.entries(list.pending)) {
    for (const paths of globs) {
      if (!undone.some((u) => u.entry === entry && u.paths === paths)) out.push(`${entry} ${paths}: listed in ${PENDING} but no longer matches a file; lower the list (it only shrinks, --fix does it)`);
    }
  }
  return out.sort();
}

/** The list with every line that is no longer undone removed; never a line added. Pure. */
export function lowerList(undone: readonly Undone[], list: Pending): Pending {
  const pending: Record<string, string[]> = {};
  for (const [entry, globs] of Object.entries(list.pending).sort(([a], [b]) => a.localeCompare(b))) {
    const still = globs.filter((paths) => undone.some((u) => u.entry === entry && u.paths === paths));
    if (still.length > 0) pending[entry] = still;
  }
  return { ...list, pending };
}

/** The check at `root`: every undone delete line of an entry a build cites, and the errors against the list. */
export const checkDeletions = Effect.fn("daedalus.checkDeletions")(function* (root: string): Effect.fn.Return<{ readonly undone: readonly Undone[]; readonly list: Pending; readonly errors: readonly string[] }, CannotRun, "kernel/Files" | "kernel/Process"> {
  const git = yield* runProcess({ feature: "daedalus deletions", command: "git", args: ["ls-files", "--cached", "--others", "--exclude-standard"], cwd: root }).pipe(Effect.mapError(cannot("git ls-files")));
  if (git.status !== 0) return yield* new CannotRun({ message: `git ls-files at ${root}: ${git.stderr.trim()}` });
  const files = git.stdout.split("\n").filter(Boolean);
  const cited = new Set<string>();
  for (const r of yield* buildRecords(root)) cited.add((yield* readAs(Cites, join(root, r.path), r.path)).five_step);
  const entries: Entry[] = [];
  for (const name of yield* jsonIn(root, FIVE_STEP)) {
    const entry = yield* readAs(Entry, join(root, FIVE_STEP, name), `${FIVE_STEP}/${name}`);
    if (cited.has(entry.id)) entries.push(entry);
  }
  const list = yield* readAs(Pending, join(root, PENDING), PENDING);
  const u = undone(entries, files);
  return { undone: u, list, errors: compare(u, list) };
});

const jsonIn = Effect.fnUntraced(function* (root: string, dir: string) {
  const fs = yield* Files;
  return (yield* fs.listEntries(join(root, dir)).pipe(Effect.mapError(cannot(dir)))).filter((e) => !e.isDirectory && e.name.endsWith(".json")).map((e) => e.name).sort();
});

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

const readAs = Effect.fnUntraced(function* <A>(schema: Schema.Codec<A, unknown>, path: string, what: string) {
  const fs = yield* Files;
  const text = yield* fs.readText(path).pipe(Effect.mapError(cannot(what)));
  return yield* Schema.decodeUnknownEffect(Schema.fromJsonString(schema))(text).pipe(Effect.mapError((e) => new CannotRun({ message: `${what}: ${e.message}`, cause: e })));
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  await runMain(Effect.gen(function* () {
    const r = yield* checkDeletions(root);
    if (args.includes("--fix")) {
      yield* writeJson(join(root, PENDING), lowerList(r.undone, r.list)).pipe(Effect.mapError(cannot(PENDING)));
      console.log(`deletions: --fix lowered ${PENDING} to the lines still undone; it never adds a line`);
      return;
    }
    if (handOver(r.errors, `${r.undone.length} delete line(s) still match files, listed in ${PENDING}`)) return;
    console.log(`deletions: ${r.undone.length} delete line(s) still match files; ${r.errors.length ? "new or stale lines below" : `every one listed in ${PENDING}`}`);
    for (const e of r.errors) console.log(`  ${e}`);
    process.exitCode = r.errors.length ? 1 : 0;
  }));
}
