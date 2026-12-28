// The first-commit gate (D11 gate 5, EE-698): new work commits its failing test before its code. The preflight runs it on
// every build a change brings that main does not hold:
//
//   node packages/daedalus/scripts/preflight.ts --base <ref> [--head <ref>] [--proof-head <ref>]
//
// Gate 6 proves that the tests fail at the first commit a record names and pass at the head. Finished work cut into two
// commits passes that too. Counted on 2026-12-28, 75 of 107 open builds had been made so.
//
// Git shows three signs of it, and each refuses the build:
//   1. in one go: the first commit and the code are SECONDS apart or less, by the author's dates, which a rebase keeps;
//   2. put back: a file of the code stands in its finished form in a commit from before the first one;
//   3. beside: no code follows the first commit on its own line, because a merge brought it or it was there before.
//      A change that holds no code at all is an open build nobody has built, and shows no sign.
//
// Work whose code existed at MOMENT, when Torian answered (EE-698), merges when its record names EE-698 and says openly how
// it was made, in `no_design` or in `code_came_first`. The author's dates show that the code existed. Where the commits were
// made again later, the record names the commit or the pull request that holds the older code, and the reviewer looks
// there. New work can't use EE-698. A base that does not hold EE-698 in force asks nothing.
// A stricter test agreed after its code is EE-692's: a line of the spec's `written_after` that cites a decision in force
// on the base says so, and this gate leaves it alone.
//
// What it does not prove: that a test was written before the code. Somebody who writes both and commits them minutes
// apart, or sets the dates, shows no sign.

import { Effect, Schema } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { runProcess } from "../../effect-base/src/process.ts";

export const DECISION = "EE-698";
/** The minute of Torian's answer: code from before it may have been written before its test. */
export const MOMENT = "2026-12-28T04:38Z";
/** Two commits this close were made in one go: nobody writes the code between them. */
export const SECONDS = 2;

/** What the two gates on the order read of a build record. */
export const BuildText = Schema.fromJsonString(Schema.Struct({
  decisions: Schema.Array(Schema.String), no_design: Schema.optional(Schema.String), code_came_first: Schema.optional(Schema.String),
  spec: Schema.optional(Schema.Struct({
    acceptance: Schema.Array(Schema.String),
    written_after: Schema.optional(Schema.Array(Schema.Struct({ agreed_by: Schema.String }))),
  })),
}));
export const Status = Schema.fromJsonString(Schema.Struct({ status: Schema.String }));

/** What the gate says of one build: refused with the reason, or let through on the sentence its record holds. */
export interface FirstCommit { readonly build: string; readonly passes: boolean; readonly says: string }
/** One commit as the gate reads it: the author's second, its parents, and the blob each file has after it. */
interface Commit { readonly sha: string; readonly at: number; readonly parents: readonly string[]; readonly files: ReadonlyMap<string, string> }

const GONE = /^0+$/;
/** Documents, records and the list of tests: no code of a build. */
const notWork = (path: string): boolean => /^docs\/|\.md$|\.lock\.json$/.test(path) || path === "test.ts" || path === "package-lock.json";
const isTest = (path: string): boolean => /(-test|-for-tests?|fixture)[^/]*\.(m?ts|mjs|json)$|\/tests?\//.test(path);
/** Whether a file is code of a build: no document, record or test. Pure. */
export const isCode = (path: string): boolean => !notWork(path) && !isTest(path);

