// A build's rank and the turn order that follows from it (EE-742). The rank is worked out from the views a build
// realizes, on every read, and is never written on its record. Pure: the caller brings the rank of each view, which
// `rankViews` in ../../scripts/claims.ts works out from the views' declared uses.

/** The highest rank among the views a build realizes; zero when it realizes none, or none that anything depends on. Pure. */
export const rankOf = (realizes: readonly string[], rank: ReadonlyMap<string, number>): number =>
  Math.max(0, ...realizes.map((view) => rank.get(view) ?? 0));

/** The waiting builds in turn: highest rank first, and a tie to the lower pull request number. Each carries its rank. Pure. */
export const inTurn = <B extends { readonly pr: number; readonly realizes: readonly string[] }>(builds: readonly B[], rank: ReadonlyMap<string, number>): (B & { readonly rank: number })[] =>
  builds.map((b) => ({ ...b, rank: rankOf(b.realizes, rank) })).sort((a, b) => b.rank - a.rank || a.pr - b.pr);
