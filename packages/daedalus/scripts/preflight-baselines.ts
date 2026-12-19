// Holds every shrink-only baseline in one registry and fails a change where a baseline is not registered or grew.
//
// A baseline is the list a check starts with when the repository already breaks its rule: today's violations,
// written down so the check passes on them and fails on any new one. It may only shrink (Torian 2026-12-17 18:46Z,
// item 17 of the gaps list). This module is the registry: each baseline's file, the check that decides it, its owner
// and its routing, which is always `checkable` because a check settles it, so an outside builder may take it (the
// builder queue lists each one). The preflight reads `SHRINK_ONLY` from here and passes a change that only shrinks.
//
// The meta-check finds every baseline-shaped JSON file at the head (an object whose `says`, `about` or `note` says it
// may only shrink) outside the five-step passes, and fails when one is not registered, when a registered file is gone,
// or when its size at the head is above its size on main. Size is `listSize`: entries in its lists, plus numbers.
//
// Run: node packages/daedalus/scripts/preflight-baselines.ts [--base origin/main] [--json]
// Test: node packages/daedalus/scripts/preflight-baselines-test.ts

import { Effect } from "effect";
import { CannotRun } from "../../naive/src/core/effect/errors.ts";
import { runProcess } from "../../naive/src/core/effect/process.ts";
import { runMain } from "../../naive/src/core/effect/run.ts";

/** A file a fix to a baseline may touch besides the docs: a glob, and when given, the only fields it may change. */
export interface FixTarget { readonly paths: string; readonly fields?: readonly string[] }

/** One registered baseline. */
export interface Baseline {
  readonly file: string;
  readonly check: string;
  readonly owner: string;
  readonly routing: "checkable";
  /** Files outside the docs that clearing an entry touches. Docs (READMEs, views) need no line. */
  readonly fixes: readonly FixTarget[];
}

const b = (file: string, check: string, fixes: readonly FixTarget[] = []): Baseline => ({ file, check, owner: "F-master", routing: "checkable", fixes });

/** Every shrink-only baseline in this repository, with the check that decides it. */
export const BASELINES: readonly Baseline[] = [
  b("docs/master/no-spec-builds.json", "packages/daedalus/scripts/preflight.ts"),
  b("packages/daedalus/src/deletions.json", "packages/daedalus/src/deletions.ts"),
  b("packages/daedalus/src/placement.json", "packages/daedalus/src/placement.ts"),
  b("packages/daedalus/src/root.json", "packages/daedalus/src/root.ts"),
  b("packages/daedalus/scripts/roadmap-coverage.json", "packages/daedalus/scripts/roadmap-coverage.ts", [{ paths: "docs/master/roadmap/items/*.json", fields: ["builds"] }]),
  b("packages/daedalus/src/citations.json", "packages/daedalus/src/citations.ts", [{ paths: "packages/naive/src/terms/standards/*.json", fields: ["used_by.views"] }]),
  b("packages/daedalus/src/standard/coverage.json", "packages/daedalus/src/standard/coverage.ts"),
  b("packages/daedalus/src/checks/contact-details.json", "packages/daedalus/src/checks/check-contact-details.ts", [{ paths: "packages/naive/src/records/**/*.schema.json" }]),
  b("packages/daedalus/src/checks/decision-enforcers.json", "packages/daedalus/src/checks/check-decisions.ts"),
  b("packages/daedalus/src/checks/context-budgets.json", "packages/daedalus/src/checks/check-context-budgets.ts", [{ paths: "AGENTS.md" }, { paths: "**/SKILL.md" }]),
  b("packages/daedalus/src/checks/design-docs.json", "packages/daedalus/src/checks/check-design-docs.ts"),
  b("packages/daedalus/src/checks/effect-foundation.json", "packages/daedalus/src/checks/check-effect-foundation.ts"),
  b("packages/daedalus/src/checks/gap-table.json", "packages/daedalus/src/checks/check-gap-table.ts"),
  b("packages/daedalus/src/checks/view-sections.json", "packages/daedalus/src/checks/check-view-sections.ts"),
  b("packages/daedalus/src/checks/view-sections-daedalus.json", "packages/daedalus/src/checks/check-view-sections.ts"),
  b("packages/daedalus/src/checks/view-links.json", "packages/daedalus/src/checks/check-view-interfaces.ts"),
  b("packages/daedalus/scripts/decisions-unsettled.json", "packages/daedalus/scripts/decisions-unsettled.ts", [{ paths: "docs/decisions/EE-*.json" }]),
  b("packages/daedalus/scripts/dependency-rules.json", "packages/daedalus/scripts/dependency-rules.ts"),
  b("packages/daedalus/scripts/layer-rules.json", "packages/daedalus/scripts/layer-rules.ts"),
  b("packages/daedalus/scripts/stack-rules.json", "packages/daedalus/scripts/stack-rules.ts"),
  b("packages/naive/src/checks/graph-coverage.json", "packages/naive/src/checks/check-graph-coverage.ts"),
  b("packages/naive/src/checks/programs.json", "packages/naive/src/checks/check-programs.ts"),
  b("packages/naive/src/engine/generators/gaps.json", "packages/naive/src/checks/check-data-model.ts"),
  b("packages/naive/src/engine/known-leaks.json", "packages/naive/src/functions/marketing-and-sales/marketing/canaries-test.ts"),
  b("packages/naive/src/functions/metamodel/holes.json", "packages/naive/src/checks/check-pcf-elements.ts"),
  b("packages/naive/src/platform/direct-writes.json", "packages/naive/src/platform/check-direct-writes.ts"),
  b("company/site/known-leaks.json", "company/site/scripts/canaries-test.mjs"),
];

