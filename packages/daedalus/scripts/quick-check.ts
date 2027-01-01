// The quick check: runs only the tests and checks a change touches, so a small change is checked in seconds or minutes, not the whole suite.
//
//   node packages/daedalus/scripts/quick-check.ts            # run what the change touches
//   node packages/daedalus/scripts/quick-check.ts --list     # print what it would run, and run nothing
//   node packages/daedalus/scripts/quick-check.ts --base <ref>   # compare with <ref> instead of origin/main
//   node packages/daedalus/scripts/quick-check.ts --body <file>  # the draft pull request body, for the gates that read it
//   node packages/daedalus/scripts/quick-check.ts --among <file>...  # last: these files in place of what changed, one that is gone or back as it was too (EE-779)
//   node packages/daedalus/scripts/quick-check.ts --reads    # also run the steps that read a changed file, as CI does (EE-515)
//   node packages/daedalus/scripts/quick-check.ts --reads --plan   # print CI's plan for the change as JSON, and run nothing
//
// The change is every file that differs from the base (committed, staged, unstaged or untracked). A step of `node test.ts` runs when
// one of its paths changed or its script names a changed file (an import, or a path it starts or reads), so a test runs when the code
// under it changes. ESLint runs on the changed files, the type gate when a .ts or .mjs file outside company/site/ changed, the docs claims check
// when a Markdown file changed, and a generated doc's stale check when the files it is rendered from changed. A checker, lint or gate
// that is added, renamed or removed runs every step that lists the checkers, which names no new file. A change under company/site/
// runs the site test that names it, the content check when the content changed, and the site build. CI runs the steps --plan names on
// each push to a ready pull request, and the whole suite once, in the merge queue, before the change lands (EE-515).
// A step `node test.ts` runs alone (`exclusive` in test.ts) runs alone here too, one at a time after the others, and --list
// prints it under the line "alone, after the others:".

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { FILE, readsOf, REF, selects, type ReadsMap } from "../src/testing/step-reads-map.ts";
import { cheap, daedalus, exclusive, run, shardsFor, steps, type Step } from "../../../test.ts";
import { failedLines } from "./failed-lines.ts";

const root = join(dirname(new URL(import.meta.url).pathname), "../../..");
const args = process.argv.slice(2);
const listOnly = args.includes("--list");
const baseArg = args.indexOf("--base");
const bodyArg = args.indexOf("--body");
const planOnly = args.includes("--plan");
const amongArg = args.indexOf("--among");
const among = amongArg >= 0 ? new Set(args.slice(amongArg + 1)) : null;
const asked = (f: string) => among === null || among.has(f);

