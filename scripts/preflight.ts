// The preflight (EE-339, D11): the state of a pull request's build, derived at the commit being merged. Every gate
// reads main at the base commit; only the build records and the changed paths come from the change being checked, so
// a change cannot make itself ready by adding its own view, five-step line or decision. The state is the first unmet
// gate of the build kind (engine/kinds/build.ts), and only `ready` passes.
//
//   node scripts/preflight.ts --base <ref> [--head <ref>] [--json]
//
// A workflow job is to run it on pull_request and merge_group with the event's base and head (D11 lists it as not
// built). The changed paths are `git diff base...head`. Two kinds of change are not builds and pass at once:
// docs-only (scripts/ci-paths.ts's isDocsPath for every file) and dependency pins (every file a package.json,
// package-lock.json or under repos/).
//
// What it does not prove: that a five-step line's verdict is right, or that a build realizes the views it names.
// A person checks those when the design pull request lands.

import { Effect, Schema } from "effect";
import { isDocsPath } from "./ci-paths.ts";
import { CannotRun, Refused } from "../packages/naive/src/core/effect/errors.ts";
import { runProcess } from "../packages/naive/src/core/effect/process.ts";
import { runMain } from "../packages/naive/src/core/effect/run.ts";
import { buildState, type BuildState } from "../packages/naive/src/engine/kinds/build.ts";
import type { EdgeKind, Effective, NodeId } from "../packages/naive/src/platform/graph/machine.ts";
import { globRegExp } from "../packages/naive/src/records/index.ts";

/** Where a build record lives in the change. */
export const BUILDS = "docs/master/builds";
/** Where five-step entries live on main. */
export const FIVE_STEP = "docs/master/five-step";

/** The builds that predate build specs (D11 gates 4 to 6): a list on main that may only shrink. */
export const NO_SPEC = "docs/master/no-spec-builds.json";

/**
 * A build's spec (D11, "Build specs: gates 4 to 6"): what a builder, often a local model, builds against and may not
 * change. `skeleton` and `agreed_by` are not part of its hash; everything else is, so an amendment after the skeleton
 * shows.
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
});
export type BuildSpec = typeof BuildSpec.Type;

/** The build record: one per pull request, written in it. */
export const BuildRecord = Schema.Struct({
  id: Schema.String,
  realizes: Schema.Array(Schema.String),
  five_step: Schema.String,
  decisions: Schema.Array(Schema.String),
  spec: Schema.optional(BuildSpec),
});
export type BuildRecord = typeof BuildRecord.Type;

/** A five-step entry: one line per artifact a pass looked at, with its verdict. */
export const FiveStepEntry = Schema.Struct({
  id: Schema.String,
  date: Schema.String,
  about: Schema.optional(Schema.String),
  lines: Schema.Array(Schema.Struct({
    paths: Schema.String,
    verdict: Schema.Literals(["keep", "merge", "delete", "add"]),
    why: Schema.String,
  })),
});
export type FiveStepEntry = typeof FiveStepEntry.Type;

export type Kind = "docs-only" | "dependency-pin" | "build";

/** Which kind of change these files are. An empty change is a build, so it is never waved through. */
export function kindOf(files: readonly string[]): Kind {
  if (files.length > 0 && files.every(isDocsPath)) return "docs-only";
  const pin = (f: string) => f === "package-lock.json" || f === "package.json" || f.endsWith("/package.json") || f.startsWith("repos/");
  if (files.length > 0 && files.every(pin)) return "dependency-pin";
  return "build";
}

/** The view folder for an id: `D11` is `D11-...`, `C2.1` is `C2-1-...`. */
export const viewFolder = (folders: readonly string[], id: string): string | undefined =>
  folders.find((f) => f.startsWith(`${id.replaceAll(".", "-")}-`));

/** True when a view's README header says a person verified it. */
export const verified = (readme: string): boolean =>
  readme.split("\n").some((l) => l.startsWith("| Fold pass |") && l.includes("verified by"));

