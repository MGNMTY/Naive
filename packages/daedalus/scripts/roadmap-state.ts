// The roadmap's state (D12, EE-360): where each item of the plan stands, derived on every read from the records at one
// commit and never stored. The plan is docs/master/roadmap/plan.json and one file per item in docs/master/roadmap/items/.
// Each item is a node of the roadmap-item kind (packages/naive/src/engine/kinds/roadmap-item.ts), and its state is the
// first gate it fails. A phase is done when every item in it is done, and otherwise takes the earliest state among its
// items; the standing item never counts. Done by its gates is not the same as closed: only the item itself says its scope
// is built (`unclosed`), so the reports say what an item that is done and not closed still waits on.
//
//   node packages/daedalus/scripts/roadmap-state.ts [--ref <ref>] [--plan <ref>] [--json] [--claims]
//   node packages/daedalus/scripts/roadmap-state.ts --mermaid [--ref <ref>] [--since <ref>]
//   node packages/daedalus/scripts/roadmap-state.ts --plan-chart [--check]
//   node packages/daedalus/scripts/roadmap-state.ts --check-plan --base <ref> [--head <ref>]
//   node packages/daedalus/scripts/roadmap-state.ts --critical-path [--ref <ref>] [--plan <ref>]
//   node packages/daedalus/scripts/roadmap-state.ts --requirements [--run] [--only <text>] [--all-passing] [--json]
//   node packages/daedalus/scripts/roadmap-state.ts --init-roadmap --product <id> --title <title> --agreed-by <id> [--root <dir>]
//
// `--plan <ref>` reads the plan at one commit and the records at another, so the plan of today replays against the
// history (`--ref <old commit> --plan HEAD`). `--mermaid` prints the state chart, coloured by state, and with `--since`
// the items whose state changed since a ref, regressions first. `--plan-chart` prints docs/reference/ROADMAP.md, the
// plan without states, never committed; `--check` renders it and reports its size (EE-361). `--check-plan` checks a change to the plan
// against its base (EE-360, docs/master/daedalus/models/roadmap-plan): a build record the change adds is listed by an item, no
// listed build is unlisted, an item removed has its followers rewired, and every change to intent is cited.
// `--requirements` goes one level below the items: the state of each requirement of each view on the working folder as it is
// now, from the recorded runs of its proof (packages/daedalus/scripts/requirement-state.ts).
// `--claims` adds who holds which build now (D11, "Claims: one agent per build"), read from GitHub by packages/daedalus/scripts/claims.ts.
//
// It is a script of this repository and not a `naive` command: `naive roadmap` names a business's decision roadmaps
// (packages/naive/src/engine/roadmaps.ts), and the Naive platform's own plan is not a business's. A view's level is
// read from its README header (the Fold pass row says who verified it, Implemented, Stage), the gap table list
// (packages/daedalus/src/checks/gap-table/: a view listed there has no gap table yet, so its 12 rows are open and
// unowned) and the not-built ledger (an entry's file name carries the doc it owns a line of).

import { dirname, join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun, Refused } from "../../effect-base/src/errors.ts";
import { NodeFs, Files } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { nowIso } from "../../../packages/naive/src/platform/clock.ts";
import { STATUSES, rollup, roadmapItemState, type RoadmapData, type RoadmapState, type ViewLevel } from "../../../packages/naive/src/engine/kinds/roadmap-item.ts";
import type { EdgeKind, Effective, Instant, NodeId } from "../../statechart/src/machine.ts";
import { ClaimRefsGit, claimReport } from "./claims.ts";
import { orderItems, readItemRank } from "./roadmap-rank.ts";
import { addedBuilds, BUILD_DIRS, buildIdOf } from "../src/builds.ts";
import {
  LIFECYCLE_EXIT_GATES,
  LIFECYCLE_PHASE_LABELS,
  LIFECYCLE_PHASES,
  LifecyclePhase,
  VerificationLevel,
  lifecycleRank,
  resolveVerificationLevel,
  scaffoldRoadmap,
  validateLifecycleFields,
} from "../src/lifecycle-roadmap.ts";
import { Recording } from "../src/groundwork/use.ts";
import * as requirements from "./requirement-state.ts";
import { phaseRead, type PhaseRead } from "./roadmap-exit.ts";
import { verified, viewFolder, wellFormedAgreement } from "./preflight.ts";
import { mainRef } from "../../effect-base/src/main-ref.ts";
import { listAt, repository } from "../src/where.ts";

/** The plan: its phases, and the agreement behind the set of items it holds. */
export const PLAN = "docs/master/roadmap/plan.json";
/** One file per item, `<id>.json`, so two pull requests that change two items do not conflict. */
export const ITEMS = "docs/master/roadmap/items";

const ids = Schema.optionalKey(Schema.Array(Schema.String));

/** The product a plan with no products holds (EE-418): one partition, Naive. */
export const DEFAULT_PRODUCT = "naive";
/** A readiness level 1 to 9 (ISO 16290 style): 3 designed, 5 built, 7 used by a named consumer, 9 dogfooded. */
export const ExitRow = Schema.Struct({
  capability: Schema.String, level: Schema.Number, evidence: Schema.String,
  /** A person's message id or an EE id attesting the evidence holds (roadmap-exit build). */
  met_by: Schema.optionalKey(Schema.String),
});
export type ExitRow = typeof ExitRow.Type;
export const Phase = Schema.Struct({
  /** The product the phase belongs to; a phase is keyed by product and number. */
  product: Schema.optionalKey(Schema.String),
  phase: Schema.Number,
  title: Schema.String,
  /** What must hold for the phase to be done beyond its items (EE-418); reading the evidence is not built. */
  exit: Schema.optionalKey(Schema.Array(ExitRow)),
});
export type Phase = typeof Phase.Type;

export const Plan = Schema.Struct({
  says: Schema.String,
  /** The products (systems of interest, ISO/IEC/IEEE 15288) the plan is partitioned by (EE-418). */
  products: Schema.optionalKey(Schema.Array(Schema.Struct({ id: Schema.String, title: Schema.String }))),
  phases: Schema.Array(Phase),
  /** The person's message or EE id that agreed the set of items; an item added or removed changes it. */
  agreed_by: Schema.String,
  /** Decisions a person agreed to without reading them, until a message or EE id answers (roadmap-index build). */
  owed_reads: Schema.optionalKey(Schema.Array(Schema.Struct({ decision: Schema.String, what: Schema.String, answered_by: Schema.optionalKey(Schema.String) }))),
});
export type Plan = typeof Plan.Type;

