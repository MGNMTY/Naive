// The timeline of one Durable Object, asleep and awake: a box's (box.ts) and the platform's own (platform.ts). An object wakes
// by taking its shipped lines back, and until it did it serves nobody.
import { Context, Effect, Layer, Scope, Semaphore } from "effect";
import { Cipher } from "../../../../kernel/src/ports/cipher.ts";
import { Outside, within } from "../../../../kernel/src/ports/outside.ts";
import { SqlStore } from "../../../../kernel/src/ports/sql.ts";
import { shippingHost, TimelineHost } from "../../../../kernel/src/ports/timeline-shipping.ts";
import { sqlTimeline } from "../../../../kernel/src/ports/timeline-sql.ts";
import { StoreFailed, Timeline } from "../../../../kernel/src/ports/timeline.ts";

export interface LifeSettings {
  /** The object's name: a box's id, or the platform's. */
  readonly box: string;
  /** Lines that may wait to be shipped before the object takes no new act. */
  readonly unshipped: number;
  /** How long R2 and the key store have to answer one call. */
  readonly answerMillis: number;
  /** How soon the object is woken when there is work nobody waits for, and when that work failed. */
  readonly soonMillis: number;
  readonly againMillis: number;
  /** Wakes this object in so many milliseconds, or sooner when it was to be woken sooner, though this process ends now. */
  readonly wakeIn: (millis: number) => Effect.Effect<void, StoreFailed>;
}
/** What an object that is awake runs on. */
export type Awake = "kernel/TimelineHost" | "kernel/Timeline" | "kernel/SqlStore" | "kernel/Outside" | "kernel/Cipher";

/** One object's life, with what is built once each time it wakes. */
export const lifeOf = Effect.fnUntraced(function* <A, E>(settings: LifeSettings, onWaking: Effect.Effect<A, E, Awake>) {
  const store = yield* SqlStore, outside = yield* Outside, cipher = yield* Cipher, scope = yield* Effect.scope;
  const build = Effect.gen(function* () {
    const host = shippingHost({ unshipped: settings.unshipped, answerMillis: settings.answerMillis, later: settings.wakeIn(settings.soonMillis) });
    const base = Context.make(SqlStore, store).pipe(Context.add(Outside, outside), Context.add(Cipher, cipher));
    const awake = Context.merge(base, yield* Layer.build(Layer.provideMerge(host, sqlTimeline())).pipe(Effect.provide(base), Scope.provide(scope)));
    const over = Effect.provide(awake);
    return { host: Context.get(awake, TimelineHost), timeline: Context.get(awake, Timeline), over, made: yield* over(onWaking) };
  });
  const waking = Semaphore.makeUnsafe(1);
  let life: Effect.Success<typeof build> | null = null;
  return {
    asleep: Effect.sync(() => life === null),
    /** The object awake. A waking that fails leaves nothing behind, and the next request tries again. */
    wake: Effect.suspend(() => (life ? Effect.succeed(life) : Effect.tap(build, (built) => Effect.sync(() => { life = built; })))).pipe(waking.withPermit),
    /** Whether it has any line, here or outside. It is asked before anything is stored, so a name nobody used leaves nothing. */
    begun: Effect.gen(function* () {
      if (life) return true;
      const here = yield* store.transact((run) => run("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'line'").length > 0 && run("SELECT 1 FROM line LIMIT 1").length > 0).pipe(Effect.mapError((cause) => new StoreFailed({ op: "look for lines", cause })));
      return here || (yield* within(settings.answerMillis)("outside list", outside.list("lines", ""))).length > 0;
    }),
  };
});
