// The old designs and old code still on main, and whether anything uses them. docs/master/removals.json lists each old
// thing in one of three groups, and this check works out who uses it again on every run, so the list cannot go stale:
//
//   safe    a decision in force replaced it and no code or test uses it. The check fails when something starts to.
//   used    it was replaced, and something still uses it, named in `used_by`, or the decision is not on main yet. The
//           check fails when a named user stops using it, and says so when no user is left.
//   open    no decision on record replaced it. It is never removed before a person decides.
//
//   node packages/daedalus/src/checks/check-removals.ts                 check, exit 1 on a finding
//   node packages/daedalus/src/checks/check-removals.ts --users [id]    who uses each thing, and what its removal edits
//   node packages/daedalus/src/checks/check-removals.ts --root <dir>    read another checkout
//
// A thing is files (`paths`: a file, or a folder ending in `/`), or words in a design page (`passages`), or both. The
// pull request that removes a thing takes its entry out, because a path or a passage that is gone is a finding.
//
// A user is a tracked file outside the thing that holds the path of one of its files: a relative import, a path in a
// string, a script or a workflow. A name that several files share counts only when the path before it settles which.
// `names` finds the users of a thing no path names, such as a record type or a rule in words.
// Prose and ledgers are not users. They are what a removal has to edit, so --users prints them as `edits`: every
// Markdown file but a SKILL.md, everything under docs/, and the lists that name each file. A line of test.ts that runs
// one of the thing's own tests or names its design page is an edit too, and any other line of test.ts is a use.
//
// What it does not prove: a path a program puts together from pieces is not seen, and neither is a use from outside
// this repository. Read the thing's callers before removing it.

import { dirname, join, normalize } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";

/** The inventory. */
export const REMOVALS = "docs/master/removals.json";
const DECISIONS = "docs/decisions";

/** Lists that name every file they judge. Naming a file there is not using it. */
const LISTS = /^(docs\/|doc-claims\.lock\.json$|packages\/daedalus\/(scripts\/[^/]+\.json$|corpus\/|src\/[^/]+\.json$|src\/checks\/.*\.json$|src\/checks\/placed-test\.ts$|src\/testing\/shard-seconds\.ts$|src\/rules\/registry\.ts$)|packages\/naive\/src\/(checks\/[^/]+\.json$|platform\/direct-writes\.json$|terms\/bypass-guard-test\.ts$))/;

/** One old thing. */
export const Thing = Schema.Struct({
  id: Schema.String,
  group: Schema.Literals(["safe", "used", "open"]),
  what: Schema.String,
  /** The decisions that replaced it, each in force on main. */
  replaced_by: Schema.Array(Schema.String),
  /** A decision a person has made that main does not hold yet: what it says and where it is. */
  awaiting: Schema.optionalKey(Schema.String),
  paths: Schema.Array(Schema.String),
  passages: Schema.Array(Schema.Struct({ file: Schema.String, says: Schema.String })),
  /** What the thing is called where no path names it, such as a record type's id in quotes. A file that writes one uses it. */
  names: Schema.Array(Schema.String),
  /** Files that use it today. Not every user: enough to show it is used. */
  used_by: Schema.Array(Schema.String),
  /** Open pull requests that change it, which land before its removal. */
  pulls: Schema.Array(Schema.Number),
  /** What to know before removing it. */
  note: Schema.String,
});
export type Thing = typeof Thing.Type;

export const Removals = Schema.Struct({ says: Schema.String, things: Schema.Array(Thing) });
export type Removals = typeof Removals.Type;

const Decision = Schema.Struct({ id: Schema.String, status: Schema.String });
export type Decision = typeof Decision.Type;

/** One place a file's name is written: the file that holds it, and the path as written there. */
export interface Mention {
  readonly file: string;
  readonly path: string;
}

/** One file that names another tracked file or folder. */
export interface Link {
  readonly file: string;
  readonly target: string;
}

/** Who uses one thing, and what else names it. */
export interface Users {
  readonly users: readonly string[];
  readonly edits: readonly string[];
}

const baseOf = (path: string): string => path.slice(path.lastIndexOf("/") + 1);
const holds = (paths: readonly string[], file: string): boolean => paths.some((p) => p === file || (p.endsWith("/") && file.startsWith(p)));

/** The tracked file or folder a written path means, or null when it could mean several or none. Pure. */
export function meaningOf(mention: Mention, byBase: ReadonlyMap<string, readonly string[]>): string | null {
  const candidates = byBase.get(baseOf(mention.path)) ?? [];
  const written = mention.path.startsWith(".") ? normalize(join(dirname(mention.file), mention.path)) : mention.path.replace(/^\/+/, "");
  if (candidates.includes(written)) return written;
  // A path from some other folder, such as `../engine/x.ts` in a string: what follows the last `..` still names it.
  const tail = mention.path.replace(/^(\.{0,2}\/)+/, "");
  // One word alone, such as `stores`, is a word and not a folder.
  if (!/[./]/.test(tail)) return null;
  const ending = candidates.filter((c) => c.endsWith(`/${tail}`));
  return ending.length === 1 && !(mention.path.startsWith(".") && candidates.length > 1) ? ending[0]! : null;
}

