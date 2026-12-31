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
// or when its size at the head is above its size on main. The head is taken joined with main, so a list main shortened
// after the branch was made is not one the branch made longer. Size is `listSize`: entries in its lists, plus numbers.
// A baseline that names `moves` is also held entry by entry (`moveProblems`), so one entry cannot take another's place.
// A baseline that names `namedIn` leaves out an entry its registry does not name on main: the list of rules with one
// result for a whole run has to hold every new rule, so a rule that arrives with the change is no growth (EE-784).
//
// A baseline's count may grow in exactly two changes (EE-371 point 3, pre-build audit B2): a Daedalus upgrade pull request,
// which moves the version pin (company/daedalus.json `version`, or daedalus.manifest.json `daedalusVersion`) to a
// higher semver and admits the new release's violations in that same change; or a pull request that adds a
// person-signed baseline-reset decision (an in-force docs/decisions/EE-*.json whose decision says "baseline reset"
// and whose text names the person's message, cmsg_...). Every other change still fails on any
// growth. The one entry left out of the count is a rule new in the change, in the list that names `namedIn` (EE-784).
//
// Run: node packages/daedalus/scripts/preflight-baselines.ts [--base origin/main] [--root <dir>] [--json]
// Test: node packages/daedalus/scripts/preflight-baselines-test.ts

import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { mainRef } from "../../effect-base/src/main-ref.ts";
import { INSTALLED, listAt, repository } from "../src/where.ts";

/** A file a fix to a baseline may touch besides the docs: a glob, and when given, the only fields it may change. */
export interface FixTarget { readonly paths: string; readonly fields?: readonly string[] }

/** One registered baseline. A `file` ending in "/" is a sharded baseline: a directory with one file per subject
 *  (packages/daedalus/src/baseline-shards.ts). Its size is the sum over its shards, and on a base from before
 *  the split it is the size of the monolithic file of the same name plus ".json". */
export interface Baseline {
  readonly file: string;
  readonly check: string;
  readonly owner: string;
  readonly routing: "checkable";
  /** Files outside the docs that clearing an entry touches. Docs (READMEs, views) need no line. */
  readonly fixes: readonly FixTarget[];
  /** The baseline's lists, in the order an entry may move along. Set, the file is held entry by entry: an entry may
   *  leave or move to a later list, and none joins or moves back, also when the number of entries stays the same. */
  readonly moves?: readonly string[];
  /** The registry the entries come from. Set, an entry that registry does not name on the base came with this change and
   *  is no growth (EE-784); every entry the base's registry already names is held as before. */
  readonly namedIn?: string;
}

const b = (file: string, check: string, fixes: readonly FixTarget[] = [], moves?: readonly string[], namedIn?: string): Baseline => ({ file: listAt(file), check, owner: "F-master", routing: "checkable", fixes, ...(moves ? { moves } : {}), ...(namedIn ? { namedIn } : {}) });

