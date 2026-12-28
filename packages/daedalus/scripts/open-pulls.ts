// The open pull requests of the repository and what each one changes, for the preflight's checks that compare one
// pull request with the others (catch-up.ts, decisions-ids.ts). GitHub is asked for the listing alone. The commits come
// through git, which the repository's API limit does not count, and every pull request is read at the head the listing
// named, so one pushed to in the middle of a run is read whole as it was. A read that fails is CannotRun, exit code 2.
//
//   readPulls(root, repo)        every open pull request, one listing
//   readPull(root, repo, pr)     one pull request, open or not
//   changesOf(root, pulls)       the paths each one changes since it left its base branch, by its number
//   fileAt(root, sha, path)      one file at one of those heads

import { Effect, Schema } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Process } from "../../effect-base/src/process.ts";

/** One pull request as GitHub lists it: its head commit, and the branch it asks to join. */
export const Pull = Schema.Struct({ number: Schema.Number, sha: Schema.String, base: Schema.String, author: Schema.String, opened: Schema.String, body: Schema.String });
export type Pull = typeof Pull.Type;
const PULL_JQ = "{number, sha: .head.sha, base: .base.ref, author: .user.login, opened: .created_at, body: (.body // \"\")}";

/** One path a pull request adds, changes or removes. A renamed file is its old path removed and its new one added. */
export interface Change { readonly status: "added" | "changed" | "removed"; readonly path: string }

const ok = Effect.fnUntraced(function* (root: string, command: string, args: readonly string[]) {
  const r = yield* (yield* Process).run({ feature: "open pull requests", command, args, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `${command} ${args.join(" ").slice(0, 300)}: ${r.stderr.trim() || r.stdout.trim()}` });
  return r.stdout;
});

const decodePull = (line: string) => Schema.decodeUnknownEffect(Schema.fromJsonString(Pull))(line).pipe(
  Effect.mapError((e) => new CannotRun({ message: `gh api pulls did not answer a pull request: ${e.message}` })));

/** The open pull requests, read through `gh api` (REST, read only). */
export const readPulls = Effect.fn("openPulls.readPulls")(function* (root: string, repo: string) {
  const text = yield* ok(root, "gh", ["api", "--paginate", `repos/${repo}/pulls?state=open&per_page=100`, "--jq", `.[] | ${PULL_JQ}`]);
  return yield* Effect.forEach(text.split("\n").filter(Boolean), decodePull);
});

/** One pull request, open or not. */
export const readPull = Effect.fn("openPulls.readPull")(function* (root: string, repo: string, pr: number) {
  return yield* decodePull(yield* ok(root, "gh", ["api", `repos/${repo}/pulls/${pr}`, "--jq", PULL_JQ]));
});

/** What `git diff --name-status --no-renames -z` printed: a letter and a path in turn. Pure. */
function changesIn(text: string): Change[] {
  const cells = text.split("\0"), out: Change[] = [];
  for (let i = 0; i + 1 < cells.length; i += 2) out.push({ status: cells[i] === "A" ? "added" : cells[i] === "D" ? "removed" : "changed", path: cells[i + 1]! });
  return out;
}

/** The paths each pull request changes since it left its base branch, at the head it was listed with. What it holds
 *  only because it merged a newer main than its base branch did is not its own change. */
export const changesOf = Effect.fn("openPulls.changesOf")(function* (root: string, pulls: readonly Pull[]) {
  if (pulls.length === 0) return new Map<number, readonly Change[]>();
  const tips = new Map((yield* ok(root, "git", ["ls-remote", "origin", "refs/heads/*"])).split("\n").filter(Boolean)
    .map((l) => { const [sha = "", ref = ""] = l.split("\t"); return [ref.replace(/^refs\/heads\//, ""), sha] as const; }));
  const pairs = yield* Effect.forEach(pulls, (p) => {
    const tip = tips.get(p.base);
    return tip === undefined ? Effect.fail(new CannotRun({ message: `#${p.number} asks to join ${p.base}, and origin has no such branch` })) : Effect.succeed({ p, tip });
  });
  const main = tips.get("main");
  // A shallow clone, as a cloud machine makes, does not hold where a pull request left its base: fetch the rest once.
  const shallow = (yield* ok(root, "git", ["rev-parse", "--is-shallow-repository"])).trim() === "true";
  // What this clone holds is not asked for: a head that is not pushed yet, which ship/before-push.ts asks about, is not on origin.
  const wanted = [...new Set([...(main === undefined ? [] : [main]), ...pairs.flatMap(({ p, tip }) => [tip, p.sha])])];
  const probe = yield* Process;
  const absent = yield* Effect.filter(wanted, (sha) => Effect.map(probe.run({ feature: "open pull requests", command: "git", args: ["cat-file", "-e", `${sha}^{commit}`], cwd: root }), (r) => r.status !== 0), { concurrency: 8 });
  if (shallow || absent.length > 0) yield* ok(root, "git", ["-c", "gc.auto=0", "-c", "maintenance.auto=false", "fetch", "-q", "--no-tags", "--no-write-fetch-head", ...(shallow ? ["--unshallow"] : []), "origin", ...(absent.length > 0 ? absent : [main ?? "HEAD"])]);
  const changed = (from: string, to: string) =>
    ok(root, "git", ["diff", "--name-status", "--no-renames", "-z", `${from}...${to}`]).pipe(Effect.map(changesIn));
  return new Map(yield* Effect.forEach(pairs, Effect.fnUntraced(function* ({ p, tip }) {
    const all = yield* changed(tip, p.sha);
    if (main === undefined || p.base === "main") return [p.number, all] as const;
    // The main it holds may be newer than the one its base holds: what main changed in between, and it did not, is not its own.
    const held = (yield* ok(root, "git", ["merge-base", main, p.sha])).trim();
    const moved = new Set((yield* changed(tip, held)).map((c) => c.path));
    const past = new Set((yield* changed(held, p.sha)).map((c) => c.path));
    return [p.number, all.filter((c) => !moved.has(c.path) || past.has(c.path))] as const;
  }), { concurrency: 8 }));
});

/** One file at a head `changesOf` has read. */
export const fileAt = (root: string, sha: string, path: string) => ok(root, "git", ["show", `${sha}:${path}`]);
