// The architecture graph's four node kinds (EE-354, C2.8 section 10.1, D14): module, view, check and standard. All
// four are derived on every read and never stored, so nothing can go stale. Each state is a pure rule over typed facts,
// and each kind's `derive` reads those facts off the edges the machine hands it. The Lean mirror of the four rules is
// packages/naive/lean/Naive/ArchGraph.lean.
//
//   moduleState(facts)    absent, declared, scaffolded, built, misplaced or orphan (docs/master/daedalus/models/arch-graph)
//   viewState(facts)      undesigned, designed, verified, built or done
//   checkState(facts)     written, registered, required or failing
//   standardState(facts)  recorded, checked or unchecked
//
// The edges each kind reads:
//   module    realizes  the views its manifest names, as `daedalus:view/<id>` nodes; a view gone is stage absent or gone
//             contains  its folders, as `folder/<path>` nodes whose own state is `here` (inside its zone's folder) or
//                       `away`, and whose data says whether it holds code
//   view, check, standard
//             cites     the one record node the kind is about, whose data holds the facts read from that record

import type { DaedalusEdge } from "./words.ts";
import { none } from "../../kernel/src/machine/kind-aspects.ts";
import type { DerivedKind, EdgeKind as NaiveEdgeKind, Effective, KindId } from "../../kernel/src/machine/machine.ts";
import { qualify } from "../../naive/src/platform/extensions/extension.ts";

export const EXTENSION = "daedalus";
/** The prefixes of the nodes a module's edges bring: the views it realizes and its folders. */
export const VIEW = `${EXTENSION}:view/`;
export const FOLDER = "folder/";
const isFolderData = (u: unknown): u is { readonly code: boolean } => typeof u === "object" && u !== null && typeof (u as { code?: unknown }).code === "boolean";

/** The edges a kind of Daedalus may read. */
export type EdgeKind = NaiveEdgeKind | DaedalusEdge;
/** The edge a module reads its views over (EE-354). */
export const REALIZES = "daedalus:realizes" satisfies DaedalusEdge;

export const MODULE_STATES = ["absent", "declared", "scaffolded", "built", "misplaced", "orphan"] as const;
export type ModuleState = typeof MODULE_STATES[number];
/** What a module's state is derived from, as in the TLA+ model: a live view declares it, its folders, and its code. */
export interface ModuleFacts {
  /** A view on main that the module's manifest names. */
  readonly declared: boolean;
  /** A folder of the module inside its zone's folder. */
  readonly here: boolean;
  /** A folder of the module outside its zone's folder. */
  readonly away: boolean;
  /** The folder holds code: a file besides its README and manifest. */
  readonly code: boolean;
}

export const VIEW_STATES = ["undesigned", "designed", "verified", "built", "done"] as const;
export type ViewState = typeof VIEW_STATES[number];
/** What a view's state is derived from: its folder on main and its status header. */
export interface ViewFacts {
  readonly onMain: boolean;
  /** The Fold pass row says a person verified it. */
  readonly verified: boolean;
  /** The Implemented row: no, partly or yes. */
  readonly implemented: "no" | "partly" | "yes";
  /** Its not-built lines still open. */
  readonly openNotBuilt: number;
}

export const CHECK_STATES = ["written", "registered", "required", "failing"] as const;
export type CheckState = typeof CHECK_STATES[number];
/** What a check's state is derived from: the test steps, the required checks and its last run. */
export interface CheckFacts {
  /** A step of the test runner runs it. */
  readonly registered: boolean;
  /** A required status check on main runs it. */
  readonly required: boolean;
  /** Its last run on main: passed, failed, or never run. */
  readonly lastRun: "pass" | "fail" | null;
}

export const STANDARD_STATES = ["recorded", "checked", "unchecked"] as const;
export type StandardState = typeof STANDARD_STATES[number];
/** What a standard's state is derived from: its catalog record. */
export interface StandardFacts {
  readonly adopted: boolean;
  /** The date a person last read the standard against how it is used, or null. */
  readonly checked: string | null;
}

/** The module rule, pure, mirroring `State` of docs/master/daedalus/models/arch-graph/ArchGraph.tla. */
export function moduleState(f: ModuleFacts): ModuleState {
  if (!f.declared) return f.here || f.away ? "orphan" : "absent";
  if (f.away) return "misplaced";
  if (!f.here) return "declared";
  return f.code ? "built" : "scaffolded";
}

