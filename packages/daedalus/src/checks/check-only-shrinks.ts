// The only-shrinks check (EE-699): a pull request brings no new open question in a gap table, and no new line that
// says a thing is not built. What main holds stays until it is answered or built, and is held entry by entry, so
// clearing one makes no room for another.
//
//   node packages/daedalus/src/checks/check-only-shrinks.ts --base <ref> [--head <ref>]
//   node packages/daedalus/src/checks/check-only-shrinks.ts --list [--head <ref>]      the open questions, one per line
//
// It keeps no list of its own. The gap tables at the base are the list of open questions, and docs/debt/not-built/ at
// the base is the list of the lines. Both are compared with the head at the commit the branch left the base.
//
// Not new: a question whose row is reworded where it stands, and a row or a line that moves word for word. A copy is
// new, and so is a reworded line. A line whose links only follow the code to other line numbers is not reworded. A branch keeps what one of its own commits added before ANSWERED_AT, because Torian
// let the work that was already waiting bring its own (EE-699).
//
// A finding exits 1, and a git read that fails exits 2.
//
// What it does not prove: that a commit's date is true, or that a gap written in other words is one.

import { Effect } from "effect";
import { CannotRun, Refused } from "../../../effect-base/src/errors.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { anchorOf, entryId, LEDGER } from "./check-not-built.ts";
import { MASTER, tablesIn } from "./gap-tables.ts";
import { repository } from "../where.ts";

/** When Torian answered that new open questions and new lines are refused. */
export const ANSWERED_AT = "2026-12-28T08:19:03Z";

/** One open row of a gap table. `key` names the question, whatever its words are. */
export interface OpenRow { readonly key: string; readonly file: string; readonly heading: string; readonly n: number; readonly at: number; readonly line: string }

/** What one commit holds: the entry ids of the not-built ledger, and the open rows of every gap table. */
export interface Side { readonly entries: readonly string[]; readonly rows: readonly OpenRow[] }

/** The open rows of one page of the master design. Pure. */
export const openRows = (file: string, text: string): OpenRow[] =>
  tablesIn(file, file, text).flatMap((t) => t.rows.filter((r) => r.state === "open")
    .map((r) => ({ key: `${file} ${t.subject} ${r.n}`, file, heading: t.heading, n: r.n, at: r.at, line: r.line.trim() })));

const anchorIn = (id: string): string => id.slice(0, id.indexOf("--"));

/** The items at the head that the base does not hold and that did not move from it: each one gone excuses one with the same words. */
function unmatched<A>(base: readonly A[], head: readonly A[], key: (a: A) => string, words: (a: A) => string): A[] {
  const was = new Set(base.map(key)), now = new Set(head.map(key));
  const gone = base.filter((a) => !now.has(key(a))).map(words);
  return head.filter((a) => {
    if (was.has(key(a))) return false;
    const from = gone.indexOf(words(a));
    if (from >= 0) gone.splice(from, 1);
    return from < 0;
  });
}

/** What the head adds, one line each: open questions, then the ledger files of new lines. `waiting` holds the anchors a branch had before the answer. Pure. */
export function added(base: Side, head: Side, waiting: ReadonlySet<string>): string[] {
  const rows = unmatched(base.rows, head.rows, (r) => r.key, (r) => r.line).filter((r) => !waiting.has(anchorOf(r.line)));
  const judged = new Set(head.rows.map((r) => entryId({ file: r.file, anchor: anchorOf(r.line) })));
  const entries = unmatched(base.entries, head.entries, (id) => id, anchorIn).filter((id) => !judged.has(id) && !waiting.has(anchorIn(id)));
  return [...rows.map((r) => `${r.file}:${r.at} "${r.heading}" row ${r.n} is a new open question: ${r.line}`), ...entries.map((id) => `${LEDGER}/${id}.json`)];
}