/** The registered files, which the preflight passes when a change only shrinks them. */
export const SHRINK_ONLY: ReadonlySet<string> = new Set(BASELINES.map((x) => x.file));

/** True when two parsed JSON values are equal once the dotted `fields` are taken out of both. Pure. */
export function sameBesides(before: unknown, after: unknown, fields: readonly string[]): boolean {
  const strip = (v: unknown): unknown => {
    const copy = structuredClone(v);
    for (const f of fields) {
      const parts = f.split(".");
      let at: unknown = copy;
      for (const k of parts.slice(0, -1)) at = at !== null && typeof at === "object" ? (at as Record<string, unknown>)[k] : undefined;
      if (at !== null && typeof at === "object") delete (at as Record<string, unknown>)[parts[parts.length - 1]];
    }
    return copy;
  };
  return JSON.stringify(strip(before)) === JSON.stringify(strip(after));
}

/**
 * Shrink work (item 17): a change that lowers at least one registered baseline and touches, beyond the docs and
 * generated files, only those baselines and the fix targets they declare, each within its declared fields. It writes no
 * code, so the preflight needs no build record for it. `shrunk` holds the baselines this change lowers; `confined`
 * the fix-target files whose change stays inside the declared fields. `other` says a file is docs or generated. Pure.
 */
export function isShrinkWork(changed: readonly string[], shrunk: ReadonlySet<string>, registry: readonly Baseline[], confined: ReadonlySet<string>, other: (f: string) => boolean, glob: (g: string) => RegExp): boolean {
  if (shrunk.size === 0) return false;
  const targets = registry.filter((x) => shrunk.has(x.file)).flatMap((x) => x.fixes);
  return changed.every((f) => other(f) || shrunk.has(f) || targets.some((t) => glob(t.paths).test(f) && (!t.fields || confined.has(f))));
}

/** The number of entries a baseline holds: list entries and numbers, leaving out its `says` and `about`. Pure. */
export function listSize(value: unknown): number {
  const leaves = (v: unknown): number =>
    Array.isArray(v) ? v.length
    : typeof v === "number" ? v
    : v !== null && typeof v === "object" ? Object.values(v).reduce((n: number, x) => n + leaves(x), 0)
    : 0;
  if (value === null || typeof value !== "object" || Array.isArray(value)) return leaves(value);
  return Object.entries(value).filter(([k]) => k !== "says" && k !== "about").reduce((n, [, v]) => n + leaves(v), 0);
}

