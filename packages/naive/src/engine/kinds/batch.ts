// A batch of decisions as a node kind of the venture graph (the APQC fold design, sections 2.4 and 6.3; the decision
// queue design, section 4). A batch is the decisions a person answers in one sitting of about ten minutes. Like the
// route it has no acts: nobody opens or closes a batch. Its state is derived on every read from the decisions it
// groups, and it is stored nowhere, so a batch that is done is a fact about the answers and not a status field.
//
// - done: it holds a decision, and every decision in it is decided, withdrawn or deferred. A deferred decision is one
//   the person set aside at a session's end, so the batch no longer waits on it.
// - locked: a decision in a batch before it is not settled, or none of its own decisions is open yet, because the
//   workflow that asks them has not reached them.
// - ready: every batch before it is done and a decision in it is open.
//
// Its edges: `contains` to the decision nodes in it, and `requires` to every decision of the batches before it. The
// design draws `requires` to the batches before it, which says the same thing, because a batch is done exactly when
// its decisions are; but the derived pass resolves one kind from the strata before it (`graphStates` in
// platform/graph/propagate.ts), so one batch cannot read another batch, and it reads their decisions instead.
//
// A batch is keyed `batch/<initiative>/<n>`, numbered from 1 in dependency order. The initiative kind is not built
// yet, so until it is a caller keys every batch of a venture by the venture's id, as one initiative.
//
// The regroup rule. After a session the plan can change, so the batches are cut again. `regroupProblems` is the rule
// the TLC-checked model holds (docs/design/models/apqc-fold/BatchSession.tla, invariants OrderHolds and
// DoneNeverChanges): a decision never sits in an earlier batch than one it depends on, a decision already settled
// keeps its batch, and nothing unsettled is put into a batch that is done. TLC found the third half: freezing only
// the settled decisions still let a regroup put an unanswered decision into a done batch. Its bug path,
// BatchSessionRegroupAll.cfg, is a test in batch-test.ts.
//
// Not built: the batch builder that cuts the plan by estimated effort (decision queue design, section 4), the
// producer that emits a venture's batch edges from it, and the queue views that read the batches, so `batchEdges`
// and `regroupProblems` have no caller outside their test yet.

import type { DerivedKind, EdgeKind, Effective, KindId, NodeId, RegisteredKind } from "../../platform/graph/machine.ts";
import { describe, nodeId } from "../../platform/graph/machine.ts";
import type { Edge } from "../../platform/graph/propagate.ts";

export const STATUSES = ["locked", "ready", "done"] as const;
export type BatchState = typeof STATUSES[number];

/** Why a batch is in its state: its decisions a person can answer now, and the decisions before it still waited on. */
export interface BatchData {
  readonly open: readonly NodeId[];
  readonly waiting: readonly NodeId[];
}

/** The decision statuses a batch no longer waits on. */
const SETTLED: readonly string[] = ["decided", "withdrawn", "deferred"];
const settledNode = (d: Effective): boolean => SETTLED.includes(d.own.s);

/** The rule, pure: done beats locked beats ready, so a batch whose answers are all in stays done. */
export function batchState(depends: (edge: EdgeKind) => readonly Effective[]): { readonly s: BatchState; readonly data: BatchData } {
  const members = depends("contains");
  const waiting = depends("requires").filter((d) => !settledNode(d)).map((d) => d.id);
  const open = members.filter((d) => d.own.s === "open").map((d) => d.id);
  const s: BatchState = members.length > 0 && members.every(settledNode) ? "done"
    : waiting.length > 0 || open.length === 0 ? "locked"
    : "ready";
  return { s, data: { open, waiting } };
}

export const batch: DerivedKind<BatchState, BatchData> = {
  id: "batch" as KindId,
  source: "edges",
  states: { locked: { stage: "open" }, ready: { stage: "open" }, done: { stage: "done" } },
  reads: ["contains", "requires"],
  after: [],
  derive: (depends) => batchState(depends),
};

/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [describe(batch)];

/** Which batch each decision sits in, by the decision's id, numbered from 1 in dependency order. */
export type Grouping = Readonly<Record<string, number>>;

/** A batch's node id. The initiative is the venture's id until the initiative kind lands. */
export const batchId = (initiative: string, n: number): NodeId => nodeId(batch.id, `${initiative}/${n}`);
const decisionNode = (id: string): NodeId => nodeId("decision" as KindId, id);

/** The edges one grouping gives the graph: each batch contains its decisions and requires every decision before it. */
export function batchEdges(initiative: string, grouping: Grouping): readonly Edge[] {
  const edge = (kind: EdgeKind, n: number, d: string): Edge =>
    ({ kind, dependent: batchId(initiative, n), on: decisionNode(d), pin: null, valid: null, source: { from: "workflow", at: "batch grouping" } });
  const ids = Object.keys(grouping).sort();
  const batches = [...new Set(ids.map((d) => grouping[d]!))].sort((a, b) => a - b);
  return batches.flatMap((n) => [
    ...ids.filter((d) => grouping[d] === n).map((d) => edge("contains", n, d)),
    ...ids.filter((d) => grouping[d]! < n).map((d) => edge("requires", n, d)),
  ]);
}

/** The batches of a grouping that are done: they hold a decision and every one of them is settled. */
export function doneBatches(grouping: Grouping, settled: (decision: string) => boolean): ReadonlySet<number> {
  const all = new Map<number, string[]>();
  for (const [d, n] of Object.entries(grouping)) all.set(n, [...(all.get(n) ?? []), d]);
  return new Set([...all].filter(([, ds]) => ds.every(settled)).map(([n]) => n));
}

/**
 * Every way a proposed regroup breaks the rule, as sentences, empty when it holds. `before` is the grouping the
 * person answered in, `after` the one proposed, `settled` says which decisions a person has settled, and `dependsOn`
 * names the decisions each one depends on.
 */
export function regroupProblems(
  before: Grouping, after: Grouping, settled: (decision: string) => boolean,
  dependsOn: (decision: string) => readonly string[],
): readonly string[] {
  const out: string[] = [];
  for (const [d, n] of Object.entries(after)) if (!Number.isInteger(n) || n < 1) out.push(`${d}: a batch is numbered from 1, not ${n}`);
  for (const [d, n] of Object.entries(after)) {
    for (const e of dependsOn(d)) {
      const m = after[e];
      if (m !== undefined && m > n) out.push(`${d}: it sits in batch ${n}, before batch ${m}, which holds ${e}, a decision it depends on`);
    }
  }
  for (const [d, n] of Object.entries(before)) {
    if (settled(d) && after[d] !== n) out.push(`${d}: a person settled it in batch ${n}, so it stays there`);
  }
  const done = doneBatches(before, settled);
  for (const [d, n] of Object.entries(after)) {
    if (!settled(d) && done.has(n)) out.push(`${d}: it is not settled and batch ${n} is done, so it goes to a later batch`);
  }
  return out;
}
