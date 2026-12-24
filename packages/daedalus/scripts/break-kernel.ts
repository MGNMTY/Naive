// Breaks every rule of the kernel on purpose, one at a time, and asks the kernel's own tests to notice (scenario 42).
// A break nobody notices is a rule nobody holds: it gets a test, or the code goes, or `mutants-equivalent.json` says why
// no input can tell the two apart.
//
//   node packages/daedalus/scripts/break-kernel.ts [--only <path>] [--seconds <n>]   break what was not tried yet
//     --again            try again what was not caught, after a test was added
//     --fast <ms>        ask only the tests that take less than this; what they miss is `unsettled`, and asked again without it
//     --equivalent       break what the list says no test can catch, and fail if one does
//     --state <dir>      where the results are kept, one line per mutant (/tmp/break-kernel)
//   node packages/daedalus/scripts/break-kernel.ts --report [--only <path>]          the counts by folder and what is left
//   node packages/daedalus/scripts/break-kernel.ts --check [--fix]                   the list names only mutants there are
//
// How it runs. The kernel is copied to a folder that is thrown away, and only the copy is ever broken. Each test runs once
// on the copy as it is, which gives its time and, from V8's own coverage, which characters of the kernel it reaches. A
// mutant is then asked of the tests that reach it, the cheapest first, until one fails. A test that takes far longer than
// it did is stopped: the mutant hung it, which is caught and counted apart. What no test catches is shown to tsc, and
// what tsc refuses is counted apart too, because no test holds that rule.
// Mutants: mutants.ts. Test: break-kernel-test.ts.

import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Clock, Console, Effect, Option, Queue } from "effect";
import { CannotRun } from "../../kernel/src/ports/errors.ts";
import { Files, readJson, writeJson } from "../../kernel/src/ports/fs.ts";
import { runProcess } from "../../kernel/src/ports/process.ts";
import { runMain } from "../../kernel/src/ports/run.ts";
import { mutantsOf, mutated, parses, typeProblems, type Mutant } from "./mutants.ts";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url)).replace(/\/$/, "");
const KERNEL = "packages/kernel";
export const LIST = "packages/daedalus/scripts/mutants-equivalent.json";
/** The folders in the order they are broken: what guards the model first. */
const FOLDERS = ["door", "machine", "reads", "durable", "runs", "graph", "registry", "vocabulary", "ports", "client", "projections", "local"];
/** Source that is itself a test's material, so what breaks it says nothing of a rule of the kernel. */
const MATERIAL = new Set(["ports/timeline-contract.ts", "machine/statechart-cases.ts", "machine/conformance.ts", "machine/conformance-nested.ts"].map((f) => `${KERNEL}/src/${f}`));
const PROCESSES = 2;
/** Cases that hold a limit on the wall clock. A busy machine fails them with nothing broken, so they would call a rule held that is not. */
const TIMED = "within a second|within five seconds";

type Status = "caught" | "hung" | "types" | "survived" | "unsettled" | "unreached";
interface Result { readonly id: string; readonly status: Status; readonly line: number; readonly by?: string; readonly asked: number }
type Reached = Readonly<Record<string, readonly (readonly [from: number, to: number, reached: boolean])[]>>;
interface Measured { readonly key: string; readonly ms: number; readonly reached: Reached }
interface Listed { readonly says: string; readonly equivalent: Readonly<Record<string, string>> }