/** What main holds at the base, as the gates read it. A missing view or entry is absent from its map. */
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
  /** By acceptance test file: it failed at the skeleton, and it passes at the head. */
  readonly tests: ReadonlyMap<string, { readonly failedAtSkeleton: boolean; readonly passesAtHead: boolean }>;
  /** Paths matching the spec's frozen globs that changed between the skeleton and the head. */
  readonly frozenChanged: readonly string[];
}

export interface Readiness {
  readonly kind: Kind;
  readonly builds: readonly string[];
  readonly state: BuildState | "exempt";
  readonly gate: string | null;
  readonly failing: readonly string[];
}

const node = (id: string, done: boolean): Effective => ({
  id: id as NodeId, own: { s: done ? "done" : "open", data: null, causes: [] }, stage: done ? "done" : "open",
  causes: [], standing: "sound", level: null, capped_by: [],
});

/** Not built yet: a skeleton body the builder replaces (D11 gate 5). */
const notBuilt = (what: string): never => {
  throw new Error(`not built: ${what}`);
};

/** The spec's hash: sha256 of its canonical JSON without `skeleton` and `agreed_by`. Pure. */
export function specHash(spec: BuildSpec): string {
  return notBuilt(`specHash(${spec.version})`);
}

/** True when an agreement names an EE decision id or a person's message id. Form only: nothing resolves the id yet. Pure. */
export function wellFormedAgreement(id: string): boolean {
  return notBuilt(`wellFormedAgreement(${id})`);
}

/**
 * The nodes gates 4 to 6 read for each build, pure. A build on `noSpec` gets none. A build with no spec gets a failing
 * `spec/<id>`. A build with a spec gets `spec/<id>`, one `model/<dir>/<cfg>` per design and bug config (a design config
 * is done when it holds, a bug config when it does not), `skeleton/<sha>`, `agreed/<id>`, `spec-hash/<id>`, one
 * `test/<file>` per acceptance test, and `frozen/<id>`. Evidence missing for a build with a spec fails its nodes.
 */
export function specNodes(builds: readonly BuildRecord[], evidence: ReadonlyMap<string, SpecEvidence>, noSpec: ReadonlySet<string>): Effective[] {
  return notBuilt(`specNodes(${builds.length}, ${evidence.size}, ${noSpec.size})`);
}

/** The ids the head's `no-spec-builds.json` adds to the base's: the list may only shrink, so any is a failure. Pure. */
export function noSpecAdded(base: readonly string[], head: readonly string[]): string[] {
  return notBuilt(`noSpecAdded(${base.length}, ${head.length})`);
}

/**
 * The state of the builds in one change, pure. A merge group can carry several pull requests, so the builds are read
 * as one: every view and decision any of them names, and every code path covered by a line of any of their entries.
 */
export function readiness(changed: readonly string[], builds: readonly BuildRecord[], main: Main, evidence: ReadonlyMap<string, SpecEvidence> = new Map()): Readiness {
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
  const edges: Partial<Record<EdgeKind, Effective[]>> = { requires, contains, cites };
  const r = buildState((e) => edges[e] ?? []);
  return { kind, builds: ids, state: r.s, gate: r.data.gate, failing: r.data.failing };
}

// The program: git reads, at the edge of this module.

const git = Effect.fn("preflight.git")(function* (root: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "preflight", command: "git", args, cwd: root });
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

/** Runs TLC on one config of one model and reports whether it holds. Through NaiveProcess, with the pinned jar. */
export const modelCheck = Effect.fn("preflight.modelCheck")(function* (root: string, model: string, cfg: string): Effect.fn.Return<ModelRun, CannotRun> {
  return yield* new CannotRun({ message: `not built: modelCheck ${root} ${model} ${cfg}` });
});

/** Runs one test file at a commit (in a temporary worktree) and reports whether it passed. */
export const testAt = Effect.fn("preflight.testAt")(function* (root: string, commit: string, file: string): Effect.fn.Return<boolean, CannotRun> {
  return yield* new CannotRun({ message: `not built: testAt ${root} ${commit} ${file}` });
});

