/**
 * The words the machine is typed in (EE-498): the kernel's own, and those each product in the program declares. A
 * product adds an entry to `WordTypes` by declaration merging, so its kinds are checked against its words and the
 * kernel names no product. Which products one executable model enables is decided when its kinds are read together:
 * `kindProblems` takes that model's words.
 *
 *   declare module "../../../../kernel/src/machine/words.ts" {
 *     interface WordTypes { naive: { cause: NaiveCause; edge: NaiveEdge; system: NaiveSystem } }
 *   }
 */
import type { KernelCause, KernelEdge, KernelSystem } from "../vocabulary/kernel-words.ts";

/** One entry per owner of words, under its prefix: the kernel's here, and each product's added where it declares them. */
export interface WordTypes { readonly kernel: { readonly cause: KernelCause; readonly edge: KernelEdge; readonly system: KernelSystem } }
type Of<G extends "cause" | "edge" | "system"> = WordTypes[keyof WordTypes][G];

/** The reasons a node is not sound, named once for every kind. */
export type CauseKind = Of<"cause">;
/** What a dependent depends on another node by. */
export type EdgeKind = Of<"edge">;
/** The systems that fire events of their own. No system is a person, and none holds a grant. */
export type SystemId = Of<"system">;
