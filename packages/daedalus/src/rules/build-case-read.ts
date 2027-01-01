// Reads who made each piece of evidence for a build's assurance case, when, and where it is (EE-801): from git, and from
// GitHub when a pull request is given. What was not read is left out, so no claim can rest on it.
import { extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DateTime, Effect, Schema } from "effect";
import type { BuildRecord } from "../../scripts/preflight.ts";
import type { Evidence, Made } from "./build-case.ts";
import type { BuildState, JudgedItem } from "../essence/build-things.ts";
import { out, read } from "../essence/state.ts";

const Pull = Schema.Struct({ html_url: Schema.String, updated_at: Schema.String, merge_commit_sha: Schema.NullOr(Schema.String), merged: Schema.Boolean, user: Schema.NullOr(Schema.Struct({ login: Schema.String })), head: Schema.Struct({ sha: Schema.String }) });
const Runs = Schema.Struct({ check_runs: Schema.Array(Schema.Struct({ name: Schema.String, conclusion: Schema.NullOr(Schema.String), started_at: Schema.NullOr(Schema.String), completed_at: Schema.NullOr(Schema.String), html_url: Schema.NullOr(Schema.String), app: Schema.optional(Schema.NullOr(Schema.Struct({ name: Schema.String }))) })) });
const Verdicts = Schema.Array(Schema.Struct({ context: Schema.String, state: Schema.String, created_at: Schema.String, target_url: Schema.optional(Schema.NullOr(Schema.String)), creator: Schema.optional(Schema.NullOr(Schema.Struct({ login: Schema.String }))) }));

/** A build of a change as `buildOf` reads it, with what the state command knows of it. */
export interface Asked { readonly path: string; readonly record: BuildRecord; readonly builders: readonly string[]; readonly readiness: BuildState; readonly claimed: boolean; readonly report: string | null }

/** When each judgement that stands was made. The last one of an item is the one that stands. */
export const judgedAt = (record: BuildRecord): Readonly<Partial<Record<JudgedItem, string>>> => Object.fromEntries((record.judged ?? []).map((j) => [j.item, j.at]));

/** How a run that judged something ends. One that was skipped or cancelled said nothing, so it is no evidence. */
const ENDED: ReadonlySet<string> = new Set(["success", "failure", "timed_out"]);

/** A file of Daedalus, where it can be opened from the repository: beside its source here, and under `node_modules` where it was installed. */
const ours = (root: string, file: string): string => relative(resolve(root), fileURLToPath(new URL(`${file}${extname(fileURLToPath(import.meta.url))}`, import.meta.url)));

