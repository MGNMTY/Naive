// Reads what the bugs of two logs are worked out from (EE-804): the logs, matched by Microsoft's SARIF tool (EE-735), the
// build records that name a finding, the claims, git and GitHub. What can't be read stops the reading: an answer that
// nobody repairs a bug would otherwise rest on a question nobody asked.
import { createRequire } from "node:module";
import { join } from "node:path";
import { Effect, Schema } from "effect";
import type { Log } from "sarif";
import { CannotRun, Refused } from "../../effect-base/src/errors.ts";
import { Files, readJson } from "../../effect-base/src/fs.ts";
import { ClaimRefs, ClaimRefsGit, repoOf } from "./claims.ts";
import { BuildRecord } from "./preflight.ts";
import { BUILD_DIRS, buildIdOf } from "../src/builds.ts";
import { type Bug, bugsOf, failuresOf, filesKey, goneFrom, ranIn, type Repair, type Seen } from "../src/rules/bugs.ts";
import { out, read, run } from "../src/essence/state.ts";

const Shape = Schema.Struct({ version: Schema.Literal("2.1.0"), runs: Schema.NonEmptyArray(Schema.Struct({ versionControlProvenance: Schema.optional(Schema.Array(Schema.Struct({ repositoryUri: Schema.String, revisionId: Schema.optional(Schema.String) }))) })) });
const refuse = (message: string) => new Refused({ rule: "usage", message });

/** A log with the one commit it was made on. */
const logAt = Effect.fn("essence.bugs.log")(function* (file: string) {
  const raw = yield* readJson(file).pipe(Effect.mapError((e) => refuse(`${file} can't be read as a log: ${e.message}`)));
  const shape = yield* Schema.decodeUnknownEffect(Shape)(raw).pipe(Effect.mapError(() => refuse(`${file} is no SARIF 2.1.0 log`)));
  const from = new Set(shape.runs.flatMap((r) => (r.versionControlProvenance ?? []).map((v) => `${v.repositoryUri} ${v.revisionId ?? ""}`)));
  const [repository = "", revision = ""] = from.size === 1 ? [...from][0]!.split(" ") : [];
  if (!/^[0-9a-f]{40,64}$/.test(revision) || shape.runs.some((r) => (r.versionControlProvenance ?? []).length === 0)) return yield* refuse(`${file} does not say which one commit it was made on. \`daedalus check all\` writes it where every change is committed and the remote has an address`);
  return { log: raw as Log, repository, revision };
});

/** The failures of both logs with the same id on the same finding. The tool gives each finding its id, and says what the later log no longer holds. */
const matched = Effect.fn("essence.bugs.match")(function* (root: string, first: Log, second: Log | null) {
  const program = yield* Effect.try({ try: () => createRequire(join(root, "package.json"))("@microsoft/sarif-multitool") as string, catch: () => new CannotRun({ message: "Microsoft's SARIF tool, which says whether two findings are the same one, is not installed here: npm install --save-dev @microsoft/sarif-multitool" }) });
  const fs = yield* Files, dir = yield* fs.makeTempDirectory("essence-bugs-");
  const match = Effect.fnUntraced(function* (log: Log, name: string, before?: string) {
    yield* fs.writeText(join(dir, `${name}.sarif`), JSON.stringify(failuresOf(log)));
    yield* out(dir, program, ["match-results-forward", `${name}.sarif`, ...(before === undefined ? [] : ["--previous", before]), "--output-file-path", `${name}-matched.sarif`]);
    return (yield* readJson(join(dir, `${name}-matched.sarif`))) as Log;
  });
  return yield* Effect.gen(function* () {
    return { first: yield* match(first, "first"), second: second === null ? null : yield* match(second, "second", "first-matched.sarif") };
  }).pipe(Effect.ensuring(Effect.ignore(fs.remove(dir))));
});