export const Item = Schema.Struct({
  id: Schema.String,
  /** The product the item belongs to (EE-418); required once the plan names its products. */
  product: Schema.optionalKey(Schema.String),
  /** Release or milestone bucket number; the word "phase" in reports refers only to lifecycle_phase. */
  phase: Schema.Number,
  /** Declared system lifecycle phase (inception, elaboration, construction, transition; ISO/IEC/IEEE 15288). */
  lifecycle_phase: Schema.optionalKey(LifecyclePhase),
  /** Declared V-Model exit verification level (unit, integration, system_verification, acceptance_validation). */
  verification_level: Schema.optionalKey(VerificationLevel),
  title: Schema.String,
  after: Schema.Array(Schema.String),
  /** Views the item finishes: each must reach done. */
  views: ids,
  /** Views the item needs on main and verified, not finished. */
  designs: ids,
  /** Decisions the item needs in force. */
  decisions: ids,
  /** Build records (D11) the item needs merged. A listed build is never unlisted, only moved to another item. */
  builds: ids,
  /** Lists nothing of its own and is done when every item before it is. */
  milestone: Schema.optionalKey(Schema.Boolean),
  /** The standing item: never ends, takes bug fixes and the builds other items drop, and nothing follows it. */
  standing: Schema.optionalKey(Schema.Boolean),
  /** A named person the item waits on, until a person's message id answers. */
  waits_on: Schema.optionalKey(Schema.Struct({ person: Schema.String, for: Schema.String, answered_by: Schema.optionalKey(Schema.String) })),
  /** An output that is not code (an audit's verdicts) a named person accepts; the item is finished when a person's message id answers. */
  accepts: Schema.optionalKey(Schema.Struct({ person: Schema.String, output: Schema.String, answered_by: Schema.optionalKey(Schema.String) })),
  /** What the item's work covers beyond its title, as agreed. */
  scope: Schema.optionalKey(Schema.String),
  /** The person's message or EE id that agreed the item's whole scope is built. Only a person's word sets it: no code writes it. */
  closed_by: Schema.optionalKey(Schema.String),
  /** The person's message or EE id that agreed this item's intent; any change to its intent changes it. */
  agreed_by: Schema.String,
});
export type Item = typeof Item.Type;

export interface Roadmap {
  readonly plan: Plan;
  readonly items: readonly Item[];
}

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

/** What the records at one ref say about what the items list. */
export interface Facts {
  /** Views and designs, by id. A view missing from the ref is absent. */
  readonly views: ReadonlyMap<string, ViewFacts>;
  /** Each decision's status, by id. A decision missing from the ref is absent. */
  readonly decisions: ReadonlyMap<string, string>;
  /** The ids of the build records on the ref: merged builds. */
  readonly builds: ReadonlySet<string>;
  /**
   * The merged builds whose spec lists no acceptance test: a plan, a design or a build that predates specs. Such a build
   * is merged work, but no test shows code doing what its item asks, so it never makes an item built. Read from every
   * record on the ref by `readFacts`; a test's facts may leave it out.
   */
  readonly untested?: ReadonlySet<string>;
  /**
   * The merged builds that name a design, by id, and whether every recorded use of it went as it should (EE-589). A use
   * is recorded before its build and fails then, so a build merges while this is false, and no item is done until it is
   * true. Read by `readFacts`; a test's facts may leave it out.
   */
  readonly uses?: ReadonlyMap<string, boolean>;
}

export interface ItemState {
  readonly id: string;
  readonly product: string;
  readonly phase: number;
  readonly lifecycle_phase?: LifecyclePhase;
  readonly verification_level?: VerificationLevel;
  readonly title: string;
  readonly state: RoadmapState;
  readonly data: RoadmapData;
  /** Each covered view's own level, shown even while the item waits. */
  readonly views: Readonly<Record<string, ViewLevel>>;
  /** How many of the builds it lists are merged. */
  readonly merged: number;
  /** What is missing before the item says itself that its scope is built, or null when nothing is. */
  readonly unclosed: string | null;
}
export interface PhaseState {
  readonly product: string;
  readonly phase: number;
  readonly title: string;
  readonly exit: readonly ExitRow[];
  readonly state: PhaseRead;
  readonly items: readonly ItemState[];
}

const effective = (id: string, s: string): Effective => ({
  id: id as NodeId, own: { s, data: null, causes: [] }, stage: s === "done" ? "done" : "open",
  causes: [], standing: "sound", level: null, capped_by: [],
});
const node = (id: string, done: boolean): Effective => effective(id, done ? "done" : "open");
const list = (xs: readonly string[] | undefined): readonly string[] => xs ?? [];
/** A phase's or item's product: the default when the plan names none. */
export const productOf = (x: { readonly product?: string }): string => x.product ?? DEFAULT_PRODUCT;
const phaseKey = (product: string, phase: number): string => `${product} ${phase}`;

/** Every pair (x, z) where z comes after x, directly or through other items. Pure. */
export function order(items: readonly Item[]): Set<string> {
  const after = new Map(items.map((i) => [i.id, i.after] as const));
  const out = new Set<string>();
  for (const i of items) {
    const seen = new Set<string>();
    const walk = (id: string): void => {
      for (const a of after.get(id) ?? []) if (!seen.has(a)) { seen.add(a); walk(a); }
    };
    walk(i.id);
    for (const a of seen) out.add(`${a} ${i.id}`);
  }
  return out;
}

