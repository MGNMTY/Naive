// The roadmap's state (D12): where each item of docs/master/roadmap.json stands, derived on every read from the
// records at one commit and never stored. Each item is a node of the roadmap-item kind
// (packages/naive/src/engine/kinds/roadmap-item.ts), and its state is the first gate it fails. A phase is done when
// every item in it is done, and otherwise takes the earliest state among its items.
//
//   node scripts/roadmap-state.ts [--ref <ref>] [--json] [--claims]
//
// `--claims` adds who holds which build now (D11, "Claims: one agent per build"), read from GitHub by scripts/claims.ts.
//
// It is a script of this repository and not a `naive` command: `naive roadmap` names a business's decision roadmaps
// (packages/naive/src/engine/roadmaps.ts), and the Naive platform's own plan is not a business's. A view's level is
// read from its README header (the Fold pass row says who verified it, Implemented, Stage), the gap table list
// (packages/naive/src/checks/gap-table.json: a view listed there has no gap table yet, so its 12 rows are open and
// unowned) and the not-built ledger (an entry's file name carries the doc it owns a line of).

import { Effect, Schema } from "effect";
import { CannotRun, Refused } from "../packages/naive/src/core/effect/errors.ts";
import { runProcess } from "../packages/naive/src/core/effect/process.ts";
import { runMain } from "../packages/naive/src/core/effect/run.ts";
import { nowIso } from "../packages/naive/src/platform/clock.ts";
import { rollup, roadmapItemState, type RoadmapData, type RoadmapState, type ViewLevel } from "../packages/naive/src/engine/kinds/roadmap-item.ts";
import type { EdgeKind, Effective, Instant, NodeId } from "../packages/naive/src/platform/graph/machine.ts";
import { ClaimRefsGit, claimReport } from "./claims.ts";
import { verified, viewFolder } from "./preflight.ts";

export const ROADMAP = "docs/master/roadmap.json";

export const Roadmap = Schema.Struct({
  says: Schema.String,
  phases: Schema.Array(Schema.Struct({ phase: Schema.Number, title: Schema.String })),
  items: Schema.Array(Schema.Struct({
    id: Schema.String,
    phase: Schema.Number,
    title: Schema.String,
    after: Schema.Array(Schema.String),
    views: Schema.Array(Schema.String),
  })),
});
export type Roadmap = typeof Roadmap.Type;

/** What a view's records say, as the level reads them. A view missing from main is absent from the map. */
export interface ViewFacts {
  readonly verified: boolean;
  readonly hasGapTable: boolean;
  readonly implemented: boolean;
  readonly openLines: number;
  readonly stageDone: boolean;
}

/** How far one view has come: the first of its own gates it fails. */
export function viewLevel(f: ViewFacts | undefined): ViewLevel {
  if (!f || !f.verified) return "undesigned";
  if (!f.hasGapTable) return "gapped";
  if (!f.implemented) return "building";
  if (f.openLines > 0 || !f.stageDone) return "built";
  return "done";
}

/** A header row's value: `| Implemented | yes ... |` gives `yes ...`. */
export const header = (readme: string, field: string): string =>
  readme.split("\n").find((l) => l.startsWith(`| ${field}`))?.split("|")[2]?.trim() ?? "";

/** The facts a view's README, the gap table list and the ledger give. */
export function factsOf(id: string, readme: string, missingTables: ReadonlySet<string>, openLines: number): ViewFacts {
  return {
    verified: verified(readme),
    hasGapTable: !missingTables.has(`view:${id}`),
    implemented: header(readme, "Implemented").startsWith("yes"),
    openLines,
    stageDone: header(readme, "Stage") === "implemented and verified",
  };
}

export interface ItemState {
  readonly id: string;
  readonly phase: number;
  readonly title: string;
  readonly state: RoadmapState;
  readonly data: RoadmapData;
  /** Each covered view's own level, shown even while the item waits. */
  readonly views: Readonly<Record<string, ViewLevel>>;
}
export interface PhaseState {
  readonly phase: number;
  readonly title: string;
  readonly state: RoadmapState;
  readonly items: readonly ItemState[];
}

const effective = (id: string, s: string): Effective => ({
  id: id as NodeId, own: { s, data: null, causes: [] }, stage: s === "done" ? "done" : "open",
  causes: [], standing: "sound", level: null, capped_by: [],
});

/** The roadmap's problems: an item that comes after an unknown item, a duplicate id, or a cycle. */
export function problems(r: Roadmap): string[] {
  const ids = new Set<string>();
  const out: string[] = [];
  for (const i of r.items) { if (ids.has(i.id)) out.push(`duplicate item ${i.id}`); ids.add(i.id); }
  for (const i of r.items) for (const a of i.after) if (!ids.has(a)) out.push(`${i.id} comes after unknown item ${a}`);
  const after = new Map(r.items.map((i) => [i.id, i.after] as const));
  const state = new Map<string, "open" | "closed">();
  const visit = (id: string, path: readonly string[]): void => {
    if (state.get(id) === "closed") return;
    if (state.get(id) === "open") { out.push(`cycle: ${[...path, id].join(" -> ")}`); return; }
    state.set(id, "open");
    for (const a of after.get(id) ?? []) visit(a, [...path, id]);
    state.set(id, "closed");
  };
  for (const i of r.items) visit(i.id, []);
  return out;
}

