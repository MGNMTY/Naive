// What may take a claim's or a plan's place (EE-220, EE-221): another of its kind that a person registered, that names
// it in `supersedes`, and that was not itself replaced or withdrawn. So two of them never replace each other. Pure.

import { guard, type Guard } from "../../../../kernel/src/machine/kind-aspects.ts";
import { parseNodeId } from "../../../../kernel/src/machine/machine.ts";

interface Names { readonly id?: string; readonly supersedes?: string; readonly superseded_by?: string }

/** The guard on `supersede`: what `superseded_by` names is a node of this kind in one of `standing`'s states, and says it replaces this one. */
export const replaced = <S extends string, D>(kind: string, standing: readonly NoInfer<S>[]): Guard<S, D> => guard({ kinds: [kind] }, ({ state, nodes }) => {
  const { id, superseded_by: by } = state.data as Names;
  if (!by) return "it is superseded by nothing: name what replaces it in superseded_by";
  const next = nodes(kind).find((n) => parseNodeId(n.id)?.key === by);
  if (!next || !(standing as readonly string[]).includes(next.own.s)) return `${by} does not stand in its place: ${next ? `it is ${next.own.s}` : "nobody wrote it"}, and what replaces this is one a person registered`;
  return (next.own.data as Names).supersedes === id ? null : `${by} does not say it supersedes ${id}, so nothing says why`;
});
