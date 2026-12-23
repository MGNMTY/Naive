/**
 * Naive's kinds, the one list its door and its readers share (EE-300), and the rules they are held to in Naive's words.
 * The machine that runs them is `packages/kernel/src/machine/machine.ts`, which knows no product's kinds.
 */
import { describe, kindProblems as problemsIn, type DerivedKind, type KindId, type NodeKind, type RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import type { Word } from "../../../../kernel/src/vocabulary/word.ts";
import { Refused } from "../../core/effect/errors.ts";
import { WORDS } from "./naive-words.ts";

const REGISTRY = new Map<KindId, RegisteredKind>();
/** `describe`, and the kind in the one registry every reader shares. Registering an id twice is a mistake. */
export function register<S extends string, D, M extends Record<string, unknown>>(kind: NodeKind<S, D, M> | DerivedKind<S, D>): RegisteredKind {
  if (REGISTRY.has(kind.id)) throw new Refused({ rule: "kind-registered", message: `the kind ${kind.id} is registered already` });
  const out = describe(kind);
  REGISTRY.set(out.id, out);
  return out;
}
/** Every registered kind. `packages/naive/src/engine/kinds/index.ts` registers them. */
export const kinds = (): ReadonlyMap<KindId, RegisteredKind> => new Map(REGISTRY);

/** The machine's rules over Naive's kinds, in Naive's words unless another vocabulary is given. */
export const kindProblems = (all: ReadonlyMap<KindId, RegisteredKind>, words: readonly Word[] = WORDS): readonly string[] => problemsIn(all, words);