// The output of a command run at the root. The reads map is over 3 MB, past spawnSync's default buffer of 1 MB.
const output = (cmd: string, a: string[]) => spawnSync(cmd, a, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
// A pipe takes what Node prints in the background, so process.exit would cut off what it has not taken yet.
const printed = () => new Promise<void>((done) => { process.stdout.write("", () => done()); });
const git = (...a: string[]) => {
  const r = output("git", a);
  return r.status === 0 ? r.stdout.split("\n").filter(Boolean) : null;
};

const base = baseArg >= 0 ? args[baseArg + 1] : git("rev-parse", "--verify", "-q", "origin/main") ? "origin/main" : "main";
// Mid-merge, the working tree holds every change the merge brings in, which would select most of the suite.
const merging = git("rev-parse", "-q", "--verify", "MERGE_HEAD");
if (merging?.length) { console.error("quick check: a merge is in progress; commit it first, then run the quick check"); process.exit(2); }
const committed = git("diff", "--name-only", `${base}...HEAD`);
if (!committed) { console.error(`quick check: cannot compare with ${base}; pass --base <ref>`); process.exit(2); }
const untracked = git("ls-files", "--others", "--exclude-standard") ?? [];
const changed = [...(among ?? new Set([
  ...committed,
  ...(git("diff", "--name-only", "HEAD") ?? []),
  ...untracked,
]))].filter((f) => !f.startsWith("tools/repos/")).sort();

if (!changed.length && !planOnly) { console.log(`quick check: ${among === null ? `nothing differs from ${base}` : "no file is named to look at"}`); process.exit(0); }

const isFile = (p: string) => { try { return statSync(join(root, p)).isFile(); } catch { return false; } };
const isDir = (p: string) => { try { return statSync(join(root, p)).isDirectory(); } catch { return false; } };
const code = (f: string) => /\.(ts|mts|mjs|js|cjs|tsx|jsx)$/.test(f);
const under = (f: string, ...prefixes: string[]) => prefixes.some((p) => f === p || f.startsWith(p.endsWith("/") ? p : `${p}/`));

// Does the script at `script` (repo-relative) name the file `f`: by its repo path, or by a relative path from the script's folder?
const cache = new Map<string, string>();
const read = (script: string) => {
  if (!cache.has(script)) cache.set(script, isFile(script) ? readFileSync(join(root, script), "utf8") : "");
  return cache.get(script) ?? "";
};
const names = (script: string, f: string) => {
  const text = read(script);
  if (!text) return false;
  let rel = relative(dirname(script), f);
  if (!rel.startsWith(".")) rel = `./${rel}`;
  // A root file named alone ("test.ts") is too common a string to count; its path from the script still counts.
  const forms = [...(f.includes("/") ? [f] : []), rel, rel.replace(/\.ts$/, ".mjs"), rel.replace(/\.mjs$/, ".ts")];
  return forms.some((form) => text.includes(`"${form}"`) || text.includes(`'${form}'`) || text.includes(`\`${form}\``));
};

// A step touches the change when a path it names changed, a changed file sits under a folder it names, or its script names a changed file.
const touches = ([, , stepArgs]: Step, prefix = "") => {
  const paths = stepArgs.filter((a) => !a.startsWith("-")).map((a) => prefix + a);
  const script = paths.find((p) => code(p));
  return changed.some((f) => paths.some((p) => p === f || (isDir(p) && under(f, p))) || (script !== undefined && names(script, f)));
};

const plan: { name: string, step: Step, cwd: string }[] = [];
const add = (step: Step, cwd = root) => { if (!plan.some((p) => p.name === step[0] && p.cwd === cwd)) plan.push({ name: step[0], step, cwd }); };

// ESLint on the changed files, and the type gate when Naive's own code changed.
// Started directly: npx hands the whole command to a shell as one argument, which the system refuses past 128 KB of names.
const lintable = changed.filter((f) => code(f) && isFile(f) && !under(f, "dist"));
if (lintable.length) add([`eslint on ${lintable.length} changed file${lintable.length === 1 ? "" : "s"}`, "node", ["node_modules/eslint/bin/eslint.js", "--no-warn-ignored", ...lintable]]);
if (changed.some((f) => code(f) && !under(f, "company/site"))) add(cheap.find(([n]) => n.startsWith("types (tsc")) as Step);

// A generated doc's stale check, when a file it is rendered from changed.
const renderedFrom: [string, string[]][] = [
  ["packages/naive/src/terms/ontology.md", ["packages/naive/src/terms", "packages/naive/src/checks/check-nouns.ts"]],
  ["docs/reference/ROUTES.md", ["packages/naive/src/records", "packages/naive/src/functions", "packages/naive/library", "packages/naive/src/router"]],
  // The generator reads every decision file in the folder and names none of them, so the --check rule below would not select it.
  ["docs/decisions/", ["docs/decisions"]],
];
const needed = (step: Step) => {
  const sources = renderedFrom.find(([doc]) => step[0].includes(doc))?.[1];
  if (sources) return changed.some((f) => under(f, ...sources));
  if (step[0].startsWith("the compiled package")) return changed.some((f) => f === "packages/daedalus/scripts/build.ts" || f === "package.json");
  return step[2].includes("--check") && touches(step);
};
for (const step of cheap) if (needed(step)) add(step);

// The steps of `node test.ts` that touch the change.
for (const step of steps) if (touches(step)) add(step);

// The steps whose traced reads cover the change (step reads, EE-504): a step that lists a folder or builds a path names
// no file a step could match, so the map CI derives by tracing main's suite selects it. eslint and the type gate are left
// to the rules above, which run them on what changed. With no map (offline, or none published yet) only the names select.
// Many steps read the whole tree, so this selects far more than the names do: CI asks for it with --reads and packs it onto shards.
const byReads = args.includes("--reads");
if (byReads) git("fetch", "--quiet", "--no-tags", "--force", "origin", `${REF}:refs/remotes/origin/daedalus/step-reads`);
const mapText = byReads ? git("show", `refs/remotes/origin/daedalus/step-reads:${FILE}`) : null;
const parsed = (text: string): ReadsMap | null => {
  try {
    const m: unknown = JSON.parse(text);
    return m !== null && typeof m === "object" && "sha" in m && "paths" in m && "steps" in m ? m as ReadsMap : null;
  } catch { return null; }
};
// A map that is not one (a bad publish) selects nothing, so the quick check falls back to names and says so.
const stepReads: ReadsMap | null = mapText ? parsed(mapText.join("\n")) : null;
if (stepReads) {
  const knownDirs = new Set(git("ls-tree", "-r", "-d", "--name-only", stepReads.sha) ?? []);
  const readsBy = readsOf(stepReads);
  for (const step of [...cheap, ...steps]) {
    const reads = readsBy.get(step[0]);
    if (reads && !/^(eslint|types \(tsc)/.test(step[0]) && changed.some((f) => selects(f, reads, (d) => knownDirs.has(d)))) add(step);
  }
}

// The lost sentences gate (packages/daedalus/src/checks/check-lost-sentences.ts) reads the pull request's body. A change
// to a view runs it here against the draft body that --body names, or against none, which lists every sentence still owed a line.
if (changed.some((f) => under(f, "docs/master") && /\.md$/.test(f))) {
  add(["lost sentences: every sentence taken out of a view has a line under Lost sentences in the draft body (check-lost-sentences.ts)", "node",
    ["packages/daedalus/src/checks/check-lost-sentences.ts", "--base", base, ...(bodyArg >= 0 ? ["--body", resolve(args[bodyArg + 1] ?? "")] : [])]]);
}

// The only-shrinks check compares the gap tables and the not-built ledger with the base.
if (changed.some((f) => under(f, "docs/master", "docs/debt/not-built"))) {
  add(["only shrinks: this change brings no new open question and no new line that says a thing is not built (EE-699)", "node",
    ["packages/daedalus/src/checks/check-only-shrinks.ts", "--base", base]]);
}

// A check that reads every source file of a scope names no path a step could match: the Effect foundation check
// reads SCOPE in packages/daedalus/src/checks/check-effect-foundation.ts. effect-reads-daedalus-test.ts holds this copy to it.
const effectScope = ["packages/daedalus/src", "packages/effect-base/src", "packages/statechart/src", "packages/naive/src", "packages/naive/frameworks", "packages/naive/importers", "packages/daedalus/scripts", "scripts"];
const effectFoundation = "packages/daedalus/src/checks/check-effect-foundation.ts";
for (const f of changed) if (code(f) && under(f, ...effectScope)) {
  for (const step of steps) if (step[2][0] === effectFoundation) add(step);
  break;
}

// The scan for keys names no path either: any file may hold a key (EE-729).
if (changed.length > 0) for (const step of steps) if (step[2][0] === "packages/daedalus/src/scan/secrets.ts") add(step);

// Nor does the placement check: a new folder with a README owes a place in its registry, whatever it is called.
if (changed.length > 0) for (const step of steps) if (step[2] === daedalus.placement.argv) add(step);

// A test that lists every checker in its folder fails when one is added, renamed or removed, yet names no new file:
// the EE-095 bypass guard's registry, naive check's list and the rule map (CI caught this on 2026-12-15). Such a step's
// script lists a folder and picks the files whose names start with check-, and the bypass guard also lists gates.
const comeOrGone = [
  ...(git("diff", "--name-only", "--diff-filter=ADR", `${base}...HEAD`) ?? []),
  ...(git("diff", "--name-only", "--diff-filter=ADR", "HEAD") ?? []),
  ...untracked,
].filter(asked);
const listsCheckers = (script: string) => /readdirSync\(|\.list\(|listEntries\(/.test(read(script)) && /startsWith\(["'`]check-|\/\^\(?check/.test(read(script));
if (comeOrGone.some((f) => code(f) && under(f, "packages/naive/src") && /^(check|lint)-|gate/.test(basename(f)))) {
  for (const step of [...cheap, ...steps]) if (step[2].some((a) => code(a) && listsCheckers(a))) add(step);
}

// Data files no script names by path: the checks over the folder they sit in.
const dataChecks: [string, string[]][] = [
  ["packages/naive/src/records", ["packages/naive/src/records/validate.ts", "packages/naive/src/checks/check-data-model.ts", "packages/naive/src/records/record-types-test.ts"]],
  ["packages/naive/src/functions", ["packages/naive/src/checks/check-functions.ts", "packages/naive/src/checks/check-data-model.ts"]],
  ["packages/naive/src/terms", ["packages/naive/src/checks/check-nouns.ts", "packages/naive/src/terms/standards-test.ts", "packages/naive/src/terms/catalog-test.ts"]],
  ["packages/naive/src/roles", ["packages/naive/src/checks/check-roles.ts"]],
  ["company/agents", ["packages/naive/src/checks/check-roles.ts"]],
  ["packages/naive/src/phases", ["packages/naive/src/checks/check-phases.ts"]],
  ["docs/decisions", ["packages/daedalus/src/checks/check-decisions-test.ts", "packages/daedalus/src/checks/check-decisions.ts"]],
];
for (const [folder, scripts] of dataChecks) {
  if (!changed.some((f) => under(f, folder) && !code(f) && !/\.md$/.test(f))) continue;
  for (const step of steps) if (scripts.includes(step[2][0]) && step[2].length === 1) add(step);
}

// The design docs gates read every view and model folder under docs/master and name none of them, so a new model's
// configs or a view's runtime view would not select them (CI caught a new model no view named on 2026-12-17).
const designDocs = "packages/daedalus/src/checks/check-design-docs.ts";
if (changed.some((f) => under(f, "docs/master"))) for (const step of steps) if (step[2][0] === designDocs) add(step);

// The groundwork check (EE-557) reads every view, every decision and every file under packages/, since a design names its
// plumbing and its neighbours, and it names none of them. It takes under a second, so any change there runs it.
const groundwork = "packages/daedalus/src/checks/check-groundwork.ts";
if (changed.some((f) => under(f, "docs/master", "docs/decisions", "packages"))) for (const step of steps) if (step[2][0] === groundwork) add(step);

// The build-record check reads both build folders and names neither: a record added, moved or removed selects it.
const buildRecords = "packages/daedalus/src/builds.ts";
if (changed.some((f) => under(f, "docs/master/builds", "docs/master/daedalus/builds"))) {
  for (const step of steps) if (step[2][0] === buildRecords) add(step);
}

// The stack register check reads every tracked package.json and names none of them: a manifest or a Lean pin that
// changed runs it. The register and packages/daedalus/scripts/tla.ts it names by path, so the step selection above finds those.
const stackRegister = "packages/daedalus/scripts/check-stack-register.ts";
if (changed.some((f) => /(^|\/)(package\.json|lean-toolchain|lakefile\.toml)$/.test(f))) {
  for (const step of steps) if (step[2][0] === stackRegister) add(step);
}

// The adopted-standards check reads every Markdown file in docs/master and every record in the standards catalog, and names
// none of them, so a view's change or a record's change selects it here.
const adoptedStandards = "packages/naive/src/terms/standards/check-adopted.ts";
if (changed.some((f) => under(f, "docs/master", "packages/naive/src/terms/standards"))) {
  for (const step of steps) if (step[2][0] === adoptedStandards) add(step);
}

// The docs claims check, when a Markdown file changed.
if (changed.some((f) => /\.mdx?$/.test(f))) {
  add(["docs claim only what is built (check-docs-claims.ts)", "node", ["packages/daedalus/src/checks/check-docs-claims.ts"]]);
  add(["generated inventory blocks match manifest and disk (check-generated-blocks.ts)", "node", ["packages/daedalus/src/checks/check-generated-blocks.ts"]]);
}
if (changed.some((f) => f === "daedalus.manifest.json" || f.endsWith("/package.json") || f === "package.json" || f.startsWith(".claude-plugin/"))) {
  add(["canonical manifest and package/plugin metadata (check-config-manifest.ts)", "node", ["packages/daedalus/src/checks/check-config-manifest.ts"]]);
}

// A file added or renamed: the registry check (packages/daedalus/scripts/registries.json, D11), and the own checker of each registry that
// must cover it, since those checkers name no new file and the step selection above cannot find them. The check prints
// those checkers with --owed; it runs as its own process so this script imports nothing beyond test.ts.
const registryCheck = "packages/daedalus/scripts/check-registries.ts";
const added = [
  ...(git("diff", "--name-only", "--diff-filter=AR", `${base}...HEAD`) ?? []),
  ...(git("diff", "--name-only", "--diff-filter=AR", "HEAD") ?? []),
  ...untracked,
].filter((f) => !f.startsWith("tools/repos/") && asked(f));
if (added.length && isFile(registryCheck)) {
  add(["the registry check: every new file is in each registry that must cover it (check-registries.ts)", "node", [registryCheck, "--base", base]]);
  const owedCheckers = output("node", [registryCheck, "--base", base, "--owed"]).stdout?.split("\n").filter(Boolean) ?? [];
  for (const check of owedCheckers) {
    if (plan.some(({ step }) => step[2][0] === check)) continue;
    add([...steps, ...cheap].find((st) => st[2][0] === check) ?? [`registry checker ${check}`, "node", [check]]);
  }
}

// The site: its own npm project. These are the site job's tests in .github/workflows/test.yml.
const siteTests = [
  "scripts/venture-facts-test.mjs", "scripts/canaries-test.mjs", "scripts/publish-build-test.mjs",
  "verification/site-templates/replay.mjs", "lib/waitlist-store-test.ts", "scripts/gate-pages-test.ts", "pr-review/pr-review-test.mjs",
];
const siteChanged = changed.filter((f) => under(f, "company/site"));
const site = join(root, "company/site");
if (siteChanged.length) {
  for (const t of siteTests) {
    const step: Step = [`site: ${t}`, "node", [t]];
    if (touches(step, "company/site/")) add(step, site);
  }
  if (siteChanged.some((f) => under(f, "company/site/content", "company/site/scripts/check-content.mjs"))) add(["site: content check (npm run check:content)", "npm", ["run", "check:content", "--silent"]], site);
  const tests = new Set(siteTests.map((t) => `company/site/${t}`));
  if (siteChanged.some((f) => !tests.has(f) && !under(f, "company/site/pr-review", "company/site/verification") && !/\.md$/.test(f) || under(f, "company/site/content"))) add(["site: build (npm run build)", "npm", ["run", "build", "--silent"]], site);
}

// The Lean proofs are no step here: they need lake and Mathlib's build cache, so the push command builds them.
const leanNote = changed.some((f) => under(f, "packages/naive/lean", ".github/workflows/lean.yml")) ? "lean: not built here; node packages/daedalus/scripts/lean-proofs.ts builds the proofs, and the push command runs it" : null;

// Changed code that no step names: said, so the author can decide.
const covered = (f: string) => plan.some(({ step, cwd }) => step[2].some((a) => (cwd === site ? `company/site/${a}` : a) === f) || (code(f) && names(cwd === site ? `company/site/${step[2][0]}` : step[2][0], f)));
const unnamed = changed.filter((f) => code(f) && isFile(f) && !covered(f) && !/-test\.|\/test\.ts$/.test(f));

(planOnly ? console.error : console.log)(`quick check: ${changed.length} changed file${changed.length === 1 ? "" : "s"} since ${base}, ${plan.length} step${plan.length === 1 ? "" : "s"}${stepReads ? `, by names and by the step reads traced at ${stepReads.sha.slice(0, 8)}` : byReads ? `, by names only (no step reads map at ${REF})` : ", by names"}`);

// CI's plan for a pull request: the steps of `node test.ts` the change touches, by name, and how many shards they fill.
if (planOnly) {
  const chosen = new Set(plan.filter(({ cwd }) => cwd === root).map(({ name }) => name.startsWith("eslint on ") ? "eslint (npm run lint)" : name));
  // A step whose line in test.ts is new or reworded may name no changed file.
  if (changed.includes("test.ts")) {
    const before = (git("show", `${base}:test.ts`) ?? []).join("\n");
    for (const [name] of steps) if (!before.includes(name)) chosen.add(name);
  }
  // Node resolves a package without the file reads the trace sees, so a change to what is installed, or to how it compiles, runs every step.
  const all = changed.some((f) => /(^|\/)(package(-lock)?\.json|tsconfig[^/]*\.json)$/.test(f) && !under(f, "company/site"));
  const picked = [...cheap, ...steps].filter(([name]) => all || chosen.has(name));
  console.log(JSON.stringify({ shards: shardsFor(picked), steps: picked.map(([name]) => name) }));
  console.error(`${picked.length} of ${cheap.length + steps.length} steps of node test.ts, on ${shardsFor(picked)} shards`);
  await printed();
  process.exit(0);
}
// The run's order, which --list prints and the run below follows. A step in test.ts's `exclusive` runs alone here as it
// does there: that set is the one list of them. The site build writes files other site steps read, so it runs alone, last.
const isBuild = (name: string) => name.startsWith("site: build");
const together = plan.filter(({ name, cwd }) => !isBuild(name) && !(cwd === root && exclusive.has(name)));
const alone = [...plan.filter(({ name, cwd }) => cwd === root && exclusive.has(name)), ...plan.filter(({ name }) => isBuild(name))];
if (listOnly) {
  for (const { name } of together) console.log(`  ${name}`);
  if (alone.length) console.log("alone, after the others:");
  for (const { name } of alone) console.log(`  ${name}`);
  if (unnamed.length) console.log(`no test names: ${unnamed.join(", ")}`);
  if (leanNote !== null) console.log(leanNote);
  await printed();
  process.exit(0);
}

if (siteChanged.length && plan.some(({ cwd }) => cwd === site) && !existsSync(join(site, "node_modules"))) {
  console.error("quick check: company/site/node_modules is missing; run npm ci in company/site/ first");
  process.exit(2);
}

let failed = 0;
const workers = Math.max(1, Math.floor(Number(process.env.TEST_WORKERS) || availableParallelism()));
const report = (name: string, { ok, output }: { ok: boolean, output: string }) => {
  if (!ok) failed++;
  console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
  if (!ok) console.log(failedLines(output, 12).map((l) => `      ${l}`).join("\n"));
};
const runAll = async (list: typeof plan, size: number) => {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, list.length) }, async () => {
    while (next < list.length) {
      const p = list[next++];
      report(p.name, await run(p.step, p.cwd));
    }
  }));
};
await runAll(together, workers);
await runAll(alone, 1);

if (unnamed.length) console.log(`\nno test names: ${unnamed.join(", ")}`);
if (leanNote !== null) console.log(leanNote);
const owed = spawnSync("node", ["packages/daedalus/src/checks/check-docs-claims.ts", "--readmes"], { cwd: root, input: changed.join("\n"), encoding: "utf8" }).stdout?.trim();
if (owed) console.log(`\nREADMEs next to changed code that this change does not update (docs-required asks for them or a "No docs change:" line):\n${owed}`);
console.log(failed ? `\n${failed} failing` : "\nall passing");
await printed();
process.exit(failed ? 1 : 0);
