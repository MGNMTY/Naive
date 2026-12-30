// Step reads (EE-504): what each step of `node test.ts` reads, derived by running it, so that the quick check selects
// a step by what it really reads and a local pass means what CI's pass means.
//
//   node packages/daedalus/src/testing/step-reads.ts --fold <trace>... --out <file>   fold read traces into a map
//   node packages/daedalus/src/testing/step-reads.ts --publish <map>                  push the map to the ref
//   node packages/daedalus/src/testing/step-reads.ts --fetch                          fetch the ref, print its step count
//
// A trace is the JSON lines read-trace.ts writes, one per Node process a step started ({step, files, dirs}); `node
// test.ts --trace-reads <file>` writes one. CI traces the suite it runs on main, every four hours (EE-759), folds the eight shards' traces and
// publishes the map as `refs/daedalus/step-reads`, a commit with no parent holding step-reads.json, so the map is
// never committed to a branch and no pull request conflicts on it. The quick check fetches that ref.
//
// A map lists each path once and each step's reads as indexes into that list: `files`, the tracked files it read, and
// `dirs`, the tracked folders it listed. A change selects a step when the step read that file, listed its folder, or
// listed the folder right above a new folder the change adds (a listing would now find it).
//
// What it does not prove: that a step reads nothing outside Node (git, lake, java), and that one run took every
// branch of a step's code. The quick check's naming rule still runs beside the map, and the map is as old as main's
// last traced run.
import { Effect, Schema } from "effect";
import { CannotRun, Refused } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { Process } from "../../../effect-base/src/process.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { FILE, folderOf, REF, type ReadsMap } from "./step-reads-map.ts";

export { FILE, readsOf, REF, selects, type ReadsMap, type StepReads } from "./step-reads-map.ts";

const TraceLine = Schema.Struct({ step: Schema.String, files: Schema.Array(Schema.String), dirs: Schema.Array(Schema.String) });
export type TraceLine = typeof TraceLine.Type;
const StepEntry = Schema.Struct({ files: Schema.Array(Schema.Number), dirs: Schema.Array(Schema.Number) });
const ReadsMapSchema = Schema.Struct({ sha: Schema.String, paths: Schema.Array(Schema.String), steps: Schema.Record(Schema.String, StepEntry) });

/** Fold trace lines into a map. Only tracked files and folders count, so scratch a test makes and removes leaves nothing. */
export const fold = (lines: readonly TraceLine[], trackedFiles: ReadonlySet<string>, trackedDirs: ReadonlySet<string>, sha: string): ReadsMap => {
  const by = new Map<string, { files: Set<string>; dirs: Set<string> }>();
  for (const line of lines) {
    const e = by.get(line.step) ?? { files: new Set<string>(), dirs: new Set<string>() };
    by.set(line.step, e);
    for (const f of line.files) if (trackedFiles.has(f)) e.files.add(f);
    for (const d of line.dirs) if (trackedDirs.has(d)) e.dirs.add(d);
  }
  const paths = [...new Set([...by.values()].flatMap((e) => [...e.files, ...e.dirs]))].sort();
  const index = new Map(paths.map((p, i) => [p, i]));
  const at = (s: ReadonlySet<string>) => [...s].sort().map((p) => index.get(p) ?? -1);
  const steps: Record<string, { files: number[]; dirs: number[] }> = {};
  for (const [step, e] of [...by].sort(([a], [b]) => a.localeCompare(b))) steps[step] = { files: at(e.files), dirs: at(e.dirs) };
  return { sha, paths, steps };
};

const fail = (message: string) => (e: { message: string }) => new CannotRun({ message: `${message}: ${e.message}` });

const git = Effect.fnUntraced(function* (root: string, args: readonly string[], input?: string) {
  const r = yield* (yield* Process).run({ feature: "step-reads", command: "git", args, cwd: root, ...(input === undefined ? {} : { input }) });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});

const tracked = Effect.fnUntraced(function* (root: string) {
  const files = new Set((yield* git(root, ["ls-files"])).split("\n").filter(Boolean));
  const dirs = new Set<string>([""]);
  for (const f of files) for (let d = folderOf(f); d !== "" && !dirs.has(d); d = folderOf(d)) dirs.add(d);
  return { files, dirs };
});

