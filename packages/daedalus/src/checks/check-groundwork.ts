// Refuses a design whose groundwork is missing: a finish line that fails today, every layer it reaches, the earlier
// decisions, and a recorded run as the person it is for. A design with no running code is refused too.
//
//   node packages/daedalus/src/checks/check-groundwork.ts                       every design under packages/, and every view
//   node packages/daedalus/src/checks/check-groundwork.ts <file.design.ts>      one design
//   node packages/daedalus/src/checks/check-groundwork.ts <file.design.ts> --before
//       looks back, once, when the design starts: runs its finish line, looks up the earlier decisions its words are
//       near, and writes <name>.before.json beside it. Changed words need a new look; a finish line that failed stays as it was.
//
// A view whose README links no *.design.ts module has no running code. groundwork.json lists the views that had none when
// this check was built, by name, and may only shrink. Exit 1: something is missing. 2: it could not be read.
//
// What it does not prove: that an answer is right, that a decision outside the fifteen nearest was not missed, that a
// recording was not edited by hand, or that a run's steps are the ones a real person takes. The verifier reads those.
import { createHash } from "node:crypto";
import { dirname, join, normalize, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Clock, Console, Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files, readJson, writeJson } from "../../../effect-base/src/fs.ts";
import { Process } from "../../../effect-base/src/process.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { readViews, root } from "./check-design-docs-baseline.ts";
import { readAllPartitionViews } from "./check-view-sections.ts";
import { Layer, readDesign, type Design as DesignType } from "../standard/shape.ts";
import { nearest, type Decided } from "../groundwork/decisions-before.ts";
import { Before, lacks, statementsIn, type Finding, type Neighbour, type World } from "../groundwork/groundwork.ts";
import { loadUse } from "../groundwork/run-use.ts";
import { Recording } from "../groundwork/use.ts";
import { FINDINGS_FLAG } from "../../../effect-base/src/findings.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { listAt } from "../where.ts";

export const BASELINE = listAt("packages/daedalus/src/checks/groundwork.json");
const LAYER_PATHS = listAt("packages/daedalus/src/checks/layer-paths.json");
const SKIP = new Set(["node_modules", "dist", ".git"]);
const CODE = /\.(ts|mjs)$/, TEST = /-(test|for-tests)\.(ts|mjs)$|\/tests\//;
const Decision = Schema.Struct({ id: Schema.String, decision: Schema.String, status: Schema.String, supersedes: Schema.optionalKey(Schema.Array(Schema.String)) });

const cannot = (what: string) => (e: unknown) => new CannotRun({ message: `${what}: ${e instanceof Error ? e.message : String(e)}`, cause: e });
const read = <A, I>(schema: Schema.Codec<A, I>, path: string) => readJson(path).pipe(Effect.mapError((e) => new CannotRun({ message: describe(e), cause: e })), Effect.flatMap((v) => Schema.decodeUnknownEffect(schema)(v).pipe(Effect.mapError(cannot(path)))));
export const beforeOf = (file: string): string => file.replace(/\.design\.ts$/, ".before.json");
const hashOf = (said: readonly string[]): string => createHash("sha256").update(said.join("\n")).digest("hex").slice(0, 16);

/** Every file under packages/, by its path from the root. */
const tree = Effect.fnUntraced(function* () {
  const fs = yield* Files, out: string[] = [], todo = ["packages"];
  for (let dir = todo.pop(); dir !== undefined; dir = todo.pop())
    for (const e of yield* fs.listEntries(join(root, dir))) {
      if (e.isDirectory) { if (!SKIP.has(e.name)) todo.push(`${dir}/${e.name}`); } else out.push(`${dir}/${e.name}`);
    }
  return out.sort();
});

/** Every decision there is. */
export const decisions = Effect.fnUntraced(function* () {
  const fs = yield* Files, dir = join(root, "docs/decisions");
  return yield* Effect.forEach((yield* fs.list(dir)).filter((f) => /^EE-\d+\.json$/.test(f)), (f) => read(Decision, join(dir, f)), { concurrency: 16 });
});

/** The layer a path belongs to, by the longest path that holds it. Pure. */
export const layerOf = (path: string, layers: Readonly<Record<string, Layer>>): Layer | null => {
  const at = Object.keys(layers).filter((p) => path === p || (p.endsWith("/") && path.startsWith(p))).toSorted((a, b) => b.length - a.length)[0];
  return at === undefined ? null : layers[at]!;
};

