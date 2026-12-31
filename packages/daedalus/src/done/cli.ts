#!/usr/bin/env node
// Says whether each of the eleven items is really done, from runs and never from a status somebody wrote.
//
//   node packages/daedalus/src/done/cli.ts            a summary to give a person, each item with its evidence, every check of the rule registry run on
//                                                     this repository, and the tests and checks nothing runs. Exits 1
//                                                     while anything is open
//   node packages/daedalus/src/done/cli.ts --item 6   one item alone, with every run
//   node packages/daedalus/src/done/cli.ts --check    what CI holds: exits 1 when an item that was done is not any more,
//                                                     when open.json lists what is finished, or when a new test or check
//                                                     is run by nothing
//   node packages/daedalus/src/done/cli.ts --fix      take what is finished off open.json; it never adds a line
//
// The items and what proves them are in items.ts. What this does not prove: that a proof asks enough. A command written to
// print the right words after each listed change would pass, so a new way to look done is answered with a new change there.
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files, readJson, writeJson } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { dispatchRule } from "../rules/dispatch.ts";
import { RULES } from "../rules/registry.ts";
import { loadCorpus } from "../testing/runner.ts";
import { ITEMS } from "./items.ts";
import { proveAll, type Standing } from "./prove.ts";
import { unrun, type Unrun } from "./unrun.ts";
import { mainRef } from "../../../effect-base/src/main-ref.ts";
import { listAt, repository } from "../where.ts";

export const LIST = listAt("packages/daedalus/src/done/open.json");
export const Listed = Schema.Struct({ says: Schema.String, items: Schema.Array(Schema.Number), unrun: Schema.Array(Schema.String) });
export type Listed = typeof Listed.Type;

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

const readListed = (raw: unknown) => Schema.decodeUnknownEffect(Listed)(raw).pipe(Effect.mapError((e) => new CannotRun({ message: `${LIST} does not read: ${e.message}` })));

/** What differs from the list, in words. An item only a thread's machine can prove is not CI's to hold. Pure. */
export function compare(standings: readonly Standing[], idle: readonly Unrun[], listed: Listed): string[] {
  const held = standings.filter((s) => s.item.where === "checkout");
  const names = new Set(idle.map((u) => u.file));
  return [
    ...held.filter((s) => !s.done && !listed.items.includes(s.item.id)).map((s) => `item ${s.item.id} (${s.item.raised}) is not done and is not listed as open`),
    ...held.filter((s) => s.done && listed.items.includes(s.item.id)).map((s) => `item ${s.item.id} (${s.item.raised}) is done, so its line goes: run --fix`),
    ...listed.items.filter((id) => !held.some((s) => s.item.id === id)).map((id) => `${id} is no item this can hold, so its line goes: run --fix`),
    ...idle.filter((u) => !listed.unrun.includes(u.file)).map((u) => `${u.file}: ${u.why}`),
    ...listed.unrun.filter((f) => !names.has(f)).map((f) => `${f} runs now or is gone, so its line goes: run --fix`),
  ];
}

/** The list less what is finished. It never gains a line. Pure. */
export function lowerList(standings: readonly Standing[], idle: readonly Unrun[], listed: Listed): Listed {
  const open = new Set(standings.filter((s) => s.item.where === "checkout" && !s.done).map((s) => s.item.id));
  const names = new Set(idle.map((u) => u.file));
  return { ...listed, items: listed.items.filter((id) => open.has(id)), unrun: listed.unrun.filter((f) => names.has(f)) };
}

type Step = readonly [string, string, readonly string[]];
/** The steps of the checkout's own test.ts. Loaded when asked for, because this folder ships in the package and test.ts does not. */
const stepsOf = (root: string) => Effect.tryPromise({
  try: (): Promise<{ readonly steps: readonly Step[]; readonly cheap: readonly Step[] }> => import(pathToFileURL(join(root, "test.ts")).href),
  catch: (e) => new CannotRun({ message: `cannot load ${root}/test.ts: ${String(e)}` }),
}).pipe(Effect.map(({ steps, cheap }) => [...cheap, ...steps]));

