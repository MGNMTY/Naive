// The CI path gate: docs-only skips the suite, and the site job starts only for the website and the
// files it imports.
//
//   node packages/daedalus/scripts/ci-paths-test.ts

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { DOCS_LABEL_BOT, SITE_SOURCES, gateFor, isDocsPath, isPlanData, touchesLean, touchesSite } from "./ci-paths.ts";

const repo = new URL("../../..", import.meta.url).pathname;
let failed = 0;
const t = (name: string, ok: boolean, detail: unknown = ""): void => {
  console.log(`${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 400)}`}`);
  if (!ok) failed++;
};

t("a source file is not docs", !isDocsPath("packages/naive/src/engine/loop.ts"));
t("a workflow is not docs", !isDocsPath(".github/workflows/test.yml"));
t("a decision record is docs", isDocsPath("docs/decisions/EE-300.json"));
t("the debt ledger is docs", isDocsPath("docs/debt/not-built/abc.json"));
t("a view of the master design is docs", isDocsPath("docs/master/D11-build-readiness/README.md"));
t("a readme is docs", isDocsPath("packages/naive/src/engine/README.md"));
t("the site is not docs", !isDocsPath("company/site/content/marketing/index.mdx"));

const docsOnlyFiles = [
  "docs/master/D11-build-readiness/README.md",
  "docs/debt/not-built/abc.json",
  "packages/naive/src/engine/README.md",
];
t("a docs-only change skips the suite", gateFor(docsOnlyFiles, [], "").docsOnly);
t("a docs-only change does not build the site", !gateFor(docsOnlyFiles, [], "").site);
t("run-ci forces the suite", !gateFor(docsOnlyFiles, ["run-ci"], "").docsOnly);
t("a person's docs-only label skips the suite", gateFor(["packages/naive/src/engine/loop.ts"], ["docs-only"], "tchjhnsn").docsOnly);
t("the bot's docs-only label does not hide a code change", !gateFor(["packages/naive/src/engine/loop.ts"], ["docs-only"], DOCS_LABEL_BOT).docsOnly);
t("the bot label is removed once code lands", gateFor(["packages/naive/src/engine/loop.ts"], ["docs-only"], DOCS_LABEL_BOT).label === "code");
t("an all-docs change is labeled docs-only", gateFor(["README.md"], [], "").label === "docs-only");
t("a code change is labeled code", gateFor(["packages/naive/src/engine/loop.ts"], [], "").label === "code");
t("run-ci on docs is labeled code", gateFor(["README.md"], ["run-ci"], "").label === "code");
t("a person's docs-only label keeps that label", gateFor(["packages/naive/src/engine/loop.ts"], ["docs-only"], "tchjhnsn").label === "docs-only");
t("an empty change runs the suite", !gateFor([], [], "").docsOnly);
t("an empty change is labeled code", gateFor([], [], "").label === "code");

t("the classifier's own test is docs, because the docs job runs it", isDocsPath("packages/daedalus/scripts/ci-paths-test.ts"));
t("the classifier script is not docs", !isDocsPath("packages/daedalus/scripts/ci-paths.ts"));

// Docs data outside docs/ (Torian approved #994's recommendation, 2026-12-19 11:32Z): the preflight reads it as docs,
// and it is plan data, so CI still runs the suite on it.
t("the docs claims lock is docs", isDocsPath("doc-claims.lock.json"));
t("a standards catalog record is docs", isDocsPath("packages/naive/src/terms/standards/iso-iec-ieee-42010.json"));
t("a nested file under the standards catalog is not docs", !isDocsPath("packages/naive/src/terms/standards/old/iso-9001.json"));
t("a view's standards shard is docs", isDocsPath("packages/naive/src/terms/standards/views/B1-levels-0-to-6.json"));
t("a file nested under the view shards is not docs", !isDocsPath("packages/naive/src/terms/standards/views/old/B1.json"));
t("a code check's shrink-only list is not docs", !isDocsPath("packages/daedalus/scripts/dependency-rules.json"));
t("another lock file is not docs", !isDocsPath("packages/doc-claims.lock.json"));
for (const file of [
  "packages/daedalus/src/citations/docs~2fmaster~2fA0-architecture-drivers~2fREADME.md.json",
  "packages/daedalus/src/checks/context-budgets/AGENTS.md.json",
  "packages/daedalus/src/checks/design-docs/B1.json",
  "packages/daedalus/src/checks/view-links/B1.json",
]) t("the docs check's shrink-only list " + file + " is docs", isDocsPath(file));
const specFiles = [
  "docs/master/daedalus/build-method-program/README.md",
  "doc-claims.lock.json",
  "packages/daedalus/src/checks/view-links/B1.json",
  "packages/naive/src/terms/standards/iso-iec-ieee-42010.json",
];
for (const file of specFiles.slice(1)) t(file + " is plan data, so the suite runs on it", isPlanData(file));
t("a spec change to docs data runs the suite", !gateFor(specFiles, [], "").docsOnly);
t("a spec change to docs data is labeled code, so the suite runs", gateFor(specFiles, [], "").label === "code");
t("every file of a spec change to docs data is docs for the preflight", specFiles.every(isDocsPath));
t("a script the suite also runs is not docs", !isDocsPath("packages/daedalus/scripts/decisions.ts"));
const architecture = ["AGENTS.md", "docs/master/README.md", "packages/daedalus/scripts/ci-paths-test.ts"];
t("the architecture map and the classifier's test skip the suite", gateFor(architecture, [], "").docsOnly);
t("that pull request is labeled docs-only", gateFor(architecture, [], "").label === "docs-only");
t("a package file beside the classifier's test runs the suite", !gateFor([...architecture, "packages/naive/src/engine/loop.ts"], [], "").docsOnly);

t("the site tree starts the site job", touchesSite(["company/site/app/page.tsx"]));
t("a file the site imports starts the site job", touchesSite(["packages/naive/src/engine/visibility.ts"]));
t("an unrelated source file does not start the site job", !touchesSite(["packages/naive/src/engine/loop.ts", "test.ts"]));
for (const file of SITE_SOURCES) t(`${file} is a real file`, existsSync(join(repo, file)));

t("a proof starts the Lean build", touchesLean(["test.ts", "packages/naive/lean/Naive/Gaps.lean"]) && gateFor(["packages/naive/lean/Naive/Gaps.lean"], [], "").lean);
t("a page beside the proofs starts it, because lake build reads the tree", touchesLean(["packages/naive/lean/README.md"]));
t("a terms change does not start the Lean build", !touchesLean(["packages/naive/src/terms/ontology.json", "packages/naive/leaning/a.ts"]));

const run = spawnSync(process.execPath, ["packages/daedalus/scripts/ci-paths.ts", "gate", "--labels", "", "--actor", "", "--", "README.md"], { cwd: repo, encoding: "utf8" });
t("the gate command prints docs_only", run.status === 0 && run.stdout.includes("docs_only=true") && run.stdout.includes("label=docs-only") && run.stdout.includes("site=false") && run.stdout.includes("lean=false"), run.stdout);
const testWorkflow = readFileSync(join(repo, ".github/workflows/test.yml"), "utf8");
t("the docs job runs the classifier's test", testWorkflow.includes("node packages/daedalus/scripts/ci-paths-test.ts"));
t("the classify job calls the classifier at its path in the build kit", testWorkflow.includes("node packages/daedalus/scripts/ci-paths.ts gate"));
const jobOf = (name: string): string => new RegExp(`\\n  ${name}:\\n((?:(?:    .*| *)\\n)+)`).exec(testWorkflow)?.[1] ?? "";
t("the test workflow builds the proofs on a ready pull request that changes one, however it became ready",
  jobOf("lean").includes("uses: ./.github/workflows/lean.yml") && jobOf("lean").includes("outputs.lean == 'true'") && testWorkflow.includes("types: [opened, synchronize, reopened, ready_for_review]"));
t("the required test check fails when the proofs do", /needs: \[.*\blean\b.*\]/.test(jobOf("test")) && jobOf("test").includes("needs.lean.result"));
t("lean.yml starts only when the test workflow calls it or a person runs it", !/pull_request/.test(readFileSync(join(repo, ".github/workflows/lean.yml"), "utf8")));
t("classify applies docs-only or code", testWorkflow.includes("want=docs-only") && testWorkflow.includes("drop=docs-only") && testWorkflow.includes('--add-label "$want"') && testWorkflow.includes('--remove-label "$drop"'));

if (failed > 0) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log("pass  ci paths");