/** The files a text imports, by path from the root. A type-only import counts: it is still a thing the design stands on. Pure. */
export const importsOf = (path: string, text: string): string[] =>
  [...text.matchAll(/(?:from|import)\s*\(?\s*"(\.[^"]+)"/g)].map((m) => normalize(join(dirname(path), m[1]!)));

const neighbours = Effect.fnUntraced(function* (d: DesignType, all: readonly string[]) {
  const fs = yield* Files, own = new Set(Object.values(d.plumbing).map((p) => p.file));
  const { layers } = yield* read(Schema.Struct({ says: Schema.String, layers: Schema.Record(Schema.String, Layer) }), join(root, LAYER_PATHS));
  const found: Neighbour[] = [];
  yield* Effect.forEach(all.filter((f) => CODE.test(f) && !TEST.test(f) && !/\.(design|use|groundwork)\.ts$/.test(f)), (file) => fs.readText(join(root, file)).pipe(
    Effect.mapError(cannot(file)),
    Effect.map((text) => {
      for (const to of importsOf(file, text)) for (const [near, of] of [[to, file], [file, to]] as const) {
        const layer = own.has(of) && !own.has(near) ? layerOf(near, layers) : null;
        if (layer) found.push({ file: near, of, layer });
      }
    })), { concurrency: 32, discard: true });
  return found.toSorted((a, b) => a.file.localeCompare(b.file));
});

/** Loads the design a file exports. */
export const loadDesign = Effect.fn("loadDesign")(function* (file: string) {
  const loaded: unknown = yield* Effect.tryPromise({ try: () => import(pathToFileURL(resolve(file)).href) as Promise<unknown>, catch: cannot(file) });
  const design = typeof loaded === "object" && loaded !== null && "design" in loaded ? loaded.design : undefined;
  return yield* readDesign(design).pipe(Effect.mapError(cannot(`${file} exports no design of the shape in packages/daedalus/src/standard/shape.ts`)));
});

/** What one design's groundwork lacks. */
export const checkDesign = Effect.fn("checkDesign")(function* (file: string) {
  const fs = yield* Files, d = yield* loadDesign(file), all = yield* tree(), at = beforeOf(resolve(file)), known = yield* decisions();
  const recordings: [string, NonNullable<ReturnType<World["recordings"]["get"]>> | null][] = [];
  for (const u of d.groundwork.usedAs) {
    const path = resolve(root, u.recording);
    const recording = yield* read(Recording, path).pipe(Effect.orElseSucceed(() => null));
    const played = u.command.find((w) => w.endsWith(".use.ts"));
    const steps = played && (yield* fs.exists(resolve(root, played))) ? (yield* loadUse(resolve(root, played))).steps.map((s) => s.says) : null;
    recordings.push([u.recording, recording && { recording, steps }]);
  }
  const world: World = {
    before: (yield* fs.exists(at)) ? yield* read(Before, at) : null,
    words: hashOf(statementsIn(d)), files: new Set(all), neighbours: yield* neighbours(d, all), recordings: new Map(recordings),
    decisions: new Map(known.map((x) => [x.id, { inForce: x.status === "in-force", supersedes: x.supersedes ?? [] }])),
  };
  // The roadmap reads the recordings beside a design by their name, and nothing else of the design (usesAt in roadmap-state.ts).
  const unread = d.groundwork.usedAs.map((u) => u.recording).filter((r) => dirname(resolve(root, r)) !== dirname(resolve(file)) || !r.endsWith(".recording.json"));
  return [...lacks(d, world), ...unread.map((r): Finding => ({ rule: "used as a person", message: `${r} has to be beside its design and end in .recording.json, or the roadmap does not read it` }))];
});

/** Looks back once: the finish line as it stands now, and the decisions the design's words are near, of those in force or those given. */
export const lookBack = Effect.fn("lookBack")(function* (file: string, inForce?: readonly Decided[]) {
  const fs = yield* Files, p = yield* Process, d = yield* loadDesign(file), at = beforeOf(resolve(file));
  const last = (yield* fs.exists(at)) ? yield* read(Before, at) : null;
  const done = yield* Effect.forEach(d.groundwork.done, Effect.fnUntraced(function* (command) {
    const then = last?.done.find((x) => x.command.join(" ") === command.join(" ") && x.exit !== 0);
    if (then) return then;
    const r = yield* p.run({ feature: "finish line", command: command[0], args: command.slice(1), cwd: root }).pipe(Effect.orElseSucceed(() => ({ status: 127, stdout: "", stderr: `${command[0]} did not start` })));
    return { command, exit: r.status, said: `${r.stdout}\n${r.stderr}`.trim().split("\n").slice(-12).join("\n") };
  }));
  const said = statementsIn(d), near = nearest(said, inForce ?? (yield* decisions()).filter((x) => x.status === "in-force"));
  const commit = (yield* p.run({ feature: "finish line", command: "git", args: ["-C", root, "rev-parse", "HEAD"] })).stdout.trim();
  const before: Before = { commit, at: new Date(yield* Clock.currentTimeMillis).toISOString(), words: hashOf(said), done, decisions: near.map(({ id, decision }) => ({ id, decision })) };
  yield* writeJson(at, before);
  return before;
});

/** The design modules a view's README links, by path from the root. Pure. */
export const designsIn = (folder: string, text: string): string[] => [...new Set([...text.matchAll(/\]\(([^)#\s]+\.design\.ts)/g)].map((m) => normalize(join(folder, m[1]!))))];

const every = Effect.fnUntraced(function* () {
  const all = yield* tree(), files = all.filter((f) => f.endsWith(".design.ts")), have = new Set(files);
  const views = [...yield* readViews(), ...yield* readAllPartitionViews()], listed = (yield* read(Schema.Struct({ says: Schema.String, views: Schema.Array(Schema.String) }), join(root, BASELINE))).views;
  const bare = new Set(views.filter((v) => !designsIn(dirname(v.file), v.text).some((f) => have.has(f))).map((v) => v.id));
  return {
    files, listed: listed.length,
    views: [...[...bare].filter((v) => !listed.includes(v)).map((v) => `${v}: no running code: its README links no *.design.ts module`),
      ...listed.filter((v) => !bare.has(v)).map((v) => `${v}: listed in ${BASELINE} and it links a design now, or is gone; take its line out (the list only shrinks)`)],
  };
});

const printed = (file: string, found: readonly Finding[]): string[] => [`${file}: ${found.length === 0 ? "its groundwork is there" : `REFUSED, ${found.length} thing${found.length === 1 ? " is" : "s are"} missing`}`, ...found.map((f) => `  ${f.rule}: ${f.message}`)];

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const args = process.argv.slice(2), file = args.find((a) => !a.startsWith("--")), back = args.includes("--before");
    if (args.some((a) => a.startsWith("--") && a !== "--before" && a !== FINDINGS_FLAG) || (back && !file) || (file && !file.endsWith(".design.ts")))
      return yield* new CannotRun({ message: "usage: node packages/daedalus/src/checks/check-groundwork.ts [<file.design.ts> [--before]]" });
    if (back) {
      const b = yield* lookBack(file!);
      for (const x of b.done) yield* Console.log(`finish line: \`${x.command.join(" ")}\` exits ${x.exit ?? "on a signal"} today`);
      for (const x of b.decisions) yield* Console.log(`answer ${x.id}: ${x.decision.slice(0, 200)}`);
      return;
    }
    const e = file ? { files: [relative(root, resolve(file))], listed: 0, views: [] } : yield* every();
    if (process.argv.includes(FINDINGS_FLAG)) {
      const each = yield* Effect.forEach(e.files, (f) => Effect.map(checkDesign(join(root, f)), (found) => found.map((x) => ({ message: `${x.rule}: ${x.message}`, file: f }))));
      handOver([...each.flat(), ...e.views.map((message) => ({ message }))], `${e.files.length} designs`);
      return;
    }
    let missing = e.views.length;
    for (const f of e.files) { const found = yield* checkDesign(join(root, f)); missing += found.length; for (const l of printed(f, found)) yield* Console.log(l); }
    for (const v of e.views) yield* Console.log(v);
    if (!file) yield* Console.log(`groundwork: ${e.files.length} design${e.files.length === 1 ? "" : "s"}, ${e.listed} views listed with no running code yet, ${missing} finding(s)`);
    if (missing > 0) process.exitCode = 1;
  }));
}