/** The plan's problems at one ref: what makes it unreadable, or breaks a rule of the plan model. Pure. */
export function problems(r: Roadmap): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const i of r.items) { if (seen.has(i.id)) out.push(`duplicate item ${i.id}`); seen.add(i.id); }
  const byId = new Map(r.items.map((i) => [i.id, i] as const));
  const named = r.plan.products !== undefined;
  const products = new Set(named ? r.plan.products!.map((p) => p.id) : [DEFAULT_PRODUCT]);
  const phases = new Set<string>();
  for (const p of r.plan.phases) {
    const key = phaseKey(productOf(p), p.phase);
    if (phases.has(key)) out.push(`phase ${key} twice`);
    phases.add(key);
    if (!products.has(productOf(p))) out.push(`phase ${key} names unknown product ${productOf(p)}`);
    for (const e of p.exit ?? []) {
      if (!Number.isInteger(e.level) || e.level < 1 || e.level > 9) out.push(`phase ${key} exit row ${JSON.stringify(e.capability)} has level ${e.level}, not 1 to 9`);
      if (e.met_by !== undefined && !wellFormedAgreement(e.met_by)) out.push(`phase ${key} exit row ${JSON.stringify(e.capability)} met_by ${JSON.stringify(e.met_by)} names no person's message or EE id`);
    }
  }
  if (!wellFormedAgreement(r.plan.agreed_by)) out.push(`plan.json agreed_by ${JSON.stringify(r.plan.agreed_by)} names no person's message or EE id`);
  const owner = new Map<string, string>();
  for (const i of r.items) {
    if (named && i.product === undefined) out.push(`${i.id} names no product`);
    else if (!products.has(productOf(i))) out.push(`${i.id} names unknown product ${productOf(i)}`);
    else if (!phases.has(phaseKey(productOf(i), i.phase))) out.push(`${i.id} is in unknown phase ${phaseKey(productOf(i), i.phase)}`);
    if (!wellFormedAgreement(i.agreed_by)) out.push(`${i.id} agreed_by ${JSON.stringify(i.agreed_by)} names no person's message or EE id`);
    for (const err of validateLifecycleFields(i)) out.push(err);
    for (const a of i.after) {
      const before = byId.get(a);
      if (!before) out.push(`${i.id} comes after unknown item ${a}`);
      else if (before.standing) out.push(`${i.id} comes after the standing item ${a}, so it could never start`);
    }
    if (i.standing && i.after.length > 0) out.push(`the standing item ${i.id} comes after other items`);
    const own = [...list(i.views), ...list(i.designs), ...list(i.decisions), ...list(i.builds), ...(i.accepts ? [i.accepts.output] : [])];
    if (i.milestone && own.length > 0) out.push(`the milestone ${i.id} lists views, decisions, builds or an output to accept of its own`);
    if (i.milestone && i.after.length === 0) out.push(`the milestone ${i.id} comes after nothing`);
    const answer = i.waits_on?.answered_by;
    if (answer !== undefined && !wellFormedAgreement(answer)) out.push(`${i.id} is answered by ${JSON.stringify(answer)}, which names no person's message or EE id`);
    const accepted = i.accepts?.answered_by;
    if (accepted !== undefined && !wellFormedAgreement(accepted)) out.push(`${i.id} is accepted by ${JSON.stringify(accepted)}, which names no person's message or EE id`);
    if (i.closed_by !== undefined && !wellFormedAgreement(i.closed_by)) out.push(`${i.id} is closed by ${JSON.stringify(i.closed_by)}, which names no person's message or EE id`);
    if (i.closed_by !== undefined && i.standing) out.push(`the standing item ${i.id} names closed_by, and it never ends`);
    if (i.closed_by !== undefined && i.milestone) out.push(`the milestone ${i.id} names closed_by: what it comes after closes it`);
    for (const b of list(i.builds)) {
      const other = owner.get(b);
      if (other !== undefined && other !== i.id) out.push(`build ${b} is listed by ${other} and ${i.id}`);
      owner.set(b, i.id);
    }
  }
  if (r.items.filter((i) => i.standing).length > 1) out.push(`more than one standing item: ${r.items.filter((i) => i.standing).map((i) => i.id).join(", ")}`);
  for (const p of order(r.items)) {
    const [x, z] = p.split(" ");
    if (x === z) out.push(`cycle through ${x}`);
  }
  return out;
}

/** The nodes one item depends on, from the facts at a ref. Pure. */
function requiresOf(i: Item, f: Facts): Effective[] {
  const out: Effective[] = [];
  if (i.standing) out.push(node(`standing/${i.id}`, false));
  if (i.waits_on) out.push(node(`person/${i.waits_on.person}`, i.waits_on.answered_by !== undefined));
  if (i.milestone) out.push(node(`milestone/${i.id}`, true));
  for (const v of list(i.views)) out.push(effective(`view/${v}`, viewLevel(f.views.get(v))));
  for (const v of list(i.designs)) out.push(node(`design/${v}`, f.views.get(v)?.verified === true));
  for (const d of list(i.decisions)) out.push(node(`decision/${d}`, f.decisions.get(d) === "in-force"));
  for (const b of list(i.builds)) out.push(node(`build/${b}`, f.builds.has(b)));
  if (list(i.builds).length > 0) out.push(node(`tested/${i.id}`, list(i.builds).some((b) => f.builds.has(b) && f.untested?.has(b) !== true)));
  for (const b of list(i.builds)) if (f.builds.has(b) && f.uses?.has(b)) out.push(node(`used/${b}`, f.uses.get(b) === true));
  if (i.accepts) out.push(node(`acceptance/${i.accepts.person}`, i.accepts.answered_by !== undefined));
  return out;
}

/**
 * What is missing before an item says itself that its scope is built, or null when nothing is. Pure. A merged build, a
 * verified design or a decision in force never closes an item: none of them says the item needs no more. `after` holds
 * the items it comes after, which close a milestone.
 */
export function unclosed(i: Item, after: readonly ItemState[]): string | null {
  if (i.milestone) return after.every((a) => a.state === "done" && a.unclosed === null) ? null : "every item it comes after is done and closed";
  if (i.closed_by !== undefined) return null;
  const covered = i.scope === undefined && (list(i.views).length > 0 || (i.accepts?.answered_by !== undefined && list(i.builds).length === 0));
  return covered ? null : "a person's `closed_by` says its scope is built";
}

/** What an item that passes every gate still waits on before it counts as done, for its line in a report. Pure. */
export function openText(i: ItemState): string {
  return `${i.merged} ${i.merged === 1 ? "build" : "builds"} merged, until ${i.unclosed}`;
}

