// Says where builds stand without anybody asking (EE-796). The preflight tells it of every pull request, and the health
// run of every one that landed lately. It reports and never refuses: a state that can't be worked out is said to be
// unknown with the reason, and the verdict of the run that asked stays what it was.
//
//   node packages/daedalus/scripts/essence-told.ts --repo <owner/name> [--root <dir>]     what landed in the last two days, and where the whole system stands (EE-798)
import { DateTime, Effect, Schema } from "effect";
import { Files } from "../../effect-base/src/fs.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { checkViewInterfaces } from "../src/checks/check-view-interfaces.ts";
import { buildIdOf, BUILD_DIRS } from "../src/builds.ts";
import { buildCaseOf } from "../src/rules/build-case.ts";
import { judgedAt, madeOf } from "../src/rules/build-case-read.ts";
import { thingsOf, type BuildState } from "../src/essence/build-things.ts";
import { factsOf, itemLinesOf, linesOf } from "../src/essence/facts.ts";
import { every, historyLines, historyOf, keptOnGitHub, momentsOf } from "../src/essence/history.ts";
import { rankOf } from "../src/essence/rank.ts";
import { systemTold } from "../src/essence/goals-read.ts";
import { alsoOnGitHub, onGitHub, out, read } from "../src/essence/state.ts";
import { standingOf, toDoLines } from "../src/essence/to-do.ts";
import { repository } from "../src/where.ts";
import { repoAt } from "./catch-up.ts";
import { rankViews } from "./claims.ts";
import { buildOf } from "./essence-read.ts";
import { parseTokens } from "./token-line.ts";

/** A change whose builds are told: its two ends, its builds by id, what the preflight said of it, and its pull request when GitHub may be asked. */
export interface Told { readonly base: string; readonly head: string; readonly builds: readonly string[]; readonly readiness: BuildState; readonly pull: { readonly repo: string; readonly pr: number } | null }

const spentOf = (body: string): number | null => { const t = parseTokens(body); return t === null ? null : t.in + t.out; };

/** One build of a change with everything read of it: what git shows, its rank and, when a pull request is given, what GitHub says. */
const seenOf = Effect.fn("essence.seenOf")(function* (root: string, change: Told, id: string, edges: Parameters<typeof buildOf>[3], viewRank: ReturnType<typeof rankViews>, alsoGitHub: Effect.Success<ReturnType<typeof alsoOnGitHub>> | null) {
  const seen = yield* buildOf(root, change, id, edges), github = change.pull === null ? null : yield* onGitHub(root, change.pull.repo, change.pull.pr, id);
  return { ...seen, readiness: change.readiness, rank: rankOf(seen.record.realizes, viewRank), github, alsoGitHub, tokensSpent: spentOf(alsoGitHub?.body ?? "") };
});

/** The assurance case of each build of a change (EE-801). */
export const casesOf = Effect.fn("essence.casesOf")(function* (root: string, change: Told) {
  const { edges } = yield* checkViewInterfaces(), viewRank = rankViews(edges), also = change.pull === null ? null : yield* alsoOnGitHub(root, change.pull.repo, change.pull.pr);
  return yield* Effect.forEach(change.builds, Effect.fnUntraced(function* (id: string) {
    const seen = yield* seenOf(root, change, id, edges, viewRank, also), { record } = seen, facts = factsOf(seen);
    const evidence = yield* madeOf(root, change, { path: seen.path, record, builders: seen.evidence.builders, readiness: facts.readiness, claimed: facts.claimed, report: facts.report }, change.pull);
    return buildCaseOf({ id, facts, rules: record.spec?.edge_cases ?? [], evidence, judgedAt: judgedAt(record) });
  }), { concurrency: 4 });
});

/** The lines that say where each build of a change stands, when it got there when GitHub was asked, and what its items and activities say when asked for. */
export const tell = Effect.fn("essence.tell")(function* (root: string, change: Told, more: { readonly items?: boolean; readonly toDo?: boolean } = {}) {
  const { edges } = yield* checkViewInterfaces(), viewRank = rankViews(edges), { pull } = change;
  const kept = pull === null ? null : yield* keptOnGitHub(root, pull.repo, pull.pr);
  const alsoGitHub = pull === null ? null : yield* alsoOnGitHub(root, pull.repo, pull.pr);
  return (yield* Effect.forEach(change.builds, Effect.fnUntraced(function* (id: string) {
    const all = yield* seenOf(root, change, id, edges, viewRank, alsoGitHub), { record, rank, github } = all, facts = factsOf(all);
    return [
      `${id}: rank ${rank}, the most views that depend on a view it realizes (${record.realizes.join(", ")})`,
      ...linesOf(id, thingsOf(facts), github !== null),
      ...(more.items === true ? itemLinesOf(facts) : []), ...(more.toDo === true ? toDoLines(standingOf(facts)) : []),
      ...(kept === null ? [] : historyLines(historyOf(id, all, momentsOf(kept, github?.claimed === true || (kept.mergedAt !== null && all.evidence.builders.length > 0))))),
    ];
  }), { concurrency: 4 })).flat();
});