/** The tests and checks of the checkout at `root` that nothing runs. */
const readUnrun = Effect.fnUntraced(function* (root: string) {
  const fs = yield* Files;
  const git = yield* runProcess({ feature: "done", command: "git", args: ["ls-files", "--cached", "--others", "--exclude-standard"], cwd: root }).pipe(Effect.mapError(cannot("cannot list the files")));
  if (git.status !== 0) return yield* new CannotRun({ message: `git ls-files at ${root}: ${git.stderr.trim()}` });
  const paths = [...new Set(git.stdout.split("\n"))].filter((p) => !p.startsWith("tools/repos/"));
  const read = Effect.fnUntraced(function* (wanted: readonly string[]) {
    const there = yield* Effect.filter(wanted, (p) => fs.exists(join(root, p)), { concurrency: 32 });
    return new Map(yield* Effect.forEach(there, (p) => fs.readText(join(root, p)).pipe(Effect.mapError(cannot(p)), Effect.map((text) => [p, text] as const)), { concurrency: 32 }));
  });
  const code = yield* read(paths.filter((p) => /\.(ts|tsx|mjs)$/.test(p) && /^(packages|scripts|company)\/|^test\.ts$/.test(p)));
  const scripts = yield* read(paths.filter((p) => p.startsWith(".github/workflows/") || p === "package.json" || p === "company/site/package.json"));
  const { entries, cases } = yield* loadCorpus(root);
  return unrun({ code, scripts: [...scripts.values()], steps: (yield* stepsOf(root)).map(([, cmd, args]) => [cmd, ...args].join(" ")), rules: RULES, entries, cases });
});

const fill = (argv: readonly string[], at: { base: string; head: string }): string[] => argv.map((a) => a.replaceAll("{base}", at.base).replaceAll("{head}", at.head));

/** Whether a rule judges a change and this checkout has none. Such a rule can neither pass nor fail here. Pure. */
export function hasNothingToJudge(argv: readonly string[], at: { readonly base: string; readonly head: string }): boolean {
  return at.base === at.head && argv.some((a) => a.includes("{base}"));
}

/** The line of a failed run to quote. Pure. */
export function whyOf(output: string): string {
  const lines = output.trim().split("\n");
  return lines.find((l) => l.startsWith("FAIL")) ?? (lines.at(-1) || "it said nothing");
}

/** How one rule came out on this repository. */
export interface Ruled { readonly id: string; readonly state: "pass" | "FAIL" | "not run" | "no change"; readonly why: string }

/** One line for each rule of the registry that judges this repository, run on it now. */
const runRules = Effect.fnUntraced(function* (root: string) {
  const base = yield* runProcess({ feature: "done", command: "git", args: ["merge-base", yield* mainRef(root), "HEAD"], cwd: root }).pipe(Effect.mapError(cannot("cannot find where this branch left main")));
  const head = yield* runProcess({ feature: "done", command: "git", args: ["rev-parse", "HEAD"], cwd: root }).pipe(Effect.mapError(cannot("cannot read the commit")));
  const at = { base: base.status === 0 ? base.stdout.trim() : "HEAD", head: head.stdout.trim() };
  const live = RULES.filter((r) => r.retired === undefined && r.lands !== "advisory" && r.run._tag === "command" && r.subject !== "business")
    .map((r) => (r.run._tag === "command" ? { idle: hasNothingToJudge(r.run.argv, at), rule: { ...r, run: { ...r.run, argv: fill(r.run.argv, at) } } } : { idle: false, rule: r }));
  const rules = live.map((l) => l.rule);
  return yield* Effect.forEach(live, ({ idle, rule: r }) => idle ? Effect.succeed<Ruled>({ id: r.id, state: "no change", why: "" }) : dispatchRule(r.id, { root, rules }).pipe(
    Effect.map((report): Ruled => ({ id: r.id, state: report.ok ? "pass" : "FAIL", why: report.ok ? "" : whyOf(report.output) })),
    Effect.catch((e) => Effect.succeed<Ruled>({ id: r.id, state: "not run", why: e.message.split("\n")[0]!.slice(0, 200) })),
  ), { concurrency: 4 });
});

/** The rules that ran and did not pass, or could not run. One with nothing to judge is neither. Pure. */
export const failingOf = (rules: readonly Ruled[]): readonly Ruled[] => rules.filter((r) => r.state !== "pass" && r.state !== "no change");

/** What the report says of the repository's own checks. Pure. */
export function checksSaid(rules: readonly Ruled[]): string[] {
  const without = rules.filter((r) => r.state === "no change");
  return [
    `Checks on this repository: ${rules.filter((r) => r.state === "pass").length} of ${rules.length} pass`,
    ...(without.length > 0 ? [`  not run, since they judge a change and there is none here: ${without.map((r) => r.id).join(", ")}`] : []),
    ...failingOf(rules).map((r) => `  ${r.state}  ${r.id}: ${r.why}`),
  ];
}

