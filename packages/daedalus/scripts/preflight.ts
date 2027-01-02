// The preflight (EE-339, D11): the state of a pull request's build, derived at the commit being merged. A view, a
// five-step entry or a decision may arrive with the code (EE-777): one the change adds, edits or removes is read as the
// change leaves it, and any other as main has it at the base commit. The state is the first unmet gate of the build kind
// (engine/kinds/build.ts), and only `ready` passes.
//
//   node packages/daedalus/scripts/preflight.ts --base <ref> [--head <ref>] [--proof-head <ref>] [--root <dir>] [--json]
//
// .github/workflows/preflight.yml runs it on pull_request and merge_group with the event's base and head. The changed paths are `git diff base...head`. Two kinds of change are not builds and need no record:
// docs-only (packages/daedalus/scripts/ci-paths.ts's isDocsPath for every file) and dependency pins (every file a package.json,
// package-lock.json or under tools/repos/). The first starts no test on GitHub
// unless one of its files is plan data or it is labelled run-ci (gateFor there), so where none runs its keys are looked for here (preflight-keys.ts).
//
// Gates 4 to 6 read a build's spec (D11, "Build specs: gates 4 to 6"): for each build record with a `spec`, TLC on every
// model config (packages/daedalus/scripts/tla.ts), the skeleton's ancestry and the spec's hash at it, each acceptance test in a temporary
// worktree at the head and, for a build that repairs a bug (EE-778) or corrects a locked file, at the skeleton, and the frozen paths the builder edited. A build with no spec
// passes them only when main's no-spec-builds.json lists it, and that list may only shrink.
//
// A build main does not hold yet also names the design it is built from, or says why it has none (EE-564). Whether that
// design leaves a question blank is the design grid's to say (src/checks/check-design-grid.ts), and a reason is taken as
// it is written.
//
// What it does not prove: that a five-step line's verdict is right, or that a build realizes the views it names.
// A person checks those when the design pull request lands.

import { createHash } from "node:crypto";
import { join } from "node:path";
import { Effect, Schema } from "effect";
import { isDocsPath } from "./ci-paths.ts";
import { changedFunctions, changedLines, cutsIn, owes, ranBy, readRan, type Fn, type Ran } from "../src/testing/diff-coverage.ts";
import { lostFound, lostLines, nothingLost } from "./preflight-lost.ts";
import { keysInDocuments, keysLine, testsAskedFor } from "./preflight-keys.ts";
import { BASELINES, isShrinkWork, sameBesides, SHRINK_ONLY } from "./preflight-baselines.ts";
import { CannotRun, Refused } from "../../effect-base/src/errors.ts";
import { NodeFs, Files } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { buildState, type BuildState } from "../../../packages/naive/src/engine/kinds/build.ts";
import type { EdgeKind, Effective, NodeId } from "../../statechart/src/machine.ts";
import { globRegExp } from "../../../packages/naive/src/records/index.ts";
import { tlc } from "./tla.ts";
import { BUILD_DIRS, buildIdOf } from "../src/builds.ts";
import { JUDGED } from "../src/essence/build-things.ts";
import { ASKED_FROM } from "../src/essence/facts.ts";
import { PARTITIONS } from "../src/manifest.ts";
import { rootAdded, ROOT_LIST, RootList } from "../src/root.ts";
import { mainRef } from "../../effect-base/src/main-ref.ts";
import { OWN, repository, WORKFLOW } from "../src/where.ts";

/** Where five-step entries live. */
export const FIVE_STEP = "docs/master/five-step";

/** The builds that predate build specs (D11 gates 4 to 6): a list on main that may only shrink. */
export const NO_SPEC = "docs/master/no-spec-builds.json";
/** The docs claims lock: only `check-docs-claims --fix-pins`, `--renumber-pins` and `--confirm` write it, beside a doc that pins a claim, so no builder
 *  writes it. It is the one such file: the reference pages are rendered on demand and never committed (EE-361). */
const CLAIMS_LOCK = "doc-claims.lock.json";
/** True for a file a check writes rather than a builder: today the docs claims lock alone. Pure. */
const generated = (f: string): boolean => f === CLAIMS_LOCK;

/** The lists that may only shrink, from the one registry in preflight-baselines.ts. A change that only shrinks them clears debt. */
export { SHRINK_ONLY };

/** True when `head` is `base` with entries or keys removed or numbers lowered, and nothing added or reworded. Pure. */
export function shrinks(base: unknown, head: unknown): boolean {
  if (typeof base === "number" && typeof head === "number") return head <= base;
  if (Array.isArray(base) || Array.isArray(head)) {
    if (!Array.isArray(base) || !Array.isArray(head) || head.length > base.length) return false;
    // Each head entry shrinks a distinct base entry, matched in order (lists keep their order when entries go).
    let i = 0;
    for (const h of head) {
      while (i < base.length && !shrinks(base[i], h)) i++;
      if (i === base.length) return false;
      i++;
    }
    return true;
  }
  if (base !== null && head !== null && typeof base === "object" && typeof head === "object") {
    const b = base as Record<string, unknown>;
    return Object.entries(head as Record<string, unknown>).every(([k, v]) => Object.hasOwn(b, k) && shrinks(b[k], v));
  }
  return base === head;
}

/**
 * One locked test the build corrected, because a person agreed something the test contradicts: the file, the commit from
 * which it is locked again, what changed, and the decision on main that agreed it.
 */
const Correction = Schema.Struct({ file: Schema.String, at: Schema.String, what: Schema.String, agreed_by: Schema.String });
type Correction = typeof Correction.Type;

/**
 * A build's spec (D11, "Build specs: gates 4 to 6"): what a builder, often a local model, builds against and may not
 * change. `skeleton`, `agreed_by` and `corrections` are not part of its hash; everything else is, so an amendment after
 * the skeleton shows. A correction carries its own agreement.
 */
export const BuildSpec = Schema.Struct({
  version: Schema.Number,
  kinds: Schema.Array(Schema.Struct({ kind: Schema.String, model: Schema.String, design_cfg: Schema.String, bug_cfgs: Schema.Array(Schema.String) })),
  effect: Schema.Array(Schema.String),
  edge_cases: Schema.Array(Schema.Struct({ source: Schema.String, case: Schema.String, test: Schema.String })),
  acceptance: Schema.Array(Schema.String),
  skeleton: Schema.String,
  frozen: Schema.Array(Schema.String),
  agreed_by: Schema.String,
  corrections: Schema.optional(Schema.Array(Correction)),
  /** What was wrong, when the build repairs a bug that a cheap test shows. Then each acceptance test has to fail at the skeleton (EE-778). A build without it is asked for that only when it corrects a locked file, of the tests that failed there as agreed. */
  bug: Schema.optional(Schema.String.check(Schema.isPattern(/\S/))),
});
export type BuildSpec = typeof BuildSpec.Type;

/** A text that is not blank. */
const Said = Schema.String.check(Schema.isPattern(/\S/));

/**
 * The build record: one per pull request, written in it. `plan: true` marks a build that ships a design, a model or a
 * plan and no code that does what its item asks: its spec lists no acceptance test, and it never makes a roadmap item
 * built. Every other build's spec lists at least one acceptance test.
 */
