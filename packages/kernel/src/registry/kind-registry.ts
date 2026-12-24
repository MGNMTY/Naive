/**
 * The kinds one executable model runs, and the words they are written in (EE-497, EE-498). A registry belongs to an
 * executable model and is built from the products it enables, so two models in one process never share a kind, and a
 * kind that gives no value to one of its eight aspects, breaks a rule of the machine or uses a word of a product the
 * model does not enable is refused when the registry is built, before any event reaches the door.
 *
 *   const registry = KindRegistry.layer([NAIVE, DAEDALUS]);     // Layer<KindRegistry, KindsRefused | VocabularyClash | UnknownWord>
 *   const { kinds } = yield* KindRegistry;                      // in the door, a read or a check
 *   kinds.get(id)?.machine                                      // the version of the kind's table a line records
 */
import { Context, Data, Effect, Layer } from "effect";
import { skippedAspects } from "../machine/kind-aspects.ts";
import { edgesOf, relation, same, unproduced, type OwnStates, type Unproduced } from "../graph/index.ts";
import { erasure } from "../reads/erasure.ts";
import { RunKind } from "../runs/run-kind.ts";
import { describe, kindProblems, type Actor, type DerivedKind, type Effective, type KindId, type NodeKind, type RegisteredKind } from "../machine/machine.ts";
import type { Edge } from "../machine/propagate.ts";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";
import { merge, type ProductWords, type UnknownWord, type Vocabulary, type VocabularyClash } from "../vocabulary/vocabulary.ts";

/** Any kind the machine runs, with its types erased. */
export type AnyKind = NodeKind<string, unknown, Record<string, unknown>> | DerivedKind<string, unknown>;
/** What one product gives an executable model that enables it: its words and its kinds. */
export interface Product extends ProductWords { readonly kinds: readonly AnyKind[]; readonly holds?: Holds }
/**
 * Whether a person gave this actor a class of decision to make alone, read off the model's own nodes at the head the
 * door judges at. It is asked of a person too, before they erase somebody else (`ERASES_OTHERS`). Where such rights are
 * kept is the product's: no kernel kind holds one.
 */
export type Holds = (right: string, actor: Actor, nodes: (kind: string) => readonly Effective[]) => boolean;

export interface Registry {
  readonly vocabulary: Vocabulary;
  readonly kinds: ReadonlyMap<KindId, RegisteredKind>;
  /** The edges the nodes' own states give, by these kinds' producers and the active relations (EE-501). */
  readonly edgesOf: (own: OwnStates) => readonly Edge[];
  /** Whether any product of this model says the actor holds the right. With none that says, every such move waits for a person. */
  readonly holds: Holds;
  /** Each node that names another in its data while its kind has no producer, so the graph does not show it. */
  readonly unproduced: (own: OwnStates) => readonly Unproduced[];
}

/** The kernel's own kinds, which every executable model has: a relation between two nodes of any product, two nodes that are one thing, a run of a program, and the erasure of a person. */
const KERNEL_KINDS: readonly RegisteredKind[] = [describe(relation), describe(same), describe(RunKind), describe(erasure)];

/** The kinds do not make a registry: every rule they break, each naming its kind. */
export class KindsRefused extends Data.TaggedError("KindsRefused")<{ readonly problems: readonly string[]; readonly message: string }> {
  constructor(fields: { readonly problems: readonly string[] }) { super({ ...fields, message: fields.problems.join("; ") }); }
}

/** One executable model's registry, from the products it enables. Pure but for how it fails. */
export const registryOf = Effect.fnUntraced(function* (products: readonly Product[]): Effect.fn.Return<Registry, KindsRefused | VocabularyClash | UnknownWord> {
  const vocabulary = yield* merge(KERNEL_WORDS, products);
  const kinds = new Map<KindId, RegisteredKind>(KERNEL_KINDS.map((k) => [k.id, k]));
  const twice: string[] = [], skipped: string[] = [];
  for (const { product, kinds: own } of products) {
    for (const kind of own) {
      const skips = skippedAspects(kind);
      // A kind that skips one cannot be described, so nothing below may read it.
      if (skips.length) skipped.push(...skips.map((why) => `${product}: ${why}`));
      else if (kinds.has(kind.id)) twice.push(`${product} brings the kind ${kind.id}, which is registered already`);
      else kinds.set(kind.id, describe(kind));
    }
  }
  const problems = [...skipped, ...twice, ...kindProblems(kinds, vocabulary.words)];
  return problems.length ? yield* new KindsRefused({ problems }) : {
    vocabulary, kinds, edgesOf: edgesOf(kinds), unproduced: unproduced(kinds),
    // A node of a kind that may be joined gives nobody a right, so a join moves none.
    holds: (right, actor, nodes) => products.some((p) => p.holds?.(right, actor, (kind) => (kinds.get(kind as KindId)?.joinable ? [] : nodes(kind))) === true),
  };
});

export class KindRegistry extends Context.Service<KindRegistry, Registry>()("kernel/KindRegistry") {
  /** The registry of the executable model that enables these products. A host's entry point provides it. */
  static readonly layer = (products: readonly Product[]): Layer.Layer<KindRegistry, KindsRefused | VocabularyClash | UnknownWord> =>
    Layer.effect(KindRegistry, registryOf(products));
}
