// Recorded runs: what a proof came to, on which code and when. A requirement's state is worked out from these
// (packages/daedalus/scripts/requirement-state.ts), so nobody types one.
//
// A run names the exact code it ran on as a git tree: the content of the working folder, committed or not. It also names
// the files its processes read and loaded. A later read asks git what changed between that tree and today's: a run counts
// as current while nothing it read has changed. So breaking a test makes its last pass stale at once, and putting the
// test back makes that same pass current again with no new run.
//
// Runs are appended to `<git folder>/daedalus/runs.jsonl`, which every worktree of the clone shares and no branch holds.
//
// What a run does not see: a file read by a process that is not Node (psql, git, lake). Name such a file in the proof's
// command or in the requirement's plumbing, and a change to it makes the run stale.

import { isAbsolute, join } from "node:path";
import { DateTime, Effect, Schema } from "effect";
import { CannotRun } from "../../kernel/src/ports/errors.ts";
import { Files } from "../../kernel/src/ports/fs.ts";
import { runProcess } from "../../kernel/src/ports/process.ts";
import { selects } from "../src/testing/step-reads-map.ts";

/** How a run ended. `empty` exited 0 and passed no test, so it proves nothing. */
export const Ended = Schema.Literals(["passed", "failed", "empty"]);
export type Ended = typeof Ended.Type;

/** One id a real service gave back. A proof that calls one adds it, as a line of JSON, to the file `DAEDALUS_RECEIPT_FILE` names. */
const Gave = Schema.Struct({ service: Schema.NonEmptyString, id: Schema.NonEmptyString });

export const Run = Schema.Struct({
  command: Schema.Array(Schema.String),
  /** The commit checked out when it ran. */
  commit: Schema.String,
  /** The git tree of the code it ran on, uncommitted changes included. */
  tree: Schema.String,
  at: Schema.String,
  ms: Schema.Number,
  ended: Ended,
  /** The first lines that say why it failed or proved nothing. */
  said: Schema.Array(Schema.String),
  /** The repository files its processes read and loaded, and the folders they listed. */
  files: Schema.Array(Schema.String),
  dirs: Schema.Array(Schema.String),
  /** What a real service gave back to it: an id only that service hands out, such as a sent mail's. */
  gave: Schema.optionalKey(Schema.Array(Gave)),
});
export type Run = typeof Run.Type;

/** What one command printed and how it exited. */
export interface Outcome { readonly status: number | null; readonly stdout: string; readonly stderr: string }

/** Reads how a run ended from its exit and, when it printed node:test's summary, from the tests that passed. Pure. */
export function endedOf(o: Outcome): { readonly ended: Ended; readonly said: readonly string[] } {
  const printed = `${o.stdout}\n${o.stderr}`.split("\n").map((l) => l.trim());
  const count = (what: string) => printed.flatMap((l) => { const m = l.match(new RegExp(`^(?:#|ℹ) ${what} (\\d+)$`)); return m ? [Number(m[1])] : []; });
  const passes = count("pass");
  if (o.status !== 0) {
    const why = printed.filter((l) => /^(FAIL|not ok|✖|\w*Error\b)/.test(l)).slice(0, 3);
    return { ended: "failed", said: why.length > 0 ? why : [o.status === null ? "it was killed before it ended" : `it exited ${o.status} and printed no reason`] };
  }
  if (passes.length > 0 && passes.every((n) => n === 0)) {
    const skipped = count("skipped").reduce((a, b) => a + b, 0);
    return { ended: "empty", said: [skipped > 0 ? `it skipped all ${skipped} of its tests` : "it ran no test"] };
  }
  return { ended: "passed", said: [] };
}

/** The packages every run loads: a change to them can change what any test does. */
const PACKAGES = "package-lock.json";

/** Whether a run still speaks for the code, given the paths that changed since its tree. Pure. */
export function isCurrent(run: Run, changed: readonly string[], known: (dir: string) => boolean): boolean {
  const reads = { files: new Set([...run.files, PACKAGES]), dirs: new Set(run.dirs) };
  return !changed.some((path) => selects(path, reads, known));
}