export const BuildRecord = Schema.Struct({
  id: Schema.String,
  realizes: Schema.Array(Schema.String),
  five_step: Schema.String,
  decisions: Schema.Array(Schema.String),
  plan: Schema.optional(Schema.Literal(true)),
  /** The design it is built from, a `*.design.ts` module, or why it has none. A new build says one of the two (EE-564). */
  design: Schema.optional(Schema.String),
  no_design: Schema.optional(Schema.String.check(Schema.isPattern(/\S/))),
  /** What was looked at before writing our own, and the person's message that decided (EE-742). Looking at nothing is not an answer. */
  buy_or_build: Schema.optional(Schema.Struct({
    explored: Schema.NonEmptyArray(Schema.Struct({ name: Schema.String, where: Schema.String, outcome: Schema.String })),
    decided: Schema.Literals(["adopt", "build", "both"]),
    decided_by: Schema.String.check(Schema.isPattern(/\S/)),
  })),
  /** Every system outside Naive the build talks to, each with the test that proves it. An empty list says it talks to none (EE-742). */
  outside: Schema.optional(Schema.Array(Schema.Struct({ system: Schema.String, proved_by: Schema.optional(Schema.String), /** What the build needs that system to offer (EE-789). */ needs: Schema.optional(Said) }))),
  /** What bounds the part it makes, such as time or memory. An empty list says nothing does (EE-789). */
  constraints: Schema.optional(Schema.Array(Said)),
  /** What can be seen of the part from outside: what it returns, writes or raises. An empty list says nothing can (EE-789). */
  outcomes: Schema.optional(Schema.Array(Said)),
  /** Who does the task, the tokens it is thought to take, the day to finish by, and the decision or message that agreed them (EE-789). */
  task: Schema.optional(Schema.Struct({ done_by: Schema.Literals(["a full team", "a group", "one individual"]), tokens: Schema.Number.check(Schema.isGreaterThan(0)), finish_by: Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/)), agreed_by: Said })),
  /** What a reviewer or a named person judged of an item code cannot decide: `by` is an agent session or a person's message, `of` the digest of what was judged. scripts/judge.ts writes one (EE-789). */
  judged: Schema.optional(Schema.Array(Schema.Struct({ item: Schema.Literals(JUDGED), by: Said, at: Said, of: Said, holds: Schema.Boolean, because: Said }))),
  /** Each finding of a check it repairs, by the id `essence-bugs.ts` prints: who judged what it harms, and the tokens its repair is thought to take. Or that it is no fault, which the builder can't say (EE-804). */
  repairs: Schema.optional(Schema.Array(Schema.Struct({ finding: Said, judged_by: Said, because: Said, tokens: Schema.optional(Schema.Number.check(Schema.isGreaterThan(0))), no_fault: Schema.optional(Schema.Literal(true)) }))),
  /** The goal this build serves, with the digest of the goal's words as they stood when it named it (EE-805). A part of the system names a goal, and a part serves only the wording it named. */
  serves: Schema.optional(Schema.Struct({ goal: Schema.String, to: Schema.String })),
  spec: Schema.optional(BuildSpec),
  /** Rules this change's code already keeps, each with the test on main that holds it. Its runs count as the build's own (EE-787). */
  already_held: Schema.optional(Schema.Array(Schema.Struct({ source: Schema.String, case: Schema.String, test: Schema.String }))),
});
export type BuildRecord = typeof BuildRecord.Type;

/** A five-step entry: one line per artifact a pass looked at, with its verdict. */
export const FiveStepEntry = Schema.Struct({
  id: Schema.String,
  date: Schema.String,
  about: Schema.optional(Schema.String),
  lines: Schema.Array(Schema.Struct({
    // Preflight matches a line's paths as one glob (globRegExp), so a comma, a space or a brace list matched no file
    // and the line was accepted silently (#740, #741; the canary corpus's pr-741 case).
    paths: Schema.String.check(Schema.isPattern(/^[^,\s{}]+$/, { message: "a five-step line holds one glob per line: no comma, space or brace list (EE-359)" })),
    verdict: Schema.Literals(["keep", "merge", "delete", "add"]),
    why: Schema.String,
  })),
});
export type FiveStepEntry = typeof FiveStepEntry.Type;

export type Kind = "docs-only" | "dependency-pin" | "shrink-work" | "set-up" | "build";

const LOCKS: readonly string[] = ["package-lock.json", "pnpm-lock.yaml", "yarn.lock"];
const pin = (f: string): boolean => LOCKS.includes(f) || f === "package.json" || f.endsWith("/package.json") || f.startsWith("tools/repos/");

/** True for the change that sets a repository up with Daedalus: the base has no manifest yet, and every file is what
 *  `daedalus init` and the installer write. A later change to the same files is a build like any other. Pure. */
export const isSetUp = (files: readonly string[], manifestAtBase: boolean): boolean =>
  !manifestAtBase && files.includes("daedalus.manifest.json")
  && files.every((f) => f === "daedalus.manifest.json" || f === WORKFLOW || f.startsWith(`${OWN}/`) || f.endsWith("/.gitkeep") || isDocsPath(f) || pin(f));

/** Which kind of change these files are. An empty change is a build, so it is never waved through. */
export function kindOf(files: readonly string[]): Kind {
  if (files.length > 0 && files.every(isDocsPath)) return "docs-only";
  if (files.length > 0 && files.every(pin)) return "dependency-pin";
  return "build";
}

/** The view folder for an id: `D11` is `D11-...`, `C2.1` is `C2-1-...`, and a partition's view is its own folder, `kernel/timeline`. */
export const viewFolder = (folders: readonly string[], id: string): string | undefined => {
  const partition = PARTITIONS.find((p) => id.startsWith(`${p}/`));
  if (partition !== undefined) return folders.includes(partition) ? id : undefined;
  return folders.find((f) => f.startsWith(`${id.replaceAll(".", "-")}-`));
};

/** True when a view's README header says a person verified it. */
export const verified = (readme: string): boolean =>
  readme.split("\n").some((l) => l.startsWith("| Fold pass |") && l.includes("verified by"));

/** What the gates read: main at the base, with the plan this change brings (EE-777). A missing view or entry is absent from its map. */
export interface Main {
  readonly views: ReadonlyMap<string, boolean>;
  readonly fiveStep: ReadonlyMap<string, FiveStepEntry>;
  readonly decisions: ReadonlyMap<string, string>;
  /** The ids on main's `no-spec-builds.json`: builds that predate build specs, so gates 4 to 6 do not read them. */
  readonly noSpec: ReadonlySet<string>;
}

/** What one model config did under TLC: whether the checker found no violation. */
export interface ModelRun {
  readonly holds: boolean;
}

/** What the preflight found for one build's spec, by git, TLC and the test runner. Gathered only for a build with a spec. */
export interface SpecEvidence {
  /** By `<model dir>/<cfg>`: the run of every design and bug config the spec names. */
  readonly models: ReadonlyMap<string, ModelRun>;
  /** The skeleton commit is an ancestor of the head. */
  readonly skeletonAncestor: boolean;
  /** `specHash` of the record's spec as it was at the skeleton commit, or null when the record was not there. */
  readonly specHashAtSkeleton: string | null;
  /** By acceptance test file: it passes at the head, and where that was asked, whether it failed at the skeleton. */
  readonly tests: ReadonlyMap<string, { readonly failedAtSkeleton?: boolean; readonly passesAtHead: boolean }>;
  /** The spec changed after it named a skeleton, and still cites the agreement given to the old text. */
  readonly amendedUnagreed?: boolean;
  /** Frozen paths and acceptance tests that the builder edited: changed since the skeleton and by this change. */
  readonly frozenChanged: readonly string[];
  /** Each correction the spec records: whether it holds, the file's difference from the skeleton to that commit, and what its decision says. */
  readonly corrections?: readonly (Correction & { readonly holds: boolean; readonly diff: string; readonly decided: string })[];
  /** By acceptance test file: the functions of the changed code it ran at the head. */
  readonly ran?: ReadonlyMap<string, readonly Ran[]>;
  /** The spec's inputs (model files, kind contracts) that main changed after the skeleton: the build needs a re-cut. */
  readonly drifted?: readonly string[];
}

export interface Readiness {
  readonly kind: Kind;
  readonly builds: readonly string[];
  readonly state: BuildState | "exempt";
  readonly gate: string | null;
  readonly failing: readonly string[];
  /** The corrected locked tests, for the reviewer. */
  readonly corrections?: SpecEvidence["corrections"];
  /** Each changed function a test ran, with the rules that test holds. */
  readonly held?: readonly Held[];
}

/** A changed function, the tests of the change that ran it, and the rules those tests hold. */
export interface Held { readonly fn: Fn; readonly tests: readonly string[]; readonly rules: readonly string[] }

const node = (id: string, done: boolean): Effective => ({
  id: id as NodeId, own: { s: done ? "done" : "open", data: null, causes: [] }, stage: done ? "done" : "open",
  causes: [], standing: "sound", level: null, capped_by: [],
});

/** Sorts every object's keys, so one value has one JSON text. Pure. */
const canonical = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(canonical)
  : v !== null && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, x]) => [k, canonical(x)]))
  : v;

