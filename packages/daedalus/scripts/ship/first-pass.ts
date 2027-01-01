// How many merged pull requests were right the first time (EE-505): the last 50 that needed no push after their first CI
// run, the pushes the others needed, and how long each was open. Every number is worked out from what GitHub kept, and
// none is stored, so a past day gives the same answer later.
//
//   node packages/daedalus/scripts/ship/first-pass.ts --repo <owner/name> [--root <dir>] [--as-of <ISO time>]
import { DateTime, Effect, Option, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { keptOnGitHub, type Kept } from "../../src/essence/history.ts";
import { out, read } from "../../src/essence/state.ts";
import { repository } from "../../src/where.ts";
import { repoAt } from "../catch-up.ts";
import { alsoTold } from "../essence-told.ts";

/** How many merged pull requests are counted: the window of the quality management view. */
export const WINDOW = 50;

/** One merged pull request, with what GitHub kept of it. */
export interface MergedPull { readonly number: number; readonly openedAt: string; readonly mergedAt: string; readonly kept: Kept }
/** What the first CI run of a pull request came to. `pushes` counts the pushes after it, and is null when no run came to an end. `failed` names what failed in it. */
export interface FirstRun { readonly number: number; readonly pushes: number | null; readonly failed: readonly string[] }

/** The first CI run is the first pushed head whose tests were judged: a draft skips them, so its heads come before it. Pure. */
export const firstRunOf = ({ number, kept }: MergedPull): FirstRun => {
  const heads = [...kept.heads].sort((a, b) => a.at.localeCompare(b.at)), first = heads.findIndex((h) => h.ended.some((e) => e.what === "test"));
  if (first < 0) return { number, pushes: null, failed: [] };
  return { number, pushes: heads.length - first - 1, failed: [...new Set(heads[first]!.ended.filter((e) => !e.passed).map((e) => e.what))].sort() };
};

const middle = (sorted: readonly number[]): number => (sorted[Math.floor((sorted.length - 1) / 2)]! + sorted[Math.ceil((sorted.length - 1) / 2)]!) / 2;

/** The yield of a window of merged pull requests: how many needed no push after their first CI run, the pushes per pull request, and the middle time from open to merged in minutes. Pure. */
export const firstPassYield = (pulls: readonly MergedPull[]) => {
  const runs = pulls.map(firstRunOf), pushes = runs.flatMap((r) => r.pushes ?? []);
  const minutes = pulls.map((p) => (DateTime.toEpochMillis(DateTime.makeUnsafe(p.mergedAt)) - DateTime.toEpochMillis(DateTime.makeUnsafe(p.openedAt))) / 60_000).sort((a, b) => a - b);
  return {
    of: pulls.length, right: pushes.filter((n) => n === 0).length,
    pushes: pushes.length === 0 ? null : pushes.reduce((n, m) => n + m, 0) / pushes.length,
    minutes: minutes.length === 0 ? null : middle(minutes),
    again: runs.filter((r) => r.pushes !== null && r.pushes > 0), unread: runs.filter((r) => r.pushes === null).map((r) => r.number),
  };
};

/** What a person reads. A window short of 50 says so, because it meets no target. Pure. */
export const yieldLines = (pulls: readonly MergedPull[], asOf: string): string[] => {
  const y = firstPassYield(pulls);
  if (y.pushes === null || y.minutes === null) return [`no merged pull request with a CI run was found up to ${asOf}`];
  return [
    `${y.right} of the last ${y.of} merged pull requests needed no push after their first CI run, up to ${asOf}${y.of < WINDOW ? ` (fewer than ${WINDOW}, so this meets no target)` : ""}`,
    `${y.pushes.toFixed(1)} pushes per pull request after the first CI run`,
    `${Math.round(y.minutes)} minutes from open to merged, in the middle`,
    ...y.again.map((r) => `  #${r.number}: ${r.pushes} more, ${r.failed.length === 0 ? "and nothing failed in the first run" : `${r.failed.join(", ")} failed first`}`),
    ...(y.unread.length === 0 ? [] : [`  no CI run came to an end on ${y.unread.map((n) => `#${n}`).join(", ")}, which counts as not right the first time`]),
  ];
};

const Closed = Schema.Array(Schema.Struct({ number: Schema.Number, created_at: Schema.String, updated_at: Schema.String, merged_at: Schema.NullOr(Schema.String) }));

/** The last merged pull requests up to a moment. GitHub lists the closed ones by when they last changed, so a page is enough only once nothing merged later can still be on the next one. */
export const lastMerged = Effect.fn("ship.lastMerged")(function* (root: string, repo: string, asOf: string) {
  const until = Option.getOrNull(DateTime.make(asOf));
  if (until === null) return yield* new CannotRun({ message: `${asOf} is no ISO time` });
  const merged: { readonly number: number; readonly openedAt: string; readonly mergedAt: string }[] = [];
  const seen = new Set<number>();
  for (let page = 1; ; page++) {
    const closed = yield* read(Closed, "closed pull requests", yield* out(root, "gh", ["api", `repos/${repo}/pulls?state=closed&sort=updated&direction=desc&per_page=100&page=${page}`]));
    // A pull request that changes while the pages are read moves to the front and pushes others onto the next page, so one can come twice.
    const fresh = closed.filter((p) => !seen.has(p.number));
    for (const p of fresh) seen.add(p.number);
    for (const p of fresh) if (p.merged_at !== null && DateTime.toEpochMillis(DateTime.makeUnsafe(p.merged_at)) <= DateTime.toEpochMillis(until)) merged.push({ number: p.number, openedAt: p.created_at, mergedAt: p.merged_at });
    const oldest = closed.at(-1)?.updated_at;
    if (oldest === undefined || fresh.length === 0 || merged.filter((m) => m.mergedAt >= oldest).length >= WINDOW) break;
  }
  return merged.sort((a, b) => b.mergedAt.localeCompare(a.mergedAt)).slice(0, WINDOW);
});

/** The lines of the yield, read from GitHub. */
export const tellYield = Effect.fn("ship.tellYield")(function* (root: string, repo: string, asOf?: string) {
  const until = asOf ?? DateTime.formatIso(yield* DateTime.now);
  const pulls = yield* Effect.forEach(yield* lastMerged(root, repo, until), (p) => keptOnGitHub(root, repo, p.number).pipe(Effect.map((kept) => ({ ...p, kept }))), { concurrency: 4 });
  return yieldLines(pulls, until);
});

if (import.meta.url === startedAs()) {
  const arg = (name: string): string | undefined => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
  const root = arg("--root") ?? repository();
  await runMain(alsoTold("How many pull requests were right the first time", repoAt(root, arg("--repo")).pipe(Effect.flatMap((repo) => tellYield(root, repo, arg("--as-of")))), process.env.GITHUB_STEP_SUMMARY));
}
