// Only standing decisions on main (Torian, 2026-12-15 06:02Z and 06:20Z): a decision on main is in force. A proposed
// decision is either settled by a person or deleted; a superseded one is deleted, and its successor cites it by id and
// by the commit that held it. Today's proposed and superseded decisions are a shrink-only baseline (EE-409),
// decisions-unsettled.json, registered in BASELINES. This check fails on a decision that is neither in force nor
// listed, and on a listed one that is now in force or gone; --fix lowers the list and never adds to it.
//
//   node packages/daedalus/scripts/decisions-unsettled.ts [--root <dir>] [--fix]

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files, readJson, writeJson } from "../../effect-base/src/fs.ts";
import { handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { listAt } from "../src/where.ts";

export const BASELINE = listAt("packages/daedalus/scripts/decisions-unsettled.json");
export const DECISIONS = "docs/decisions";

export interface Unsettled { readonly says: string; readonly unsettled: Readonly<Record<string, string>> }

/** The decisions that are not in force, by id, from each decision's id and status. Pure. */
export function unsettled(decisions: readonly { readonly id: string; readonly status: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const d of [...decisions].sort((a, b) => Number(a.id.slice(3)) - Number(b.id.slice(3)))) if (d.status !== "in-force") out[d.id] = d.status;
  return out;
}

/** What fails: a decision not in force that the list lacks (or lists with another status), and a listed one now settled or gone. Pure. */
export function problems(list: Readonly<Record<string, string>>, now: Readonly<Record<string, string>>): string[] {
  const out: string[] = [];
  for (const [id, s] of Object.entries(now)) {
    if (list[id] === undefined) out.push(`${id} is ${s} on main and not listed in ${BASELINE}: settle it with a person (in-force) or delete it; main holds only standing decisions`);
    else if (list[id] !== s) out.push(`${id} is ${s} but listed as ${list[id]}: a listed decision only leaves the list`);
  }
  for (const id of Object.keys(list)) if (now[id] === undefined) out.push(`${id} is settled or gone and still listed: run with --fix to lower the list`);
  return out;
}

/** The list lowered to the decisions still unsettled with the same status; it never adds one. Pure. */
export function lowered(list: Readonly<Record<string, string>>, now: Readonly<Record<string, string>>): Record<string, string> {
  return Object.fromEntries(Object.entries(list).filter(([id, s]) => now[id] === s));
}

const cannot = (what: string) => (e: { readonly message: string }) => new CannotRun({ message: `cannot read ${what}: ${e.message}` });

/** Reads every decision under root and the baseline, and returns both. */
export const readUnsettled = Effect.fn("decisions-unsettled.read")(function* (root: string) {
  const fs = yield* Files;
  const names = (yield* fs.list(join(root, DECISIONS)).pipe(Effect.mapError(cannot(DECISIONS)))).filter((n) => /^EE-\d+\.json$/.test(n));
  const decisions: { id: string; status: string }[] = [];
  for (const n of names) {
    const d = (yield* readJson(join(root, DECISIONS, n)).pipe(Effect.mapError(cannot(n)))) as { id?: unknown; status?: unknown };
    decisions.push({ id: String(d.id), status: String(d.status) });
  }
  const base = (yield* readJson(join(root, BASELINE)).pipe(Effect.mapError(cannot(BASELINE)))) as Unsettled;
  return { base, now: unsettled(decisions) };
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  await runMain(Effect.gen(function* () {
    const { base, now } = yield* readUnsettled(root);
    if (args.includes("--fix")) {
      yield* writeJson(join(root, BASELINE), { says: base.says, unsettled: lowered(base.unsettled, now) }).pipe(Effect.mapError(cannot(BASELINE)));
      console.log(`decisions unsettled: --fix lowered ${BASELINE}; it never adds an entry`);
      return;
    }
    const bad = problems(base.unsettled, now);
    if (handOver(bad, `${Object.keys(now).length} decision(s) on main not in force`)) return;
    console.log(`decisions unsettled: ${Object.keys(now).length} decision(s) on main not in force; ${bad.length ? "problems below" : `every one listed in ${BASELINE}`}`);
    for (const p of bad) console.log(`  ${p}`);
    process.exitCode = bad.length ? 1 : 0;
  }));
}