/** The spec's hash: sha256 of its canonical JSON without `skeleton`, `agreed_by` and `corrections`. Pure. */
export function specHash(spec: BuildSpec): string {
  const { skeleton: _skeleton, agreed_by: _agreed, corrections: _corrections, ...rest } = spec;
  return createHash("sha256").update(JSON.stringify(canonical(rest))).digest("hex");
}

/** True when an agreement names an EE decision id or a person's message id. Form only: nothing resolves the id yet. Pure. */
export function wellFormedAgreement(id: string): boolean {
  return /^EE-\d+$/.test(id) || /^cmsg_[0-9A-Za-z]+$/.test(id);
}

/**
 * The nodes gates 4 to 6 read for each build, pure. A build with a spec gets `spec/<id>`, one `model/<dir>/<cfg>` per
 * design and bug config (a design config is done when it holds, a bug config when it does not), `skeleton/<sha>`,
 * `agreed/<id>`, `spec-hash/<id>`, one `test/<file>` per acceptance test, and `frozen/<id>`; evidence missing for it
 * fails those nodes. A build with no spec gets none when it is on `noSpec`, and a failing `spec/<id>` when it is not.
 * A spec is always read, so listing a build on `noSpec` never waives one. `spec/<id>/acceptance` fails a build that is
 * not a plan and whose spec lists no acceptance test, and `spec/<id>/plan` fails a plan whose spec lists one.
 */
export function specNodes(builds: readonly BuildRecord[], evidence: ReadonlyMap<string, SpecEvidence>, noSpec: ReadonlySet<string>): Effective[] {
  const out: Effective[] = [];
  for (const b of builds) {
    const spec = b.spec;
    if (spec === undefined) {
      if (!noSpec.has(b.id)) out.push(node(`spec/${b.id}`, false));
      continue;
    }
    const ev = evidence.get(b.id);
    out.push(node(`spec/${b.id}`, true));
    out.push(node(`spec/${b.id}/acceptance`, b.plan === true || spec.acceptance.length > 0));
    out.push(node(`spec/${b.id}/plan`, b.plan !== true || spec.acceptance.length === 0));
    for (const k of spec.kinds) {
      out.push(node(`model/${k.model}/${k.design_cfg}`, ev?.models.get(`${k.model}/${k.design_cfg}`)?.holds === true));
      for (const bug of k.bug_cfgs) out.push(node(`model/${k.model}/${bug}`, ev?.models.get(`${k.model}/${bug}`)?.holds === false));
    }
    out.push(node(`skeleton/${spec.skeleton}`, ev?.skeletonAncestor === true));
    out.push(node(`agreed/${b.id}`, wellFormedAgreement(spec.agreed_by) && ev?.amendedUnagreed !== true));
    out.push(node(`spec-hash/${b.id}`, ev !== undefined && ev.specHashAtSkeleton === specHash(spec)));
    for (const t of spec.acceptance) {
      const run = ev?.tests.get(t);
      out.push(node(`test/${t}`, run?.passesAtHead === true && (run.failedAtSkeleton ?? spec.bug === undefined)));
    }
    out.push(node(`frozen/${b.id}`, ev !== undefined && ev.frozenChanged.length === 0));
    for (const c of ev?.corrections ?? []) if (!c.holds) out.push(node(`agreed/${b.id}/${c.file}`, false));
    for (const path of ev?.drifted ?? []) out.push(node(`re-cut-needed/${b.id}/${path}`, false));
  }
  return out;
}

/** One `spec/<id>/design` for each new build that is not a plan: done when it names a design that is there, or says why it has none (EE-564). Pure. */
export function designNodes(builds: readonly BuildRecord[], fresh: ReadonlySet<string>, there: ReadonlySet<string>): Effective[] {
  return builds.filter((b) => b.plan !== true && fresh.has(b.id)).map((b) =>
    node(`spec/${b.id}/design`, b.design === undefined ? b.no_design !== undefined : b.no_design === undefined && b.design.endsWith(".design.ts") && there.has(b.design)));
}

/** The rules each test holds, as the builds of the change state them: `<source>: <case>`, by test file. Pure. */
export function rulesByTest(builds: readonly BuildRecord[]): Map<string, readonly string[]> {
  const out = new Map<string, string[]>();
  for (const { source, case: what, test } of builds.flatMap((b) => [...(b.spec?.edge_cases ?? []), ...(b.already_held ?? [])])) {
    const file = test.split(/[\s#]/)[0] ?? "";
    if (file !== "") out.set(file, [...(out.get(file) ?? []), `${source}: ${what}`]);
  }
  return out;
}

/** One `ran/<file>:<line> <name>` for each function the change adds or edits: done when a test that holds a rule ran it (EE-787). Pure. */
export function ranNodes(owed: readonly Fn[], ran: ReadonlyMap<string, readonly Ran[]>, rules: ReadonlyMap<string, readonly string[]>): { readonly nodes: readonly Effective[]; readonly held: readonly Held[] } {
  const all = owed.map((fn): Held => {
    const tests = [...ran].filter(([test, runs]) => rules.has(test) && ranBy(fn, runs)).map(([test]) => test);
    return { fn, tests, rules: [...new Set(tests.flatMap((t) => rules.get(t) ?? []))] };
  });
  return { nodes: all.map(({ fn, tests }) => node(`ran/${fn.file}:${fn.line} ${fn.name}`, tests.length > 0)), held: all.filter((h) => h.tests.length > 0) };
}

/**
 * The paths a spec was cut against, pure: each kind's model folder and the kind's contract, `docs/master/<view>/kinds/<kind>.json`,
 * found among `files`, the base's tracked paths. A change to any of them on main after the skeleton makes the frozen
 * tests stale, so the build needs a re-cut (gaps-first item 3).
 */
export function specInputs(spec: BuildSpec, files: readonly string[]): string[] {
  const contracts = new Set(spec.kinds.map((k) => `/kinds/${k.kind}.json`));
  const found = files.filter((f) => f.startsWith("docs/master/") && [...contracts].some((c) => f.endsWith(c)));
  return [...new Set([...found.sort(), ...spec.kinds.map((k) => k.model)])];
}

/** The spec inputs whose content at `base` differs from the skeleton's: a model file or contract main changed since. */
export const drifted = Effect.fn("preflight.drifted")(function* (root: string, skeleton: string, base: string, inputs: readonly string[]) {
  if (inputs.length === 0) return [] as string[];
  return lines(yield* git(root, ["diff", "--name-only", skeleton, base, "--", ...inputs]));
});

/** The ids the head's `no-spec-builds.json` adds to the base's: the list may only shrink, so any is a failure. Pure. */
export function noSpecAdded(base: readonly string[], head: readonly string[]): string[] {
  const was = new Set(base);
  return head.filter((id) => !was.has(id));
}

/**
 * The state of the builds in one change, pure. A merge group can carry several pull requests, so the builds are read
 * as one: every view and decision any of them names, and every code path covered by a line of any of their entries.
 */
export function readiness(changed: readonly string[], builds: readonly BuildRecord[], main: Main, evidence: ReadonlyMap<string, SpecEvidence> = new Map(), shrunk: ReadonlySet<string> = new Set(), designs: readonly Effective[] = []): Readiness {
  const kind = kindOf(changed);
  const ids = builds.map((b) => b.id);
  if (kind !== "build") return { kind, builds: ids, state: "exempt", gate: null, failing: [] };
  const requires: Effective[] = [node("build-record", builds.length > 0)];
  const views = [...new Set(builds.flatMap((b) => b.realizes))];
  if (builds.length > 0 && views.length === 0) requires.push(node("view/(none named)", false));
  for (const v of views) requires.push(node(`view/${v}`, main.views.get(v) === true));
  const entries = builds.map((b) => b.five_step);
  for (const e of new Set(entries)) if (!main.fiveStep.has(e)) requires.push(node(`five-step/${e}`, false));
  const patterns = entries.flatMap((e) => main.fiveStep.get(e)?.lines ?? []).map((l) => globRegExp(l.paths));
  const contains = changed.filter((f) => !isDocsPath(f)).map((f) => node(`path/${f}`, patterns.some((re) => re.test(f))));
  const cites = [...new Set(builds.flatMap((b) => b.decisions))].map((d) => node(`decision/${d}`, main.decisions.get(d) === "in-force"));
  // A build spec frames code a builder writes. A change whose only non-docs files are generated (the claims lock
  // pinned beside a new model) or shrink shrink-only lists adds none, so gates 4 to 6 do not read it; gates 1 to 3
  // still do.
  const writesCode = changed.some((f) => !isDocsPath(f) && !generated(f) && !shrunk.has(f));
  requires.push(...specNodes(builds, evidence, writesCode ? main.noSpec : new Set(ids)), ...(writesCode ? designs : []));
  const edges: Partial<Record<EdgeKind, Effective[]>> = { requires, contains, "naive:cites": cites };
  const r = buildState((e) => edges[e] ?? []);
  return { kind, builds: ids, state: r.s, gate: r.data.gate, failing: r.data.failing };
}

// The program: git reads, at the edge of this module.

/** Git quotes a file's name that holds an accent unless told not to, and a document whose name is quoted stops looking like one. */
const PLAIN_NAMES = { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "core.quotepath", GIT_CONFIG_VALUE_0: "false" };
const git = Effect.fn("preflight.git")(function* (root: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "preflight", command: "git", args, cwd: root, env: PLAIN_NAMES });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});
const lines = (text: string): string[] => text.split("\n").filter(Boolean);
const show = (root: string, ref: string, path: string) => git(root, ["show", `${ref}:${path}`]);
const decode = <A>(schema: Schema.Codec<A, unknown>, what: string, text: string) =>
  Effect.try({ try: () => JSON.parse(text) as unknown, catch: () => new Refused({ rule: "preflight", message: `${what} is not valid JSON` }) }).pipe(
    Effect.flatMap((raw) => Schema.decodeUnknownEffect(schema)(raw)),
    Effect.mapError((e) => e._tag === "Refused" ? e : new Refused({ rule: "preflight", message: `${what} does not decode: ${String(e)}` })),
  );

