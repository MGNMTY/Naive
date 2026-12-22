// The no new notes gate: a pull request adds no `not built` line. The ledger docs/debt/not-built/ holds one entry per
// such line, and check-not-built.ts holds the two together, so a new line is a new entry and this gate reads the
// entries. The set may only lose entries. A count would let a new note take the place of one that was cleared.
//
//   node packages/daedalus/src/checks/check-no-new-notes.ts --base <ref> [--head <ref>]
//
// A line that moves to another file word for word is not new: its anchor stood at the base in a file that no longer
// holds it. A reworded line is new, because the work it names is still not done.
//
// A finding exits 1, and a git read that fails exits 2.
//
// What it does not prove: that a doc says every gap it has, or that a gap written in other words is one.

import { Effect } from "effect";
import { CannotRun, Refused } from "../../../effect-core/src/errors.ts";
import { runProcess } from "../../../effect-core/src/process.ts";
import { runMain } from "../../../effect-core/src/run.ts";
import { LEDGER } from "./check-not-built.ts";

const anchorIn = (id: string): string => id.slice(0, id.indexOf("--"));

/** The entries at the head that are neither at the base nor moved from it. Each entry that left excuses one move. Pure. */
export function newNotes(base: readonly string[], head: readonly string[]): string[] {
  const was = new Set(base), now = new Set(head);
  const left = base.filter((id) => !now.has(id)).map(anchorIn);
  return head.filter((id) => {
    if (was.has(id)) return false;
    const from = left.indexOf(anchorIn(id));
    if (from < 0) return true;
    left.splice(from, 1);
    return false;
  });
}

const git = Effect.fnUntraced(function* (root: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "no-new-notes", command: "git", args, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim() || `exit ${r.status}`}` });
  return r.stdout;
});
const entriesAt = (root: string, ref: string) => git(root, ["ls-tree", "-z", "--name-only", ref, "--", `${LEDGER}/`]).pipe(
  Effect.map((s) => s.split("\0").filter((f) => f.endsWith(".json")).map((f) => f.slice(LEDGER.length + 1, -".json".length))));

/** One run of the gate over a change, against the commit it left the base at. Reads git and writes nothing. */
export const noNewNotesGate = Effect.fn("noNewNotesGate")(function* (root: string, base: string, head: string) {
  const from = (yield* git(root, ["merge-base", base, head])).trim();
  const [was, now] = yield* Effect.all([entriesAt(root, from), entriesAt(root, head)]);
  const added = yield* Effect.forEach(newNotes(was, now), (id) => git(root, ["show", `${head}:${LEDGER}/${id}.json`]));
  return { was: was.length, now: now.length, added };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = new URL("../../../..", import.meta.url).pathname;
  const flag = (name: string) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
  await runMain(Effect.gen(function* () {
    const base = flag("--base");
    if (base === undefined) return yield* new Refused({ rule: "usage", message: "name the base with --base", hint: "node packages/daedalus/src/checks/check-no-new-notes.ts --base <ref> [--head <ref>]" });
    const { was, now, added } = yield* noNewNotesGate(root, base, flag("--head") ?? "HEAD");
    if (added.length === 0) return console.log(`pass  no new notes: ${was} at the base, ${now} at the head, none new`);
    console.log(`FAIL  no new notes: ${added.length} new line(s) say a thing is not built`);
    for (const entry of added) console.log(entry.trim().replace(/^/gm, "  "));
    console.log("  Do the work in this pull request, or take the line out and give the work a build with acceptance tests on the roadmap.");
    process.exitCode = 1;
  }));
}