/** Every item's state and every phase's, pure. Items are derived in dependency order; the roadmap has no cycle. */
export function derive(r: Roadmap, views: ReadonlyMap<string, ViewFacts>): PhaseState[] {
  const byId = new Map(r.items.map((i) => [i.id, i] as const));
  const done = new Map<string, ItemState>();
  const stateOf = (id: string): ItemState => {
    const known = done.get(id);
    if (known) return known;
    const i = byId.get(id)!;
    const follows = i.after.map((a) => effective(`roadmap-item/${a}`, stateOf(a).state));
    const requires = i.views.map((v) => effective(`view/${v}`, viewLevel(views.get(v))));
    const edges: Partial<Record<EdgeKind, Effective[]>> = { follows, requires };
    const r = roadmapItemState((e) => edges[e] ?? []);
    const levels = Object.fromEntries(i.views.map((v) => [v, viewLevel(views.get(v))] as const));
    const s: ItemState = { id, phase: i.phase, title: i.title, state: r.s, data: r.data, views: levels };
    done.set(id, s);
    return s;
  };
  return r.phases.map((p) => {
    const items = r.items.filter((i) => i.phase === p.phase).map((i) => stateOf(i.id));
    return { phase: p.phase, title: p.title, state: rollup(items.map((i) => i.state)), items };
  });
}

/** What the script prints. */
export function report(phases: readonly PhaseState[]): string[] {
  const out: string[] = [];
  for (const p of phases) {
    out.push(`Phase ${p.phase}. ${p.title}: ${p.state}`);
    for (const i of p.items) {
      out.push(`  ${i.id}: ${i.state}${i.data.gate ? `, because not ${i.data.gate}` : ""}`);
      if (i.data.failing.length) out.push(`    ${i.data.failing.join(", ")}`);
      const own = Object.entries(i.views).map(([v, l]) => `${v} ${l}`);
      if (i.state === "waiting" && own.length) out.push(`    its views: ${own.join(", ")}`);
    }
  }
  return out;
}

// The program: git reads at one commit, at the edge of this module.

const git = Effect.fn("roadmap-state.git")(function* (root: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "roadmap-state", command: "git", args, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});
const lines = (text: string): string[] => text.split("\n").filter(Boolean);
const json = (what: string, text: string) =>
  Effect.try({ try: () => JSON.parse(text) as unknown, catch: () => new Refused({ rule: "roadmap-state", message: `${what} is not valid JSON` }) });

/** Reads the roadmap and the records it names at `ref`, and derives every item's state. */
export const roadmapState = Effect.fn("roadmap-state")(function* (root: string, ref: string) {
  const raw = yield* json(ROADMAP, yield* git(root, ["show", `${ref}:${ROADMAP}`]));
  const roadmap = yield* Schema.decodeUnknownEffect(Roadmap)(raw).pipe(
    Effect.mapError((e) => new Refused({ rule: "roadmap-state", message: `${ROADMAP} does not decode: ${String(e)}` })));
  const bad = problems(roadmap);
  if (bad.length) return yield* new Refused({ rule: "roadmap-state", message: bad.join("; ") });
  const folders = lines(yield* git(root, ["ls-tree", "--name-only", ref, "docs/master/"])).map((p) => p.slice("docs/master/".length));
  const gapList = yield* json("gap-table.json", yield* git(root, ["show", `${ref}:packages/naive/src/checks/gap-table.json`]));
  const missing = new Set<string>(((gapList as { missing?: unknown }).missing as string[] | undefined) ?? []);
  const ledger = lines(yield* git(root, ["ls-tree", "--name-only", ref, "docs/debt/not-built/"]));
  const views = new Map<string, ViewFacts>();
  for (const v of new Set(roadmap.items.flatMap((i) => i.views))) {
    const folder = viewFolder(folders, v);
    if (!folder) continue;
    const readme = yield* git(root, ["show", `${ref}:docs/master/${folder}/README.md`]).pipe(Effect.option);
    if (readme._tag === "None") continue;
    const open = ledger.filter((f) => f.includes(`--docs__master__${folder}__`)).length;
    views.set(v, factsOf(v, readme.value, missing, open));
  }
  return derive(roadmap, views);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = new URL("..", import.meta.url).pathname;
  const args = process.argv.slice(2);
  const i = args.indexOf("--ref");
  const program = Effect.gen(function* () {
    const phases = yield* roadmapState(root, i >= 0 ? args[i + 1] ?? "HEAD" : "HEAD");
    if (args.includes("--json")) console.log(JSON.stringify(phases, null, 2));
    else for (const line of report(phases)) console.log(line);
    if (args.includes("--claims")) {
      console.log("Claims (refs/claims/* on GitHub)");
      for (const line of yield* claimReport([], nowIso() as Instant).pipe(Effect.provide(ClaimRefsGit(root)))) console.log(`  ${line}`);
    }
  });
  await runMain(program);
}