/**
 * One build's record at a commit, from whichever build folder holds it (EE-361), or none when the commit has no
 * record for that id. A build is keyed by its id, so a record that moved between the folders is still found.
 */
const recordAt = Effect.fn("preflight.recordAt")(function* (root: string, ref: string, id: string) {
  for (const dir of BUILD_DIRS) {
    const path = `${dir}/${id}.json`;
    const text = yield* show(root, ref, path).pipe(Effect.option);
    if (text._tag === "Some") return { path, text: text.value };
  }
  return undefined;
});

/** Runs TLC on one config of one model and reports whether it holds. Through Process, with the pinned jar (packages/daedalus/scripts/tla.ts). */
export const modelCheck = Effect.fn("preflight.modelCheck")(function* (root: string, model: string, cfg: string) {
  return { holds: yield* tlc(join(root, model), cfg) } satisfies ModelRun;
});

/**
 * Runs one test file at a commit and reports whether it passed. The commit is checked out in a temporary worktree
 * whose node_modules is a link to the root's, and the worktree is removed whatever the run did. `from` puts the named
 * files there as another commit holds them.
 */
export const testAt = (root: string, commit: string, file: string, from?: { readonly commit: string; readonly files: readonly string[] }) =>
  runAt(root, commit, file, new Set(), from).pipe(Effect.map((r) => r.passed));

/** `testAt`, and which functions of the `watched` files the test ran, itself or through a process it started. */
const runAt = Effect.fn("preflight.runAt")(function* (root: string, commit: string, file: string, watched: ReadonlySet<string>, from?: { readonly commit: string; readonly files: readonly string[] }) {
  const fs = yield* Files;
  const dir = yield* fs.makeTempDirectory("naive-preflight-").pipe(Effect.mapError((e) => new CannotRun({ message: `preflight: ${e.message}`, cause: e })));
  const tree = join(dir, "tree"), coverage = join(dir, "coverage");
  const run = Effect.gen(function* () {
    yield* git(root, ["worktree", "add", "--detach", "--quiet", tree, commit]);
    // `from.commit` may be a name such as HEAD, which inside the checkout means `commit`: it is resolved in `root` first.
    if (from !== undefined && from.files.length > 0) yield* git(tree, ["checkout", "--quiet", (yield* git(root, ["rev-parse", from.commit])).trim(), "--", ...from.files]);
    const link = yield* runProcess({ feature: "preflight", command: "ln", args: ["-s", join(root, "node_modules"), join(tree, "node_modules")] });
    if (link.status !== 0) return yield* new CannotRun({ message: `preflight: cannot link node_modules into ${tree}: ${link.stderr.trim()}` });
    const r = yield* runProcess({ feature: "preflight", command: process.execPath, args: [file], cwd: tree, ...(watched.size > 0 ? { env: { NODE_V8_COVERAGE: coverage } } : {}) });
    return { passed: r.status === 0, ran: watched.size > 0 ? yield* readRan(coverage, (yield* git(tree, ["rev-parse", "--show-toplevel"])).trim(), watched) : [] };
  });
  return yield* run.pipe(Effect.ensuring(Effect.ignore(git(root, ["worktree", "remove", "--force", tree])).pipe(Effect.andThen(Effect.ignore(fs.remove(dir))))));
});

/**
 * The frozen paths the builder edited, pure: those that differ from the skeleton (`sinceSkeleton`) and that the head does
 * not hold as git merges the skeleton with main (`notMerged`). So a change main made to a frozen file, merged in or
 * inherited as AGENTS.md requires, is not the builder's edit, and any other difference is.
 */
export function builderEdited(sinceSkeleton: readonly string[], notMerged: readonly string[], frozen: readonly string[]): string[] {
  const globs = frozen.map(globRegExp);
  const ours = new Set(notMerged);
  return sinceSkeleton.filter((f) => ours.has(f) && globs.some((re) => re.test(f)));
}

/** Each path's mode and blob in one tree, for `paths`. A path the tree does not hold is left out. */
const blobsAt = Effect.fn("preflight.blobsAt")(function* (root: string, tree: string, paths: readonly string[]) {
  const entries = (yield* git(root, ["ls-tree", "-r", "-z", tree, "--", ...paths])).split("\0").filter(Boolean);
  return new Map(entries.map((entry): [string, string] => [entry.slice(entry.indexOf("\t") + 1), entry.slice(0, entry.indexOf("\t"))]));
});

/**
 * The tree git makes by merging two commits, and the paths it could not merge without a conflict. It writes no commit
 * and no file. Main's attributes decide how a file merges, so a builder's `.gitattributes` cannot turn a conflict into a
 * clean merge.
 */
const cleanMerge = Effect.fn("preflight.cleanMerge")(function* (root: string, skeleton: string, main: string) {
  const args = [`--attr-source=${main}`, "merge-tree", "--write-tree", "--no-messages", "--name-only", "-z", skeleton, main];
  const r = yield* runProcess({ feature: "preflight", command: "git", args, cwd: root });
  // Status 1 is a merge with conflicts; anything above it is git failing to merge at all.
  if (r.status !== 0 && r.status !== 1) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  const [tree = "", ...conflicted] = r.stdout.split("\0").filter(Boolean);
  return { tree, conflicted: new Set(conflicted) };
});

/** The frozen paths the builder edited, against the skeleton and main as the head holds it (their merge base). */
export const frozenChanged = Effect.fn("preflight.frozenChanged")(function* (root: string, skeleton: string, base: string, head: string, frozen: readonly string[]) {
  // --no-renames: a frozen file moved away reads as gone, not as a new name no glob matches.
  const since = lines(yield* git(root, ["diff", "--name-only", "--no-renames", skeleton, head]));
  const sinceSkeleton = builderEdited(since, since, frozen);
  if (sinceSkeleton.length === 0) return [];
  const main = (yield* git(root, ["merge-base", base, head])).trim();
  const merge = yield* cleanMerge(root, skeleton, main);
  const [held, merged] = yield* Effect.all([blobsAt(root, head, sinceSkeleton), blobsAt(root, merge.tree, sinceSkeleton)]);
  return builderEdited(sinceSkeleton, sinceSkeleton.filter((f) => merge.conflicted.has(f) || held.get(f) !== merged.get(f)), frozen);
});

/**
 * Every change the proof makes since it left the head's history lands in the head whole and unaltered.
 * A three-way merge of head and proof against their merge-base reproduces head's exact tree when proof's hunks landed
 * cleanly (even if a concurrent merge-queue pull request edited a different hunk of a shared file), and conflicts or
 * differs when proof's hunks were altered or dropped. It also conflicts when main gained something right beside proof's
 * change. Then head has to be exactly what git makes of the commit before it and proof, which is how the queue squashes.
 */
