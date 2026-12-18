// Which pull request files start which CI jobs. The workflow shells call this and do not decide again.
//
//   node packages/daedalus/scripts/ci-paths.ts gate --labels "<names>" --actor "<login>" -- <file>...
//
// Prints docs_only, label (docs-only or code) and site, one key per line.

/** Files the site imports from naive-framework (file:../..), as source paths. The site names the .mjs or .ts
 *  export. dist/ is not committed, so a change that can affect the build is the source file. */
export const SITE_SOURCES: readonly string[] = [
  "packages/naive/src/core/effect/run.ts",
  "packages/naive/src/engine/check-leaks.ts",
  "packages/naive/src/engine/strategy-brief.ts",
  "packages/naive/src/engine/visibility.ts",
  "packages/naive/src/functions/departments.json",
  "packages/naive/src/functions/marketing-and-sales/marketing/copy.ts",
  "packages/naive/src/functions/marketing-and-sales/marketing/publish-build.ts",
  "packages/naive/src/records/data-model.json",
  "packages/naive/src/records/routes/routes.ts",
  "packages/naive/src/roles/web-and-digital-interface-designer/containers.json",
  "packages/naive/src/roles/web-and-digital-interface-designer/layout.ts",
];

/** Paths that start the Lean proof build. lake build reads this tree and nothing under terms/. */
export const LEAN_PATHS: readonly string[] = [
  "packages/naive/lean/**",
  ".github/workflows/lean.yml",
];

/** The bot that applies docs-only. A later code push drops that label. A person's label stays. */
export const DOCS_LABEL_BOT = "github-actions[bot]";

/** Scripts the docs job runs and the suite does not.
 *  The classifier itself stays out, so a change to it still runs the suite. */
export const DOCS_TOOLING: readonly string[] = [
  "packages/daedalus/scripts/ci-paths-test.ts",
];

const GENERATED = new Set([
  "packages/naive/src/terms/ontology.md",
]);

/** A file the docs job can check, so the suite does not have to. Generated pages the suite renders from
 *  code, and the site, are not in this set. The pages under docs/reference/ are not committed at all (EE-361), so
 *  none is ever in a change. */
export function isDocsPath(path: string): boolean {
  const file = path.replace(/^\.\//, "");
  if (file.startsWith("company/site/")) return false;
  if (GENERATED.has(file)) return false;
  if (DOCS_TOOLING.includes(file)) return true;
  if (file.startsWith("docs/")) return true;
  return file.endsWith(".md") || file.endsWith(".mdx");
}

/** JSON under docs/master/ or docs/decisions/: the roadmap, build records, five-step entries, kind contracts and
 *  decisions, which roadmap-state.ts, preflight.ts and their tests read. It stays docs for the preflight, but the
 *  gate runs the suite on it, so a plan edit cannot turn main red unseen. */
export function isPlanData(path: string): boolean {
  const file = path.replace(/^\.\//, "");
  return file.endsWith(".json") && (file.startsWith("docs/master/") || file.startsWith("docs/decisions/"));
}

/** True when a changed file is the website or a Naive file the site imports by name. */
export function touchesSite(files: readonly string[]): boolean {
  return files.some((file) => file.startsWith("company/site/") || SITE_SOURCES.includes(file));
}

export type PathLabel = "docs-only" | "code";

export interface Gate {
  readonly docsOnly: boolean;
  readonly label: PathLabel;
  readonly site: boolean;
}

/** docs-only skips the suite, unless a file is plan data. run-ci forces it. A person's docs-only label skips it even when a file is code.
 *  The bot's label does not, once a file is code. An empty change runs the suite.
 *  label is the badge that matches the path this pull request takes. */
export function gateFor(files: readonly string[], labels: readonly string[], docsOnlyActor: string): Gate {
  const site = touchesSite(files);
  const runCi = labels.includes("run-ci");
  const labeled = labels.includes("docs-only");
  const docs = files.length > 0 && files.every((f) => isDocsPath(f) && !isPlanData(f));
  const personLabel = labeled && docsOnlyActor !== DOCS_LABEL_BOT;
  const docsOnly = !runCi && (docs || personLabel);
  return { docsOnly, label: docsOnly ? "docs-only" : "code", site };
}

function opt(name: string): string {
  const at = process.argv.indexOf(name);
  return at >= 0 ? process.argv[at + 1] ?? "" : "";
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dash = process.argv.indexOf("--");
  const files = (dash >= 0 ? process.argv.slice(dash + 1) : []).filter((file) => file !== "");
  const labels = opt("--labels").split(/\s+/).filter((label) => label !== "");
  const actor = opt("--actor");
  const gate = gateFor(files, labels, actor);
  process.stdout.write(`docs_only=${gate.docsOnly ? "true" : "false"}\nlabel=${gate.label}\nsite=${gate.site ? "true" : "false"}\n`);
}
