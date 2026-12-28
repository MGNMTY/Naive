#!/usr/bin/env node
// Prints the waiting line in turn (EE-742): every open pull request that carries a build record, ordered by the rank
// of the views its builds realize (./rank.ts), a tie to the lower number. It reads GitHub and nothing a person keeps.
//
//   node packages/daedalus/src/essence/line.ts [--repo <owner/name>]
//
// It does not say which pull requests wait on a decision or a plan line that is not on main, and it gives no turn.
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { BuildRecord } from "../../scripts/preflight.ts";
import { buildIdOf } from "../builds.ts";
import { inTurn } from "./rank.ts";

const Pulls = Schema.Array(Schema.Struct({ number: Schema.Number, title: Schema.String, draft: Schema.Boolean, head: Schema.Struct({ sha: Schema.String }) }));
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

export interface Waiting { readonly pr: number; readonly title: string; readonly draft: boolean; readonly builds: readonly string[]; readonly realizes: readonly string[]; readonly rank: number }
export interface Line { readonly waiting: readonly Waiting[]; readonly noRecord: readonly number[] }

/** The open pull requests of `repo` that carry a build record, in turn, and the numbers of those that carry none. */
export const waitingLine = Effect.fn("essence.waitingLine")(function* (root: string, repo: string, rank: ReadonlyMap<string, number>) {
  const found: { pr: number; title: string; draft: boolean; builds: string[]; realizes: string[] }[] = [], noRecord: number[] = [];
  for (const pull of yield* pages(root, Pulls, `repos/${repo}/pulls?state=open`)) {
    const records = (yield* pages(root, Files, `repos/${repo}/pulls/${pull.number}/files`)).map((f) => f.filename).filter((f) => buildIdOf(f) !== undefined);
    if (records.length === 0) { noRecord.push(pull.number); continue; }
    const builds: string[] = [], realizes: string[] = [];
    for (const path of records) {
      const { content } = yield* api(root, Content, `repos/${repo}/contents/${path}?ref=${pull.head.sha}`);
      const record = yield* Effect.try({ try: () => JSON.parse(Buffer.from(content, "base64").toString("utf8")) as unknown, catch: () => new CannotRun({ message: `${path} of #${pull.number} is not JSON` }) })
        .pipe(Effect.flatMap((raw) => Schema.decodeUnknownEffect(BuildRecord)(raw)), Effect.mapError((e) => (e instanceof CannotRun ? e : new CannotRun({ message: `${path} of #${pull.number}: ${String(e)}` }))));
      builds.push(record.id);
      for (const view of record.realizes) if (!realizes.includes(view)) realizes.push(view);
    }
    found.push({ pr: pull.number, title: pull.title, draft: pull.draft, builds, realizes });
  }
  return { waiting: inTurn(found, rank), noRecord } satisfies Line;
});

/** What the command prints. Pure. */
export const linesOfLine = (line: Line): string[] => [
  ...line.waiting.map((w, i) => `${i + 1}. #${w.pr}${w.draft ? " (draft)" : ""} rank ${w.rank}: ${w.builds.join(", ")}, realizes ${w.realizes.join(", ")}`),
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
    for (const l of linesOfLine(yield* waitingLine(root, repo, rankViews((yield* checkViewInterfaces()).edges)))) console.log(l);
  }));
}