export const lands = Effect.fn("preflight.lands")(function* (root: string, proof: string, head: string) {
  /** The tree of a merge without a conflict, or null. */
  const joined = Effect.fnUntraced(function* (...args: readonly string[]) {
    const r = yield* runProcess({ feature: "preflight", command: "git", args: ["merge-tree", "--write-tree", ...args], cwd: root });
    return r.status === 0 ? r.stdout.split("\n")[0]?.trim() ?? null : null;
  });
  const mb = yield* runProcess({ feature: "preflight", command: "git", args: ["merge-base", head, proof], cwd: root });
  if (mb.status !== 0) return false;
  const mergeBase = mb.stdout.trim();
  if (!mergeBase) return false;
  const headTree = (yield* git(root, ["rev-parse", `${head}^{tree}`])).trim();
  return (yield* joined("--merge-base", mergeBase, head, proof)) === headTree || (yield* joined(`${head}^1`, proof)) === headTree;
});

const SHA_RE = /^[0-9a-f]{7,40}$/;

/**
 * Resolves the build's skeleton commit in `target`'s ancestry. When `spec.skeleton` is a direct ancestor of `target`,
 * it is returned as-is. When a rebase rewrote `spec.skeleton` onto a newer `base`, finds the earliest non-head commit
 * in `base..target` whose build record carries the same `specHash`. If `spec.skeleton` still exists as a git commit,
 * it must itself carry that `specHash` so an unrelated commit cannot be substituted.
 */
export const resolveSkeleton = Effect.fn("preflight.resolveSkeleton")(function* (root: string, base: string, target: string, id: string, spec: BuildSpec) {
  if (spec.skeleton === "") return null;
  const ancestor = yield* runProcess({ feature: "preflight", command: "git", args: ["merge-base", "--is-ancestor", spec.skeleton, target], cwd: root });
  if (ancestor.status === 0) return spec.skeleton;
  if (!SHA_RE.test(spec.skeleton)) return null;
  const want = specHash(spec);
  const exists = yield* runProcess({ feature: "preflight", command: "git", args: ["cat-file", "-e", `${spec.skeleton}^{commit}`], cwd: root });
  if (exists.status === 0) {
    const orig = yield* recordAt(root, spec.skeleton, id);
    if (orig === undefined) return null;
    const origSpec = (yield* decode(BuildRecord, `${orig.path} at ${spec.skeleton}`, orig.text).pipe(Effect.option));
    if (origSpec._tag === "None" || origSpec.value.spec === undefined || specHash(origSpec.value.spec) !== want) return null;
  }
  const targetSha = (yield* git(root, ["rev-parse", target])).trim();
  const commits = lines(yield* git(root, ["rev-list", "--reverse", `${base}..${target}`]));
  for (const commit of commits) {
    if (commit === targetSha) continue;
    const rec = yield* recordAt(root, commit, id);
    if (rec === undefined) continue;
    const decoded = yield* decode(BuildRecord, `${rec.path} at ${commit}`, rec.text).pipe(Effect.option);
    if (decoded._tag === "Some" && decoded.value.spec !== undefined && specHash(decoded.value.spec) === want) return commit;
  }
  return null;
});

/**
 * True when the spec is not the one its `agreed_by` was given to. That is the first text that named a skeleton under this
 * agreement, on main or else in the oldest commit of this change; a change made and put back is no amendment. A spec that
 * has not named a skeleton is still being written, so those versions are not read. `--full-history` keeps the versions a
 * merge left behind, or `merge -s ours` would hide one.
 */
export const amendedUnagreed = Effect.fn("preflight.amendedUnagreed")(function* (root: string, base: string, target: string, id: string, spec: BuildSpec) {
  const touched = lines(yield* git(root, ["rev-list", "--reverse", "--topo-order", "--full-history", `${base}..${target}`, "--", ...BUILD_DIRS.map((dir) => `${dir}/${id}.json`)]));
  for (const commit of [base, ...touched]) {
    const rec = yield* recordAt(root, commit, id);
    if (rec === undefined) continue;
    const then = yield* decode(BuildRecord, `${rec.path} at ${commit}`, rec.text).pipe(Effect.option);
    if (then._tag === "None" || then.value.spec === undefined || then.value.spec.skeleton === "") continue;
    if (then.value.spec.agreed_by === spec.agreed_by) return specHash(then.value.spec) !== specHash(spec);
  }
  return false;
});

/** What a decision says, when it is in force at a commit; null when the id is no decision's, or main does not hold it in force. */
const decisionInForce = Effect.fn("preflight.decisionInForce")(function* (root: string, ref: string, id: string) {
  if (!/^EE-\d+$/.test(id)) return null;
  const path = `docs/decisions/${id}.json`;
  const text = yield* show(root, ref, path).pipe(Effect.option);
  if (text._tag === "None") return null;
  const d = yield* decode(Schema.Struct({ status: Schema.String, decision: Schema.optional(Schema.String) }), path, text.value);
  return d.status === "in-force" ? d.decision ?? "" : null;
});

/**
 * What each correction in a spec is worth. It holds when it names a file the spec locks, says what changed, cites a
 * decision that is in force on the base and is not the spec's own agreement, and names a commit between the skeleton and
 * `target`. A message is not enough, because no reviewer can read it, and neither is a decision this change adds. Whether
 * the decision agrees this change is for the reviewer, who gets its words and the file's difference.
 */
const readCorrections = Effect.fn("preflight.readCorrections")(function* (root: string, skeleton: string, base: string, target: string, spec: BuildSpec) {
  const locked = [...spec.frozen, ...spec.acceptance].map(globRegExp);
  const ancestor = (a: string, b: string) => runProcess({ feature: "preflight", command: "git", args: ["merge-base", "--is-ancestor", a, b], cwd: root }).pipe(Effect.map((r) => r.status === 0));
  return yield* Effect.forEach(spec.corrections ?? [], Effect.fnUntraced(function* (c) {
    const decided = yield* decisionInForce(root, base, c.agreed_by);
    const said = c.what.trim() !== "" && decided !== null && c.agreed_by !== spec.agreed_by && locked.some((re) => re.test(c.file));
    const there = said && SHA_RE.test(c.at) && (yield* ancestor(skeleton, c.at)) && (yield* ancestor(c.at, target));
    const diff = there ? yield* git(root, ["diff", "--no-renames", skeleton, c.at, "--", c.file]) : "";
    // At a commit where the file has not changed yet there is no correction to agree.
    return { ...c, holds: diff !== "", diff, decided: decided ?? "" };
  }));
});

/**
 * Gathers one build's spec evidence: TLC on each config, the skeleton's ancestry and the spec's hash at it, each
 * acceptance test at the head and where asked at the skeleton, and the frozen paths the builder edited. A config or test that cannot run is left out,
 * so its node fails (gate 4 never passes by default). With the skeleton not an ancestor of the head, nothing after it
 * is read, and every frozen path counts as edited.
 */
