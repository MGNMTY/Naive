// Who gave each reason on a decision (EE-031, EE-683), pure. Naive writes it on every reason and takes nobody's word
// for it. The engine's own doors for decisions, the router and the keeper on Postgres all name givers through here.

import type { DecisionRecordReason } from "./types/records.d.ts";

type Giver = NonNullable<DecisionRecordReason["given_by"]>;
/** The lists of reasons a decision holds: its own, the ones frozen into its approval and the ones of its earlier versions. */
type Holds = { reasons?: unknown, provenance?: unknown, versions?: unknown };
const listOf = (x: unknown): DecisionRecordReason[] => Array.isArray(x) ? x : [];
const frozenOf = (d: Holds): unknown => (d.provenance as Holds | undefined)?.reasons;

/** Reasons with who gave each: whoever is on record for the same claim, else the writer. What a reason itself says of
 *  who gave it is dropped, and so is a name for a claim that is on record with nobody's. Pure. */
export const givenBy = <R extends { claim: string }>(reasons: readonly R[], known: ReadonlyMap<string, Giver | undefined>, writer: Giver): R[] =>
  reasons.map((r) => { const { given_by: _said, ...rest } = r as R & { given_by?: unknown }, who = known.has(r.claim) ? known.get(r.claim) : writer; return { ...rest, ...(who ? { given_by: who } : {}) } as unknown as R; });

/** Who the records say gave each claim. The first record that holds a claim answers for it, its current reasons before its frozen and earlier ones. Pure. */
export function giversOn(records: readonly Holds[]): Map<string, Giver | undefined> {
  const known = new Map<string, Giver | undefined>();
  for (const d of records) for (const reasons of [d.reasons, frozenOf(d), ...(Array.isArray(d.versions) ? d.versions : []).map(frozenOf)]) {
    for (const r of listOf(reasons)) if (!known.has(r.claim)) known.set(r.claim, r.given_by);
  }
  return known;
}

/** A whole decision as someone writes it, with who gave every reason it holds, by the records it was made from. An
 *  earlier version answers for itself, so a claim a person took over since stays the agent's in it. Pure. */
export function namedGivers<D extends Holds>(next: D, from: readonly Holds[], writer: Giver): D {
  const numbered = (d: Holds, v: Holds): Holds[] => (Array.isArray(d.versions) ? d.versions : []).filter((x: { version?: unknown }) => x.version === (v as { version?: unknown }).version);
  const named = (d: Holds, known = giversOn(from)): Holds => ({ ...d,
    ...(Array.isArray(d.reasons) ? { reasons: givenBy(listOf(d.reasons), known, writer) } : {}),
    ...(Array.isArray(frozenOf(d)) ? { provenance: { ...(d.provenance as object), reasons: givenBy(listOf(frozenOf(d)), known, writer) } } : {}) });
  return { ...named(next), ...(Array.isArray(next.versions) ? { versions: next.versions.map((v: Holds) => named(v, giversOn([...from.flatMap((d) => numbered(d, v)), ...from]))) } : {}) } as D;
}