// The program: git, the log and the recorder, at the edge of this module.

const FEATURE = "runs";
const failed = (what: string) => (e: { readonly message: string }) => new CannotRun({ message: `${what}: ${e.message}`, cause: e });
const lines = (text: string): string[] => text.split("\n").filter(Boolean);

export const git = Effect.fnUntraced(function* (root: string, args: readonly string[], env: Readonly<Record<string, string>> = {}) {
  const r = yield* runProcess({ feature: FEATURE, command: "git", args, cwd: root, env });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});

/**
 * The working folder's content as a git tree, uncommitted and untracked files included. It is written through a copy of
 * the index, so nothing the person staged moves. Ignored files and `.env` files stay out.
 */
export const treeNow = Effect.fn("runs.treeNow")(function* (root: string) {
  const fs = yield* Files;
  const path = (yield* git(root, ["rev-parse", "--git-path", "index"])).trim();
  const index = isAbsolute(path) ? path : join(root, path);
  const dir = yield* fs.makeTempDirectory("daedalus-tree-").pipe(Effect.mapError(failed("the working folder's tree")));
  return yield* Effect.gen(function* () {
    const copy = join(dir, "index");
    // The copy keeps the index's own time. git compares it with each file's to catch an edit of the same size in the same second.
    const copied = yield* runProcess({ feature: FEATURE, command: "cp", args: ["-p", index, copy], cwd: root });
    if (copied.status !== 0) return yield* new CannotRun({ message: `the working folder's tree: ${copied.stderr.trim()}` });
    const env = { GIT_INDEX_FILE: copy };
    yield* git(root, ["add", "--all", "--", ".", ":(exclude,glob)**/.env*"], env);
    return (yield* git(root, ["write-tree"], env)).trim();
  }).pipe(Effect.ensuring(Effect.ignore(fs.remove(dir))));
});

/** The paths that differ between two trees, or none when git no longer holds one of them. */
export const changedBetween = Effect.fnUntraced(function* (root: string, from: string, to: string) {
  if (from === to) return [] as readonly string[];
  const out = yield* git(root, ["diff", "--name-only", "--no-renames", from, to]).pipe(Effect.option);
  return out._tag === "Some" ? lines(out.value) : undefined;
});

const logPath = Effect.fnUntraced(function* (root: string) {
  const dir = (yield* git(root, ["rev-parse", "--git-common-dir"])).trim();
  return join(isAbsolute(dir) ? dir : join(root, dir), "daedalus", "runs.jsonl");
});

const decodeRun = Schema.decodeUnknownEffect(Schema.fromJsonString(Run), { onExcessProperty: "error" });

/** Every recorded run, oldest first, and how many lines of the log could not be read (a recorder that died halfway). */
export const readRuns = Effect.fn("runs.readRuns")(function* (root: string) {
  const fs = yield* Files;
  const text = yield* fs.readText(yield* logPath(root)).pipe(Effect.catchTag("NotFound", () => Effect.succeed("")), Effect.mapError(failed("the recorded runs")));
  const all = yield* Effect.forEach(lines(text), (l) => Effect.option(decodeRun(l)));
  const runs = all.flatMap((r) => r._tag === "Some" ? [r.value] : []);
  return { runs: runs.sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0), unreadable: all.length - runs.length };
});

const TraceLine = Schema.fromJsonString(Schema.Struct({ step: Schema.String, files: Schema.Array(Schema.String), dirs: Schema.Array(Schema.String) }));
/** Longer than any proof here takes. A proof still running then has failed. */
const LIMIT = "10 minutes";
const PRELOAD = new URL("../src/testing/read-trace.ts", import.meta.url).href;