export const gatherEvidence = Effect.fn("preflight.gatherEvidence")(function* (root: string, base: string, head: string, id: string, spec: BuildSpec, proof?: string, watched: ReadonlySet<string> = new Set()) {
  const unread = (what: string) => (e: CannotRun | Refused) => Effect.logWarning(`preflight: ${id}: ${what}: ${e.message}`).pipe(Effect.as(undefined));
  const models = new Map<string, ModelRun>();
  for (const k of spec.kinds) {
    for (const cfg of [k.design_cfg, ...k.bug_cfgs]) {
      const run = yield* modelCheck(root, k.model, cfg).pipe(Effect.catch(unread(`TLC on ${k.model}/${cfg}`)));
      if (run !== undefined) models.set(`${k.model}/${cfg}`, run);
    }
  }
  // The merge queue squashes, so on a merge group the skeleton is an ancestor of the pull request's head (the proof),
  // never of the group's commit: the proof counts only when its changes land in the group whole and unaltered.
  const resolvedSkeleton = yield* resolveSkeleton(root, base, proof ?? head, id, spec);
  const skeletonAncestor = resolvedSkeleton !== null && (proof === undefined || (yield* lands(root, proof, head)));
  if (!skeletonAncestor || resolvedSkeleton === null) return { models, skeletonAncestor: false, specHashAtSkeleton: null, tests: new Map(), frozenChanged: [...spec.frozen, ...spec.acceptance] } satisfies SpecEvidence;
  const then = yield* recordAt(root, resolvedSkeleton, id);
  const thenSpec = then === undefined ? undefined : (yield* decode(BuildRecord, `${then.path} at ${resolvedSkeleton}`, then.text)).spec;
  const corrections = yield* readCorrections(root, resolvedSkeleton, base, proof ?? head, spec);
  const corrected = corrections.filter((c) => c.holds);
  // A corrected file is locked again from the commit its correction names; every other one is, from the skeleton.
  const edited = new Set(yield* frozenChanged(root, resolvedSkeleton, base, head, [...spec.frozen, ...spec.acceptance]));
  for (const c of corrected) if ((yield* frozenChanged(root, c.at, base, head, [c.file])).length === 0) edited.delete(c.file);
  const tests = new Map<string, { failedAtSkeleton?: boolean; passesAtHead: boolean }>(), ran = new Map<string, readonly Ran[]>();
  const atSkeleton = (file: string, from: readonly string[]) => testAt(root, resolvedSkeleton, file, { commit: head, files: from }).pipe(Effect.catch(unread(`${file} at the skeleton`)));
  for (const file of spec.acceptance) {
    const run = yield* runAt(root, head, file, watched).pipe(Effect.catch(unread(`${file} at the head`)));
    if (run === undefined) continue;
    const after = run.passed;
    ran.set(file, run.ran);
    // A bug's test has to have failed before the repair (EE-778). So does one that failed there as it was agreed, once
    // a locked file is corrected, or the correction could empty it: the skeleton is run with the corrected files in it.
    const asked = spec.bug !== undefined || (corrected.length > 0 && (yield* atSkeleton(file, [])) !== true);
    const before = asked ? yield* atSkeleton(file, corrected.map((c) => c.file)) : null;
    if (before !== undefined) tests.set(file, { passesAtHead: after, ...(before === null ? {} : { failedAtSkeleton: !before }) });
  }
  const files = lines(yield* git(root, ["ls-tree", "-r", "--name-only", base, "docs/master/"]));
  return {
    models, skeletonAncestor, specHashAtSkeleton: thenSpec === undefined ? null : specHash(thenSpec), tests, ran,
    amendedUnagreed: yield* amendedUnagreed(root, base, proof ?? head, id, spec),
    // An acceptance test is frozen whether or not the spec lists it: a builder who may edit it writes its own verdict.
    frozenChanged: [...edited], corrections,
    drifted: yield* drifted(root, resolvedSkeleton, base, specInputs(spec, files)),
  } satisfies SpecEvidence;
});

/** The ids of `no-spec-builds.json` at a commit, or none when the commit has no list. */
const noSpecAt = Effect.fn("preflight.noSpecAt")(function* (root: string, ref: string) {
  const text = yield* show(root, ref, NO_SPEC).pipe(Effect.option);
  if (text._tag === "None") return undefined;
  return (yield* decode(Schema.Struct({ about: Schema.String, builds: Schema.Array(Schema.String) }), `${NO_SPEC} at ${ref}`, text.value)).builds;
});

/** The shrink-only lists this change shrinks and does not grow: present at both ends, valid JSON, and `shrinks`. */
const shrunkLists = Effect.fn("preflight.shrunkLists")(function* (root: string, base: string, head: string, changed: readonly string[]) {
  const out = new Set<string>();
  // A sharded baseline is registered as its directory (ending in "/"): a changed shard counts as that baseline.
  const baselineOf = (p: string): string | undefined => SHRINK_ONLY.has(p) ? p : [...SHRINK_ONLY].find((b) => b.endsWith("/") && p.startsWith(b));
  for (const f of changed.filter((p) => baselineOf(p) !== undefined)) {
    const before = yield* show(root, base, f).pipe(Effect.option);
    const after = yield* show(root, head, f).pipe(Effect.option);
    const owner = baselineOf(f)!;
    // A shard that is deleted whole is its subject leaving the list, a shrink.
    if (owner !== f && before._tag === "Some" && after._tag === "None") { out.add(owner); continue; }
    if (before._tag === "None" || after._tag === "None") continue;
    const parsed = yield* Effect.try({ try: () => [JSON.parse(before.value), JSON.parse(after.value)] as const, catch: () => undefined }).pipe(Effect.option);
    if (parsed._tag === "Some" && shrinks(parsed.value[0], parsed.value[1])) out.add(owner);
  }
  return out;
});

/** The changed fix-target files whose change stays inside the fields their baseline declares. */
const confinedFixes = Effect.fn("preflight.confinedFixes")(function* (root: string, base: string, head: string, changed: readonly string[]) {
  const out = new Set<string>();
  for (const f of changed) {
    const t = BASELINES.flatMap((x) => x.fixes).find((x) => x.fields && globRegExp(x.paths).test(f));
    if (!t?.fields) continue;
    const before = yield* show(root, base, f).pipe(Effect.option);
    const after = yield* show(root, head, f).pipe(Effect.option);
    if (before._tag === "None" || after._tag === "None") continue;
    const parsed = yield* Effect.try({ try: () => [JSON.parse(before.value), JSON.parse(after.value)] as const, catch: () => undefined }).pipe(Effect.option);
    if (parsed._tag === "Some" && sameBesides(parsed.value[0], parsed.value[1], t.fields)) out.add(f);
  }
  return out;
});

/** The functions the change adds or edits in code that owes a test, as the head has them. */
const owedFunctions = Effect.fn("preflight.owedFunctions")(function* (root: string, base: string, head: string, changed: readonly string[]) {
  const files = changed.filter(owes);
  if (files.length === 0) return [];
  const diff = yield* git(root, ["diff", "-U0", "--no-color", "--no-ext-diff", "--diff-filter=d", `${base}...${head}`, "--", ...files]), cuts = cutsIn(diff);
  return (yield* Effect.forEach([...changedLines(diff)], ([file, at]) => show(root, head, file).pipe(Effect.map((text) => changedFunctions(file, text, at, cuts.get(file)))))).flat();
});

/** Runs the other tests that hold a rule of these builds, one at a time, until each function has run. */
const runTheRest = Effect.fn("preflight.runTheRest")(function* (root: string, head: string, owed: readonly Fn[], own: ReadonlyMap<string, readonly Ran[]>, rules: ReadonlyMap<string, readonly string[]>) {
  const ran = new Map(own), watched = new Set(owed.map((f) => f.file));
  for (const file of [...rules.keys()].filter((f) => !own.has(f))) {
    if (ranNodes(owed, ran, rules).held.length === owed.length) break;
    const run = yield* runAt(root, head, file, watched).pipe(Effect.option);
    if (run._tag === "Some" && run.value.passed) ran.set(file, run.value.ran);
  }
  return ran;
});

/**
 * Reads the change and main, and derives the readiness. `plan` asks gates 1 to 3 and the design alone, which read git and
 * run nothing: what a commit is asked. A test may still come in a later commit of the same change (EE-778).
 */