/** Every finding a build record names, at HEAD and on the branch of each claim, with who holds the claim of that build. */
const repairsOf = Effect.fn("essence.bugs.repairs")(function* (root: string) {
  const refs = yield* ClaimRefs, claims = yield* refs.list(), found: Repair[] = [], seen = new Set<string>();
  const add = Effect.fnUntraced(function* (at: string, path: string) {
    const build = buildIdOf(path), record = yield* read(BuildRecord, path, yield* out(root, "git", ["show", `${at}:${path}`]));
    if (build === undefined || seen.has(build) || record.repairs === undefined) return;
    seen.add(build);
    // A change that landed as one commit holds its claims in the middle of its message, where git sees no trailer.
    const builders = [...new Set((yield* out(root, "git", ["log", "--format=%B", at, "--", path])).split("\n").filter((l) => l.startsWith(`Claim: ${build} `)).map((l) => l.slice(`Claim: ${build} `.length).trim()))];
    for (const r of record.repairs) found.push({ ...r, build, builders, heldBy: claims.find((c) => c.claim.build === build)?.claim.agent ?? null });
  });
  // A branch that holds a claim is newer than what HEAD has of its record.
  for (const { claim } of claims) for (const path of yield* refs.changed(claim.branch)) if (buildIdOf(path) === claim.build && (yield* run(root, "git", ["cat-file", "-e", `origin/${claim.branch}:${path}`])).status === 0) yield* add(`origin/${claim.branch}`, path);
  const named = yield* run(root, "git", ["grep", "-l", '"repairs"', "HEAD", "--", ...BUILD_DIRS]);
  // git grep ends with 1 when nothing matches.
  if (named.status !== 0 && named.status !== 1) return yield* new CannotRun({ message: `git grep: ${named.stderr.trim()}` });
  for (const line of named.stdout.split("\n").filter(Boolean)) yield* add("HEAD", line.slice("HEAD:".length));
  return found;
});

const Pulls = Schema.Array(Schema.Struct({ number: Schema.Number, head: Schema.Struct({ sha: Schema.String }) }));
const Status = Schema.Struct({ statuses: Schema.Array(Schema.Struct({ context: Schema.String, state: Schema.String })) });
/** Who confirmed the change a commit came with: the independent verifier, on the head of its pull request. */
const confirmedBy = Effect.fn("essence.bugs.confirmed")(function* (root: string, repo: string, commit: string) {
  const statusOf = (sha: string) => out(root, "gh", ["api", `repos/${repo}/commits/${sha}/status`]).pipe(Effect.flatMap((text) => read(Status, "statuses", text)));
  const asked = yield* run(root, "gh", ["api", `repos/${repo}/commits/${commit}/pulls`]);
  // A commit GitHub does not have yet came with no pull request, so nobody confirmed it.
  if (/No commit found/.test(asked.stderr)) return null;
  if (asked.status !== 0) return yield* new CannotRun({ message: `gh api commits/${commit}/pulls: ${asked.stderr.trim()}` });
  for (const pull of yield* read(Pulls, "pull requests", asked.stdout)) {
    if ((yield* statusOf(pull.head.sha)).statuses.some((s) => s.context === "verifier" && s.state === "success")) return `the independent verifier of pull request ${pull.number}`;
  }
  return null;
});

/** Every bug of the log at `first`, as it stands by the one at `second`. */
export const readBugs = Effect.fn("essence.bugs")(function* (root: string, first: string, second: string | null, agent?: string) {
  const a = yield* logAt(first), b = second === null ? null : yield* logAt(second);
  if (b !== null && a.repository !== b.repository) return yield* refuse(`the two logs are of two repositories, ${a.repository} and ${b.repository}`);
  if (b !== null && (yield* run(root, "git", ["merge-base", "--is-ancestor", a.revision, b.revision])).status !== 0) return yield* refuse(`${b.revision} does not come after ${a.revision} here, so the second log can't show what became of the first`);
  const both = yield* matched(root, a.log, b?.log ?? null);
  const found: Seen = { log: both.first, revision: a.revision, ran: ranIn(a.log) }, later: Seen | null = b === null ? null : { log: both.second!, revision: b.revision, ran: ranIn(b.log) };
  const by = new Map<string, string>(), confirmed = new Map<string, string>(), repo = repoOf(a.repository);
  for (const files of goneFrom(found, later)) {
    const commit = (yield* out(root, "git", ["log", "-1", "--format=%H", `${a.revision}..${b!.revision}`, "--", ...files.map((f) => `:(literal)${f}`)])).trim();
    if (commit === "" || by.has(filesKey(files))) continue;
    by.set(filesKey(files), commit);
    const who = repo === null || confirmed.has(commit) ? null : yield* confirmedBy(root, repo, commit);
    if (who !== null) confirmed.set(commit, who);
  }
  return bugsOf(found, later, yield* repairsOf(root), { by, confirmed }, agent) satisfies readonly Bug[];
});

/** `readBugs` with the claims as GitHub has them. */
export const readBugsHere = (root: string, first: string, second: string | null, agent?: string) => readBugs(root, first, second, agent).pipe(Effect.provide(ClaimRefsGit(root)));
