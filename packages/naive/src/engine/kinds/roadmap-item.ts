// A roadmap item as a node kind (D12, EE-360): one item of the plan from today to the end state, such as "the 13-section
// view check". Like the build it has no events and no person acts on it. Its state is the first gate it fails, derived
// on every read from what it depends on, and never stored: docs/master/daedalus/models/roadmap/ found that a stored state misses
// a change to what it waits on, and docs/master/daedalus/models/roadmap-plan/ checks the guards on changing the plan itself.
//
// What it depends on, as nodes on two edges (a node belongs to the gate its id prefix names, as in the build kind):
//   follows   roadmap-item/<id>    the items it comes after
//   requires  standing/<id>        it is the standing item (maintenance), which never ends
//             person/<name>        a named person it waits on, done once a person's message answers
//             milestone/<id>       it is a milestone: it lists nothing and is done when what it follows is
//             view/<id>            a view it finishes; the view's own state is the level it has reached (VIEW_LEVELS)
//             design/<id>          a view it needs on main and verified
//             decision/<id>        a decision it needs in force
//             build/<id>           a build record (D11) it needs merged on main
//             acceptance/<person>  an output that is not code (an audit's verdicts) a person accepts, done once a person's
//                                  message answers; unlike person/ it is something to show, not a precondition
//             used/<build>         the recorded use of a merged build that names a design, done once every step went as it should
//
// The gates, in order:
//   standing                                                                     reads as standing, never done
//   follows   every item it comes after is done                                  fails as waiting
//   person    every person it waits on has answered                              fails as waiting-on-person
//   listed    it lists a view, design, decision, build or acceptance, or is a milestone   fails as unplanned
//   designed  every design is verified, and every view is past undesigned       fails as undesigned
//   decided   every decision is in force                                         fails as undecided
//   gap table every view has its gap table                                       fails as gapped
//   built     every build is merged, one of them has acceptance tests, and        fails as building
//             every view reads Implemented: yes
//   finished  every view's not-built lines are closed and its stage done, and   fails as built
//             every output it names is accepted, and the recorded use of every build it lists goes as it should
// packages/daedalus/scripts/roadmap-state.ts reads the records and asks this rule for each item.

import type { DerivedKind, EdgeKind, Effective, KindId, NodeId, RegisteredKind } from "../../../../statechart/src/machine.ts";
import { describe } from "../../../../statechart/src/machine.ts";
import type {} from "../../platform/graph/naive-words.ts";

/** Earliest first, as a phase rolls up; standing is last and never counts toward a phase. */
export const STATUSES = ["waiting", "waiting-on-person", "unplanned", "undesigned", "undecided", "gapped", "building", "built", "done", "standing"] as const;
export type RoadmapState = typeof STATUSES[number];

/** How far a covered view has come: its own state on the `requires` edge, lowest first. */
export const VIEW_LEVELS = ["undesigned", "gapped", "building", "built", "done"] as const;
export type ViewLevel = typeof VIEW_LEVELS[number];

/** Why an item is in its state: the gate it fails and the nodes that fail it. Both empty when it is done. */
export interface RoadmapData {
  readonly gate: string | null;
  readonly failing: readonly NodeId[];
}

const GATE: Record<RoadmapState, string | null> = {
  waiting: "every item it comes after is done",
  "waiting-on-person": "every person it waits on has answered",
  unplanned: "it lists a view, design, decision, build or acceptance, or is a milestone",
  undesigned: "every design and covered view is on main and verified",
  undecided: "every decision it needs is in force",
  gapped: "every covered view has its gap table",
  building: "every build it lists is merged, one of them has acceptance tests, and every covered view reads Implemented: yes",
  built: "every covered view's not-built lines are closed and its stage is implemented and verified, every output it names is accepted, and the recorded use of every build it lists goes as it should",
  done: null,
  standing: "it is the standing item, which never ends",
};

const level = (e: Effective): ViewLevel => (VIEW_LEVELS as readonly string[]).includes(e.own.s) ? e.own.s as ViewLevel : "undesigned";

/** The kinds of node a roadmap item lists of its own; an item that lists none, and is no milestone, is unplanned. */
const LISTS = ["milestone/", "view/", "design/", "decision/", "build/", "acceptance/"] as const;

/** The rule, pure: the first unmet gate, or done. */
export function roadmapItemState(depends: (edge: EdgeKind) => readonly Effective[]): { readonly s: RoadmapState; readonly data: RoadmapData } {
  const requires = depends("requires");
  const of = (prefix: string) => requires.filter((d) => d.id.startsWith(prefix));
  const open = (prefix: string) => of(prefix).filter((d) => d.stage !== "done").map((d) => d.id);
  const views = of("view/");
  const at = (l: ViewLevel) => views.filter((v) => level(v) === l).map((v) => v.id);
  const gates: readonly (readonly [RoadmapState, readonly NodeId[]])[] = [
    ["standing", of("standing/").map((d) => d.id)],
    ["waiting", depends("naive:follows").filter((d) => d.stage !== "done").map((d) => d.id)],
    ["waiting-on-person", open("person/")],
  ];
  for (const [s, failing] of gates) if (failing.length > 0) return { s, data: { gate: GATE[s], failing } };
  if (!LISTS.some((p) => of(p).length > 0)) return { s: "unplanned", data: { gate: GATE.unplanned, failing: [] } };
  const rest: readonly (readonly [RoadmapState, readonly NodeId[]])[] = [
    ["undesigned", [...open("design/"), ...at("undesigned")]],
    ["undecided", open("decision/")],
    ["gapped", at("gapped")],
    ["building", [...open("build/"), ...open("tested/"), ...at("building")]],
    ["built", [...at("built"), ...open("acceptance/"), ...open("used/")]],
  ];
  for (const [s, failing] of rest) if (failing.length > 0) return { s, data: { gate: GATE[s], failing } };
  return { s: "done", data: { gate: null, failing: [] } };
}

/** A phase, or the whole roadmap: done when every item is done, otherwise the earliest state among its items. The standing item never counts. */
export function rollup(states: readonly RoadmapState[]): RoadmapState {
  let i = STATUSES.indexOf("done");
  for (const s of states) if (s !== "standing") i = Math.min(i, STATUSES.indexOf(s));
  return STATUSES[i]!;
}

export const roadmapItem: DerivedKind<RoadmapState, RoadmapData> = {
  id: "roadmap-item" as KindId,
  source: "edges",
  states: {
    waiting: { stage: "proposed" }, "waiting-on-person": { stage: "proposed" }, unplanned: { stage: "proposed" },
    undesigned: { stage: "proposed" }, undecided: { stage: "proposed" }, gapped: { stage: "open" },
    building: { stage: "open" }, built: { stage: "open" }, done: { stage: "done" }, standing: { stage: "open" },
  },
  reads: ["naive:follows", "requires"],
  after: [],
  derive: (depends) => roadmapItemState(depends),
};

/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [describe(roadmapItem)];