export const preflight = Effect.fn("preflight")(function* (root: string, base: string, head: string, proof?: string, plan = false) {
  const changed = lines(yield* git(root, ["diff", "--name-only", `${base}...${head}`]));
  const manifestAtBase = (yield* show(root, base, "daedalus.manifest.json").pipe(Effect.option))._tag === "Some";
  if (isSetUp(changed, manifestAtBase)) return { kind: "set-up", builds: [], state: "exempt", gate: null, failing: [] } satisfies Readiness;
  // The change's builds, by id and not by path: a record whose file only moved between the two build folders
  // (EE-361) reads the same at the base, so it is the build it already was, not one this change makes.
  const builds: BuildRecord[] = [], fresh = new Set<string>(), there = new Set<string>();
  for (const id of new Set(changed.map(buildIdOf).filter((id) => id !== undefined))) {
    const now = yield* recordAt(root, head, id);
    if (now === undefined) continue;
    const before = yield* recordAt(root, base, id);
    if (before?.text === now.text) continue;
    const record = yield* decode(BuildRecord, now.path, now.text);
    builds.push(record);
    if (before === undefined) fresh.add(id);
    if (record.design !== undefined && (yield* show(root, head, record.design).pipe(Effect.option))._tag === "Some") there.add(record.design);
    for (const o of record.outside ?? []) if (o.proved_by !== undefined && (yield* show(root, head, o.proved_by).pipe(Effect.option))._tag === "Some") there.add(o.proved_by);
  }
  // The plan as it will stand once this lands: the change's own word on a path it changes, and main's on every other.
  // `--no-renames` names both ends of a move, so a view or an entry that moved is not read where it was.
  const touched = new Set(lines(yield* git(root, ["diff", "--name-only", "--no-renames", `${base}...${head}`])));
  const planned = (path: string) => show(root, touched.has(path) ? head : base, path).pipe(Effect.option);
  const foldersAt = (ref: string) => git(root, ["ls-tree", "--name-only", ref, "docs/master/"]).pipe(Effect.map((t) => lines(t).map((p) => p.slice("docs/master/".length))));
  const folders = [...new Set([...(yield* foldersAt(head)), ...(yield* foldersAt(base))])];
  const views = new Map<string, boolean>();
  const fiveStep = new Map<string, FiveStepEntry>();
  const decisions = new Map<string, string>();
  for (const b of builds) {
    for (const v of b.realizes) {
      // A view that moved, here or on main, still has its old folder at one end: the one that will stand is read.
      let stands = false;
      for (const folder of folders.flatMap((f) => viewFolder([f], v) ?? [])) {
        const readme = yield* planned(`docs/master/${folder}/README.md`);
        if (readme._tag === "Some") { stands = verified(readme.value); break; }
      }
      views.set(v, stands);
    }
    const entry = yield* planned(`${FIVE_STEP}/${b.five_step}.json`);
    if (entry._tag === "Some") fiveStep.set(b.five_step, yield* decode(FiveStepEntry, `${FIVE_STEP}/${b.five_step}.json`, entry.value));
    for (const d of b.decisions) {
      const text = yield* planned(`docs/decisions/${d}.json`);
      if (text._tag === "Some") {
        const raw = yield* decode(Schema.Struct({ status: Schema.String }), `docs/decisions/${d}.json`, text.value);
        decisions.set(d, raw.status);
      }
    }
  }
  // no-spec-builds.json may only shrink, whatever kind of change this is. A base with no list predates build specs, so
  // none of its builds is read for a spec it could not have had; a spec is read wherever it is.
  const baseNoSpec = yield* noSpecAt(root, base);
  const headNoSpec = yield* noSpecAt(root, head);
  if (baseNoSpec !== undefined) {
    if (headNoSpec === undefined) return yield* new Refused({ rule: "preflight", message: `${NO_SPEC} may only shrink, and this change removes it` });
    const added = noSpecAdded(baseNoSpec, headNoSpec);
    if (added.length > 0) return yield* new Refused({ rule: "preflight", message: `${NO_SPEC} may only shrink, and this change adds ${added.join(", ")}` });
  }
  // The root's fixed list may only shrink (EE-354): a new root folder or file is a decision, never an edit.
  const baseRoot = yield* show(root, base, ROOT_LIST).pipe(Effect.option);
  const headRoot = yield* show(root, head, ROOT_LIST).pipe(Effect.option);
  if (baseRoot._tag === "Some" && headRoot._tag === "Some") {
    const added = rootAdded(yield* decode(RootList, `${ROOT_LIST} at ${base}`, baseRoot.value), yield* decode(RootList, `${ROOT_LIST} at ${head}`, headRoot.value));
    if (added.length > 0) return yield* new Refused({ rule: "preflight", message: `${ROOT_LIST} may only shrink, and this change adds ${added.join(", ")}` });
  }
  const noSpec = new Set(baseNoSpec ?? builds.map((b) => b.id));
  // Evidence is gathered on the real disk (temporary worktrees, the TLC jar's cache), so it gets the node file system.
  // A merge group is not asked again which functions ran: its pull requests were, and joining them runs none less.
  const asksRan = !plan && proof === undefined && kindOf(changed) === "build" && builds.some((b) => b.spec !== undefined && !noSpec.has(b.id));
  const owed = asksRan ? yield* owedFunctions(root, base, head, changed) : [], watched = new Set(owed.map((f) => f.file));
  // The builds of one change are read side by side: each runs its tests in worktrees of its own, and one after the other
  // the tests of two large builds outlast the job that hands the verifier its evidence.
  const specs = !plan && kindOf(changed) === "build" ? builds.flatMap((b) => (b.spec === undefined ? [] : [{ id: b.id, spec: b.spec }])) : [];
  const evidence: ReadonlyMap<string, SpecEvidence> = new Map(yield* Effect.forEach(specs, (b) =>
    gatherEvidence(root, base, head, b.id, b.spec, proof, watched).pipe(Effect.provide(NodeFs), Effect.map((e) => [b.id, e] as const)), { concurrency: 3 }));
  const shrunk = yield* shrunkLists(root, base, head, changed);
  // Shrink work (EE-409): it lowers a baseline and touches only docs, generated files and the baseline's declared fix
  // targets within their fields, so it writes no code and needs no build record.
  if (builds.length === 0 && isShrinkWork(changed, shrunk, BASELINES, yield* confinedFixes(root, base, head, changed), (f) => isDocsPath(f) || generated(f), globRegExp)) {
    return { kind: "shrink-work", builds: [], state: "exempt", gate: null, failing: [] } satisfies Readiness;
  }
  // A build on the no-spec list is older than designs too.
  const asked = new Set([...fresh].filter((id) => !noSpec.has(id)));
  if (plan) return readiness(changed, builds.map(({ spec: _spec, ...b }) => b), { views, fiveStep, decisions, noSpec: new Set(builds.map((b) => b.id)) }, evidence, shrunk, designNodes(builds, asked, there));
  const rules = rulesByTest(builds), own = new Map([...evidence.values()].flatMap((e) => [...(e.ran ?? [])]));
  const { nodes, held } = owed.length === 0 ? { nodes: [], held: [] } : ranNodes(owed, yield* runTheRest(root, head, owed, own, rules).pipe(Effect.provide(NodeFs)), rules);
  const ready = { ...readiness(changed, builds, { views, fiveStep, decisions, noSpec }, evidence, shrunk, [...designNodes(builds, asked, there), ...askNodes(builds, askedByDate(builds, asked, fiveStep), there), ...nodes]), ...(held.length > 0 ? { held } : {}) };
  const corrections = [...evidence.values()].flatMap((e) => e.corrections ?? []);
  return corrections.length > 0 ? { ...ready, corrections } : ready;
});

/** What `git commit` is about to write, as a commit no branch holds. In a merge it has both parents. */
export const stagedCommit = Effect.fn("preflight.stagedCommit")(function* (root: string) {
  const tree = (yield* git(root, ["write-tree"])).trim();
  const merged = yield* git(root, ["rev-parse", "-q", "--verify", "MERGE_HEAD"]).pipe(Effect.option);
  const parents = ["HEAD", ...(merged._tag === "Some" ? [merged.value.trim()] : [])].flatMap((p) => ["-p", p]);
  return (yield* git(root, ["-c", "user.name=preflight", "-c", "user.email=preflight@invalid", "commit-tree", tree, ...parents, "-m", "what is staged"])).trim();
});

/** The first day a build's plan line may carry for the build to be asked the two facts of EE-742. */
export const ASKS_FROM = ASKED_FROM;

/** The new builds asked the two facts: those whose plan line, on main or brought by the change itself, is dated on or after `from`. Pure. */
export function askedByDate(builds: readonly { readonly id: string; readonly five_step: string }[], fresh: ReadonlySet<string>, fiveStep: ReadonlyMap<string, { readonly date: string }>, from: string = ASKS_FROM): Set<string> {
  return new Set(builds.filter((b) => fresh.has(b.id) && (fiveStep.get(b.five_step)?.date ?? "") >= from).map((b) => b.id));
}

/**
 * Two nodes for each asked build that is not a plan (EE-742). `spec/<id>/buy-or-build` is done when the record says
 * what was looked at and who decided. `spec/<id>/outside` is done when it lists the outside systems it talks to, none
 * included, each with a test that is there. Pure.
 */
