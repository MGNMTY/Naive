// What a reader sees, each time it changes. They ask once. A change is a line somebody landed, in this process or
// another, or a time that came: a deadline, or the start or end of an edge. A change they may not see is no news.

import { isDeepStrictEqual } from "node:util";
import { Clock, Effect, Stream } from "effect";
import { Timeline } from "../ports/timeline.ts";
import type { Reader } from "../reads/index.ts";
import { lookUntil, type View } from "./look.ts";

/** The longest one timer waits. A platform's timer holds about 24 days, so a later deadline is waited for a day at a time. */
const LONGEST = 86_400_000;

/**
 * What `pick` takes from this reader's view: as it stands now, then each time it is another. It is pulled, so somebody
 * slow gets the newest and not each one between. To see every step of a node, read its `history`.
 */
export const watch = <A>(reader: Reader | null, pick: (view: View) => A) => {
  interface Had { readonly shown: A; readonly seq: number; readonly until: string | null }
  const take = Effect.map(lookUntil(reader), ({ view, until }): Had => ({ shown: pick(view), seq: view.seq, until }));
  const step = Effect.fnUntraced(function* (had: Had | null) {
    let now = had;
    do {
      if (now) {
        const { seq, until } = now, landed = (yield* Timeline).past(seq);
        yield* until === null ? landed : Effect.raceFirst(landed, Effect.sleep(Math.min(LONGEST, Math.max(0, Date.parse(until) - (yield* Clock.currentTimeMillis)))));
      }
      now = yield* take;
    } while (had && isDeepStrictEqual(now.shown, had.shown));
    return [now.shown, now] as const;
  });
  return Stream.unfold<Had | null, A, Effect.Error<typeof take>, Effect.Services<typeof take>>(null, step);
};
