#!/usr/bin/env node
// Prints the waiting line in turn (EE-742): every open pull request that carries a build record, ordered by the rank
// of the views its builds realize (./rank.ts), a tie to the lower number. It reads GitHub and nothing a person keeps.
//
//   node packages/daedalus/src/essence/line.ts [--repo <owner/name>]
//
// The ready go first (EE-744): a pull request whose base is main and whose decisions and plan lines are on main. Each
// other one says what it waits on. It does not read checks or verdicts, and it gives no turn.
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { BuildRecord, FIVE_STEP } from "../../scripts/preflight.ts";
import { buildIdOf } from "../builds.ts";
import { inTurn } from "./rank.ts";

const Pulls = Schema.Array(Schema.Struct({ number: Schema.Number, title: Schema.String, draft: Schema.Boolean, head: Schema.Struct({ sha: Schema.String }), base: Schema.optional(Schema.Struct({ ref: Schema.String })) }));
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

export interface Waiting { readonly pr: number; readonly title: string; readonly draft: boolean; readonly builds: readonly string[]; readonly realizes: readonly string[]; readonly rank: number; readonly base?: string; readonly decisions: readonly string[]; readonly planLines: readonly string[]; readonly waits?: readonly string[] }
export interface Line { readonly waiting: readonly Waiting[]; readonly noRecord: readonly number[] }

/** The open pull requests of `repo` that carry a build record, in turn, and the numbers of those that carry none. */
export const waitingLine = Effect.fn("essence.waitingLine")(function* (root: string, repo: string, rank: ReadonlyMap<string, number>) {
  const found: { pr: number; title: string; draft: boolean; builds: string[]; realizes: string[]; base?: string; decisions: string[]; planLines: string[] }[] = [], noRecord: number[] = [];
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
    found.push({ pr: pull.number, title: pull.title, draft: pull.draft, builds, realizes, ...(pull.base ? { base: pull.base.ref } : {}), decisions, planLines });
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

/** What the command prints. Pure. */
export const linesOfLine = (line: Line): string[] => [
  ...line.waiting.map((w, i) => `${i + 1}. #${w.pr}${w.draft ? " (draft)" : ""} rank ${w.rank}: ${w.builds.join(", ")}, realizes ${w.realizes.join(", ")}${w.waits?.length ? `, waits on ${w.waits.join(", ")}` : ""}`),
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
    for (const l of linesOfLine(yield* readyLine(root, repo, rankViews((yield* checkViewInterfaces()).edges)))) console.log(l);
  }));
}