export function askNodes(builds: readonly BuildRecord[], asked: ReadonlySet<string>, there: ReadonlySet<string>): Effective[] {
  return builds.filter((b) => b.plan !== true && asked.has(b.id)).flatMap((b) => [
    node(`spec/${b.id}/buy-or-build`, b.buy_or_build !== undefined),
    node(`spec/${b.id}/outside`, b.outside !== undefined && b.outside.every((o) => o.proved_by !== undefined && there.has(o.proved_by))),
  ]);
}

/** What the check prints. */
export function report(r: Readiness): string[] {
  if (r.state === "exempt") return [`pass  ${r.kind}: not a build, exempt (EE-339)`];
  const who = r.builds.length ? `build ${r.builds.join(", ")}` : "a change to code with no build record";
  const corrected = (r.corrections ?? []).filter((c) => c.holds).flatMap((c) => [
    `note  ${c.file} is a locked test this build corrected: ${c.what}. The reviewer reads whether ${c.agreed_by} agrees this: ${c.decided}`,
    ...lines(c.diff).map((l) => `  ${l}`),
  ]);
  const byFile = new Map<string, Held[]>();
  for (const h of r.held ?? []) byFile.set(h.fn.file, [...(byFile.get(h.fn.file) ?? []), h]);
  const held = [...byFile].flatMap(([file, all]) => [`note  ${file}: tests ran ${all.map((h) => h.fn.name).join(", ")}. The rules those tests hold:`, ...[...new Set(all.flatMap((h) => h.rules))].map((x) => `  ${x}`)]);
  if (r.state === "ready") return [`pass  ${who}: ready`, ...held, ...corrected];
  const unnamed = r.failing.some((f) => f.startsWith("spec/") && f.endsWith("/design"))
    ? [`  A new build's record says one of two things (EE-564): "design", the path of its *.design.ts module, or "no_design", why it has none.`] : [];
  const never = r.failing.some((f) => f.startsWith("ran/"))
    ? [`  No test that holds a rule of this build ran the functions under ran/ (EE-787). Add a case that calls each one and name its rule in the spec's edge_cases. If a test on main already runs it, name that rule and test in the record's "already_held".`] : [];
  const unasked = r.failing.some((f) => f.startsWith("spec/") && (f.endsWith("/buy-or-build") || f.endsWith("/outside")))
    ? [`  A new build's record says two more things (EE-742): "buy_or_build", what was looked at before writing our own and whose message decided, and "outside", every outside system it talks to with the test that proves it (an empty list when none).`] : [];
  const fix = r.state === "decided" || r.state === "modeled" || r.state === "encoded"
    ? `  Fix the build's spec evidence (D11, "Build specs: gates 4 to 6"), or list a build that predates specs in ${NO_SPEC} on main.`
    : `  Add what is missing to this change (a view, a line in ${FIVE_STEP}/, or a decision), or add <id>.json to this change, in whichever of ${BUILD_DIRS.join(" and ")} its views name.`;
  return [`FAIL  ${who}: ${r.state}, because not ${r.gate}`, ...r.failing.map((f) => `  ${f}`), ...unnamed, ...unasked, ...never, fix, ...corrected];
}

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const root = arg("--root") ?? repository();
  const pullNumber = Effect.fnUntraced(function* (name: string, given: string) {
    const pr = Number(given);
    if (!(Number.isInteger(pr) && pr > 0)) return yield* new Refused({ rule: "usage", message: `${name} is a pull request number: got "${given}"` });
    return pr;
  });
  // --body <file> --head <ref> --base <ref> beside --lost-sentences judges a text and a commit GitHub does not hold yet, as
  // ship/before-push.ts asks before a push. The number is then `new` when the work has no pull request.
  const draftBody = Effect.gen(function* () {
    const file = arg("--body");
    return file === undefined ? null : yield* (yield* Files).readText(file).pipe(Effect.mapError((e) => new CannotRun({ message: `${file}: ${e.message}` })));
  });
  const program = Effect.gen(function* () {
    // --lost-sentences <number> --base <ref> --head <ref> [--repo <owner/name>] runs only the lost sentences gate
    // (src/checks/check-lost-sentences.ts): every sentence the change takes out of a view of the master design has a
    // line under the body's heading Lost sentences. The workflow runs it on every
    // push and body edit of a pull request, and not in a merge group, which has no body.
    const base = arg("--base") ?? (yield* mainRef(root));
    const lostSentences = arg("--lost-sentences");
    if (lostSentences !== undefined) {
      const { repoAt } = yield* Effect.promise(() => import("./catch-up.ts"));
      const { readPull } = yield* Effect.promise(() => import("./open-pulls.ts"));
      const { lostSentencesGate, verdictLines } = yield* Effect.promise(() => import("../src/checks/check-lost-sentences.ts"));
      const body = (yield* draftBody) ?? (yield* readPull(root, yield* repoAt(root, arg("--repo")), yield* pullNumber("--lost-sentences", lostSentences))).body;
      const r = yield* lostSentencesGate(root, base, arg("--head") ?? "HEAD", body);
      if (handOver(r.verdict.failing)) return;
      for (const line of verdictLines(r.lost, r.verdict)) console.log(line);
      if (r.verdict.failing.length > 0) process.exitCode = 1;
      return;
    }
    // --staged judges what `git commit` is about to write, as git's own question before each commit (ship/hooks/pre-commit).
    if (args.includes("--staged")) {
      const r = yield* preflight(root, base, yield* stagedCommit(root), undefined, true);
      if (r.state === "ready" || r.state === "exempt") return;
      for (const line of report(r)) console.error(line);
      console.error("Not committed (EE-787). Write the build record and its five-step line first, and commit them before the code or with it.");
      process.exitCode = 1;
      return;
    }
    const r = yield* preflight(root, base, arg("--head") ?? "HEAD", arg("--proof-head"));
    // Nothing main holds is taken out in silence (preflight-lost.ts), whatever kind of change this is.
    const lost = yield* nothingLost(root, base, arg("--head") ?? "HEAD", arg("--proof-head"));
    // A change to documents alone starts no test unless it is labelled run-ci, so its keys are looked for here (preflight-keys.ts).
    const asked = yield* testsAskedFor(arg("--head") ?? "HEAD", process.env.GITHUB_EVENT_PATH);
    const keys = yield* keysInDocuments(root, lines(yield* git(root, ["diff", "--name-only", `${base}...${arg("--head") ?? "HEAD"}`])), undefined, asked);
    if (handOver([...(r.state === "ready" || r.state === "exempt" ? [] : r.failing.length > 0 ? r.failing : [`the build is ${r.state}, not ready`]), ...lostFound(lost), ...(keys ?? [])], `the change is ${r.state}`)) return;
    if (args.includes("--json")) console.log(JSON.stringify({ ...r, lost, keys }, null, 2));
    else for (const line of [...report(r), ...lostLines(lost), ...(keys === null ? [] : [keysLine(keys)])]) console.log(line);
    if ((r.state !== "ready" && r.state !== "exempt") || lost.decisions.length + lost.undone.length + (keys?.length ?? 0) > 0) process.exitCode = 1;
    if (args.includes("--claims") && r.state !== "exempt") {
      const { preflightClaims } = yield* Effect.promise(() => import("./claims.ts"));
      const failing = yield* preflightClaims(root, base, arg("--head") ?? "HEAD", r.builds, args.includes("--hold"), { BuildRecord, frozenChanged });
      for (const line of failing.length ? failing.map((f) => `FAIL  claim: ${f}`) : [`pass  claims: ${args.includes("--hold") ? "the hold label passes" : `${r.builds.join(", ")} held by this change`}`]) console.log(line);
      if (failing.length) process.exitCode = 1;
    }
    // Where the builds stand, told and never judged (EE-796, essence-told.ts). GitHub is not asked: its checks are still running.
    if (r.state !== "exempt" && r.builds.length > 0 && !args.includes("--json")) {
      const { alsoTold, tell } = yield* Effect.promise(() => import("./essence-told.ts"));
      yield* alsoTold("Where the builds of this change stand", tell(root, { base, head: arg("--head") ?? "HEAD", builds: r.builds, readiness: r.state, pull: null }), process.env.GITHUB_STEP_SUMMARY);
    }
  });
  // Not awaited here: essence-told.ts imports this file, and a file that still waits for its own run can't be imported.
  void runMain(program);
}