/** Whether a mention is only an entry in a list, a page or a test run that goes with the thing. Pure. */
const isEdit = (file: string, target: string): boolean =>
  (file.endsWith(".md") && baseOf(file) !== "SKILL.md") || LISTS.test(file) || (file === "test.ts" && (target.endsWith("-test.ts") || target.startsWith("docs/")));

/** Who uses `thing`: every link to one of its files, and every file that writes one of its `names`. Pure. */
export function usersOf(thing: Thing, links: readonly Link[], named: ReadonlyMap<string, readonly string[]>): Users {
  const users = new Set<string>();
  const edits = new Set<string>();
  const outside = (file: string) => !holds(thing.paths, file) && !thing.passages.some((p) => p.file === file);
  for (const l of links) if (outside(l.file) && (holds(thing.paths, l.target) || thing.paths.includes(`${l.target}/`))) (isEdit(l.file, l.target) ? edits : users).add(l.file);
  for (const n of thing.names) for (const file of named.get(n) ?? []) if (outside(file)) (isEdit(file, n) ? edits : users).add(file);
  return { users: [...users].sort(), edits: [...edits].filter((f) => !users.has(f)).sort() };
}

/** What the check reads from a checkout. */
export interface Ground {
  readonly files: readonly string[];
  readonly users: ReadonlyMap<string, Users>;
  readonly decisions: ReadonlyMap<string, string>;
  /** The text of each page a passage is quoted from. A page that is gone is absent. */
  readonly pages: ReadonlyMap<string, string>;
}

const oneLine = (text: string): string => text.replace(/\s+/g, " ");

/** Every finding against the inventory. Pure. */
export function findings(list: Removals, ground: Ground): string[] {
  const seen = new Set<string>();
  return list.things.flatMap((t) => {
    const out: string[] = [];
    if (seen.has(t.id)) out.push("is listed twice");
    seen.add(t.id);
    if (t.paths.length + t.passages.length === 0) out.push("names no path and no passage");
    for (const p of t.paths) if (!ground.files.some((f) => holds([p], f))) out.push(`${p} is not on main any more; take it out of ${REMOVALS}`);
    for (const p of t.passages) {
      const page = ground.pages.get(p.file);
      if (page === undefined || !oneLine(page).includes(oneLine(p.says))) out.push(`${p.file} does not say "${p.says}" any more; take it out of ${REMOVALS}`);
    }
    for (const d of t.replaced_by) {
      const status = ground.decisions.get(d);
      if (status !== "in-force") out.push(status === undefined ? `${d} is not in ${DECISIONS}` : `${d} is ${status}, so it replaces nothing; name the decision in force`);
    }
    const decided = t.replaced_by.length > 0;
    if (t.group === "safe" && (!decided || t.awaiting !== undefined)) out.push("is safe to remove only when a decision on main replaced it");
    if (t.group === "used" && !decided && t.awaiting === undefined) out.push("names no decision that replaced it, so it belongs in the group open");
    if (t.group === "open" && (decided || t.awaiting !== undefined)) out.push("names what replaced it, so it does not belong in the group open");
    const users = ground.users.get(t.id)?.users ?? [];
    if (t.group === "safe" && (users.length > 0 || t.used_by.length > 0)) out.push(`is not safe to remove: ${[...users, ...t.used_by].slice(0, 5).join(", ")} uses it`);
    for (const u of t.used_by) if (t.group !== "safe" && !users.includes(u)) out.push(`${u} does not use it any more; ${users.length === 0 ? "nothing does, so decide its group again" : `name another user: ${users.slice(0, 3).join(", ")}`}`);
    if (t.group === "used" && t.paths.length + t.names.length > 0 && t.used_by.length === 0) out.push(users.length === 0 ? "has no user" : `names no user: ${users.slice(0, 3).join(", ")}`);
    return out.map((why) => `${t.id}: ${why}`);
  });
}

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

const readAs = Effect.fnUntraced(function* <A>(schema: Schema.Codec<A, unknown>, root: string, path: string) {
  const fs = yield* Files;
  const text = yield* fs.readText(join(root, path)).pipe(Effect.mapError(cannot(path)));
  return yield* Schema.decodeUnknownEffect(Schema.fromJsonString(schema))(text).pipe(Effect.mapError((e) => new CannotRun({ message: `${path}: ${e.message}`, cause: e })));
});

const git = Effect.fnUntraced(function* (root: string, args: readonly string[], ok: readonly number[]) {
  // Git matches the search over many names a hundred times slower where the locale is UTF-8, as on GitHub's machines.
  const r = yield* runProcess({ feature: "daedalus removals", command: "git", args, cwd: root, env: { LC_ALL: "C" } }).pipe(Effect.mapError(cannot("git")));
  if (r.status === null || !ok.includes(r.status)) return yield* new CannotRun({ message: `git ${args[0]} at ${root}: ${r.stderr.trim()}` });
  return r.stdout;
});

