#!/usr/bin/env node
// Prints the waiting line in turn (EE-742): every open pull request that carries a build record, ordered by the rank
// of the views its builds realize (./rank.ts), a tie to the lower number. It reads GitHub and nothing a person keeps.
//
//   node packages/daedalus/src/essence/line.ts [--repo <owner/name>]
//
// The ready go first (EE-744): a pull request whose base is main and whose decisions and plan lines are on main. Each
// other one says what it waits on. One that waits on none of those is asked for its head's required checks and the
// verifier's verdict, so ready means ready to merge. A hold label and a merge conflict with main are named too, and a
// pull request already set to merge by itself, or that the merge queue is testing, says so. It gives no turn.
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { BuildRecord, FIVE_STEP } from "../../scripts/preflight.ts";
import { buildIdOf } from "../builds.ts";
import { inTurn } from "./rank.ts";

const Pulls = Schema.Array(Schema.Struct({ number: Schema.Number, title: Schema.String, draft: Schema.Boolean, head: Schema.Struct({ sha: Schema.String }), base: Schema.optional(Schema.Struct({ ref: Schema.String })), labels: Schema.optional(Schema.Array(Schema.Struct({ name: Schema.String }))) }));
const Files = Schema.Array(Schema.Struct({ filename: Schema.String }));
const Content = Schema.Struct({ content: Schema.String });
const PAGE = 100;

/** One answer of GitHub's REST API, decoded. A call that fails, or an answer of another shape, fails. */
const api = Effect.fn("essence.line.api")(function* <A>(root: string, schema: Schema.Codec<A, unknown>, path: string) {
  const r = yield* runProcess({ feature: "essence-line", command: "gh", args: ["api", path], cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `gh api ${path}: ${r.stderr.trim()}` });
  const raw = yield* Effect.try({ try: () => JSON.parse(r.stdout) as unknown, catch: () => new CannotRun({ message: `${path} did not answer JSON` }) });
  return yield* Schema.decodeUnknownEffect(schema)(raw).pipe(Effect.mapError((e) => new CannotRun({ message: `${path}: ${String(e)}` })));
});

/** Every page of a list, until a page comes back short. */
const pages = Effect.fn("essence.line.pages")(function* <A>(root: string, schema: Schema.Codec<readonly A[], unknown>, path: string) {
  const all: A[] = [];
  for (let page = 1; ; page++) {
    const got = yield* api(root, schema, `${path}${path.includes("?") ? "&" : "?"}per_page=${PAGE}&page=${page}`);
    all.push(...got);
    if (got.length < PAGE) return all;
  }
});

export interface Waiting { readonly pr: number; readonly title: string; readonly draft: boolean; readonly builds: readonly string[]; readonly realizes: readonly string[]; readonly rank: number; readonly head?: string; readonly base?: string; readonly decisions: readonly string[]; readonly planLines: readonly string[]; readonly waits?: readonly string[]; readonly held?: boolean; readonly note?: string }
export interface Line { readonly waiting: readonly Waiting[]; readonly noRecord: readonly number[] }

/** The open pull requests of `repo` that carry a build record, in turn, and the numbers of those that carry none. */
export const waitingLine = Effect.fn("essence.waitingLine")(function* (root: string, repo: string, rank: ReadonlyMap<string, number>) {
  const found: { pr: number; title: string; draft: boolean; builds: string[]; realizes: string[]; head: string; base?: string; decisions: string[]; planLines: string[]; held: boolean }[] = [], noRecord: number[] = [];
  for (const pull of yield* pages(root, Pulls, `repos/${repo}/pulls?state=open`)) {
    const records = (yield* pages(root, Files, `repos/${repo}/pulls/${pull.number}/files`)).map((f) => f.filename).filter((f) => buildIdOf(f) !== undefined);
    if (records.length === 0) { noRecord.push(pull.number); continue; }
    const builds: string[] = [], realizes: string[] = [], decisions: string[] = [], planLines: string[] = [];
    for (const path of records) {
      const { content } = yield* api(root, Content, `repos/${repo}/contents/${path}?ref=${pull.head.sha}`);
      const record = yield* Effect.try({ try: () => JSON.parse(Buffer.from(content, "base64").toString("utf8")) as unknown, catch: () => new CannotRun({ message: `${path} of #${pull.number} is not JSON` }) })
        .pipe(Effect.flatMap((raw) => Schema.decodeUnknownEffect(BuildRecord)(raw)), Effect.mapError((e) => (e instanceof CannotRun ? e : new CannotRun({ message: `${path} of #${pull.number}: ${String(e)}` }))));
      builds.push(record.id);
      for (const view of record.realizes) if (!realizes.includes(view)) realizes.push(view);
      for (const d of record.decisions) if (!decisions.includes(d)) decisions.push(d);
      if (!planLines.includes(record.five_step)) planLines.push(record.five_step);
    }
    found.push({ pr: pull.number, title: pull.title, draft: pull.draft, builds, realizes, head: pull.head.sha, ...(pull.base ? { base: pull.base.ref } : {}), decisions, planLines, held: (pull.labels ?? []).some((l) => l.name === HOLD) });
  }
  return { waiting: inTurn(found, rank), noRecord } satisfies Line;
});