/** An item's state in a printed report: the gate state, with what is missing when it is done by its gates and not closed. */
const stateText = (i: ItemState): string => i.state === "done" && i.unclosed !== null ? `done, not closed: ${openText(i)}` : i.state;

/** Every item's state and every phase's, pure. Items derive in dependency order; call it on a plan with no problems. */
export function derive(r: Roadmap, f: Facts, rank: ReadonlyMap<string, number> = new Map()): PhaseState[] {
  const byId = new Map(r.items.map((i) => [i.id, i] as const));
  const done = new Map<string, ItemState>();
  const stateOf = (id: string): ItemState => {
    const known = done.get(id);
    if (known) return known;
    const i = byId.get(id)!;
    const follows = i.after.map((a) => effective(`roadmap-item/${a}`, stateOf(a).state));
    const edges: Partial<Record<EdgeKind, Effective[]>> = { "naive:follows": follows, requires: requiresOf(i, f) };
    const k = roadmapItemState((e) => edges[e] ?? []);
    const levels = Object.fromEntries(list(i.views).map((v) => [v, viewLevel(f.views.get(v))] as const));
    const verificationLevel = resolveVerificationLevel(i);
    const s: ItemState = {
      id,
      product: productOf(i),
      phase: i.phase,
      ...(i.lifecycle_phase !== undefined ? { lifecycle_phase: i.lifecycle_phase } : {}),
      ...(verificationLevel !== undefined ? { verification_level: verificationLevel } : {}),
      title: i.title,
      state: k.s,
      data: k.data,
      views: levels,
      merged: list(i.builds).filter((b) => f.builds.has(b)).length,
      unclosed: unclosed(i, i.after.map(stateOf)),
    };
    done.set(id, s);
    return s;
  };
  return r.plan.phases.map((p) => {
    const items = orderItems(r.items.filter((i) => productOf(i) === productOf(p) && i.phase === p.phase), rank).map((i) => stateOf(i.id));
    const exit = p.exit ?? [];
    return { product: productOf(p), phase: p.phase, title: p.title, exit, state: phaseRead(rollup(items.map((i) => i.state)), exit), items };
  });
}

/** What an item's intent is, for comparing two refs: everything a person agrees, read against the items both refs hold. */
function intent(i: Item, before: ReadonlySet<string>): string {
  const sorted = (xs: readonly string[] | undefined) => [...list(xs)].sort();
  return JSON.stringify({
    product: productOf(i), phase: i.phase, lifecycle_phase: i.lifecycle_phase ?? null, verification_level: i.verification_level ?? null, title: i.title, after: [...before].sort(), views: sorted(i.views), designs: sorted(i.designs),
    decisions: sorted(i.decisions), milestone: i.milestone === true, standing: i.standing === true,
    waits_on: i.waits_on ? { person: i.waits_on.person, for: i.waits_on.for } : null,
    accepts: i.accepts ? { person: i.accepts.person, output: i.accepts.output } : null, scope: i.scope ?? null,
  });
}

/** What an item covers: what a person's `closed_by` said was built. The builds stay out, so a later fix is listed freely. */
const covers = (i: Item): string => JSON.stringify([i.title, i.scope ?? null, ...[i.views, i.designs, i.decisions].map((xs) => [...list(xs)].sort()), i.accepts?.output ?? null]);

/**
 * What a change to the plan breaks, pure (EE-360, docs/master/daedalus/models/roadmap-plan). `added` holds the build records the
 * change adds. Rules: an added build record is listed by an item (NoListCheck); a build listed at the base is listed at
 * the head (DropBuilds); an item whose intent changed has a new agreed_by, and an item added or removed, or a phase
 * changed, gives plan.json a new agreed_by (Uncited). What an item comes after is compared as the order between the
 * items both refs hold, so rewiring the followers of a removed item onto what it came after changes nobody's intent,
 * and a follower that loses an earlier item needs its own citation (NoRewire). An item closed at the base that covers
 * something else at the head is closed again or not at all, so its old closing never speaks for new work.
 */
export function planChanges(base: Roadmap | undefined, head: Roadmap, added: readonly string[]): string[] {
  const out: string[] = [];
  const listed = new Set(head.items.flatMap((i) => list(i.builds)));
  for (const b of added) if (!listed.has(b)) out.push(`build record ${b} is not listed by any roadmap item: add it to the item it builds, or to the standing item`);
  if (base === undefined) return out;
  for (const i of base.items) for (const b of list(i.builds)) {
    if (!listed.has(b)) out.push(`build ${b} was listed by ${i.id} and no item lists it now: move it to another item, or to the standing item`);
  }
  const both = new Set(base.items.map((i) => i.id).filter((id) => head.items.some((i) => i.id === id)));
  const beforeOf = (r: Roadmap) => {
    const o = order(r.items);
    return (id: string) => new Set([...both].filter((x) => o.has(`${x} ${id}`)));
  };
  const was = beforeOf(base);
  const now = beforeOf(head);
  for (const h of head.items) {
    const b = base.items.find((i) => i.id === h.id);
    if (!b) continue;
    if (intent(b, was(b.id)) !== intent(h, now(h.id)) && b.agreed_by === h.agreed_by) {
      const lost = [...was(b.id)].filter((x) => !now(h.id).has(x));
      out.push(lost.length > 0
        ? `${h.id} no longer comes after ${lost.join(", ")}: rewire it onto what the removed item came after, or give it a new agreed_by`
        : `${h.id} changes what was agreed and keeps agreed_by ${b.agreed_by}: cite the person's message or EE id that agreed the change`);
    }
  }
  const addedItems = head.items.filter((i) => !both.has(i.id)).map((i) => i.id);
  const removed = base.items.filter((i) => !both.has(i.id)).map((i) => i.id);
  const phasesChanged = JSON.stringify([base.plan.phases, base.plan.products ?? null]) !== JSON.stringify([head.plan.phases, head.plan.products ?? null]);
  if ((addedItems.length > 0 || removed.length > 0 || phasesChanged) && base.plan.agreed_by === head.plan.agreed_by) {
    const what = [addedItems.length ? `adds ${addedItems.join(", ")}` : "", removed.length ? `removes ${removed.join(", ")}` : "", phasesChanged ? "changes the phases" : ""].filter(Boolean).join(", and ");
    out.push(`the plan ${what} and keeps plan.json agreed_by ${base.plan.agreed_by}: cite the person's message or EE id that agreed it`);
  }
  for (const h of head.items) {
    const b = base.items.find((i) => i.id === h.id);
    if (b?.closed_by === undefined || h.closed_by !== b.closed_by || covers(h) === covers(b)) continue;
    out.push(`${h.id} covers something else than when closed_by ${b.closed_by} said it was built: drop closed_by, or cite the person's message or EE id that closes it again`);
  }
  return out;
}