/** The whole answer in a few lines, to give a person word for word: what waits on somebody comes first. Pure. */
export function summaryOf(standings: readonly Standing[], failing: readonly string[], idle: readonly Unrun[]): string[] {
  const names = (of: readonly Standing[]) => of.map((s) => s.item.raised).join("; ");
  const waits = new Map<string, Standing[]>();
  for (const s of standings) for (const w of s.evidence.flatMap((e) => e.waits)) {
    const line = `Waiting on ${w.on}: ${w.needs}`;
    if (!waits.get(line)?.includes(s)) waits.set(line, [...(waits.get(line) ?? []), s]);
  }
  const done = standings.filter((s) => s.done);
  const absent = standings.filter((s) => s.evidence.some((e) => e.verdict === "not-built"));
  const unproven = standings.filter((s) => !s.done && !absent.includes(s));
  const tests = idle.filter((u) => u.why === "never runs").length;
  return [
    ...(waits.size > 0 ? [...waits].map(([line, of]) => `${line} (${names(of)}).`) : ["Waiting on a person: no check names anything."]),
    `Done: ${done.length} of ${standings.length}${done.length > 0 ? ` (${names(done)})` : ""}.`,
    ...(unproven.length > 0 ? [`Here and not proven: ${names(unproven)}.`] : []),
    ...(absent.length > 0 ? [`Not here yet: ${names(absent)}.`] : []),
    ...(failing.length > 0 ? [`Checks that fail on this repository: ${failing.join(", ")}.`] : []),
    ...(idle.length > 0 ? [`Never run: ${tests} ${tests === 1 ? "test or check" : "tests or checks"}, and ${idle.length - tests} ${idle.length - tests === 1 ? "rule" : "rules"} whose command checks nothing.`] : []),
  ];
}

const show = (s: Standing, all: boolean): void => {
  console.log(`${s.done ? "done    " : "NOT DONE"}  ${s.item.id}. ${s.item.raised}. Done means: ${s.item.doneMeans}`);
  for (const e of s.evidence.filter((x) => all || s.done || x.verdict !== "ok")) {
    console.log(`            ${e.verdict}: ${e.change === null ? "as it is" : e.change}. ${e.detail}`);
    if (all) console.log(`              ${e.run}`);
  }
};

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const only = args.includes("--item") ? Number(args[args.indexOf("--item") + 1]) : null;
  const root = resolve(repository());
  await runMain(Effect.gen(function* () {
    const git = yield* runProcess({ feature: "done", command: "git", args: ["log", "-1", "--format=%h, %cI"], cwd: root }).pipe(Effect.mapError(cannot("cannot read the commit")));
    if (only !== null) {
      const item = ITEMS.find((i) => i.id === only);
      if (item === undefined) return yield* new CannotRun({ message: `there is no item ${only}; they are 1 to ${ITEMS.length}` });
      const [standing] = yield* proveAll(root, [item]);
      console.log(`at ${git.stdout.trim()}`);
      show(standing!, true);
      process.exitCode = standing!.done ? 0 : 1;
      return;
    }
    const holding = args.includes("--check") || args.includes("--fix");
    const [standings, idle] = yield* Effect.all([proveAll(root, holding ? ITEMS.filter((i) => i.where === "checkout") : ITEMS), readUnrun(root)], { concurrency: 2 });
    if (holding) {
      const listed = yield* readJson(join(root, LIST)).pipe(Effect.mapError(cannot(LIST)), Effect.flatMap(readListed));
      if (args.includes("--fix")) {
        yield* writeJson(join(root, LIST), lowerList(standings, idle, listed)).pipe(Effect.mapError(cannot(LIST)));
        console.log(`done: --fix lowered ${LIST} to what is still open; it never adds a line`);
        return;
      }
      const errors = compare(standings, idle, listed);
      if (handOver(errors, `${standings.filter((s) => s.done).length} of ${standings.length} items hold, ${listed.items.length} listed as open`)) return;
      for (const e of errors) console.log(`FAIL  ${e}`);
      console.log(`${errors.length ? "FAIL" : "pass"}  done: ${standings.filter((s) => s.done).length} of ${standings.length} items hold, ${listed.items.length} listed as open, ${idle.length} tests and checks nothing runs`);
      process.exitCode = errors.length ? 1 : 0;
      return;
    }
    const rules = yield* runRules(root);
    const failing = failingOf(rules);
    const done = standings.filter((s) => s.done).length;
    for (const l of summaryOf(standings, failing.map((r) => r.id), idle)) console.log(l);
    console.log(`\nThe evidence, at ${git.stdout.trim()}\n`);
    for (const s of standings) show(s, false);
    console.log("");
    for (const l of checksSaid(rules)) console.log(l);
    console.log(`\nTests and checks nothing runs: ${idle.length}`);
    for (const u of idle) console.log(`  ${u.why}  ${u.file}`);
    process.exitCode = done === standings.length && failing.length === 0 && idle.length === 0 ? 0 : 1;
  }));
}