/** What a record says of the order, or undefined when it says nothing. Pure. */
export function saidOpenly(record: { readonly no_design?: string | undefined; readonly code_came_first?: string | undefined }): string | undefined {
  if (record.code_came_first?.trim()) return record.code_came_first;
  return record.no_design?.includes(DECISION) ? record.no_design : undefined;
}
/** The commit or pull request a sentence names as the place of older code, or undefined. Pure. */
const olderCode = (said: string): string | undefined => said.match(/#\d+|\b(?=[0-9a-f]*\d)[0-9a-f]{7,40}\b/)?.[0];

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
  const codeIn = (c: Commit) => [...c.files.keys()].filter(isCode);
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

/** Whether a commit of the change shows that this build's code, or a part of it, existed at MOMENT. Pure. */
export function existedThen(first: string, later: readonly Commit[], all: readonly Commit[]): boolean {
  const code = (c: Commit) => [...c.files.keys()].filter(isCode);
  const own = new Set(later.filter((c) => c.parents.length === 1).flatMap(code));
  const end = Date.parse(MOMENT) / 1000 + 60;
  return all.some((c) => c.sha !== first && c.parents.length === 1 && c.at < end && code(c).some((f) => own.size === 0 || own.has(f)));
}

const runGit = (root: string, args: readonly string[]) => runProcess({ feature: "first-commit", command: "git", args, cwd: root });
const git = Effect.fnUntraced(function* (root: string, args: readonly string[]) {
  const r = yield* runGit(root, args);
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim() || `exit ${r.status}`}` });
  return r.stdout;
});
/** A file at a commit, read as `schema`, or undefined when the commit has no such file. */
export const readAt = Effect.fnUntraced(function* <A>(root: string, ref: string, path: string, schema: Schema.Codec<A, string>) {
  if ((yield* git(root, ["ls-tree", "--name-only", ref, "--", path])).trim() === "") return undefined;
  return yield* Schema.decodeUnknownEffect(schema)(yield* git(root, ["show", `${ref}:${path}`])).pipe(
    Effect.mapError((e) => new CannotRun({ message: `${path} at ${ref}: ${e.message}` })));
});
/** The commits of a range, newest first, with the files each one changes. */
export const commits = Effect.fnUntraced(function* (root: string, range: readonly string[]) {
  return readCommits(yield* git(root, ["log", "-z", "--topo-order", "--raw", "--no-abbrev", "--no-renames", "--format=%x01%H|%at|%P", ...range]));
});

/** Whether a decision in force on the base lets a stricter test of this build come after its code (EE-692). */
export const allowedLater = Effect.fnUntraced(function* (root: string, base: string, lines: readonly { readonly agreed_by: string }[] = []) {
  const decided = yield* Effect.forEach(lines, (t) => /^EE-\d+$/.test(t.agreed_by) ? readAt(root, base, `docs/decisions/${t.agreed_by}.json`, Status) : Effect.succeed(undefined));
  return decided.some((d) => d?.status === "in-force");
});

/** The gate on the builds of a change that main does not hold: each one's record and the first commit it resolves to. */
export const firstCommits = Effect.fn("preflight.firstCommits")(function* (
  root: string, base: string, target: string, builds: readonly { readonly id: string; readonly path: string; readonly skeleton: string | null }[],
) {
  if ((yield* readAt(root, base, `docs/decisions/${DECISION}.json`, Status))?.status !== "in-force") return [];
  const out: FirstCommit[] = [];
  for (const { id, path, skeleton } of builds) {
    const record = yield* readAt(root, target, path, BuildText);
    if (record === undefined || skeleton === null || record.spec === undefined || record.spec.acceptance.length === 0) continue;
    if (yield* allowedLater(root, base, record.spec.written_after)) continue;
    const before = yield* commits(root, [skeleton, `^${base}`]);
    const later = (yield* commits(root, [`--ancestry-path=${skeleton}`, `${skeleton}..${target}`, `^${base}`])).reverse();
    const read = new Set([...before, ...later].map((c) => c.sha));
    const beside = (yield* commits(root, [target, `^${base}`])).filter((c) => !read.has(c.sha));
    const sign = lateSign(skeleton, before, later, beside), said = saidOpenly(record);
    if (sign === undefined && said === undefined) continue;
    const says = (passes: boolean, text: string) => out.push({ build: id, passes, says: text });
    if (said === undefined) says(false, `${sign}, and its record says nothing about it`);
    else if (!record.decisions.includes(DECISION)) says(false, `its record says how it was made, and does not name ${DECISION} in \`decisions\``);
    else if (existedThen(skeleton, later, [...before, ...later, ...beside])) says(true, said);
    else if (olderCode(said) !== undefined) says(true, `${said} The commits here are from after ${MOMENT}. The reviewer checks that ${olderCode(said)} holds this code from before it.`);
    else says(false, `its code was committed after ${MOMENT}, so ${DECISION} does not cover it`);
  }
  return out;
});

/** What the gate prints. Pure. */
export function firstCommitLines(found: readonly FirstCommit[]): string[] {
  return found.flatMap((f) => f.passes
    ? [`note  first commit: ${f.build} does not show that its failing test came first (${DECISION}). Its record says: ${f.says}`]
    : [`FAIL  first commit: ${f.build}: ${f.says}`,
`  Work whose code existed at ${MOMENT} names ${DECISION} in \`decisions\` and says in \`no_design\` or \`code_came_first\` that the code came first, or that the order can't be shown. If its commits were made again since, it names the commit or pull request that holds the older code. New work commits its failing test, then writes the code; a person's decision under \`written_after\` lets a stricter test come later (EE-692).`]);
}
