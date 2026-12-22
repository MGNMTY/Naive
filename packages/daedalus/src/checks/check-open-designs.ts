// The open designs gate: a pull request that touches a view of the master design leaves that view finished. Every view
// it changes a Markdown page of must hold, at the head, a gap table that answers all 12 questions of EE-341, and no
// table in the view may hold an open row. There is no list of exceptions and no line in the body that excuses one.
//
//   node packages/daedalus/src/checks/check-open-designs.ts --base <ref> [--head <ref>]
//
// A gap row the change writes or rewords starts with the fixed question's own words, as docs/master/README.md holds them,
// so a view cannot number questions of its own. An answered one also links proof: a test that test.ts runs, a TLA+ model or a Lean file, there
// at the head. An answer main already holds word for word is not judged again.
//
// It reads Naive's views and every partition's (docs/master/daedalus/, docs/master/kernel/). A finding exits 1, and a
// git read that fails exits 2.
//
// What it does not prove: that the test, model or proof a row links answers the row's question. The suite, the corpus and
// the Lean build are what run them.

import { posix } from "node:path";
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

/** What a row is judged against: every file at the head, the text of test.ts there, and the 12 fixed questions by number. */
export interface Repo { readonly files: ReadonlySet<string>; readonly suite: string; readonly questions: ReadonlyMap<number, string> }

/** The fixed questions, read from the table of docs/master/README.md whose columns are number, question and guide word. Pure. */
export function questionsIn(readme: string): Map<number, string> {
  const at = readme.indexOf("| # | Question | Guide word |");
  const table = at < 0 ? [] : readme.slice(at).split("\n").slice(2);
  const end = table.findIndex((l) => !l.startsWith("|"));
  return new Map(table.slice(0, end < 0 ? undefined : end).map((l) => l.split("|").map((c) => c.trim())).map((c) => [Number(c[1]), c[2] ?? ""]));
}

/** Why a linked test, model or proof proves nothing, or null when it does. */
const faultOf = (path: string, repo: Repo): string | null =>
  !repo.files.has(path) ? `${path} does not exist` : /-test\.ts$/.test(path) && !repo.suite.includes(`"${path}"`) ? `${path} is not run by test.ts` : null;

/** What is wrong with the settled rows of these pages the base does not hold: the wrong question, or no proof. Pure. */
export function unproved(base: readonly HeadPage[], head: readonly HeadPage[], repo: Repo): string[] {
  const rows = (pages: readonly HeadPage[]) => pages.flatMap((p) => tablesIn(p.file, p.view, p.text).flatMap((t) => t.rows.map((r) => ({ t, r, key: `${p.view} ${r.line.trim()}` }))));
  const held = new Set(rows(base).map((x) => x.key));
  return rows(head).filter((x) => x.r.state !== "open" && !held.has(x.key)).flatMap(({ t, r }) => {
    const at = `${t.file}:${r.at} "${t.heading}" row ${r.n}`, asked = repo.questions.get(r.n);
    if (asked === undefined || !r.answer.startsWith(`${asked}:`)) return [`${at} does not start with its question, "${asked ?? "none by that number"}:"`];
    if (r.state !== "answered") return [];
    const proofs = [...r.answer.matchAll(/\]\(([^)\s#]+)(?:#[^)\s]*)?\)/g)].map((m) => m[1]!).filter((l) => /(-test\.ts|\.tla|\.lean)$/.test(l))
      .map((l) => faultOf(posix.normalize(posix.join(posix.dirname(t.file), l)), repo));
    if (proofs.includes(null)) return [];
    return [`${at} is answered with no test, model or proof: ${proofs.length ? proofs.join(", ") : r.answer.slice(0, 160)}`];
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
  const pagesAt = Effect.fnUntraced(function* (ref: string) {
    const files = names(yield* git(root, ["ls-tree", "-r", "-z", "--name-only", ref]));
    const pages = yield* Effect.forEach(files.filter((f) => f.startsWith(`${MASTER}/`)).flatMap((file) => {
      const view = viewOfPage(file);
      return view !== null && touched.has(view) ? [{ view, file }] : [];
    }), ({ view, file }) => git(root, ["show", `${ref}:${file}`]).pipe(Effect.map((text): HeadPage => ({ view, file, text }))), { concurrency: 8 });
    return { files, pages };
  });
  const [was, now] = yield* Effect.all([pagesAt(from), pagesAt(head)]);
  const suite = yield* git(root, ["show", `${head}:test.ts`]);
  const questions = questionsIn(yield* git(root, ["show", `${head}:${MASTER}/README.md`]));
  return { touched: [...touched].sort(), findings: [...openDesigns(changed, now.pages), ...unproved(was.pages, now.pages, { files: new Set(now.files), suite, questions })] };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = new URL("../../../..", import.meta.url).pathname;
  const flag = (name: string) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
  await runMain(Effect.gen(function* () {
    const base = flag("--base");
    if (base === undefined) return yield* new Refused({ rule: "usage", message: "name the base with --base", hint: "node packages/daedalus/src/checks/check-open-designs.ts --base <ref> [--head <ref>]" });
    const { touched, findings } = yield* openDesignsGate(root, base, flag("--head") ?? "HEAD");
    if (findings.length === 0) return console.log(`pass  open designs: ${touched.length} view(s) touched, each with every gap question answered, and what this change answers has proof`);
    console.log(`FAIL  open designs: ${findings.length} finding(s) in the ${touched.length} view(s) this change touches`);
    for (const f of findings) console.log(`  ${f}`);
    console.log("  Answer the question as docs/master/README.md asks it, and link the test, model or proof that shows it holds. A design with an open question does not merge.");
    process.exitCode = 1;
  }));
}