/** The paths matching any frozen glob that changed between the skeleton commit and the head. */
export const frozenChanged = Effect.fn("preflight.frozenChanged")(function* (root: string, skeleton: string, head: string, frozen: readonly string[]): Effect.fn.Return<readonly string[], CannotRun> {
  return yield* new CannotRun({ message: `not built: frozenChanged ${root} ${skeleton} ${head} ${frozen.length}` });
});

/** Gathers one spec's evidence: TLC on each config, the skeleton's ancestry and spec hash, each test at both ends, frozen paths. */
export const gatherEvidence = Effect.fn("preflight.gatherEvidence")(function* (root: string, head: string, spec: BuildSpec): Effect.fn.Return<SpecEvidence, CannotRun> {
  return yield* new CannotRun({ message: `not built: gatherEvidence ${root} ${head} ${spec.version}` });
});

/** Reads the change and main, and derives the readiness. */
export const preflight = Effect.fn("preflight")(function* (root: string, base: string, head: string) {
  const changed = lines(yield* git(root, ["diff", "--name-only", `${base}...${head}`]));
  const records = changed.filter((f) => f.startsWith(`${BUILDS}/`) && f.endsWith(".json"));
  const builds: BuildRecord[] = [];
  for (const f of records) {
    const text = yield* show(root, head, f).pipe(Effect.option);
    if (text._tag === "Some") builds.push(yield* decode(BuildRecord, f, text.value));
  }
  const folders = lines(yield* git(root, ["ls-tree", "--name-only", base, "docs/master/"])).map((p) => p.slice("docs/master/".length));
  const views = new Map<string, boolean>();
  const fiveStep = new Map<string, FiveStepEntry>();
  const decisions = new Map<string, string>();
  for (const b of builds) {
    for (const v of b.realizes) {
      const folder = viewFolder(folders, v);
      const readme = folder ? yield* show(root, base, `docs/master/${folder}/README.md`).pipe(Effect.option) : undefined;
      views.set(v, readme?._tag === "Some" && verified(readme.value));
    }
    const entry = yield* show(root, base, `${FIVE_STEP}/${b.five_step}.json`).pipe(Effect.option);
    if (entry._tag === "Some") fiveStep.set(b.five_step, yield* decode(FiveStepEntry, `${FIVE_STEP}/${b.five_step}.json`, entry.value));
    for (const d of b.decisions) {
      const text = yield* show(root, base, `docs/decisions/${d}.json`).pipe(Effect.option);
      if (text._tag === "Some") {
        const raw = yield* decode(Schema.Struct({ status: Schema.String }), `docs/decisions/${d}.json`, text.value);
        decisions.set(d, raw.status);
      }
    }
  }
  return readiness(changed, builds, { views, fiveStep, decisions, noSpec: new Set() });
});

/** What the check prints. */
export function report(r: Readiness): string[] {
  if (r.state === "exempt") return [`pass  ${r.kind}: not a build, exempt (EE-339)`];
  const who = r.builds.length ? `build ${r.builds.join(", ")}` : "a change to code with no build record";
  if (r.state === "ready") return [`pass  ${who}: ready`];
  return [`FAIL  ${who}: ${r.state}, because not ${r.gate}`, ...r.failing.map((f) => `  ${f}`),
    `  Fix on main first (a view, a line in ${FIVE_STEP}/, or a decision), or add ${BUILDS}/<id>.json to this change.`];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = new URL("..", import.meta.url).pathname;
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const program = Effect.gen(function* () {
    const r = yield* preflight(root, arg("--base") ?? "origin/main", arg("--head") ?? "HEAD");
    if (args.includes("--json")) console.log(JSON.stringify(r, null, 2));
    else for (const line of report(r)) console.log(line);
    if (r.state !== "ready" && r.state !== "exempt") process.exitCode = 1;
  });
  await runMain(program);
}