/** The kernel's own tests, as `test.ts` runs them. */
export const testsIn = (runner: string): readonly string[] => [...new Set([...runner.matchAll(/"node", \["(packages\/kernel\/[^"]+\.ts)"\]/g)].map((m) => m[1]!))];

/** The files to break, folder by folder. */
export const filesToBreak = (tree: readonly string[]): readonly string[] =>
  FOLDERS.flatMap((d) => tree.filter((f) => f.startsWith(`${d}/`) && f.endsWith(".ts") && !f.endsWith("-test.ts")).map((f) => `${KERNEL}/src/${f}`)).filter((f) => !MATERIAL.has(f));

/** A JSON file this script or V8 wrote, or the list, which `--check` reads. */
const ours = <A>(path: string) => Effect.map(readJson(path), (v) => v as A);

const everyMutant = Effect.fnUntraced(function* (root: string) {
  const files = yield* Files, out: { readonly m: Mutant; readonly text: string }[] = [];
  for (const f of filesToBreak(yield* files.listTree(join(root, KERNEL, "src")))) {
    const text = yield* files.readText(join(root, f));
    for (const m of mutantsOf(f, text)) out.push({ m, text });
  }
  return out;
});

/** The lines of the list that name no mutant there is: the code they spoke of has changed. */
export const stale = Effect.fnUntraced(function* (root: string) {
  const ids = new Set((yield* everyMutant(root)).map(({ m }) => m.id));
  return Object.keys((yield* ours<Listed>(join(root, LIST))).equivalent).filter((id) => !ids.has(id));
});

/** A copy of what the kernel's tests read, which nothing reads back. The packages it installs are linked, never written. */
const copied = Effect.fnUntraced(function* () {
  const files = yield* Files, at = yield* Effect.acquireRelease(files.makeTempDirectory("break-kernel-"), (dir) => files.remove(dir).pipe(Effect.ignore));
  yield* files.makeDirectory(join(at, "packages"));
  for (const [command, ...args] of [["cp", "-al", "node_modules", at], ["cp", "-a", KERNEL, join(at, "packages")], ["cp", "-a", "package.json", "tsconfig.json", "tsconfig.strict.json", at], ["ln", "-s", join(ROOT, "docs"), join(ROOT, "tools"), at]]) {
    const r = yield* runProcess({ feature: "break-kernel", command: command!, args, cwd: ROOT });
    if (r.status !== 0) return yield* new CannotRun({ message: `the kernel could not be copied: ${r.stderr}` });
  }
  return at;
});

interface V8 { readonly result: readonly { readonly url: string; readonly functions: readonly { readonly ranges: readonly { readonly startOffset: number; readonly endOffset: number; readonly count: number }[] }[] }[] }
/** Whether a run arrived at one character: the narrowest range V8 counted around it says so. */
const arrived = (ranges: Reached[string], at: number): boolean => {
  let width = Infinity, yes = false;
  for (const [from, to, reached] of ranges) if (from <= at && at < to && (to - from < width || (to - from === width && reached))) { width = to - from; yes = reached; }
  return yes;
};
export const reaches = (reached: Reached, m: Mutant): boolean => { for (const [k, r] of Object.entries(reached)) if (k.startsWith(`${m.file}#`) && arrived(r, m.reach)) return true; return false; };

const run = (at: string, test: string, env?: Record<string, string>) => runProcess({ feature: "break-kernel", command: process.execPath, args: [`--test-skip-pattern=${TIMED}`, test], cwd: at, stdout: "ignore", stderr: "ignore", ...(env ? { env } : {}) });

/** Each test's time and what it reaches, measured on the copy before anything is broken, and kept while neither changes. */
const measure = Effect.fnUntraced(function* (at: string, state: string, tests: readonly string[]) {
  const files = yield* Files, out = new Map<string, Measured>(), digest = (t: string) => createHash("sha256").update(t).digest("hex");
  let shared = "";
  for (const f of yield* files.listTree(join(at, KERNEL))) if (f.endsWith(".ts") && !tests.includes(`${KERNEL}/${f}`)) shared += yield* files.readText(join(at, KERNEL, f));
  for (const [i, test] of tests.entries()) {
    const kept = join(state, "measured", `${test.replaceAll("/", "_")}.json`), key = digest(shared + (yield* files.readText(join(at, test))));
    const before = (yield* files.exists(kept)) ? yield* ours<Measured>(kept) : null;
    if (before?.key === key) { out.set(test, before); continue; }
    const to = join(at, `coverage-${i}`), from = yield* Clock.currentTimeMillis;
    const { status } = yield* run(at, test, { NODE_V8_COVERAGE: to });
    if (status !== 0) return yield* new CannotRun({ message: `${test} fails before anything is broken` });
    const ms = (yield* Clock.currentTimeMillis) - from, reached: Record<string, [number, number, boolean][]> = {};
    for (const f of yield* files.list(to)) for (const { url, functions } of (yield* ours<V8>(join(to, f))).result) {
      const file = url.slice(url.indexOf(at) + at.length + 1);
      if (!url.includes(`${at}/${KERNEL}/src/`) || file.endsWith("-test.ts")) continue;
      reached[`${file}#${f}`] = functions.flatMap((x) => x.ranges.map((r): [number, number, boolean] => [r.startOffset, r.endOffset, r.count > 0]));
    }
    yield* files.remove(to);
    const m = { key, ms, reached };
    yield* writeJson(kept, m);
    out.set(test, m);
  }
  return out;
});

const resultsIn = Effect.fnUntraced(function* (state: string) {
  const files = yield* Files, at = join(state, "results.jsonl"), out = new Map<string, Result>();
  if (yield* files.exists(at)) for (const l of (yield* files.readText(at)).split("\n")) if (l) { const r = JSON.parse(l) as Result; out.set(r.id, r); }
  return out;
});

const LEFT: ReadonlySet<Status> = new Set(["survived", "unsettled", "unreached", "types"]);
interface Asked { readonly only: string; readonly seconds: number; readonly again: boolean; readonly fast: number; readonly equivalent: boolean; readonly state: string }

const breakAll = Effect.fn("break-kernel")(function* (o: Asked) {
  const files = yield* Files, tests = testsIn(yield* files.readText(join(ROOT, "test.ts"))), done = yield* resultsIn(o.state);
  const listed = (yield* ours<Listed>(join(ROOT, LIST))).equivalent, all = yield* everyMutant(ROOT);
  const todo = all.filter(({ m }) => {
    if (!m.file.startsWith(`${KERNEL}/src/${o.only}`) || Object.hasOwn(listed, m.id) !== o.equivalent) return false;
    const r = done.get(m.id);
    return !r || (o.again ? LEFT.has(r.status) : r.status === "unsettled" && o.fast === Infinity);
  });
  const copies = yield* Queue.unbounded<string>();
  const first = yield* copied(), at = yield* measure(first, o.state, tests), last = new Map<string, string>();
  yield* Queue.offer(copies, first);
  for (let i = 1; i < PROCESSES; i++) yield* Queue.offer(copies, yield* copied());
  let ask: ReturnType<typeof typeProblems> | undefined;
  const until = (yield* Clock.currentTimeMillis) + o.seconds * 1000;
  let tried = 0;

  const settle = Effect.fnUntraced(function* (copy: string, m: Mutant, text: string) {
    const broken = mutated(text, m);
    if (!parses(m.file, broken)) return yield* new CannotRun({ message: `not TypeScript once broken: ${m.id}` });
    const reaching = tests.filter((t) => reaches(at.get(t)!.reached, m)).sort((a, b) => Number(last.get(m.file) === b) - Number(last.get(m.file) === a) || at.get(a)!.ms - at.get(b)!.ms);
    const asked = reaching.filter((t) => at.get(t)!.ms < o.fast), seen = { id: m.id, line: m.line, asked: asked.length };
    if (!reaching.length) return { ...seen, status: "unreached" } satisfies Result;
    yield* files.writeText(join(copy, m.file), broken);
    for (const t of asked) {
      const r = yield* run(copy, t).pipe(Effect.timeoutOption(Math.max(20_000, at.get(t)!.ms * 6)));
      if (Option.isSome(r) && r.value.status === 0) continue;
      last.set(m.file, t);
      return { ...seen, status: Option.isSome(r) ? "caught" : "hung", by: t } satisfies Result;
    }
    ask ??= typeProblems(ROOT, [...new Set(all.map((x) => x.m.file))]);
    const [problem] = ask(m.file, broken);
    if (problem !== undefined) return { ...seen, status: "types", by: problem } satisfies Result;
    return { ...seen, status: asked.length < reaching.length ? "unsettled" : "survived" } satisfies Result;
  });

  yield* Effect.forEach(todo, ({ m, text }) => Effect.gen(function* () {
    if ((yield* Clock.currentTimeMillis) > until) return;
    const copy = yield* Queue.take(copies);
    const r: Result = yield* settle(copy, m, text).pipe(Effect.ensuring(files.writeText(join(copy, m.file), text).pipe(Effect.ignore)));
    yield* Queue.offer(copies, copy);
    yield* files.append(join(o.state, "results.jsonl"), `${JSON.stringify(r)}\n`);
    tried++;
    if (o.equivalent && (r.status === "caught" || r.status === "hung")) return yield* new CannotRun({ message: `${r.by} catches what the list calls equivalent: ${m.id}` });
  }), { concurrency: PROCESSES, discard: true });
  yield* Console.log(`${tried} tried, ${todo.length - tried} left`);
}, Effect.scoped);

const report = Effect.fnUntraced(function* (o: Asked) {
  const done = yield* resultsIn(o.state), listed = (yield* ours<Listed>(join(ROOT, LIST))).equivalent, counts = new Map<string, Map<string, number>>();
  for (const { m } of yield* everyMutant(ROOT)) {
    if (!m.file.startsWith(`${KERNEL}/src/${o.only}`)) continue;
    const folder = m.file.split("/")[3]!, status = Object.hasOwn(listed, m.id) ? "equivalent" : done.get(m.id)?.status ?? "not tried", row = counts.get(folder) ?? new Map<string, number>();
    counts.set(folder, row.set(status, (row.get(status) ?? 0) + 1));
    if (LEFT.has(status as Status)) yield* Console.log(`${status}  ${m.line}  ${m.id}${status === "types" ? `  (${done.get(m.id)?.by})` : ""}`);
  }
  for (const [folder, row] of counts) yield* Console.log(`${folder}: ${[...row].map(([s, n]) => `${n} ${s}`).join(", ")}`);
});

const check = Effect.fnUntraced(function* (fix: boolean) {
  const gone = yield* stale(ROOT), at = join(ROOT, LIST);
  if (fix && gone.length) { const l = yield* ours<Listed>(at); yield* writeJson(at, { ...l, equivalent: Object.fromEntries(Object.entries(l.equivalent).filter(([id]) => !gone.includes(id))) }); }
  else if (gone.length) return yield* new CannotRun({ message: `${LIST} names mutants there are none of; run with --fix:\n${gone.join("\n")}` });
  yield* Console.log(gone.length ? `${gone.length} lines taken out of ${LIST}` : `every line of ${LIST} names a mutant there is`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const has = (flag: string) => process.argv.includes(flag), value = (flag: string, or: string) => (has(flag) ? process.argv[process.argv.indexOf(flag) + 1] ?? or : or);
  const asked: Asked = { only: value("--only", ""), seconds: Number(value("--seconds", "Infinity")), again: has("--again"), fast: Number(value("--fast", "Infinity")), equivalent: has("--equivalent"), state: value("--state", "/tmp/break-kernel") };
  await runMain(has("--check") ? check(has("--fix")) : has("--report") ? report(asked) : breakAll(asked));
}
