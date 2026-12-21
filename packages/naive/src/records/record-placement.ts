// Where a record type belongs (T8, the theorems view): its owner is the lowest common ancestor of the elements that
// write it, raised to the process group. Pure, and the mirror of packages/naive/lean/Naive/Placement.lean, whose
// theorems hold for it: packages/naive/src/checks/record-placement-cases.ts writes cases that run both, and
// `lake build` fails when they differ.
//
// An element is named by its path from the root: [venture, function, process group, process, ...]. An ancestor is a
// path prefix. Reads never count, and a type nothing writes has no owner.

/** An element's path from the root. The first entry is always `VENTURE`. */
export type Path = readonly string[];

/** The root of every path: the business, level 0. */
export const VENTURE = "venture";

/** The level an owner is raised to: [venture, function, process group]. */
export const OWNER_DEPTH = 3;

/** The longest common prefix of two paths. Lean: `lcp2`. */
export const lcp2 = (a: Path, b: Path): Path => {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n += 1;
  return a.slice(0, n);
};

/** The lowest common ancestor of the writers, or null when nothing writes. Lean: `owner`. */
export const owner = (writers: readonly Path[]): Path | null => {
  const [first, ...rest] = writers;
  return first === undefined ? null : rest.reduce(lcp2, first);
};

/** The owner raised to the process group. Lean: `lifted`. */
export const lifted = (writers: readonly Path[]): Path | null => {
  const o = owner(writers);
  return o === null ? null : o.slice(0, OWNER_DEPTH);
};

/** True when `a` is `b` or an ancestor of it. Lean: `Pre`. */
export const isPrefix = (a: Path, b: Path): boolean => a.length <= b.length && a.every((x, i) => x === b[i]);

/** An element's path, from each element's parent. An element the tree does not hold is a path of the venture and itself. */
export const pathOf = (element: string, parentOf: ReadonlyMap<string, string | null>): Path => {
  const up: string[] = [];
  for (let e: string | null | undefined = element; e != null && !up.includes(e); e = parentOf.get(e)) up.push(e);
  return [VENTURE, ...up.reverse()];
};

/**
 * What the known writers say about a declared owner.
 * - no-writer: nothing is declared to write the type, so its owner is not proved.
 * - proved: the computed owner is the declared one, as far down as the declaration goes below the venture.
 * - unproved: the declared owner is above the computed one. Adding writers only moves an owner up
 *   (`owner_monotone`), so the declaration may hold once every writer is declared, and cannot be refuted now.
 * - contradicted: the declared owner is not the computed one or an ancestor of it. No writer added later can make
 *   it true.
 */
export type Verdict = "no-writer" | "proved" | "unproved" | "contradicted";

export interface Placement {
  readonly type: string;
  readonly declared: Path;
  /** The lifted owner the writers give, or null with no writer. */
  readonly computed: Path | null;
  readonly writers: readonly string[];
  readonly verdict: Verdict;
}

/** The verdict for one declared owner against the lifted owner of its known writers. */
export const verdictOf = (declared: Path, computed: Path | null): Verdict => {
  if (computed === null) return "no-writer";
  if (!isPrefix(declared, computed)) return "contradicted";
  // The data model declares the venture or a function, never a process group, so a declared function is compared at
  // function depth and anything deeper in the computed owner is detail the declaration does not hold.
  const compared = computed.slice(0, Math.max(declared.length, 2));
  return compared.length === declared.length ? "proved" : "unproved";
};