/** Every shrink-only baseline in this repository, with the check that decides it. */
export const BASELINES: readonly Baseline[] = [
  b("docs/master/no-spec-builds.json", "packages/daedalus/scripts/preflight.ts"),
  b("packages/daedalus/src/consumer-readiness/unused.json", "packages/daedalus/src/consumer-readiness/check.ts"),
  b("packages/daedalus/src/deletions.json", "packages/daedalus/src/deletions.ts"),
  b("packages/daedalus/src/done/open.json", "packages/daedalus/src/done/cli.ts", [{ paths: "test.ts" }, { paths: "packages/**/*-test.ts" }]),
  b("packages/daedalus/src/placement.json", "packages/daedalus/src/placement.ts"),
  b("packages/daedalus/src/rules/sarif-validator-notes.json", "packages/daedalus/src/rules/sarif-validator-test.ts", [{ paths: "packages/daedalus/src/rules/sarif.ts" }]),
  b("packages/daedalus/src/rules/sarif-whole-run.json", "packages/daedalus/src/rules/sarif-findings-test.ts", [{ paths: "packages/daedalus/src/rules/sarif.ts" }, { paths: "packages/daedalus/src/ports/kit.ts" }], ["rules"], "packages/daedalus/src/rules/registry.ts"),
  b("packages/daedalus/src/research/practices.json", "packages/daedalus/src/research/check-practices.ts", [{ paths: "packages/**/*.practices.ts" }]),
  b("packages/daedalus/src/root.json", "packages/daedalus/src/root.ts"),
  b("packages/daedalus/scripts/roadmap-coverage.json", "packages/daedalus/scripts/roadmap-coverage.ts", [{ paths: "docs/master/roadmap/items/*.json", fields: ["builds"] }]),
  b("packages/daedalus/src/citations/", "packages/daedalus/src/citations.ts", [{ paths: "packages/naive/src/terms/standards/views/*.json", fields: ["standards"] }]),
  b("packages/daedalus/src/checks/groundwork.json", "packages/daedalus/src/checks/check-groundwork.ts", [{ paths: "packages/**/*.design.ts" }]),
  b("packages/daedalus/src/standard/coverage.json", "packages/daedalus/src/standard/coverage.ts"),
  b("packages/daedalus/src/checks/contact-details.json", "packages/daedalus/src/checks/check-contact-details.ts", [{ paths: "packages/naive/src/records/**/*.schema.json" }]),
  b("packages/daedalus/src/scan/known-secrets.json", "packages/daedalus/src/scan/secrets.ts", [{ paths: "**/*-test.ts" }, { paths: "company/site/pr-review/fixtures/**" }], ["known"]),
  b("packages/daedalus/src/scan/known-weaknesses.json", "packages/daedalus/src/scan/code.ts", [{ paths: "packages/**/*.ts" }, { paths: "company/site/**" }], ["known"]),
  b("packages/daedalus/src/scan/patterns-owed.json", "packages/daedalus/src/scan/code-test.ts", [{ paths: "packages/daedalus/src/scan/**" }]),
  b("packages/daedalus/src/checks/decision-enforcers.json", "packages/daedalus/src/checks/check-decisions.ts"),
  b("packages/daedalus/src/checks/context-budgets/", "packages/daedalus/src/checks/check-context-budgets.ts", [{ paths: "AGENTS.md" }, { paths: "**/SKILL.md" }]),
  b("packages/daedalus/src/checks/design-docs/", "packages/daedalus/src/checks/check-design-docs.ts"),
  b("packages/daedalus/src/checks/effect-foundation.json", "packages/daedalus/src/checks/check-effect-foundation.ts"),
  b("packages/daedalus/src/checks/gap-table/", "packages/daedalus/src/checks/check-gap-table.ts"),
  b("packages/daedalus/src/checks/gap-table-pages/", "packages/daedalus/src/checks/check-gap-table.ts"),
  b("packages/daedalus/src/checks/view-links/", "packages/daedalus/src/checks/check-view-interfaces.ts"),
  b("packages/daedalus/scripts/decisions-unsettled.json", "packages/daedalus/scripts/decisions-unsettled.ts", [{ paths: "docs/decisions/EE-*.json" }]),
  b("packages/daedalus/scripts/daedalus-naive-boundary.json", "packages/daedalus/scripts/dependency-rules.ts"),
  b("packages/daedalus/scripts/dependency-rules.json", "packages/daedalus/scripts/dependency-rules.ts"),
  b("packages/daedalus/scripts/code-placement.json", "packages/daedalus/scripts/code-placement.ts"),
  b("packages/daedalus/scripts/layer-rules.json", "packages/daedalus/scripts/layer-rules.ts"),
  b("packages/daedalus/scripts/stack-rules.json", "packages/daedalus/scripts/stack-rules.ts"),
  b("packages/naive/src/checks/graph-coverage.json", "packages/naive/src/checks/check-graph-coverage.ts"),
  b("packages/naive/src/checks/element-imports.json", "packages/naive/src/checks/check-element-imports.ts", [{ paths: "packages/naive/src/functions/**/element.ts" }]),
  b("packages/naive/src/checks/registers-without-sources.json", "packages/naive/src/checks/check-document-sources.ts", [{ paths: "packages/naive/src/functions/*/document-sources.json" }]),
  b("packages/naive/src/checks/string-references.json", "packages/naive/src/checks/check-string-references.ts", [{ paths: "packages/naive/src/functions/**/element.ts" }, { paths: "packages/naive/src/functions/**/program.ts" }, { paths: "packages/naive/src/records/data-model.json" }]),
  b("packages/naive/src/checks/program-places.json", "packages/naive/src/checks/check-program-places.ts", [{ paths: "packages/naive/src/functions/**" }]),
  b("packages/naive/src/checks/request-names.json", "packages/naive/src/checks/check-request-names.ts", [{ paths: "packages/naive/src/functions/**" }]),
  b("packages/naive/src/checks/unread-fields.json", "packages/naive/src/checks/check-unread-fields.ts", [{ paths: "packages/naive/src/engine/**" }, { paths: "packages/naive/src/functions/**" }]),
  b("packages/naive/src/checks/source-roles.json", "packages/naive/src/checks/check-source-roles.ts", [{ paths: "packages/naive/src/records/data-model.json" }, { paths: "packages/naive/src/functions/*/record-types.json" }]),
  b("packages/naive/src/checks/record-references.json", "packages/naive/src/checks/check-record-references.ts", [{ paths: "packages/naive/src/records/examples/**" }]),
  b("packages/naive/src/checks/programs.json", "packages/naive/src/checks/check-programs.ts"),
  b("packages/naive/src/checks/bare-tasks.json", "packages/naive/src/checks/check-programs.ts", [{ paths: "packages/naive/src/functions/**/program.ts" }]),
  b("packages/naive/src/checks/inputs-on-change.json", "packages/naive/src/checks/check-inputs-on-change.ts", [{ paths: "packages/naive/src/functions/**/*.ts" }]),
  b("packages/naive/src/checks/record-obligations.json", "packages/naive/src/checks/check-record-obligations.ts", [{ paths: "packages/naive/src/records/data-model.json" }]),
  b("packages/naive/src/checks/record-placement.json", "packages/naive/src/checks/check-record-placement.ts", [{ paths: "packages/naive/lean/Naive/Generated/RecordPlacementCases.lean" }], ["no_writer", "unproved"]),
  b("packages/naive/src/engine/generators/gaps.json", "packages/naive/src/checks/check-data-model.ts"),
  b("packages/naive/src/engine/fan-out.json", "packages/naive/src/checks/check-programs.ts"),
  b("packages/naive/src/engine/known-leaks.json", "packages/naive/src/functions/marketing-and-sales/marketing/canaries-test.ts"),
  b("packages/naive/src/functions/metamodel/holes.json", "packages/naive/src/checks/check-pcf-elements.ts"),
  b("packages/naive/src/platform/direct-writes.json", "packages/naive/src/platform/check-direct-writes.ts"),
  b("packages/naive/src/records/storage-needs-unstated.json", "packages/naive/src/records/check-storage-needs.ts"),
  b("packages/naive/src/records/schema-catalog-baseline.json", "packages/naive/src/records/schema-catalog-check.ts"),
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


/** The pins a Daedalus upgrade pull request moves, with the field that holds the version. */
export const PINS: readonly { readonly file: string; readonly field: string }[] = [
  { file: "company/daedalus.json", field: "version" },
  { file: "daedalus.manifest.json", field: "daedalusVersion" },
];

const SEMVER = /^v?(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/;

/** The three numbers of a semver string, or null when it is not one (a null pin, a missing field). Pure. */
export function semver(v: unknown): readonly [number, number, number] | null {
  const m = typeof v === "string" ? SEMVER.exec(v.trim()) : null;
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** True when `after` is a higher semver than `before`; a pin that was absent or null counts as below any semver. Pure. */
export function pinRaised(before: unknown, after: unknown): boolean {
  const a = semver(after);
  if (a === null) return false;
  const b = semver(before);
  if (b === null) return before === null || before === undefined;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

const field = (v: unknown, k: string): unknown => (v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>)[k] : undefined);

/** True when one pin file's version at the head is higher than on the base. Pure. */
export function pinFileRaised(pin: { readonly field: string }, before: unknown, after: unknown, beforeExists: boolean): boolean {
  return pinRaised(beforeExists ? field(before, pin.field) : undefined, field(after, pin.field));
}

/** A decision file a change adds or edits under docs/decisions/. */
export interface DecisionChange { readonly path: string; readonly value: unknown }

const RESET = /baseline[- ]reset/i;
const SIGNED = /cmsg_[0-9A-Za-z]+/;

/** True when a changed decision is an in-force, person-signed baseline reset. Pure. */
export function isSignedBaselineReset(d: DecisionChange): boolean {
  if (!/^docs\/decisions\/EE-\d+\.json$/.test(d.path)) return false;
  const v = d.value;
  if (field(v, "status") !== "in-force") return false;
  const decision = field(v, "decision");
  if (typeof decision !== "string" || !RESET.test(decision)) return false;
  const why = field(v, "why");
  return SIGNED.test(decision) || (typeof why === "string" && SIGNED.test(why));
}

/** Why a change may grow a baseline, or null when it may not. Pure. */
export function growthExemption(pinBumped: boolean, decisions: readonly DecisionChange[]): string | null {
  if (pinBumped) return "the Daedalus version pin moved to a higher release (upgrade pull request, EE-371)";
  const reset = decisions.find(isSignedBaselineReset);
  return reset ? `${reset.path} is a person-signed baseline reset` : null;
}

/** What an entry with a count is about: the entry without its count and its reason. Any other entry is itself. */
const about = (entry: unknown): unknown =>
  typeof field(entry, "count") === "number" ? JSON.stringify({ ...(entry as object), count: undefined, why: undefined }) : entry;

/** What a change to a baseline held entry by entry may not do: each entry the base does not hold, each one moved back and
 *  each count raised, by name. Pure. */
export function moveProblems(moves: readonly string[], before: unknown, after: unknown): string[] {
  const entries = (value: unknown, list: string): readonly unknown[] => { const l = field(value, list); return Array.isArray(l) ? l : []; };
  const was = new Map(moves.flatMap((list, i) => entries(before, list).map((x) => [about(x), { i, count: field(x, "count") }] as const)));
  return moves.flatMap((list, i) => entries(after, list).flatMap((x) => {
    const name = about(x), old = was.get(name), now = field(x, "count");
    if (old === undefined) return [`${String(name)} is new under ${list}; an entry may only leave or move along ${moves.join(", then ")}`];
    if (typeof now === "number" && typeof old.count === "number" && now > old.count) return [`${String(name)} counts ${now} under ${list}, and ${old.count} before; a count may only go down`];
    return old.i > i ? [`${String(name)} moved back from ${moves[old.i]} to ${list}; an entry may only leave or move along ${moves.join(", then ")}`] : [];
  }));
}

/** A baseline without the entries that came with this change: those the base's registry does not name in quotes and the
 *  base's own list does not hold. Pure. */
export function withoutNew(registry: string, lists: readonly string[], before: unknown, after: unknown): unknown {
  if (after === null || typeof after !== "object" || Array.isArray(after)) return after;
  const old = (list: string, x: unknown): boolean => { const l = field(before, list); return typeof x !== "string" || registry.includes(JSON.stringify(x)) || (Array.isArray(l) && l.includes(x)); };
  return Object.fromEntries(Object.entries(after).map(([k, v]) => [k, lists.includes(k) && Array.isArray(v) ? v.filter((x) => old(k, x)) : v]));
}

/** What the meta-check sees of one JSON file: its size on main (null when new) and at the head (null when gone), and what `moveProblems` finds in one held entry by entry. */
export interface Seen { readonly path: string; readonly baseline: boolean; readonly base: number | null; readonly head: number | null; readonly moves?: readonly string[] }

/** The meta-check's findings. Pure. */
export function baselineFindings(registry: readonly Baseline[], seen: readonly Seen[], exempt: string | null = null): string[] {
  const out: string[] = [];
  const known = new Set(registry.map((x) => x.file));
  const byPath = new Map(seen.map((s) => [s.path, s]));
  for (const s of seen) {
    if (s.baseline && s.head !== null && !known.has(s.path)) out.push(`${s.path}: says it may only shrink but is not in the registry; add it to BASELINES in packages/daedalus/scripts/preflight-baselines.ts with its check`);
  }
  for (const r of registry) {
    const s = byPath.get(r.file);
    if (!s || s.head === null) { out.push(`${r.file}: registered but not found at the head; remove it from BASELINES when the list is gone`); continue; }
    if (s.base !== null && s.head > s.base && exempt === null) out.push(`${r.file}: grew from ${s.base} to ${s.head} entries; a baseline may only shrink (fix the new violation instead, ${r.check} names it)`);
    if (exempt === null) for (const m of s.moves ?? []) out.push(`${r.file}: ${m}`);
  }
  return out;
}

let ROOT = repository();

const git = Effect.fn("baselines.git")(function* (args: readonly string[]) {
  const r = yield* runProcess({ feature: "preflight", command: "git", args, cwd: ROOT });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});

/** The files at `paths` on `ref`, by path, read by one git process: one process for each file took minutes. A path `ref` does not hold is left out. */
const filesAt = Effect.fn("baselines.filesAt")(function* (ref: string, paths: readonly string[]) {
  const out = new Map<string, string>();
  if (paths.length === 0) return out;
  const args = ["cat-file", "--batch"];
  const r = yield* runProcess({ feature: "preflight", command: "git", args, cwd: ROOT, input: `${paths.map((p) => `${ref}:${p}`).join("\n")}\n` });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  // Each object is "<oid> <type> <size>\n<contents>\n" and its size counts bytes. One that is not there is "<name> missing\n".
  const bytes = Buffer.from(r.stdout, "utf8");
  let at = 0;
  for (const path of paths) {
    const end = bytes.indexOf(0x0a, at), header = end < 0 ? "" : bytes.subarray(at, end).toString("utf8");
    if (header === `${ref}:${path} missing`) { at = end + 1; continue; }
    const size = Number(header.split(" ")[2]);
    if (end < 0 || !Number.isInteger(size)) return yield* new CannotRun({ message: `git ${args.join(" ")} did not answer for ${path} at ${ref}: ${header}` });
    out.set(path, bytes.subarray(end + 1, end + 1 + size).toString("utf8"));
    at = end + 1 + size + 1;
  }
  return out;
});

const parse = (text: string): unknown => { try { return JSON.parse(text); } catch { return undefined; } };

/** The tree of `head` joined with `base`, by the base's own merge attributes, or `head` itself when they conflict: then the branch has to join main anyway, and is judged as it is. */
const joinedWith = Effect.fn("baselines.joinedWith")(function* (base: string, head: string) {
  const args = [`--attr-source=${base}`, "merge-tree", "--write-tree", "--no-messages", "--name-only", base, head];
  const r = yield* runProcess({ feature: "preflight", command: "git", args, cwd: ROOT });
  // Status 1 is a conflict; anything above it is git failing to merge at all.
  if (r.status !== 0 && r.status !== 1) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.status === 0 ? r.stdout.trim() : head;
});

/** Reads every tracked JSON file at the head joined with `base`, and the registered ones on `base`, and returns the findings.
 *  The registry is the branch's own, so a list main added since is not in it and one main took away still is: neither is
 *  the branch's to answer for, and joining main settles both. */
export const checkBaselines = Effect.fn("checkBaselines")(function* (base: string, branch = "HEAD") {
  const head = yield* joinedWith(base, branch);
  const own = (yield* git(["ls-tree", "-r", "--name-only", branch])).split("\n"), held = new Set(own);
  const files = (yield* git(["ls-tree", "-r", "--name-only", head])).split("\n").filter((f) => f.endsWith(".json") && !f.startsWith("tools/"));
  const seen: Seen[] = [];
  const registered = new Set(BASELINES.map((x) => x.file));
  const dirs = BASELINES.map((x) => x.file).filter((f) => f.endsWith("/"));
  const sums = new Map<string, { base: number | null; head: number }>();
  const dirOf = (path: string) => dirs.find((d) => path.startsWith(d));
  const read = files.filter((path) => dirOf(path) !== undefined || registered.has(path) || /\/(checks|scripts|src|engine|platform|metamodel|site)\/|^docs\/master\/[^/]+\.json$/.test(path));
  const headTexts = yield* filesAt(head, read);
  const at = new Map(read.map((path) => [path, parse(headTexts.get(path) ?? "")] as const));
  const counted = read.filter((path) => dirOf(path) !== undefined || registered.has(path) || (looksLikeBaseline(path, at.get(path)) && held.has(path)));
  const baseTexts = yield* filesAt(base, counted);
  for (const path of counted) {
    const whole = at.get(path), onBase = parse(baseTexts.get(path) ?? "");
    const dir = dirOf(path);
    if (dir !== undefined) {
      const acc = sums.get(dir) ?? { base: 0, head: 0 };
      acc.head += whole === undefined ? 0 : listSize(whole);
      if (onBase !== undefined && acc.base !== null) acc.base += listSize(onBase);
      sums.set(dir, acc);
      continue;
    }
    const entry = BASELINES.find((x) => x.file === path), order = entry?.moves;
    // With no registry on the base there is nothing to tell a new entry from an old one, so every entry counts.
    const names = entry?.namedIn === undefined ? "" : yield* git(["show", `${base}:${entry.namedIn}`]).pipe(Effect.orElseSucceed(() => ""));
    const now = names === "" ? whole : withoutNew(names, order ?? [], onBase, whole);
    seen.push({ path, baseline: looksLikeBaseline(path, whole), base: onBase === undefined ? null : listSize(onBase), head: now === undefined ? null : listSize(now), ...(order && onBase !== undefined ? { moves: moveProblems(order, onBase, now) } : {}) });
  }
  for (const dir of dirs) {
    const acc = sums.get(dir);
    const legacy = dir.slice(0, -1) + ".json";
    const legacyHead = files.includes(legacy);
    if (acc === undefined && !legacyHead) { seen.push({ path: dir, baseline: true, base: null, head: null }); continue; }
    let baseSize: number | null = acc?.base ?? null;
    const onBase = (yield* git(["ls-tree", "-r", "--name-only", base, dir]).pipe(Effect.orElseSucceed(() => ""))).trim();
    if (onBase === "") {
      const before = yield* git(["show", `${base}:${legacy}`]).pipe(Effect.map(parse), Effect.option);
      baseSize = before._tag === "Some" && before.value !== undefined ? listSize(before.value) : null;
    }
    seen.push({ path: dir, baseline: true, base: baseSize, head: (acc?.head ?? 0) + (legacyHead ? 1e9 : 0) });
  }
  const pinBumped = (yield* Effect.forEach(PINS, (pin) => Effect.gen(function* () {
    const before = yield* git(["show", `${base}:${pin.file}`]).pipe(Effect.option);
    const after = yield* git(["show", `${head}:${pin.file}`]).pipe(Effect.option);
    return pinFileRaised(pin, before._tag === "Some" ? parse(before.value) : undefined, after._tag === "Some" ? parse(after.value) : undefined, before._tag === "Some");
  }))).some(Boolean);
  const changedDecisions = (yield* git(["diff", "--name-only", "--diff-filter=AM", base, head, "--", "docs/decisions/"]).pipe(Effect.orElseSucceed(() => ""))).split("\n").filter(Boolean);
  const decided = yield* filesAt(head, changedDecisions);
  const decisions: DecisionChange[] = changedDecisions.map((path) => ({ path, value: parse(decided.get(path) ?? "") }));
  const exempt = growthExemption(pinBumped, decisions);
  const there = (names: readonly string[], file: string): boolean => names.some((f) => (file.endsWith("/") ? f.startsWith(file) : f === file));
  // Another repository keeps only some of these lists, so there one counts once the base or the head holds it.
  const onBase = INSTALLED ? (yield* git(["ls-tree", "-r", "--name-only", base])).split("\n") : [];
  const kept = INSTALLED ? BASELINES.filter((x) => there(own, x.file) || there(onBase, x.file)) : BASELINES;
  const findings = baselineFindings(kept.filter((x) => there(files, x.file) || !there(own, x.file)), seen, exempt);
  if (exempt !== null && findings.length === 0) yield* Effect.log(`baselines: growth allowed because ${exempt}`);
  return findings;
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--base");
  const hi = args.indexOf("--head");
  const head = hi >= 0 && args[hi + 1] ? args[hi + 1] : "HEAD";
  const ri = args.indexOf("--root");
  if (ri >= 0 && args[ri + 1]) ROOT = args[ri + 1];
  await runMain(Effect.gen(function* () {
    const findings = yield* checkBaselines(i >= 0 ? args[i + 1] : yield* mainRef(ROOT), head);
    if (handOver(findings, `${BASELINES.length} baselines registered`)) return;
    if (args.includes("--json")) console.log(JSON.stringify({ baselines: BASELINES.length, findings }, null, 2));
    else console.log(findings.length ? `baselines: ${findings.length} findings\n${findings.map((f) => `  ${f}`).join("\n")}` : `baselines: ${BASELINES.length} registered, none unregistered, none grew outside an upgrade, a signed baseline reset or a rule new in the change`);
    if (findings.length) process.exitCode = 1;
  }));
}
