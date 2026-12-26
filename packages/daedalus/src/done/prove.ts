// Works out whether an item is done by running its proofs (items.ts). An item is done when every command holds on the
// repository as it is and exits 1, saying what broke, after each change it must refuse. Nothing stores the answer.
// A change is made in a git worktree of HEAD by the corpus runner, so the checkout is never written.
import { basename, dirname, join } from "node:path";
import { Effect, Semaphore } from "effect";
import type { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { Files } from "../../../kernel/src/ports/fs.ts";
import type { Case, Edit, Observed } from "../testing/case.ts";
import { runCase } from "../testing/runner.ts";
import type { Item, Proof } from "./items.ts";

/**
 * How one run came out. `ok` is what it must be. The rest are the ways a finished-looking item is not finished:
 * `not-built` a file it needs is not there; `does-not-hold` the command fails on the repository as it is; `says-nothing`
 * it passes without printing what it proved; `passes-anyway` it still passes after the change that should break it;
 * `only-a-stand-in` it passes and says that something ran against a stand-in and never on the real service;
 * `wrong-reason` it fails without naming what broke; `cannot-run` it crashed, hung, or the change could not be made.
 */
export type Verdict = "ok" | "not-built" | "does-not-hold" | "says-nothing" | "only-a-stand-in" | "passes-anyway" | "wrong-reason" | "cannot-run";
/** What only a person can give, as a run prints it: `gmail needs two test accounts, from Torian`. */
export interface Waits { readonly on: string; readonly needs: string }
export interface Evidence { readonly run: string; readonly change: string | null; readonly verdict: Verdict; readonly detail: string; readonly waits: readonly Waits[] }
export interface Standing { readonly item: Item; readonly done: boolean; readonly evidence: readonly Evidence[] }

/** A proof that takes longer is stuck. */
const LONGEST = "10 minutes";
const AT_ONCE = 4;

/** What a run said last, or the error it stopped at. */
const lastLine = (text: string): string => {
  const lines = text.trim().split("\n").filter((l) => !/^# |^Node\.js v/.test(l));
  return (lines.find((l) => /^\w*Error\b.*: /.test(l)) ?? lines.at(-1) ?? "").trim().slice(0, 300);
};

/** What a run says it needs from a person. Pure. */
export const waitsOf = (text: string): Waits[] => [...text.matchAll(/^\s*(\S.* needs .+), from ([A-Z]\w+)\s*$/gm)].map((m) => ({ on: m[2]!, needs: m[1]! }));

const linesOf = (text: string): string[] => text.split("\n").map((l) => l.replace(/[\d.]+ ?m?s\b/g, "").trim());

/**
 * Reads one run against what it must say. `change` is null for the repository as it is. After a change only a line the
 * good run did not print counts, because a list of every test's name holds the right words whichever one failed. Pure.
 */
export function verdictOf(seen: Observed, says: readonly string[], change: string | null, good = ""): { readonly verdict: Verdict; readonly detail: string } {
  const before = new Set(linesOf(good));
  const said = linesOf(seen.text).filter((l) => !before.has(l)).join("\n");
  const unsaid = says.filter((s) => !said.includes(s));
  if (seen.verdict === "cannot-run") return { verdict: "cannot-run", detail: lastLine(seen.text) };
  if (change === null && seen.verdict === "fail") return { verdict: "does-not-hold", detail: lastLine(seen.text) };
  if (change !== null && seen.verdict === "pass") return { verdict: "passes-anyway", detail: `it still passes after this: ${change}` };
  const pretend = /only ran against a stand-in: [1-9]\d*/.exec(seen.text);
  if (change === null && pretend) return { verdict: "only-a-stand-in", detail: pretend[0] };
  if (unsaid.length > 0) return { verdict: change === null ? "says-nothing" : "wrong-reason", detail: `it does not say ${unsaid.map((s) => JSON.stringify(s)).join(", ")}` };
  return { verdict: "ok", detail: lastLine(seen.text) };
}

const fileOf = (edit: Edit): string | null => ("write" in edit ? null : "remove" in edit ? edit.remove : edit.replace);

/** Files by the folder they are in, so a long folder is printed once. Pure. */
const byFolder = (files: readonly string[]): string => {
  const folders = new Map<string, string[]>();
  for (const f of files) folders.set(dirname(f), [...(folders.get(dirname(f)) ?? []), basename(f)]);
  return [...folders].map(([folder, names]) => `${names.join(", ")} in ${folder}`).join("; ");
};

/** The repository's files a proof needs: each its commands name and each its changes touch. Pure. */
export function filesOf(proof: Proof): string[] {
  const named = [proof.run, ...proof.refuses.flatMap((r) => (r.run ? [r.run] : []))].flat().filter((a) => a.includes("/") && /\.(ts|mjs|sql|json)$/.test(a));
  return [...new Set([...named, ...proof.refuses.flatMap((r) => r.edits.flatMap((e) => fileOf(e) ?? []))])];
}

const proveOne = Effect.fnUntraced(function* (root: string, id: string, proof: Proof, shared: Semaphore.Semaphore) {
  const fs = yield* Files;
  const run = proof.run.join(" ");
  const missing = yield* Effect.filter(filesOf(proof), (f) => Effect.map(fs.exists(join(root, f)), (there) => !there));
  if (missing.length > 0) return [{ run, change: null, verdict: "not-built", waits: [], detail: `not here yet: ${byFolder(missing)}` }] satisfies Evidence[];
  const observe = Effect.fnUntraced(function* (n: number, argv: readonly [string, ...string[]], edits: readonly Edit[], says: readonly string[], change: string | null, good = "") {
    // The process id keeps two runs of this suite on one machine out of each other's worktrees.
    const c: Case = { id: `${id}-${n}-${process.pid}`, check: "daedalus:done", source: { _tag: "seed" }, about: change ?? run, edits, expect: "pass" };
    const seen = yield* runCase(root, { id: "daedalus:done", file: argv.join(" "), about: run, run: { _tag: "command", argv } }, c, shared).pipe(
      Effect.map((r) => r.observed),
      Effect.timeoutOrElse({ duration: LONGEST, orElse: () => Effect.succeed<Observed>({ verdict: "cannot-run", text: `still running after ${LONGEST}` }) }),
    );
    return { text: seen.text, evidence: { run: argv.join(" "), change, ...verdictOf(seen, says, change, good), waits: waitsOf(seen.text) } satisfies Evidence };
  });
  const holds = yield* observe(0, proof.run, [], proof.says, null);
  // A command that does not hold as it is proves nothing by failing after a change.
  if (holds.evidence.verdict !== "ok") return [holds.evidence];
  const refused = yield* Effect.forEach(proof.refuses, (r, i) => observe(i + 1, r.run ?? proof.run, r.edits, r.says, r.change, holds.text), { concurrency: AT_ONCE });
  return [holds, ...refused].map((o) => o.evidence);
});

/** Runs every proof of one item on the checkout at `root`. */
export const proveItem = Effect.fn("daedalus.done.proveItem")(function* (root: string, item: Item, shared: Semaphore.Semaphore = Semaphore.makeUnsafe(1)): Effect.fn.Return<Standing, CannotRun, "kernel/Files" | "kernel/Process"> {
  const evidence = (yield* Effect.forEach(item.proofs, (p, i) => proveOne(root, `done-${item.id}-${i}`, p, shared), { concurrency: AT_ONCE })).flat();
  return { item, done: evidence.every((e) => e.verdict === "ok"), evidence };
});

/** Every item, a few at once, in the plan's order. */
export const proveAll = Effect.fn("daedalus.done.proveAll")(function* (root: string, items: readonly Item[]) {
  const shared = yield* Semaphore.make(1);
  return yield* Effect.forEach(items, (i) => proveItem(root, i, shared), { concurrency: AT_ONCE });
});
