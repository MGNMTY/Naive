// How often a sign-in code may be asked for. Three wrong tries end a code (settings.ts), so without a limit on codes a
// patient guesser would only ask for another one. The counts are in the accounts database, because Cloudflare's rate
// limiter counts per location and per 10 or 60 seconds only (developers.cloudflare.com/workers/runtime-apis/bindings/
// rate-limit, read 2026-12-23). That limiter is used for the one thing that must never be stored: the network address.
import { Clock, Context, Data, Effect, Layer } from "effect";

/** The numbers, in one place. Proposed, and not yet agreed: the design left them open (accounts-and-businesses.md, gap 8). */
export const CODES_AN_HOUR = 5;
export const CODES_A_DAY = 20;
/** Codes the whole platform mails in a day, so a flood costs a known sum. */
export const MAILS_A_DAY = 2000;

export class LimitReached extends Data.TaggedError("LimitReached")<{ readonly message: string }> {}
export class LimitsUnavailable extends Data.TaggedError("LimitsUnavailable")<{ readonly cause: unknown }> {}

export type LimitsShape = {
  /** Counts one code for this hashed address, and refuses it when a limit is reached. */
  readonly code: (handle: string) => Effect.Effect<void, LimitReached | LimitsUnavailable>;
};
export class Limits extends Context.Service<Limits, LimitsShape>()("hosted/Limits") {}

/** The part of D1 the platform's own statements use. */
export type Statement = { readonly bind: (...values: readonly (string | number)[]) => Statement; readonly first: <T>() => Promise<T | null>; readonly run: () => Promise<unknown> };
export type Database = { readonly prepare: (sql: string) => Statement };

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Counts in the accounts database. One statement adds and reads, so two requests at once cannot both be the last. */
export const LimitsInDatabase = (db: Database): Layer.Layer<Limits> => {
  const add = (who: string, millis: number, now: number) => {
    const until = (Math.floor(now / millis) + 1) * millis;
    return Effect.tryPromise({
      try: () => db.prepare(`insert into "codeCount" ("who", "until", "count") values (?, ?, 1) on conflict ("who", "until") do update set "count" = "count" + 1 returning "count"`).bind(`${who}/${millis === HOUR ? "hour" : "day"}`, until).first<{ count: number }>(),
      catch: (cause) => new LimitsUnavailable({ cause }),
    }).pipe(Effect.map((row) => row?.count ?? Number.POSITIVE_INFINITY));
  };
  return Layer.succeed(Limits, {
    code: Effect.fn("hosted/Limits.code")(function* (handle: string) {
      const now = yield* Clock.currentTimeMillis;
      yield* Effect.tryPromise({ try: () => db.prepare(`delete from "codeCount" where "until" <= ?`).bind(now).run(), catch: (cause) => new LimitsUnavailable({ cause }) });
      if ((yield* add(handle, HOUR, now)) > CODES_AN_HOUR) return yield* new LimitReached({ message: `Naive sends at most ${CODES_AN_HOUR} codes an hour to one address. Try again in an hour, or use the last code you were sent.` });
      if ((yield* add(handle, DAY, now)) > CODES_A_DAY) return yield* new LimitReached({ message: `Naive sends at most ${CODES_A_DAY} codes a day to one address. Try again tomorrow.` });
      if ((yield* add("everyone", DAY, now)) > MAILS_A_DAY) return yield* new LimitReached({ message: "Naive has sent all the codes it sends in one day. Try again tomorrow." });
    }),
  });
};
