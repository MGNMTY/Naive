// The first-commit gate (D11 gate 5, EE-698): new work commits its failing test before its code. The preflight runs it on
// every build a change brings that main does not hold:
//
//   node packages/daedalus/scripts/preflight.ts --base <ref> [--head <ref>] [--proof-head <ref>]
//
// Gate 6 proves that the tests fail at the first commit a record names and pass at the head. Finished work cut into two
// commits passes that too. Counted on 2026-12-28, 74 of 107 open builds had been made so.
//
// Git shows three signs of it, and each refuses the build:
//   1. in one go: the first commit and the code are SECONDS apart or less, by the author's dates, which a rebase keeps;
//   2. put back: a file of the code stands in its finished form in a commit from before the first one;
//   3. beside: no code follows the first commit on its own line, because a merge brought it or it was there before.
//      A change that holds no code at all is an open build nobody has built, and shows no sign.
//
// The builds that existed when Torian answered (2026-12-28 04:38Z) are in LIST. Such a build merges when its record names
// EE-698 and says openly that the code came first, in `no_design` or in `code_came_first`. The list is read on the base,
// so a change can't add itself, and it may only shrink (preflight-baselines.ts). A base with no list asks nothing.
// A stricter test agreed after its code is EE-692's: a line of the spec's `written_after` that cites a decision in force
// on the base says so, and this gate leaves it alone.
//
// What it does not prove: that a test was written before the code. Somebody who writes both and commits them minutes
// apart, or sets the dates, shows no sign.

import { Effect, Schema } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { runProcess } from "../../effect-base/src/process.ts";

/** The builds whose code came first and that may merge when they say so. */
export const LIST = "packages/daedalus/scripts/first-commit-late.json";
export const DECISION = "EE-698";
/** Two commits this close were made in one go: nobody writes the code between them. */
export const SECONDS = 2;

const Listed = Schema.fromJsonString(Schema.Struct({ builds: Schema.Array(Schema.String) }));
const BuildText = Schema.fromJsonString(Schema.Struct({
  decisions: Schema.Array(Schema.String), no_design: Schema.optional(Schema.String), code_came_first: Schema.optional(Schema.String),
  spec: Schema.optional(Schema.Struct({
    acceptance: Schema.Array(Schema.String),
    written_after: Schema.optional(Schema.Array(Schema.Struct({ agreed_by: Schema.String }))),
  })),
}));
const Status = Schema.fromJsonString(Schema.Struct({ status: Schema.String }));

/** What the gate says of one build: refused with the reason, or let through on the sentence its record holds. */
export interface FirstCommit { readonly build: string; readonly passes: boolean; readonly says: string }
/** One commit as the gate reads it: the author's second, its parents, and the blob each file has after it. */
interface Commit { readonly sha: string; readonly at: number; readonly parents: readonly string[]; readonly files: ReadonlyMap<string, string> }

const GONE = /^0+$/;
/** Documents, records and the list of tests: no code of a build. */
const notWork = (path: string): boolean => /^docs\/|\.md$|\.lock\.json$/.test(path) || path === "test.ts" || path === "package-lock.json";
const isTest = (path: string): boolean => /(-test|-for-tests?|fixture)[^/]*\.(m?ts|mjs|json)$|\/tests?\//.test(path);

/** What a record says of the order, or undefined when it says nothing. Pure. */
export function saidOpenly(record: { readonly no_design?: string | undefined; readonly code_came_first?: string | undefined }): string | undefined {
  if (record.code_came_first?.trim()) return record.code_came_first;
  return record.no_design?.includes(DECISION) ? record.no_design : undefined;
}

/** The commits `git log --raw -z` printed, newest first. Pure. */
export function readCommits(log: string): Commit[] {
  return log.split("\x01").slice(1).map((text) => {
    const [head = "", ...fields] = text.split("\0");
    const [sha = "", at = "", parents = ""] = head.split("|");
    const files = new Map<string, string>();
    const rest = fields.filter((f) => f.trim() !== "");
    for (let i = 0; i + 1 < rest.length; i += 2) files.set(rest[i + 1]!, rest[i]!.trim().split(" ")[3] ?? "");
    return { sha, at: Number(at), parents: parents.split(" ").filter(Boolean), files };
  });
}

/**
 * The sign that the first commit was made after the code, or undefined. `before` holds the commits up to and with the
 * first one that main does not hold, `later` the ones that stand on it, oldest first, `beside` the rest of the change. Pure.
 */