/** Every file and folder by its last name. Pure. */
export function byBaseOf(files: readonly string[]): Map<string, string[]> {
  const all = new Set(files);
  for (const f of files) for (let d = dirname(f); d !== "."; d = dirname(d)) all.add(d);
  const byBase = new Map<string, string[]>();
  for (const f of all) byBase.set(baseOf(f), [...(byBase.get(baseOf(f)) ?? []), f]);
  return byBase;
}

const SEARCHED = ["--", ".", ":!tools/repos", `:!${REMOVALS}`];

/** Every place the tracked files write the name of a listed file or folder. One git grep, so it reads each file once. */
const mentionsOf = Effect.fnUntraced(function* (root: string, names: readonly string[]) {
  if (names.length === 0) return [];
  const any = names.map((n) => n.replace(/[.+*?()[\]{}|^$\\]/g, "\\$&")).join("|");
  const text = yield* git(root, ["grep", "-IozE", "--untracked", "-e", `[A-Za-z0-9_@./-]*(${any})`, ...SEARCHED], [0, 1]);
  return text.split("\n").filter(Boolean).map((line): Mention => {
    const at = line.indexOf("\0");
    return { file: line.slice(0, at), path: line.slice(at + 1) };
  });
});

/** The inventory at `root`, who uses each thing, and the findings. */
export const checkRemovals = Effect.fn("daedalus.checkRemovals")(function* (root: string): Effect.fn.Return<{ readonly list: Removals; readonly users: ReadonlyMap<string, Users>; readonly findings: readonly string[] }, CannotRun, "kernel/Files" | "kernel/Process"> {
  const fs = yield* Files;
  const list = yield* readAs(Removals, root, REMOVALS);
  const files = (yield* git(root, ["ls-files", "--cached", "--others", "--exclude-standard"], [0])).split("\n").filter(Boolean);
  const byBase = byBaseOf(files);
  const paths = list.things.flatMap((t) => t.paths);
  const names = new Set(files.filter((f) => holds(paths, f)).map(baseOf));
  for (const p of paths) if (p.endsWith("/")) names.add(baseOf(p.slice(0, -1)));
  const links = (yield* mentionsOf(root, [...names].sort())).flatMap((m): Link[] => {
    const target = meaningOf(m, byBase);
    return target === null ? [] : [{ file: m.file, target }];
  });
  const named = new Map(yield* Effect.forEach([...new Set(list.things.flatMap((t) => t.names))], (n) =>
    git(root, ["grep", "-IlF", "--untracked", "-e", n, ...SEARCHED], [0, 1]).pipe(Effect.map((out) => [n, out.split("\n").filter(Boolean)] as const)), { concurrency: 4 }));
  const users = new Map(list.things.map((t) => [t.id, usersOf(t, links, named)] as const));
  const decisions = new Map<string, string>();
  for (const id of new Set(list.things.flatMap((t) => t.replaced_by))) {
    if (files.includes(`${DECISIONS}/${id}.json`)) decisions.set(id, (yield* readAs(Decision, root, `${DECISIONS}/${id}.json`)).status);
  }
  const pages = new Map<string, string>();
  for (const file of new Set(list.things.flatMap((t) => t.passages.map((p) => p.file)))) {
    if (files.includes(file)) pages.set(file, yield* fs.readText(join(root, file)).pipe(Effect.mapError(cannot(file))));
  }
  return { list, users, findings: findings(list, { files, users, decisions, pages }) };
});

/** The users and edits of each thing, or of the one named. Pure. */
export function report(list: Removals, users: ReadonlyMap<string, Users>, only: string | undefined): string[] {
  return list.things.filter((t) => only === undefined || t.id === only).flatMap((t) => {
    const u = users.get(t.id) ?? { users: [], edits: [] };
    return [`${t.id} (${t.group})`, `  used by ${u.users.length}: ${u.users.join(" ")}`, `  edits ${u.edits.length}: ${u.edits.join(" ")}`];
  });
}

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const valueOf = (flag: string) => args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined;
  await runMain(Effect.gen(function* () {
    const r = yield* checkRemovals(valueOf("--root") ?? process.cwd());
    if (args.includes("--users")) for (const line of report(r.list, r.users, valueOf("--users")?.replace(/^--.*/, "") || undefined)) console.log(line);
    const count = (group: Thing["group"]) => r.list.things.filter((t) => t.group === group).length;
    if (handOver(r.findings, `${r.list.things.length} things on the list`)) return;
    console.log(`removals: ${count("safe")} safe to remove, ${count("used")} still used, ${count("open")} for a person to decide, ${r.findings.length} finding(s)`);
    for (const f of r.findings) console.log(`  ${f}`);
    process.exitCode = r.findings.length ? 1 : 0;
  }));
}