/** What a pull request waits on before it can go to main: each decision and plan line not on main, and its base when that is not main. Pure. */
export const waitsOn = (need: { readonly base?: string; readonly decisions: readonly string[]; readonly planLines: readonly string[] }, main: string, onMain: { readonly decisions: ReadonlySet<string>; readonly planLines: ReadonlySet<string> }): string[] => [
  ...need.decisions.filter((d) => !onMain.decisions.has(d)).map((d) => `decision ${d}`),
  ...need.planLines.filter((l) => !onMain.planLines.has(l)).map((l) => `plan line ${l}`),
  ...(need.base !== undefined && need.base !== main ? [`its base ${need.base}`] : []),
];

/** Ready first, then rank, then age (EE-744): what waits on nothing goes first; the higher rank and then the lower number decide the rest. Pure. */
export const readyFirst = <R extends { readonly pr: number; readonly rank: number; readonly waits: readonly string[] }>(rows: readonly R[]): R[] =>
  [...rows].sort((a, b) => Number(a.waits.length > 0) - Number(b.waits.length > 0) || b.rank - a.rank || a.pr - b.pr);

/** Whether a file is on a branch: yes, or no when GitHub answers not found. Any other failed read fails. */
const onBranch = Effect.fn("essence.line.onBranch")(function* (root: string, repo: string, path: string, branch: string) {
  const r = yield* runProcess({ feature: "essence-line", command: "gh", args: ["api", `repos/${repo}/contents/${path}?ref=${branch}`], cwd: root });
  if (r.status === 0) return true;
  if (/HTTP 404/.test(r.stderr)) return false;
  return yield* new CannotRun({ message: `gh api repos/${repo}/contents/${path}?ref=${branch}: ${r.stderr.trim()}` });
});

/** The waiting line with what each pull request waits on, the ready first (EE-744). Each decision and plan line is asked of main once. */
export const readyLine = Effect.fn("essence.readyLine")(function* (root: string, repo: string, rank: ReadonlyMap<string, number>) {
  const line = yield* waitingLine(root, repo, rank);
  const main = (yield* api(root, Schema.Struct({ default_branch: Schema.String }), `repos/${repo}`)).default_branch;
  const decisions = new Set<string>(), planLines = new Set<string>();
  for (const d of new Set(line.waiting.flatMap((w) => w.decisions))) if (yield* onBranch(root, repo, `docs/decisions/${d}.json`, main)) decisions.add(d);
  for (const l of new Set(line.waiting.flatMap((w) => w.planLines))) if (yield* onBranch(root, repo, `${FIVE_STEP}/${l}.json`, main)) planLines.add(l);
  return { waiting: readyFirst(line.waiting.map((w) => ({ ...w, waits: waitsOn(w, main, { decisions, planLines }) }))), noRecord: line.noRecord } satisfies Line;
});

/** The checks main requires of a head, beside the verifier's verdict, which is a status. */
export const REQUIRED: readonly string[] = ["test", "preflight", "docs-required"];
const Runs = Schema.Struct({ check_runs: Schema.Array(Schema.Struct({ name: Schema.String, conclusion: Schema.NullOr(Schema.String), started_at: Schema.NullOr(Schema.String) })) });
const Statuses = Schema.Struct({ statuses: Schema.Array(Schema.Struct({ context: Schema.String, state: Schema.String })) });

/** What a head still waits on before it can merge: being marked ready, each required check whose last run did not pass or that never ran, and the verifier. Pure. */
export const checksWaited = (head: { readonly draft: boolean; readonly runs: readonly { readonly name: string; readonly conclusion: string | null; readonly started_at: string | null }[]; readonly verifier: string | null }): string[] => {
  const last = (name: string) => head.runs.filter((r) => r.name === name).sort((a, b) => (a.started_at ?? "").localeCompare(b.started_at ?? "")).at(-1);
  return [
    ...(head.draft ? ["being marked ready"] : []),
    ...REQUIRED.filter((name) => last(name)?.conclusion !== "success").map((name) => `its check ${name}`),
    ...(head.verifier === "success" ? [] : ["the verifier"]),
  ];
};