export function lateSign(first: string, before: readonly Commit[], later: readonly Commit[], beside: readonly Commit[]): string | undefined {
  const own = later.filter((c) => c.parents.length === 1);
  const skeleton = before.find((c) => c.sha === first);
  // A build of tests alone has no code: its own files are then what follows the first commit.
  const codeIn = (c: Commit) => [...c.files.keys()].filter((f) => !notWork(f) && !isTest(f));
  const workIn = own.some((c) => codeIn(c).length > 0) ? codeIn : (c: Commit) => [...c.files.keys()].filter((f) => !notWork(f));
  const code = own.filter((c) => workIn(c).length > 0);
  if (code.length === 0) {
    if (![...before, ...beside].some((c) => c.sha !== first && c.parents.length === 1 && codeIn(c).length > 0)) return undefined;
    return `no code follows ${first.slice(0, 9)} on its own line: it was made after finished code, or put beside it and merged with it`;
  }
  for (const c of code) {
    for (const file of workIn(c)) {
      const blob = c.files.get(file)!;
      // What the file held at the first commit is not something the code puts back.
      if (GONE.test(blob) || before.find((x) => x.files.has(file))?.files.get(file) === blob) continue;
      const stood = before.find((x) => x.sha !== first && x.files.get(file) === blob);
      if (stood !== undefined) return `${file} already stood in ${stood.sha.slice(0, 9)}, before ${first.slice(0, 9)}, as ${c.sha.slice(0, 9)} puts it back`;
    }
  }
  const apart = skeleton === undefined ? Infinity : code[0]!.at - skeleton.at;
  return apart <= SECONDS ? `${first.slice(0, 9)} and its code ${code[0]!.sha.slice(0, 9)} were made ${apart} s apart` : undefined;
}

const runGit = (root: string, args: readonly string[]) => runProcess({ feature: "first-commit", command: "git", args, cwd: root });
const git = Effect.fnUntraced(function* (root: string, args: readonly string[]) {
  const r = yield* runGit(root, args);
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim() || `exit ${r.status}`}` });
  return r.stdout;
});
/** A file at a commit, read as `schema`, or undefined when the commit has no such file. */
const readAt = Effect.fnUntraced(function* <A>(root: string, ref: string, path: string, schema: Schema.Codec<A, string>) {
  if ((yield* git(root, ["ls-tree", "--name-only", ref, "--", path])).trim() === "") return undefined;
  return yield* Schema.decodeUnknownEffect(schema)(yield* git(root, ["show", `${ref}:${path}`])).pipe(
    Effect.mapError((e) => new CannotRun({ message: `${path} at ${ref}: ${e.message}` })));
});
const commits = Effect.fnUntraced(function* (root: string, range: readonly string[]) {
  return readCommits(yield* git(root, ["log", "-z", "--topo-order", "--raw", "--no-abbrev", "--no-renames", "--format=%x01%H|%at|%P", ...range]));
});

/** The gate on the builds of a change that main does not hold: each one's record and the first commit it resolves to. */
export const firstCommits = Effect.fn("preflight.firstCommits")(function* (
  root: string, base: string, target: string, builds: readonly { readonly id: string; readonly path: string; readonly skeleton: string | null }[],
) {
  const list = yield* readAt(root, base, LIST, Listed);
  if (list === undefined) return [];
  const out: FirstCommit[] = [];
  for (const { id, path, skeleton } of builds) {
    const record = yield* readAt(root, target, path, BuildText);
    if (record === undefined) continue;
    const said = saidOpenly(record), names = record.decisions.includes(DECISION);
    if (list.builds.includes(id)) {
      out.push(said === undefined ? { build: id, passes: false, says: "it is on the list of builds whose code came first, and its record says nothing about it" }
        : !names ? { build: id, passes: false, says: `its record says how it was made, and does not name ${DECISION} in \`decisions\`` }
        : { build: id, passes: true, says: said });
      continue;
    }
    if (skeleton === null || record.spec === undefined || record.spec.acceptance.length === 0) continue;
    const decided = yield* Effect.forEach(record.spec.written_after ?? [], (t) => /^EE-\d+$/.test(t.agreed_by) ? readAt(root, base, `docs/decisions/${t.agreed_by}.json`, Status) : Effect.succeed(undefined));
    if (decided.some((d) => d?.status === "in-force")) continue;
    const before = yield* commits(root, [skeleton, `^${base}`]);
    const later = yield* commits(root, [`--ancestry-path=${skeleton}`, `${skeleton}..${target}`, `^${base}`]);
    const read = new Set([...before, ...later].map((c) => c.sha));
    const beside = (yield* commits(root, [target, `^${base}`])).filter((c) => !read.has(c.sha));
    const sign = lateSign(skeleton, before, later.reverse(), beside);
    if (sign !== undefined) out.push({ build: id, passes: false, says: names ? `${sign}, and it is not on the list ${DECISION} closed` : sign });
  }
  return out;
});

/** What the gate prints. Pure. */
export function firstCommitLines(found: readonly FirstCommit[]): string[] {
  return found.flatMap((f) => f.passes
    ? [`note  first commit: ${f.build} was built before its failing test was committed (${DECISION}). Its record says: ${f.says}`]
    : [`FAIL  first commit: ${f.build}: ${f.says}`,
      `  A build on ${LIST} names ${DECISION} in \`decisions\` and says in \`no_design\` or \`code_came_first\` that the code came first. New work commits its failing test, then writes the code; a person's decision under \`written_after\` lets a stricter test come later (EE-692).`]);
}