const readTrace = Effect.fnUntraced(function* (path: string) {
  const text = yield* (yield* Files).readText(path).pipe(Effect.mapError(fail(path)));
  const lines: TraceLine[] = [];
  for (const raw of text.split("\n").filter(Boolean)) lines.push(yield* Schema.decodeUnknownEffect(Schema.fromJsonString(TraceLine))(raw).pipe(Effect.mapError(fail(`${path} holds a line that is not a trace line`))));
  return lines;
});

const decodeMap = (text: string) => Schema.decodeUnknownEffect(Schema.fromJsonString(ReadsMapSchema))(text).pipe(Effect.mapError(fail(`${REF} holds no step reads map`)));

/** The published map from `remote`, or None when the remote has none or cannot be reached, so a caller falls back to names. */
export const fetchMap = Effect.fnUntraced(function* (root: string, remote = "origin") {
  const local = `refs/remotes/${remote}/daedalus/step-reads`;
  yield* git(root, ["fetch", "--quiet", "--no-tags", "--force", remote, `${REF}:${local}`]).pipe(Effect.ignore);
  const text = yield* git(root, ["show", `${local}:${FILE}`]).pipe(Effect.option);
  if (text._tag === "None") return text;
  return yield* decodeMap(text.value).pipe(Effect.option);
});

/** Whether the map's commit of main has a folder (false for every folder when git cannot say, which selects more). */
export const knownAt = Effect.fnUntraced(function* (root: string, sha: string) {
  const out = yield* git(root, ["ls-tree", "-r", "-d", "--name-only", sha]).pipe(Effect.option);
  const dirs = new Set(out._tag === "Some" ? out.value.split("\n").filter(Boolean) : []);
  return (dir: string) => dirs.has(dir);
});

if (import.meta.url === startedAs()) {
  const root = new URL("../../../..", import.meta.url).pathname.replace(/\/$/, "");
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  await runMain(Effect.gen(function* () {
    const fs = yield* Files;
    if (args[0] === "--fold") {
      const outAt = args.indexOf("--out");
      const out = arg("--out");
      const traces = args.slice(1, outAt > 0 ? outAt : undefined);
      if (out === undefined || traces.length === 0) return yield* new Refused({ rule: "usage", message: "--fold <trace>... --out <file>" });
      const lines: TraceLine[] = [];
      for (const t of traces) lines.push(...yield* readTrace(t));
      const { files, dirs } = yield* tracked(root);
      const map = fold(lines, files, dirs, (yield* git(root, ["rev-parse", "HEAD"])).trim());
      yield* fs.writeText(out, `${JSON.stringify(map)}\n`).pipe(Effect.mapError(fail(out)));
      console.log(`step reads: ${Object.keys(map.steps).length} steps, ${map.paths.length} paths, written to ${out}`);
      return;
    }
    const publish = arg("--publish");
    if (publish !== undefined) {
      const text = yield* fs.readText(publish).pipe(Effect.mapError(fail(publish)));
      const map = yield* decodeMap(text);
      const blob = (yield* git(root, ["hash-object", "-w", "--stdin"], text)).trim();
      const tree = (yield* git(root, ["mktree"], `100644 blob ${blob}\t${FILE}\n`)).trim();
      const commit = (yield* git(root, ["commit-tree", tree, "-m", `step reads at ${map.sha}`])).trim();
      yield* git(root, ["push", "--force", "origin", `${commit}:${REF}`]);
      console.log(`step reads: published ${Object.keys(map.steps).length} steps at ${map.sha} to ${REF}`);
      return;
    }
    if (args.includes("--fetch")) {
      const map = yield* fetchMap(root);
      if (map._tag === "None") return yield* new CannotRun({ message: `no step reads map at ${REF} on origin` });
      console.log(`step reads: ${Object.keys(map.value.steps).length} steps traced at ${map.value.sha}`);
      return;
    }
    return yield* new Refused({ rule: "usage", message: "give --fold <trace>... --out <file>, --publish <map> or --fetch" });
  }));
}