const Landed = Schema.Array(Schema.Struct({ number: Schema.Number, updated_at: Schema.optional(Schema.String), merged_at: Schema.NullOr(Schema.String), merge_commit_sha: Schema.NullOr(Schema.String), head: Schema.Struct({ sha: Schema.String }) }));
/** How long after it landed a pull request is still told. The health run comes every night, so each one is told at least once, also after a night it missed. */
export const LATELY = { days: 2 } as const;

/** Where the builds of each pull request that landed lately stand. One that can't be read is named with the reason, and the others are still told. */
export const tellLanded = Effect.fn("essence.tellLanded")(function* (root: string, repo: string) {
  const since = DateTime.formatIso(DateTime.subtract(yield* DateTime.now, LATELY));
  // They come by when they last changed, so once a page ends before the two days nothing that landed in them is left. A pull request without that date ends nothing, and the next page is read. One that changes meanwhile can come twice.
  const closed = yield* every((page) => out(root, "gh", ["api", `repos/${repo}/pulls?state=closed&sort=updated&direction=desc&${page}`]).pipe(Effect.flatMap((text) => read(Landed, "closed pull requests", text))), (p) => p.updated_at !== undefined && p.updated_at < since);
  const landed = [...new Map(closed.map((p) => [p.number, p])).values()].filter((p) => p.merged_at !== null && p.merged_at >= since && p.merge_commit_sha !== null).sort((a, b) => a.number - b.number);
  if (landed.length === 0) return [];
  yield* out(root, "git", ["fetch", "-q", "--no-tags", "origin", ...landed.map((p) => `refs/pull/${p.number}/head`)]);
  return (yield* Effect.forEach(landed, (p) => Effect.gen(function* () {
    const head = p.head.sha, base = (yield* out(root, "git", ["merge-base", head, `${p.merge_commit_sha}^`])).trim();
    const changed = (yield* out(root, "git", ["diff", "--name-only", "--diff-filter=d", `${base}...${head}`, "--", ...BUILD_DIRS])).split("\n");
    const builds = [...new Set(changed.map(buildIdOf).filter((id) => id !== undefined))];
    return builds.length === 0 ? [] : [`#${p.number}`, ...(yield* tell(root, { base, head, builds, readiness: "unplanned", pull: { repo, pr: p.number } }))];
  }).pipe(Effect.catch((e) => Effect.succeed([`#${p.number}: where its builds stand is not known: ${e.message}`]))), { concurrency: 2 })).flat();
});

/** Runs a telling for a check that has its own verdict: prints the lines, adds them to the job's summary when there is one, and says why when there is nothing to tell. */
export const alsoTold = Effect.fn("essence.alsoTold")(function* <E extends { readonly message: string }, R>(title: string, telling: Effect.Effect<readonly string[], E, R>, summary: string | undefined) {
  const lines = yield* telling.pipe(Effect.catch((e) => Effect.succeed([`not known: ${e.message}`])));
  if (lines.length === 0) return;
  for (const line of [title, ...lines]) console.log(line);
  if (summary !== undefined && summary !== "") yield* (yield* Files).append(summary, `\n### ${title}\n\n\`\`\`text\n${lines.join("\n")}\n\`\`\`\n`).pipe(Effect.catch((e) => Effect.sync(() => console.log(`note  the job's summary was not written: ${e.message}`))));
});

if (import.meta.url === startedAs()) {
  const arg = (name: string): string | undefined => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
  const root = arg("--root") ?? repository();
  const today = new Date().toISOString().slice(0, 10);
  const landed = alsoTold("Where the builds that landed lately stand", repoAt(root, arg("--repo")).pipe(Effect.flatMap((repo) => tellLanded(root, repo))), process.env.GITHUB_STEP_SUMMARY);
  await runMain(landed.pipe(Effect.andThen(alsoTold("Where the whole system stands", systemTold(root, today), process.env.GITHUB_STEP_SUMMARY))));
}
