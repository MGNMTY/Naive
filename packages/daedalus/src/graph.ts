// The architecture graph (EE-354, EE-188, D14): an Effect Graph of the repository on the machine's node ids. Its nodes
// are the views on main (`daedalus:view/<id>`) and the modules (`daedalus:module/<path>`), each with its derived state.
// Its edges, as C2.8 section 10.1 names them:
//
//   contains  view -> module    a view contains the modules that realize it
//   realizes  module -> view    a module realizes the views its manifest names
//
// A manifest naming a view that is not on main gets no edge: that module is an orphan. Pure.

import { Graph } from "effect";
import type { NodeId } from "../../naive/src/platform/graph/machine.ts";
import type { ModuleState } from "./kinds.ts";
import type { Placement } from "./placement.ts";

export type ArchNode =
  | { readonly kind: "daedalus:view"; readonly id: NodeId; readonly view: string }
  | { readonly kind: "daedalus:module"; readonly id: NodeId; readonly path: string; readonly state: ModuleState };
export interface ArchEdge { readonly kind: "contains" | "realizes" }

/** `daedalus:view/<id>`. */
export const viewNode = (id: string): NodeId => `daedalus:view/${id}` as NodeId;
/** `daedalus:module/<path>`. */
export const moduleNode = (path: string): NodeId => `daedalus:module/${path}` as NodeId;

/** The graph of the views on main and the placed modules. Pure and deterministic: the same input in any order gives the same graph. */
export function architectureGraph(views: ReadonlySet<string>, placements: readonly Placement[]): Graph.DirectedGraph<ArchNode, ArchEdge> {
  void views; void placements; void Graph;
  throw new Error("not built");
}