/** The view rule, pure. */
export function viewState(f: ViewFacts): ViewState {
  if (!f.onMain) return "undesigned";
  if (!f.verified) return "designed";
  if (f.implemented !== "yes") return "verified";
  return f.openNotBuilt > 0 ? "built" : "done";
}

/** The check rule, pure. */
export function checkState(f: CheckFacts): CheckState {
  if (f.lastRun === "fail") return "failing";
  if (f.required) return "required";
  return f.registered ? "registered" : "written";
}

/** The standard rule, pure. */
export function standardState(f: StandardFacts): StandardState {
  if (!f.adopted) return "recorded";
  return f.checked === null ? "unchecked" : "checked";
}

/** The facts a module's edges carry, read back for the rule. Pure. */
export function moduleFacts(depends: (edge: EdgeKind) => readonly Effective[]): ModuleFacts {
  const folders = depends("contains").filter((d) => d.id.startsWith(FOLDER));
  return {
    declared: depends(REALIZES).some((v) => v.id.startsWith(VIEW) && v.stage !== "absent" && v.stage !== "gone"),
    here: folders.some((d) => d.own.s === "here"),
    away: folders.some((d) => d.own.s === "away"),
    code: folders.some((d) => isFolderData(d.own.data) && d.own.data.code),
  };
}

/** The facts the one cited record node carries, or `none` (nothing known) when it cites no record or more than one. Pure. */
export function recordFacts<F>(depends: (edge: EdgeKind) => readonly Effective[], none: F): F {
  const cited = depends("naive:cites");
  return cited.length === 1 ? (cited[0]!.own.data as F) : none;
}

const NO_VIEW: ViewFacts = { onMain: false, verified: false, implemented: "no", openNotBuilt: 0 };
const NO_CHECK: CheckFacts = { registered: false, required: false, lastRun: null };
const NO_STANDARD: StandardFacts = { adopted: false, checked: null };

const kindId = (name: string): KindId => qualify(EXTENSION, name) as KindId;

export const module: DerivedKind<ModuleState, ModuleFacts, EdgeKind> = {
  id: kindId("module"),
  source: "edges",
  visibility: none("undecided"),
  states: {
    absent: { stage: "absent" }, declared: { stage: "proposed" }, scaffolded: { stage: "open" }, built: { stage: "done" },
    misplaced: { stage: "open" }, orphan: { stage: "open" },
  },
  reads: [REALIZES, "contains"],
  after: [kindId("view")],
  derive: (depends) => { const f = moduleFacts(depends); return { s: moduleState(f), data: f }; },
};

export const view: DerivedKind<ViewState, ViewFacts, EdgeKind> = {
  id: kindId("view"),
  source: "edges",
  visibility: none("undecided"),
  // A view that exists is never stage absent: the realizes edge reads absent or gone as a deleted view (step 6b).
  states: { undesigned: { stage: "proposed" }, designed: { stage: "proposed" }, verified: { stage: "open" }, built: { stage: "open" }, done: { stage: "done" } },
  reads: ["naive:cites"],
  after: [],
  derive: (depends) => { const f = recordFacts(depends, NO_VIEW); return { s: viewState(f), data: f }; },
};

export const check: DerivedKind<CheckState, CheckFacts, EdgeKind> = {
  id: kindId("check"),
  source: "edges",
  visibility: none("undecided"),
  states: { written: { stage: "proposed" }, registered: { stage: "open" }, required: { stage: "done" }, failing: { stage: "open" } },
  reads: ["naive:cites"],
  after: [],
  derive: (depends) => { const f = recordFacts(depends, NO_CHECK); return { s: checkState(f), data: f }; },
};

export const standard: DerivedKind<StandardState, StandardFacts, EdgeKind> = {
  id: kindId("standard"),
  source: "edges",
  visibility: none("undecided"),
  states: { recorded: { stage: "proposed" }, checked: { stage: "done" }, unchecked: { stage: "open" } },
  reads: ["naive:cites"],
  after: [],
  derive: (depends) => { const f = recordFacts(depends, NO_STANDARD); return { s: standardState(f), data: f }; },
};

/** The four kinds, in the order the machine derives them. */
export const KINDS = [view, check, standard, module] as const;