const SAYS_SHRINK = /may only shrink|shrinks only|only shrinks|shrink-only/i;
const NOT_BASELINES = /^docs\/master\/five-step\//;

/** True when a parsed JSON file says of itself that it may only shrink. Pure. */
export function looksLikeBaseline(path: string, value: unknown): boolean {
  if (NOT_BASELINES.test(path) || value === null || typeof value !== "object" || Array.isArray(value)) return false;
  return ["says", "about", "note"].some((k) => {
    const t = (value as Record<string, unknown>)[k];
    return typeof t === "string" && SAYS_SHRINK.test(t);
  });
}

/** What the meta-check sees of one JSON file: its size on main (null when new) and at the head (null when gone). */
export interface Seen { readonly path: string; readonly baseline: boolean; readonly base: number | null; readonly head: number | null }

/** The meta-check's findings. Pure. */
export function baselineFindings(registry: readonly Baseline[], seen: readonly Seen[]): string[] {
  const out: string[] = [];
  const known = new Set(registry.map((x) => x.file));
  const byPath = new Map(seen.map((s) => [s.path, s]));
  for (const s of seen) {
    if (s.baseline && s.head !== null && !known.has(s.path)) out.push(`${s.path}: says it may only shrink but is not in the registry; add it to BASELINES in packages/daedalus/scripts/preflight-baselines.ts with its check`);
  }
  for (const r of registry) {
    const s = byPath.get(r.file);
    if (!s || s.head === null) { out.push(`${r.file}: registered but not found at the head; remove it from BASELINES when the list is gone`); continue; }
    if (s.base !== null && s.head > s.base) out.push(`${r.file}: grew from ${s.base} to ${s.head} entries; a baseline may only shrink (fix the new violation instead, ${r.check} names it)`);
  }
  return out;
}

const ROOT = new URL("../../..", import.meta.url).pathname;

const git = Effect.fn("baselines.git")(function* (args: readonly string[]) {
  const r = yield* runProcess({ feature: "preflight", command: "git", args, cwd: ROOT });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});

const parse = (text: string): unknown => { try { return JSON.parse(text); } catch { return undefined; } };

/** Reads every tracked JSON file at the head and the registered ones on `base`, and returns the findings. */
export const checkBaselines = Effect.fn("checkBaselines")(function* (base: string, head = "HEAD") {
  const files = (yield* git(["ls-tree", "-r", "--name-only", head])).split("\n").filter((f) => f.endsWith(".json") && !f.startsWith("tools/"));
  const seen: Seen[] = [];
  const registered = new Set(BASELINES.map((x) => x.file));
  for (const path of files) {
    const quick = registered.has(path) || /\/(checks|scripts|src|engine|platform|metamodel|site)\/|^docs\/master\/[^/]+\.json$/.test(path);
    if (!quick) continue;
    const at = parse(yield* git(["show", `${head}:${path}`]).pipe(Effect.orElseSucceed(() => "")));
    const baseline = looksLikeBaseline(path, at);
    if (!baseline && !registered.has(path)) continue;
    const before = yield* git(["show", `${base}:${path}`]).pipe(Effect.map(parse), Effect.option);
    seen.push({ path, baseline, base: before._tag === "Some" && before.value !== undefined ? listSize(before.value) : null, head: at === undefined ? null : listSize(at) });
  }
  return baselineFindings(BASELINES, seen);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--base");
  const base = i >= 0 ? args[i + 1] : "origin/main";
  await runMain(Effect.gen(function* () {
    const findings = yield* checkBaselines(base);
    if (args.includes("--json")) console.log(JSON.stringify({ baselines: BASELINES.length, findings }, null, 2));
    else console.log(findings.length ? `baselines: ${findings.length} findings\n${findings.map((f) => `  ${f}`).join("\n")}` : `baselines: ${BASELINES.length} registered, none grew, none unregistered`);
    if (findings.length) process.exitCode = 1;
  }));
}