/** Runs one proof and says what it came to and what it read. Starts nothing twice and records nothing. */
const observe = Effect.fnUntraced(function* (root: string, command: readonly string[], traceFile: string) {
  const fs = yield* Files;
  const [program = "", ...args] = command;
  const at = DateTime.formatIso(yield* DateTime.now);
  const started = performance.now();
  const outcome = yield* runProcess({
    feature: FEATURE, command: program, args, cwd: root,
    env: {
      NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --import ${PRELOAD}`.trim(),
      DAEDALUS_TRACE_FILE: traceFile, DAEDALUS_TRACE_STEP: command.join(" "), DAEDALUS_TRACE_ROOT: root, DAEDALUS_TRACE_MODULES: "1",
      DAEDALUS_RECEIPT_FILE: `${traceFile}.gave`,
      // Set when this recorder itself runs inside a node:test run: the child would report to that run and print no summary.
      NODE_TEST_CONTEXT: undefined,
    },
  }).pipe(
    Effect.catchTag("CannotRun", (e) => Effect.succeed<Outcome>({ status: 127, stdout: "", stderr: `Error ${e.message}` })),
    Effect.timeoutOrElse({ duration: LIMIT, orElse: () => Effect.succeed<Outcome>({ status: 124, stdout: "", stderr: `Error it had not ended after ${LIMIT}` }) }),
  );
  const ms = Math.round(performance.now() - started);
  const text = yield* fs.readText(traceFile).pipe(Effect.orElseSucceed(() => ""));
  const traces = yield* Effect.forEach(lines(text), (l) => Schema.decodeUnknownEffect(TraceLine)(l)).pipe(Effect.mapError(failed("the read trace")));
  const given = yield* fs.readText(`${traceFile}.gave`).pipe(Effect.orElseSucceed(() => ""));
  const gave = yield* Effect.forEach(lines(given), (l) => Schema.decodeUnknownEffect(Schema.fromJsonString(Gave))(l)).pipe(Effect.mapError(failed("what a service gave back")));
  return { command, at, ms, ...(gave.length > 0 ? { gave } : {}), ...endedOf(outcome), files: traces.flatMap((t) => t.files), dirs: traces.flatMap((t) => t.dirs) };
});

/**
 * Runs each command once, some at a time, and records what each came to on today's code. A command whose own files
 * changed while it ran is not recorded, because no single version of the code gave that result; it is returned in `moved`.
 */
export const recordRuns = Effect.fn("runs.recordRuns")(function* (root: string, commands: readonly (readonly string[])[], atOnce = 4) {
  const fs = yield* Files;
  const commit = (yield* git(root, ["rev-parse", "HEAD"])).trim();
  const tree = yield* treeNow(root);
  const inTree = new Set(lines(yield* git(root, ["ls-tree", "-r", "-t", "--name-only", tree])));
  const known = (d: string) => d === "" || inTree.has(d);
  const dir = yield* fs.makeTempDirectory("daedalus-runs-").pipe(Effect.mapError(failed("the read traces")));
  const seen = yield* Effect.forEach(commands, (command, i) => observe(root, command, join(dir, `${i}.jsonl`)), { concurrency: atOnce })
    .pipe(Effect.ensuring(Effect.ignore(fs.remove(dir))));
  const all = seen.map((o): Run => ({
    ...o, commit, tree,
    files: [...new Set([...o.files, ...o.command])].filter((f) => inTree.has(f)).sort(),
    dirs: [...new Set(o.dirs)].filter(known).sort(),
  }));
  const after = yield* changedBetween(root, tree, yield* treeNow(root));
  const held = all.filter((r) => isCurrent(r, after ?? [], known));
  if (held.length > 0) {
    // Each record starts on its own line, so one a dead recorder left half written spoils only itself.
    yield* fs.append(yield* logPath(root), held.map((r) => `\n${JSON.stringify(r)}\n`).join("")).pipe(Effect.mapError(failed("the recorded runs")));
  }
  return { recorded: held, moved: all.filter((r) => !held.includes(r)).map((r) => r.command) };
});