/** The waiting line where ready means ready to merge (EE-744): a pull request that waits on nothing else is asked for its head's checks and verdict. */
export const mergeLine = Effect.fn("essence.mergeLine")(function* (root: string, repo: string, rank: ReadonlyMap<string, number>) {
  const line = yield* readyLine(root, repo, rank);
  const waiting: (Waiting & { readonly waits: readonly string[] })[] = [];
  for (const w of line.waiting) {
    if (w.waits.length > 0 || w.head === undefined) { waiting.push(w); continue; }
    const { check_runs } = yield* api(root, Runs, `repos/${repo}/commits/${w.head}/check-runs?per_page=${PAGE}`);
    const { statuses } = yield* api(root, Statuses, `repos/${repo}/commits/${w.head}/status`);
    waiting.push({ ...w, waits: checksWaited({ draft: w.draft, runs: check_runs, verifier: statuses.find((x) => x.context === "verifier")?.state ?? null }) });
  }
  return { waiting: readyFirst(waiting), noRecord: line.noRecord } satisfies Line;
});

/** The label that makes a pull request wait for whoever set it. */
export const HOLD = "hold";
const Own = Schema.Struct({ mergeable_state: Schema.optional(Schema.NullOr(Schema.String)), auto_merge: Schema.optional(Schema.NullOr(Schema.Unknown)) });

/**
 * The waiting line with what else keeps a green pull request out of main (EE-744): its hold label, named first, and for
 * one that waits on nothing else a merge conflict with main. One already set to merge by itself stays ready and says so.
 */
export const heldLine = Effect.fn("essence.heldLine")(function* (root: string, repo: string, rank: ReadonlyMap<string, number>) {
  const line = yield* mergeLine(root, repo, rank);
  const waiting: (Waiting & { readonly waits: readonly string[] })[] = [];
  for (const w of line.waiting) {
    if (w.held === true) { waiting.push({ ...w, waits: ["its hold label", ...w.waits] }); continue; }
    if (w.waits.length > 0) { waiting.push(w); continue; }
    const own = yield* api(root, Own, `repos/${repo}/pulls/${w.pr}`);
    if (own.mergeable_state === "dirty") waiting.push({ ...w, waits: ["a merge conflict with main"] });
    else waiting.push(own.auto_merge != null ? { ...w, note: "set to merge by itself" } : w);
  }
  return { waiting: readyFirst(waiting), noRecord: line.noRecord } satisfies Line;
});

/** The pull requests the merge queue is testing, from its branch names (`gh-readonly-queue/<base>/pr-<number>-<sha>`). Pure. */
export const queuedIn = (refs: readonly string[]): Set<number> =>
  new Set(refs.flatMap((ref) => { const m = /^refs\/heads\/gh-readonly-queue\/.+\/pr-(\d+)-[0-9a-f]+$/.exec(ref); return m ? [Number(m[1])] : []; }));

/** The waiting line where a pull request the merge queue is testing says so (EE-744). One the queue holds without a branch yet is not seen. */
export const queuedLine = Effect.fn("essence.queuedLine")(function* (root: string, repo: string, rank: ReadonlyMap<string, number>) {
  const line = yield* heldLine(root, repo, rank);
  const queued = queuedIn((yield* api(root, Schema.Array(Schema.Struct({ ref: Schema.String })), `repos/${repo}/git/matching-refs/heads/gh-readonly-queue`)).map((r) => r.ref));
  return { waiting: line.waiting.map((w) => (queued.has(w.pr) ? { ...w, note: "in the merge queue" } : w)), noRecord: line.noRecord } satisfies Line;
});

/** What the command prints. Pure. */
export const linesOfLine = (line: Line): string[] => [
  ...line.waiting.map((w, i) => `${i + 1}. #${w.pr}${w.draft ? " (draft)" : ""} rank ${w.rank}: ${w.builds.join(", ")}, realizes ${w.realizes.join(", ")}${w.waits?.length ? `, waits on ${w.waits.join(", ")}` : ""}${w.note ? `, ${w.note}` : ""}`),
  ...(line.noRecord.length ? [`Left out, no build record: ${line.noRecord.map((n) => `#${n}`).join(", ")}`] : []),
];

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2), root = new URL("../../../..", import.meta.url).pathname;
  const arg = (name: string): string | undefined => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  await runMain(Effect.gen(function* () {
    const origin = yield* runProcess({ feature: "essence-line", command: "git", args: ["remote", "get-url", "origin"], cwd: root });
    const repo = arg("--repo") ?? (/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/.exec(origin.stdout.trim())?.[1] ?? "");
    if (repo === "") return yield* new CannotRun({ message: "no repository: pass --repo <owner/name>" });
    const { checkViewInterfaces } = yield* Effect.promise(() => import("../checks/check-view-interfaces.ts"));
    const { rankViews } = yield* Effect.promise(() => import("../../scripts/claims.ts"));
    for (const l of linesOfLine(yield* queuedLine(root, repo, rankViews((yield* checkViewInterfaces()).edges)))) console.log(l);
  }));
}