/** The items whose state changed between two reads, regressions first. Pure. */
export function since(before: readonly PhaseState[], after: readonly PhaseState[]): string[] {
  const was = new Map(before.flatMap((p) => p.items).map((i) => [i.id, i.state] as const));
  const now = after.flatMap((p) => p.items);
  const rank = (s: RoadmapState) => (STATUSES as readonly string[]).indexOf(s);
  const back: string[] = [];
  const forward: string[] = [];
  for (const i of now) {
    const w = was.get(i.id);
    if (w === undefined) forward.push(`added ${i.id}: ${i.state}`);
    else if (w !== i.state && w !== "standing" && i.state !== "standing" && rank(i.state) < rank(w)) back.push(`regressed ${i.id}: ${w} -> ${i.state}`);
    else if (w !== i.state) forward.push(`moved ${i.id}: ${w} -> ${i.state}`);
  }
  for (const id of was.keys()) if (!now.some((i) => i.id === id)) forward.push(`removed ${id}`);
  return [...back, ...forward];
}

const COLOURS: Record<RoadmapState, string> = {
  waiting: "fill:#eeeeee,stroke:#999999", "waiting-on-person": "fill:#fde7c8,stroke:#c77d1a", unplanned: "fill:#ffffff,stroke:#999999,stroke-dasharray:4",
  undesigned: "fill:#f3e3f7,stroke:#8a4a9c", undecided: "fill:#f3e3f7,stroke:#8a4a9c", gapped: "fill:#fff4c2,stroke:#b08d00",
  building: "fill:#dbe9fb,stroke:#2f6fbd", built: "fill:#d7f0ef,stroke:#1f8a85", done: "fill:#d8f0d2,stroke:#3a8a2c",
  standing: "fill:#f1e9dd,stroke:#8a6d3b",
};
const mid = (id: string) => id.replace(/[^A-Za-z0-9_]/g, "_");
const label = (s: string) => s.replace(/"/g, "'");

/** The plan as a Mermaid flowchart: one box per phase, an arrow from each item to the items after it. With states, each item is coloured by its state. Pure. */
export function mermaid(r: Roadmap, phases?: readonly PhaseState[], rank: ReadonlyMap<string, number> = new Map()): string[] {
  const state = new Map((phases ?? []).flatMap((p) => p.items).map((i) => [i.id, i.state] as const));
  const out = ["flowchart TD"];
  for (const p of r.plan.phases) {
    const items = orderItems(r.items.filter((i) => productOf(i) === productOf(p) && i.phase === p.phase), rank);
    if (items.length === 0) continue;
    out.push(`  subgraph ${mid(productOf(p))}_${p.phase}["${productOf(p)} ${p.phase}. ${label(p.title)}"]`);
    for (const i of items) {
      const s = state.get(i.id);
      out.push(`    ${mid(i.id)}["${label(i.title)}${s ? `<br/>${s}` : ""}"]${s ? `:::${mid(s)}` : ""}`);
    }
    out.push("  end");
  }
  for (const i of r.items) for (const a of i.after) out.push(`  ${mid(a)} --> ${mid(i.id)}`);
  if (phases) for (const s of STATUSES) out.push(`  classDef ${mid(s)} ${COLOURS[s]}`);
  return out;
}

/** docs/reference/ROADMAP.md: the plan without states, rendered on demand. Pure. */
export function planChart(r: Roadmap, rank: ReadonlyMap<string, number> = new Map()): string {
  return [
    "# Roadmap",
    "",
    "Generated by `node packages/daedalus/scripts/roadmap-state.ts --plan-chart` from docs/master/roadmap/ (D12, EE-360). Never edited by hand and never committed: run that command whenever you want this page.",
    "",
    "This is the plan: the items, their phases and what each comes after. Their states are derived on every read, so they are not in this chart. `node packages/daedalus/scripts/roadmap-state.ts --mermaid` prints the same chart coloured by state, and the preflight job summary shows it for every pull request.",
    "",
    "```mermaid",
    ...mermaid(r, undefined, rank),
    "```",
    "",
  ].join("\n");
}

function renderItemLines(i: ItemState, indent: string): string[] {
  if (i.state === "standing") return [`${indent}${i.id}: standing, never ends`];
  const gateTag = i.verification_level ? ` [gate: ${i.verification_level}]` : "";
  const out = [`${indent}${i.id}: ${stateText(i)}${gateTag}${i.data.gate ? `, until ${i.data.gate}` : ""}`];
  if (i.data.failing.length) out.push(`${indent}  ${i.data.failing.join(", ")}`);
  const own = Object.entries(i.views).map(([v, l]) => `${v} ${l}`);
  if (i.state === "waiting" && own.length) out.push(`${indent}  its views: ${own.join(", ")}`);
  return out;
}

/** What the script prints: Release/Milestone buckets organized by lifecycle phase and V-Model exit gate. */
export function report(phases: readonly PhaseState[]): string[] {
  const out: string[] = [];
  for (const p of phases) {
    out.push(`Release ${p.product} ${p.phase}. ${p.title}: ${p.state}`);
    for (const e of p.exit) out.push(`  exit: ${e.capability}, level ${e.level} (${e.evidence}), ${e.met_by ? `met by ${e.met_by}` : "unmet"}`);
    const hasLifecycle = p.items.some((i) => i.lifecycle_phase !== undefined);
    if (!hasLifecycle) {
      for (const i of p.items) out.push(...renderItemLines(i, "  "));
      continue;
    }
    for (const lp of LIFECYCLE_PHASES) {
      const grouped = p.items.filter((i) => i.lifecycle_phase === lp);
      if (grouped.length === 0) continue;
      out.push(`  Lifecycle phase: ${LIFECYCLE_PHASE_LABELS[lp]} (exit gate: ${LIFECYCLE_EXIT_GATES[lp].verificationLevel})`);
      for (const i of grouped) out.push(...renderItemLines(i, "    "));
    }
    const untagged = p.items.filter((i) => i.lifecycle_phase === undefined);
    if (untagged.length > 0) {
      out.push("  Lifecycle phase: Unassigned");
      for (const i of untagged) out.push(...renderItemLines(i, "    "));
    }
  }
  return out;
}

/** Critical-path view organized by Release/Milestone and canonical lifecycle phase (inception -> elaboration -> construction -> transition). Pure. */
export function criticalPath(phases: readonly PhaseState[]): string[] {
  const out: string[] = [];
  for (const p of phases) {
    const active = p.items.filter((i) => i.state !== "standing");
    out.push(`Release ${p.product} ${p.phase}. ${p.title}: ${p.state}`);
    const sorted = [...active].sort((a, b) => lifecycleRank(a.lifecycle_phase) - lifecycleRank(b.lifecycle_phase));
    for (const lp of LIFECYCLE_PHASES) {
      const inPhase = sorted.filter((i) => i.lifecycle_phase === lp);
      if (inPhase.length === 0) continue;
      const gate = LIFECYCLE_EXIT_GATES[lp];
      out.push(`  ${LIFECYCLE_PHASE_LABELS[lp]} [exit gate: ${gate.verificationLevel}]:`);
      for (const i of inPhase) {
        out.push(`    - ${i.id}: ${stateText(i)} [gate: ${i.verification_level ?? gate.verificationLevel}]${i.data.gate ? ` (until ${i.data.gate})` : ""}`);
      }
    }
    const untagged = sorted.filter((i) => i.lifecycle_phase === undefined);
    if (untagged.length > 0) {
      out.push("  Unassigned:");
      for (const i of untagged) {
        out.push(`    - ${i.id}: ${stateText(i)}${i.verification_level ? ` [gate: ${i.verification_level}]` : ""}${i.data.gate ? ` (until ${i.data.gate})` : ""}`);
      }
    }
  }
  return out;
}

// The program: reads at one commit through git, or from the working tree, at the edge of this module.

/** Where the records come from: a file's text, or none when it is missing, and a folder's file names. */
export interface Reader {
  readonly read: (path: string) => Effect.Effect<string | undefined, CannotRun | Refused, "kernel/Process">;
  readonly list: (dir: string) => Effect.Effect<readonly string[], CannotRun | Refused, "kernel/Process">;
}

const git = Effect.fn("roadmap-state.git")(function* (root: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "roadmap-state", command: "git", args, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});
const lines = (text: string): string[] => text.split("\n").filter(Boolean);
const json = (what: string, text: string) =>
  Effect.try({ try: () => JSON.parse(text) as unknown, catch: () => new Refused({ rule: "roadmap-state", message: `${what} is not valid JSON` }) });
const decode = <A>(schema: Schema.Codec<A, unknown>, what: string, text: string) =>
  json(what, text).pipe(
    Effect.flatMap((raw) => Schema.decodeUnknownEffect(schema)(raw)),
    Effect.mapError((e) => e._tag === "Refused" ? e : new Refused({ rule: "roadmap-state", message: `${what} does not decode: ${String(e)}` })),
  );

/** Reads files at one commit. A missing file is none; a ref git cannot read fails. */
export const gitReader = (root: string, ref: string): Reader => ({
  read: (path) => runProcess({ feature: "roadmap-state", command: "git", args: ["show", `${ref}:${path}`], cwd: root }).pipe(
    Effect.flatMap((r) => r.status === 0 ? Effect.succeed(r.stdout as string | undefined)
      : /does not exist|exists on disk, but not in/.test(r.stderr) ? Effect.succeed(undefined)
      : Effect.fail(new CannotRun({ message: `git show ${ref}:${path}: ${r.stderr.trim()}` })))),
  list: (dir) => git(root, ["ls-tree", "--name-only", ref, `${dir}/`]).pipe(Effect.map((t) => lines(t).map((p) => p.slice(dir.length + 1)))),
});

/** Reads files from the working tree. */
export const fsReader = (root: string): Reader => ({
  read: (path) => Files.use((fs) => fs.readText(join(root, path))).pipe(
    Effect.map((t) => t as string | undefined),
    Effect.catchTag("NotFound", () => Effect.succeed(undefined)),
    Effect.mapError((e) => new CannotRun({ message: `cannot read ${path}: ${e.message}` })),
    Effect.provide(NodeFs)),
  list: (dir) => Files.use((fs) => fs.list(join(root, dir))).pipe(
    Effect.catch(() => Effect.succeed([] as string[])), Effect.provide(NodeFs)),
});

/** How many files are read at once: each read of a commit starts a git process. */
const READS = { concurrency: 16 } as const;

/** Reads the plan and its items, or none when the ref has no plan. */
export const readRoadmap = Effect.fn("roadmap-state.readRoadmap")(function* (reader: Reader) {
  const planText = yield* reader.read(PLAN);
  if (planText === undefined) return undefined;
  const plan = yield* decode(Plan, PLAN, planText);
  const names = (yield* reader.list(ITEMS)).filter((n) => n.endsWith(".json")).sort();
  const items = yield* Effect.forEach(names, (name) => Effect.gen(function* () {
    const text = yield* reader.read(`${ITEMS}/${name}`);
    if (text === undefined) return [];
    const item = yield* decode(Item, `${ITEMS}/${name}`, text);
    if (`${item.id}.json` !== name) return yield* new Refused({ rule: "roadmap-state", message: `${ITEMS}/${name} holds item ${item.id}: the file is named for its id` });
    return [item];
  }), READS);
  return { plan, items: items.flat() } satisfies Roadmap;
});

const required = Effect.fn("roadmap-state.required")(function* (reader: Reader, what: string) {
  const r = yield* readRoadmap(reader);
  if (r === undefined) return yield* new CannotRun({ message: `${PLAN} is missing at ${what}` });
  const bad = problems(r);
  if (bad.length) return yield* new Refused({ rule: "roadmap-state", message: bad.join("; ") });
  return r;
});

/** The facts at one ref for everything a roadmap lists. */
export const readFacts = Effect.fn("roadmap-state.readFacts")(function* (root: string, ref: string, r: Roadmap) {
  const folders = lines(yield* git(root, ["ls-tree", "--name-only", ref, "docs/master/"])).map((p) => p.slice("docs/master/".length));
  // gap-table/ holds one shard per subject with no gap table yet; a ref from before the split holds gap-table.json.
  const shards = lines(yield* git(root, ["ls-tree", "-r", "--name-only", ref, listAt("packages/daedalus/src/checks/gap-table/")]).pipe(Effect.orElseSucceed(() => ""))).filter((f) => f.endsWith(".json"));
  const missing = new Set<string>();
  if (shards.length > 0) {
    const read = yield* Effect.forEach(shards, (f) => git(root, ["show", `${ref}:${f}`]).pipe(Effect.flatMap((text) => json(f, text))), READS);
    for (const shard of read) {
      const m = (shard as { missing?: unknown }).missing;
      if (typeof m === "string") missing.add(m);
    }
  } else {
    const gap = yield* git(root, ["show", `${ref}:${listAt("packages/daedalus/src/checks/gap-table.json")}`]).pipe(Effect.option);
    for (const m of gap._tag === "Some" ? ((yield* json("gap-table.json", gap.value)) as { missing?: string[] }).missing ?? [] : []) missing.add(m);
  }
  const ledger = lines(yield* git(root, ["ls-tree", "--name-only", ref, "docs/debt/not-built/"]));
  const views = new Map<string, ViewFacts>();
  const listed = [...new Set(r.items.flatMap((i) => [...list(i.views), ...list(i.designs)]))].flatMap((v) => { const folder = viewFolder(folders, v); return folder ? [{ v, folder }] : []; });
  const readmes = yield* Effect.forEach(listed, ({ v, folder }) => git(root, ["show", `${ref}:docs/master/${folder}/README.md`]).pipe(Effect.option, Effect.map((readme) => ({ v, folder, readme }))), READS);
  for (const { v, folder, readme } of readmes) {
    if (readme._tag === "None") continue;
    const open = ledger.filter((f) => f.includes(`--docs__master__${folder.replaceAll("/", "__")}__`)).length;
    views.set(v, factsOf(v, readme.value, missing, open));
  }
  const decisions = new Map<string, string>();
  const texts = yield* Effect.forEach([...new Set(r.items.flatMap((i) => list(i.decisions)))], (d) => git(root, ["show", `${ref}:docs/decisions/${d}.json`]).pipe(Effect.option, Effect.map((text) => ({ d, text }))), READS);
  for (const { d, text } of texts) {
    if (text._tag === "Some") decisions.set(d, String(((yield* json(`${d}.json`, text.value)) as { status?: unknown }).status ?? ""));
  }
  const records = yield* recordsAt(root, ref);
  return { views, decisions, builds: yield* buildIdsAt(root, ref), untested: untestedOf(records), uses: yield* usesOf(root, ref, records) } satisfies Facts;
});

/** One build record on a commit, with the fields read here. */
interface BuildFile { readonly id: string; readonly record: { readonly design?: string; readonly spec?: { readonly acceptance?: readonly unknown[] } } }

/** Every build record on a commit, from both build folders. */
const recordsAt = Effect.fn("roadmap-state.recordsAt")(function* (root: string, ref: string) {
  const paths: { id: string; path: string }[] = [];
  for (const dir of BUILD_DIRS) {
    for (const path of lines(yield* git(root, ["ls-tree", "--name-only", ref, `${dir}/`]))) {
      const id = buildIdOf(path);
      if (id !== undefined) paths.push({ id, path });
    }
  }
  return yield* Effect.forEach(paths, ({ id, path }) => git(root, ["show", `${ref}:${path}`]).pipe(
    Effect.flatMap((text) => json(path, text)),
    Effect.map((record) => ({ id, record: record as BuildFile["record"] })),
  ), READS);
});

/**
 * The builds on a commit whose record names a design, and whether every step of every recording beside that design went
 * as it should. A design with no recording beside it, or one with no step, reads false: nobody has shown it is used.
 */
export const usesAt = Effect.fn("roadmap-state.usesAt")(function* (root: string, ref: string) {
  return yield* usesOf(root, ref, yield* recordsAt(root, ref));
});

/** The builds with no acceptance test, from the records. Pure. */
const untestedOf = (records: readonly BuildFile[]): ReadonlySet<string> =>
  new Set(records.flatMap(({ id, record }) => (record.spec?.acceptance ?? []).length === 0 ? [id] : []));

/** The recorded uses of the builds in the records that name a design. */
const usesOf = Effect.fnUntraced(function* (root: string, ref: string, records: readonly BuildFile[]) {
  const designs = records.flatMap(({ id, record }) => record.design === undefined ? [] : [{ id, design: record.design }]);
  const uses = yield* Effect.forEach(designs, ({ id, design }) => Effect.gen(function* () {
    const beside = lines(yield* git(root, ["ls-tree", "--name-only", ref, `${dirname(design)}/`])).filter((p) => p.endsWith(".recording.json"));
    const played = yield* Effect.forEach(beside, (p) => git(root, ["show", `${ref}:${p}`]).pipe(Effect.flatMap((text) => decode(Recording, p, text))));
    return [id, played.length > 0 && played.every((r) => r.steps.length > 0 && r.steps.every((s) => s.missing.length === 0))] as const;
  }), READS);
  return new Map(uses);
});

/** The ids of every build record on a commit, from both build folders (D11, EE-361). A folder not on the commit holds none. */
export const buildIdsAt = Effect.fn("roadmap-state.buildIdsAt")(function* (root: string, ref: string) {
  const ids = new Set<string>();
  for (const dir of BUILD_DIRS) {
    for (const p of lines(yield* git(root, ["ls-tree", "--name-only", ref, `${dir}/`]))) {
      const id = buildIdOf(p);
      if (id !== undefined) ids.add(id);
    }
  }
  return ids;
});

/** The builds on a commit whose record has no spec or a spec with an empty acceptance list. */
export const untestedAt = Effect.fn("roadmap-state.untestedAt")(function* (root: string, ref: string) {
  return untestedOf(yield* recordsAt(root, ref));
});

/** Reads the plan at `planRef` and the records at `ref`, and derives every item's state. */
export const roadmapState = Effect.fn("roadmap-state")(function* (root: string, ref: string, planRef: string = ref) {
  const r = yield* required(gitReader(root, planRef), planRef);
  const rank = yield* readItemRank(root);
  return { roadmap: r, phases: derive(r, yield* readFacts(root, ref, r), rank), rank };
});

/**
 * Checks a change to the plan against its base: the head's problems and what the change breaks (EE-360). The base is the
 * commit where the head left it, so a build the base gained since then isn't read as one the change took away. The merge
 * queue runs this on the joined result, where that commit is the base itself.
 */
export const checkPlan = Effect.fn("roadmap-state.checkPlan")(function* (root: string, base: string, head: string) {
  const after = yield* readRoadmap(gitReader(root, head));
  if (after === undefined) return [`${PLAN} is missing at ${head}`];
  const bad = problems(after);
  if (bad.length) return bad;
  const left = (yield* git(root, ["merge-base", base, head])).trim();
  const before = yield* readRoadmap(gitReader(root, left)).pipe(Effect.catch(() => Effect.succeed(undefined)));
  // A record the change only moved between the two build folders is added at its new path, so the ids the base already
  // holds come off: a merged build is not asked for a roadmap item again (EE-361).
  const paths = lines(yield* git(root, ["diff", "--name-only", "--diff-filter=A", `${base}...${head}`, "--", ...BUILD_DIRS.map((d) => `${d}/`)]));
  return planChanges(before, after, addedBuilds(yield* buildIdsAt(root, base), paths));
});

if (import.meta.url === startedAs()) {
  const root = repository();
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const program = Effect.gen(function* () {
    if (args.includes("--init-roadmap")) {
      const productId = arg("--product");
      const productTitle = arg("--title");
      const agreedBy = arg("--agreed-by");
      if (!productId || !productTitle || !agreedBy) {
        return yield* new Refused({
          rule: "roadmap-state",
          message: "--init-roadmap requires --product <id>, --title <title>, and --agreed-by <id>",
        });
      }
      const targetRoot = arg("--root") ?? root;
      const releaseTitle = arg("--release-title");
      const result = yield* scaffoldRoadmap(targetRoot, {
        productId,
        productTitle,
        agreedBy,
        ...(releaseTitle !== undefined ? { releaseTitle } : {}),
      }).pipe(Effect.provide(NodeFs));
      if (result.wrote.length === 0) console.log("roadmap already initialized: 0 files written");
      else for (const f of result.wrote) console.log(`wrote ${f}`);
      return;
    }
    if (args.includes("--check-plan")) {
      const found = yield* checkPlan(root, arg("--base") ?? (yield* mainRef(root)), arg("--head") ?? "HEAD");
      for (const line of found.length ? found.map((f) => `FAIL  roadmap: ${f}`) : ["pass  roadmap: the plan change keeps every rule (EE-360)"]) console.log(line);
      if (found.length) process.exitCode = 1;
      return;
    }
    if (args.includes("--plan-chart")) {
      const r = yield* required(fsReader(root), "the working tree");
      const text = planChart(r, yield* readItemRank(root));
      if (!args.includes("--check")) { process.stdout.write(text); return; }
      console.log(`pass  docs/reference/ROADMAP.md renders from the plan (${r.items.length} items, ${text.length} bytes). Print it with: node packages/daedalus/scripts/roadmap-state.ts --plan-chart`);
      return;
    }
    if (args.includes("--requirements")) {
      if (args.includes("--ref")) return yield* new Refused({ rule: "roadmap-state", message: "--requirements reads the working folder, because a proof runs there: check out the commit instead of naming it with --ref" });
      const only = arg("--only");
      const all = args.includes("--all-passing");
      const reading = yield* requirements.readRequirements(root, { run: args.includes("--run"), allPassing: all, ...(only === undefined ? {} : { only }) });
      if (reading.requirements.length === 0) return yield* new Refused({ rule: "roadmap-state", message: `no requirement's id holds ${JSON.stringify(only)}` });
      if (args.includes("--json")) console.log(JSON.stringify(reading, null, 2));
      else {
        const { phases } = yield* roadmapState(root, "HEAD");
        const items = new Map(phases.flatMap((p) => p.items).flatMap((i) => Object.keys(i.views).map((v) => [v, `roadmap item ${i.id}: ${stateText(i)}`] as const)));
        for (const line of requirements.report(reading, items)) console.log(line);
      }
      const open = requirements.unmet(reading.requirements, all);
      if (reading.cannot > 0) console.error(`No proof was run: ${reading.cannot} requirements cannot pass whatever a run says. Leave --all-passing out to run every proof.`);
      for (const r of open) console.error(`FAIL  ${r.id} is ${r.state}: ${r.why}`);
      if (open.length > 0) process.exitCode = 1;
      return;
    }
    const ref = arg("--ref") ?? "HEAD";
    const { roadmap, phases, rank } = yield* roadmapState(root, ref, arg("--plan") ?? ref);
    if (args.includes("--mermaid")) {
      const from = arg("--since");
      if (from !== undefined) {
        const was = yield* readRoadmap(gitReader(root, from)).pipe(Effect.catch(() => Effect.succeed(undefined)));
        const changes = was === undefined ? [] : since(derive(was, yield* readFacts(root, from, was)), phases);
        console.log(`State changes since ${from}:`);
        for (const c of changes.length ? changes : ["none"]) console.log(`- ${c}`);
        console.log("");
      }
      console.log(["```mermaid", ...mermaid(roadmap, phases, rank), "```"].join("\n"));
      return;
    }
    if (args.includes("--json")) console.log(JSON.stringify(phases, null, 2));
    else if (args.includes("--critical-path")) for (const line of criticalPath(phases)) console.log(line);
    else for (const line of report(phases)) console.log(line);
    if (args.includes("--claims")) {
      console.log("Claims (refs/claims/* on GitHub)");
      for (const line of yield* claimReport([], nowIso() as Instant).pipe(Effect.provide(ClaimRefsGit(root)))) console.log(`  ${line}`);
    }
  });
  await runMain(program);
}
