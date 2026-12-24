// What a reader sees, each time it changes. They ask once. A change is a line somebody landed, in this process or
// another, or a time that came: a deadline, or the start or end of an edge. A change they may not see is no news.

import { isDeepStrictEqual } from "node:util";
import { Clock, Effect, Stream } from "effect";
import type { Instant } from "../machine/machine.ts";
import { Timeline } from "../ports/timeline.ts";
import type { Reader } from "../reads/index.ts";
import { lookUntil, type View } from "./look.ts";

/** The longest one timer waits. A platform's timer holds about 24 days, so a later deadline is waited for a day at a time. */
const LONGEST = 86_400_000;

/** What somebody watching last had. It is plain data when what `pick` gives is, so a host may keep it as text and sleep. */
export interface Watched<A> {
  readonly shown: A;
  /** The last line they are up to. Any line past it is a reason to look again. */
  readonly seq: number;
  /** When to look again though no line lands, or null. For the host and shown to no reader, because it may be a hidden node's deadline. */
  readonly until: Instant | null;
}
/**
 * One step of watching: looks once, and says whether what `pick` takes from this reader's view is another than what they
 * had, which is null the first time. It holds nothing open, so a host that is billed while it is awake takes a step when
 * a line lands and when `until` comes, and sleeps between.
 */
export const watchStep = Effect.fnUntraced(function* <A>(reader: Reader | null, pick: (view: View) => A, had: Watched<A> | null) {
  const { view, until } = yield* lookUntil(reader), shown = pick(view);
  return { changed: had === null || !isDeepStrictEqual(shown, had.shown), had: { shown, seq: view.seq, until } satisfies Watched<A> };
});

/**
 * The same as a stream, for a host that stays awake: what `pick` gives now, then each time it is another. It is pulled,
 * so somebody slow gets the newest and not each one between. To see every step of a node, read its `history`.
 */
export const watch = <A>(reader: Reader | null, pick: (view: View) => A) => {
  const step = Effect.fnUntraced(function* (from: Watched<A> | null) {
    let had = from;
    for (;;) {
      if (had) {
        const { seq, until } = had, landed = (yield* Timeline).past(seq);
        yield* until === null ? landed : Effect.raceFirst(landed, Effect.sleep(Math.min(LONGEST, Math.max(0, Date.parse(until) - (yield* Clock.currentTimeMillis)))));
      }
      const now = yield* watchStep(reader, pick, had);
      had = now.had;
      if (now.changed) return [had.shown, had] as const;
    }
  });
  return Stream.unfold<Watched<A> | null, A, Effect.Error<ReturnType<typeof step>>, Effect.Services<ReturnType<typeof step>>>(null, step);
};
