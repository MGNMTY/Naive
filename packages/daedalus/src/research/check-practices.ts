// Fails when a view's design has no research on how it is best built, or its research leaves something open.
//
//   node packages/daedalus/src/research/check-practices.ts [--table <view>]
//
// It imports every *.practices.ts module under packages/, runs each practice against our code, and prints what it
// found. A view with no research is allowed only while practices.json lists it by name; the list may only shrink.
// What it does not prove: that the practices are the right ones, or that a source says what the module claims. The
// independent verifier reads that.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { readJson, Files } from "../../../effect-base/src/fs.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { readViews, root } from "../checks/check-design-docs-baseline.ts";
import { readAllPartitionViews } from "../checks/check-view-sections.ts";
import { againstBaseline, findingsOf, rowOf, tableOf, type Finding, type Research } from "./practice.ts";
import { listAt } from "../where.ts";

export const BASELINE = listAt("packages/daedalus/src/research/practices.json");
const SKIP = new Set(["node_modules", "dist", ".git"]);

/** Every research module under packages/. */
const modules = Effect.fn("practiceModules")(function* () {
  const fs = yield* Files;
  const out: string[] = [], todo = ["packages"];
  for (let dir = todo.pop(); dir !== undefined; dir = todo.pop())
    for (const e of yield* fs.listEntries(join(root, dir))) {
      if (e.isDirectory) { if (!SKIP.has(e.name)) todo.push(`${dir}/${e.name}`); }
      else if (e.name.endsWith(".practices.ts")) out.push(`${dir}/${e.name}`);
    }
  return out.sort();
});

/** The research the module at `path` exports. */
export const loadResearch = (path: string): Effect.Effect<Research, CannotRun> =>
  Effect.tryPromise({
    try: (): Promise<{ readonly research: Research }> => import(pathToFileURL(path).href),
    catch: (e) => new CannotRun({ message: `${path}: ${e instanceof Error ? e.message : String(e)}` }),
  }).pipe(Effect.map((held) => held.research));

const catalogIds = Effect.fn("catalogIds")(function* () {
  const fs = yield* Files;
  const standards = (yield* fs.list(join(root, "packages/naive/src/terms/standards"))).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
  const refs = (yield* readJson(join(root, "packages/naive/src/records/layers/knowledge/references/references.json"))) as { readonly references: readonly { readonly id: string }[] };
  return new Set([...standards, ...refs.references.map((r) => r.id)]);
});

export const checkPractices = Effect.fn("checkPractices")(function* () {
  const fs = yield* Files;
  const found = yield* Effect.forEach(yield* modules(), (path) => loadResearch(join(root, path)));
  const all = [...yield* readViews(), ...yield* readAllPartitionViews()];
  const views = all.map((v) => v.id);
  const listed = (yield* readJson(join(root, BASELINE))) as { readonly views: readonly string[] };
  const { fresh, cleared } = againstBaseline(views.filter((v) => !found.some((r) => r.view === v)), new Set(listed.views));
  const catalog = yield* catalogIds();
  const exists = new Map<string, boolean>();
  for (const p of found.flatMap((r) => r.practices)) {
    const target = p.answer?._tag === "Fix" ? p.answer.proof : p.answer?._tag === "Deliberate" ? `docs/decisions/${p.answer.decision}.json` : null;
    if (target !== null) exists.set(target, yield* fs.exists(join(root, target)));
  }
  const findings: Finding[] = [
    ...fresh.map((view): Finding => ({ view, rule: "missing", message: "no research on how it is best built" })),
    ...cleared.map((view): Finding => ({ view, rule: "stale-answer", message: "it has research now, so its line in practices.json goes" })),
    ...found.flatMap((r) => findingsOf(r, { catalog, exists: (p) => exists.get(p) ?? false })),
    ...found.filter((r) => all.some((v) => v.id === r.view && !v.text.includes(tableOf(r)))).map((r): Finding => ({ view: r.view, rule: "table-drift", message: "its Standards section does not show the table printed from its research" })),
    ...found.filter((r) => !views.includes(r.view)).map((r): Finding => ({ view: r.view, rule: "missing", message: "the research names a view that does not exist" })),
  ];
  return { views: views.length, listed: listed.views.length, found, findings };
});

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const r = yield* checkPractices();
    const only = process.argv.indexOf("--table");
    if (only > 0) { for (const x of r.found) if (x.view === process.argv[only + 1]) console.log(tableOf(x)); return; }
    for (const x of r.found) { console.log(`${x.view} (${x.family})`); for (const row of x.practices.map(rowOf)) console.log(`  ${row.verdict}: ${row.practice.says}${row.saw ? `\n      ${row.saw}` : ""}`); }
    for (const f of r.findings) console.log(`FAIL ${f.view} [${f.rule}] ${f.message}`);
    console.log(`practices: ${r.views} views, ${r.found.length} researched, ${r.listed} listed as owed, ${r.findings.length} finding(s)`);
    process.exitCode = r.findings.length ? 1 : 0;
  }));
}