/** What a ledger file says of its line. */
interface Said { readonly id: string; readonly text: string }
const fileIn = (id: string): string => id.slice(id.indexOf("--"));
/** A line without the line numbers its links end in: they follow the code, and say nothing themselves. Pure. */
const unnumbered = (text: string): string => text.replace(/#L\d+(?:-L?\d+)?(?=\))/g, "");

/** The ledger files of the lines that came, but for those that only follow the code: each line gone from a page excuses one there with the same words and other line numbers. Pure. */
export function newWords(gone: readonly Said[], came: readonly Said[]): string[] {
  const left = gone.map((g) => `${fileIn(g.id)} ${unnumbered(g.text)}`);
  return came.filter((c) => {
    const from = left.indexOf(`${fileIn(c.id)} ${unnumbered(c.text)}`);
    if (from >= 0) left.splice(from, 1);
    return from < 0;
  }).map((c) => c.id);
}

/** The anchors of what these commits added: the ledger files, and the rows of any table, read from `git log -p -c`. Pure. */
export function addedAnchors(log: string): Set<string> {
  const out = new Set<string>();
  for (const line of log.split("\n")) {
    if (line.startsWith(`+++ b/${LEDGER}/`)) { out.add(anchorIn(line.slice(`+++ b/${LEDGER}/`.length))); continue; }
    const row = /^[+ ]*\+[+ ]*(\|.*)$/.exec(line)?.[1];
    if (row !== undefined) out.add(anchorOf(row));
  }
  return out;
}

/** The line a ledger file is about, or the file's own text when it cannot be read as one. Pure. */
const said = ({ id, text }: Said): Said => {
  try { const line = (JSON.parse(text) as { readonly text?: unknown }).text; return { id, text: typeof line === "string" ? line : text }; } catch { return { id, text }; }
};

const git = Effect.fnUntraced(function* (root: string, args: readonly string[], fine: readonly number[] = [0]) {
  const r = yield* runProcess({ feature: "only-shrinks", command: "git", args: ["-c", "core.quotePath=false", ...args], cwd: root });
  if (r.status === null || !fine.includes(r.status)) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim() || r.stopped || `exit ${r.status}`}` });
  return r.stdout;
});
const names = (listed: string): string[] => listed.split("\0").filter(Boolean);

/** What one commit holds. Only pages that say `Gap table` are read. */
const sideAt = Effect.fnUntraced(function* (root: string, ref: string) {
  const entries = names(yield* git(root, ["ls-tree", "-z", "--name-only", ref, "--", `${LEDGER}/`]))
    .filter((f) => f.endsWith(".json")).map((f) => f.slice(LEDGER.length + 1, -".json".length));
  // git grep exits 1 when nothing matches, and prints `<ref>:<path>`.
  const pages = names(yield* git(root, ["grep", "-z", "-l", "-i", "gap table", ref, "--", `${MASTER}/*.md`], [0, 1])).map((f) => f.slice(ref.length + 1));
  const rows = yield* Effect.forEach(pages, (file) => git(root, ["show", `${ref}:${file}`]).pipe(Effect.map((text) => openRows(file, text))), { concurrency: 8 });
  return { entries, rows: rows.flat() } satisfies Side;
});

/** One run of the check over a change. Reads git and writes nothing. */
export const onlyShrinks = Effect.fn("onlyShrinks")(function* (root: string, base: string, head: string) {
  const from = (yield* git(root, ["merge-base", base, head])).trim();
  const [was, now, log] = yield* Effect.all([
    sideAt(root, from),
    sideAt(root, head),
    git(root, ["log", "-p", "-c", "--unified=0", "--no-color", "--no-ext-diff", "--no-renames", "--format=", `--until=${ANSWERED_AT}`, `${from}..${head}`, "--", `${LEDGER}/`, `${MASTER}/`]),
  ], { concurrency: 3 });
  const all = added(was, now, addedAnchors(log)), files = all.filter((line) => line.startsWith(`${LEDGER}/`));
  const read = (ref: string, file: string) => git(root, ["show", `${ref}:${file}`]).pipe(Effect.map((text) => ({ id: file.slice(LEDGER.length + 1, -".json".length), text })));
  const came = yield* Effect.forEach(files, (file) => read(head, file));
  // A line that moved word for word already excused one, so it excuses no other.
  const kept = new Set(now.entries.map(anchorIn)), pages = new Set(came.map((c) => fileIn(c.id)));
  const gone = yield* Effect.forEach(was.entries.filter((id) => pages.has(fileIn(id)) && !kept.has(anchorIn(id))), (id) => read(from, `${LEDGER}/${id}.json`));
  const fresh = new Set(newWords(gone.map(said), came.map(said)));
  return { was, now, added: [
    ...all.filter((line) => !line.startsWith(`${LEDGER}/`)),
    ...came.filter((c) => fresh.has(c.id)).map((c) => `${LEDGER}/${c.id}.json is a new line that says a thing is not built: ${c.text.trim()}`),
  ] };
});

if (import.meta.url === startedAs()) {
  const root = repository();
  const flag = (name: string) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
  const head = flag("--head") ?? "HEAD";
  await runMain(Effect.gen(function* () {
    if (process.argv.includes("--list")) {
      const { rows } = yield* sideAt(root, head);
      for (const r of rows) console.log(`${r.file}:${r.at} ${r.line}`);
      return console.log(`${rows.length} open questions on ${new Set(rows.map((r) => r.file)).size} pages`);
    }
    const base = flag("--base");
    if (base === undefined) return yield* new Refused({ rule: "usage", message: "name the base with --base", hint: "node packages/daedalus/src/checks/check-only-shrinks.ts --base <ref> [--head <ref>]" });
    const { was, now, added: found } = yield* onlyShrinks(root, base, head);
    if (handOver(found, `${now.rows.length} open questions and ${now.entries.length} not-built lines at the head`)) return;
    if (found.length === 0) return console.log(`pass  only shrinks: ${was.rows.length} open questions at the base and ${now.rows.length} at the head, ${was.entries.length} not-built lines and ${now.entries.length}, none new`);
    console.log(`FAIL  only shrinks: ${found.length} new open question(s) or line(s) that say a thing is not built`);
    for (const f of found) console.log(`  ${f}`);
    console.log("  Answer the question or do the work in this pull request, or take the line out and give the work a build with acceptance tests on the roadmap (EE-699).");
    process.exitCode = 1;
  }));
}
