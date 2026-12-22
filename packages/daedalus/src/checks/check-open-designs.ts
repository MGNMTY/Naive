// The open designs gate: a pull request that touches a view of the master design leaves that view finished. Every view
// it changes a Markdown page of must hold, at the head, a gap table that answers all 12 questions of EE-341, and no
// table in the view may hold an open row. There is no list of exceptions and no line in the body that excuses one.
//
//   node packages/daedalus/src/checks/check-open-designs.ts --base <ref> [--head <ref>]
//
// It reads Naive's views and every partition's (docs/master/daedalus/, docs/master/kernel/). A finding exits 1, and a
// git read that fails exits 2.
//
// What it does not prove: that an answered row's link answers its question.

import { Effect } from "effect";
import { CannotRun, Refused } from "../../../effect-core/src/errors.ts";
import { runProcess } from "../../../effect-core/src/process.ts";
import { runMain } from "../../../effect-core/src/run.ts";
import { tableErrors } from "./check-gap-table.ts";
import { viewOfPage } from "./check-lost-sentences.ts";
import { MASTER, tablesIn } from "./gap-tables.ts";

/** One Markdown page of a view, as it is at the head. */
export interface HeadPage { readonly view: string; readonly file: string; readonly text: string }

/** What keeps one view from being finished, one line each. Pure. */
export function openIn(view: string, pages: readonly HeadPage[]): string[] {
  const tables = pages.flatMap((p) => tablesIn(p.file, view, p.text));
  const own = tables.filter((t) => t.file.endsWith("/README.md") && t.subject.startsWith("view:"));
  return [
    ...(own.length === 1 ? [] : [`${view}: its README holds ${own.length} gap tables of its own, and a view has one`]),
    ...tables.flatMap((t) => {
      const open = t.rows.filter((r) => r.state === "open");
      const shape = tableErrors({ ...t, rows: t.rows.map((r) => open.includes(r) ? { ...r, state: "not applicable" } : r) }, new Set());
      return [...shape, ...open.map((r) => `${t.file}:${r.at} "${t.heading}" row ${r.n} is open: ${r.answer.slice(0, 160)}`)];
    }),
  ];
}

/** What keeps the views these paths touch from being finished, given every page at the head. Pure. */
export function openDesigns(changed: readonly string[], pages: readonly HeadPage[]): string[] {
  const touched = new Set(changed.flatMap((f) => viewOfPage(f) ?? []));
  return [...touched].sort().flatMap((view) => {
    const held = pages.filter((p) => p.view === view);
    return held.length === 0 ? [] : openIn(view, held);
  });
}

const git = Effect.fnUntraced(function* (root: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "open-designs", command: "git", args, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim() || `exit ${r.status}`}` });
  return r.stdout;
});
const names = (listed: string): string[] => listed.split("\0").filter(Boolean);

/** One run of the gate over a change. Reads git and writes nothing. */
export const openDesignsGate = Effect.fn("openDesignsGate")(function* (root: string, base: string, head: string) {
  const from = (yield* git(root, ["merge-base", base, head])).trim();
  const changed = names(yield* git(root, ["diff", "-z", "--name-only", "--no-renames", from, head, "--", `${MASTER}/`]));
  const touched = new Set(changed.flatMap((f) => viewOfPage(f) ?? []));
  const files = names(yield* git(root, ["ls-tree", "-r", "-z", "--name-only", head, "--", `${MASTER}/`]));
  const pages = yield* Effect.forEach(files.flatMap((file) => {
    const view = viewOfPage(file);
    return view !== null && touched.has(view) ? [{ view, file }] : [];
  }), ({ view, file }) => git(root, ["show", `${head}:${file}`]).pipe(Effect.map((text): HeadPage => ({ view, file, text }))), { concurrency: 8 });
  return { touched: [...touched].sort(), findings: openDesigns(changed, pages) };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = new URL("../../../..", import.meta.url).pathname;
  const flag = (name: string) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
  await runMain(Effect.gen(function* () {
    const base = flag("--base");
    if (base === undefined) return yield* new Refused({ rule: "usage", message: "name the base with --base", hint: "node packages/daedalus/src/checks/check-open-designs.ts --base <ref> [--head <ref>]" });
    const { touched, findings } = yield* openDesignsGate(root, base, flag("--head") ?? "HEAD");
    if (findings.length === 0) return console.log(`pass  open designs: ${touched.length} view(s) touched, each with every gap question answered`);
    console.log(`FAIL  open designs: ${findings.length} finding(s) in the ${touched.length} view(s) this change touches`);
    for (const f of findings) console.log(`  ${f}`);
    console.log("  Design the answer in the view and link it. A design with an open question does not merge.");
    process.exitCode = 1;
  }));
}