const onGitHub = Effect.fn("essence.madeOnGitHub")(function* (root: string, repo: string, pr: number, report: string | null) {
  const api = <A>(schema: Schema.Codec<A, unknown>, what: string, path: string) => out(root, "gh", ["api", `repos/${repo}/${path}`]).pipe(Effect.flatMap((text) => read(schema, what, text)));
  const pull = yield* api(Pull, `pull request ${pr}`, `pulls/${pr}`), { sha } = pull.head;
  /** The last run of a check that judged a commit. */
  const ran = Effect.fnUntraced(function* (commit: string, check: string, name: string) {
    const { check_runs } = yield* api(Runs, "check runs", `commits/${commit}/check-runs?check_name=${check}&per_page=100`);
    const last = check_runs.filter((r) => r.name === check && r.conclusion !== null && ENDED.has(r.conclusion) && r.completed_at !== null).sort((a, b) => a.completed_at!.localeCompare(b.completed_at!)).at(-1);
    return last === undefined ? undefined : { name, version: commit, date: last.completed_at!, location: last.html_url ?? pull.html_url, by: [last.app?.name ?? "GitHub"], failed: last.conclusion !== "success",
      run: { name: `the check ${check}`, start: last.started_at ?? last.completed_at!, end: last.completed_at! } } satisfies Made;
  });
  const preflight = yield* ran(sha, "preflight", "the preflight's run on its pushed head"), test = yield* ran(sha, "test", "the tests' run on its pushed head");
  const joined = pull.merged && pull.merge_commit_sha !== null ? yield* ran(pull.merge_commit_sha, "test", "the tests' run on it joined with main") : undefined;
  const verdict = (yield* api(Verdicts, "verdicts", `commits/${sha}/statuses?per_page=100`)).filter((v) => v.context === "verifier" && (v.state === "success" || v.state === "failure")).sort((a, b) => a.created_at.localeCompare(b.created_at)).at(-1);
  return {
    "pull request": { name: `pull request ${pr}`, version: sha, date: pull.updated_at, location: pull.html_url, by: pull.user === null ? [] : [pull.user.login] },
    // The preflight that passed there is the answer, as it is for the build's facts (../essence/facts.ts). One that failed
    // there leaves the answer with the run made for this case, so that run is the evidence.
    ...(preflight === undefined || preflight.failed ? {} : { preflight }), ...(test === undefined ? {} : { test }), ...(joined === undefined ? {} : { "joined test": joined }),
    ...(verdict === undefined ? {} : { verifier: { name: "the independent verifier's verdict on its head", version: sha, date: verdict.created_at, location: report ?? verdict.target_url ?? pull.html_url, by: [verdict.creator?.login ?? "GitHub"], failed: verdict.state !== "success" } }),
  } satisfies Evidence;
});

/** Every piece of evidence found for one build of a change. */
export const madeOf = Effect.fn("essence.madeOf")(function* (root: string, change: { readonly base: string; readonly head: string }, asked: Asked, pull: { readonly repo: string; readonly pr: number } | null) {
  const now = DateTime.formatIso(yield* DateTime.now), git = (...args: readonly string[]) => out(root, "git", args).pipe(Effect.map((t) => t.trim()));
  const head = yield* git("rev-parse", change.head), base = yield* git("merge-base", change.base, change.head);
  /** A file or folder with who last changed it and when, as its commit says: the agents its Claim lines name, or its author. One from outside this repository is named as the installed Daedalus's. */
  const held = Effect.fnUntraced(function* (name: string, path: string) {
    const [when = "", author = "", ...claims] = path.startsWith("..") ? [] : (yield* git("log", "-1", "--format=%cI%n%an%n%(trailers:key=Claim,valueonly)", head, "--", path)).split("\n");
    const agents = [...new Set(claims.flatMap((c) => { const agent = c.trim().split(" ").slice(1).join(" "); return agent === "" ? [] : [agent]; }))];
    return { name: author === "" ? `${name}, as the installed Daedalus gives it` : name, version: head, date: when === "" ? now : when, location: path, by: agents.length > 0 ? agents : author === "" ? [] : [author] } satisfies Made;
  });
  const record = yield* held("its build record", asked.path), plan = yield* held("its plan line", `docs/master/five-step/${asked.record.five_step}.json`);
  return {
    record, "plan line": plan,
    git: { name: "its commits", version: head, date: yield* git("show", "-s", "--format=%cI", head), location: `${base.slice(0, 11)}..${head.slice(0, 11)}`, by: asked.builders, technique: "git" },
    views: yield* held("the views and what each uses", "docs/master"), method: yield* held("the activities of a build", ours(root, "../essence/activities")),
    preflight: { name: "the preflight, run for this case", version: head, date: now, location: ours(root, "../../scripts/preflight"), by: ["whoever asked for the case"], failed: asked.readiness !== "ready" },
    ...(asked.claimed ? { claim: { name: "its claim", version: head, date: now, location: `refs/claims/${asked.record.id}`, by: asked.builders } } : {}),
    ...(pull === null ? {} : yield* onGitHub(root, pull.repo, pull.pr, asked.report)),
  } satisfies Evidence;
});
