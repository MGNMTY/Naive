// How often a sign-in code may be asked for. The platform may send about a thousand mails a day in all (read from the account
// on 2026-12-23), and whoever uses them up shuts everybody else out. So four things hold together, and
// docs/master/D13-hosted-platform/models/mail-day/MailDay.tla checks them:
//
//   one address     five an hour and twenty a day. Three wrong tries end a code (settings.ts), so without this a patient
//                   guesser would only ask for another one
//   one place       ten an hour and twenty a day, and forty a day for the wide network around it (place.ts)
//   new addresses   an address with no account draws on a share that opens hour by hour, so a flood costs part of an hour's
//                   share and never the day's. At most half of what is open goes to a place or an address that asked already
//                   today, so a network that comes for the first time goes ahead
//   accounts        the rest of the day's mail is kept for people who have an account. What is said tells nobody which
//                   addresses those are: see `opens`
//
// One statement looks at every count and adds to all of them or to none, so what is refused is not counted and two requests
// at once cannot both be the last. The counts are in the accounts database, because Cloudflare's rate limiter counts per
// location and per 10 or 60 seconds only (developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit, read 2026-12-23).
//
// What it does not stop: somebody who rents hundreds of networks can take the share of new addresses, hour after hour. Then
// new founders are told when to come back, and people with an account are not touched. A puzzle or Cloudflare Turnstile on the
// first request would make that cost more (not built).
import { Clock, Context, Data, Effect, Layer } from "effect";
import type { Place } from "./place.ts";
import type { Database } from "./rows.ts";

export const CODES_AN_HOUR = 5;
export const CODES_A_DAY = 20;
export const NEAR_AN_HOUR = 10;
export const NEAR_A_DAY = 20;
export const WIDE_A_DAY = 40;
/** Codes the whole platform mails in a day. The account's own limit is 1,000. */
export const MAILS_A_DAY = 900;
/** What addresses without an account can have in the first hour of a day (UTC), and how much more opens each hour. */
export const NEW_AT_FIRST = 100;
export const NEW_EACH_HOUR = 20;
/** So this much is left for people with an account, whatever everybody else does. */
export const ACCOUNTS_KEPT_FOR = MAILS_A_DAY - NEW_AT_FIRST - 23 * NEW_EACH_HOUR;

export class LimitReached extends Data.TaggedError("LimitReached")<{ readonly message: string }> {}
export class LimitsUnavailable extends Data.TaggedError("LimitsUnavailable")<{ readonly cause: unknown }> {}

/** What to do about one code. `opens` is there when the share of new addresses is spent, and then the same is said to
 *  everybody: a code goes out if the address has an account, and if not, more open at that moment. */
export type Counted = { readonly mail: boolean; readonly opens?: number };
export type LimitsShape = {
  /** Counts one code for this hashed address, or refuses it. `has` is whether the address has an account with a passkey. */
  readonly code: (handle: string, has: boolean, place: Place) => Effect.Effect<Counted, LimitReached | LimitsUnavailable>;
};
export class Limits extends Context.Service<Limits, LimitsShape>()("hosted/Limits") {}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const endOf = (now: number, span: number): number => (Math.floor(now / span) + 1) * span;

/** One count: whose, until when, how many at most. It counts only when one of `after` has counted something already. */
type Count = { readonly who: string; readonly until: number; readonly most: number; readonly after?: readonly string[]; readonly message: string };
const asked = (counts: readonly Count[]): string => JSON.stringify(counts.map(({ who, until, most, after }) => ({ who, until, most, after: after ?? null })));
/** The counts asked for that apply now, with where each stands. */
const STAND = `with "asked" as (select value ->> 'who' as "who", value ->> 'until' as "until", value ->> 'most' as "most", value -> 'after' as "after" from json_each(?)),
  "stand" as (select a."who", a."until", a."most", coalesce((select "count" from "codeCount" c where c."who" = a."who" and c."until" = a."until"), 0) as "count" from "asked" a
    where a."after" = 'null' or exists (select 1 from "codeCount" p where p."who" in (select value from json_each(a."after"))))`;
const FULL = `${STAND} select "who" from "stand" where "count" >= "most" limit 1`;
const TAKE = `${STAND} insert into "codeCount" ("who", "until", "count") select "who", "until", 1 from "stand" where not exists (select 1 from "stand" where "count" >= "most")
  on conflict ("who", "until") do update set "count" = "count" + 1 returning "who"`;

export const LimitsInDatabase = (db: Database): Layer.Layer<Limits> => {
  const first = (sql: string, ...values: readonly (string | number)[]) => Effect.tryPromise({ try: () => db.prepare(sql).bind(...values).first<{ who: string }>(), catch: (cause) => new LimitsUnavailable({ cause }) });
  /** The first of these counts that is full, or null. */
  const full = (counts: readonly Count[]) => first(FULL, asked(counts)).pipe(Effect.map((row) => (row === null ? null : counts.find((c) => c.who === row.who) ?? counts[0]!)));
  /** Adds one to every count that applies, or to none. */
  const take = (counts: readonly Count[]) => first(TAKE, asked(counts)).pipe(Effect.map((row) => row !== null));
  const refusedBy = (count: Count | null) => new LimitReached({ message: count?.message ?? "Naive could not count this just now. Try again in a minute." });

  return Layer.succeed(Limits, {
    code: Effect.fn("hosted/Limits.code")(function* (handle: string, has: boolean, { near, wide }: Place) {
      const now = yield* Clock.currentTimeMillis, hour = endOf(now, HOUR), day = endOf(now, DAY), opened = NEW_AT_FIRST + NEW_EACH_HOUR * Math.floor((now % DAY) / HOUR);
      // Its windows are over, so what these counted is gone: a place's name with it.
      yield* first(`delete from "codeCount" where "until" <= ?`, now);
      const crowded = "A lot of codes were asked for from your network. Try again in an hour, or from another network.";
      const own: readonly Count[] = [
        { who: `${handle}/hour`, until: hour, most: CODES_AN_HOUR, message: `Naive sends at most ${CODES_AN_HOUR} codes an hour to one address. Try again in an hour, or use the last code you were sent.` },
        { who: `${handle}/day`, until: day, most: CODES_A_DAY, message: `Naive sends at most ${CODES_A_DAY} codes a day to one address. Try again tomorrow.` },
        { who: `${near}/hour`, until: hour, most: NEAR_AN_HOUR, message: crowded },
        { who: `${near}/day`, until: day, most: NEAR_A_DAY, message: crowded },
        { who: `${wide}/day`, until: day, most: WIDE_A_DAY, message: crowded },
      ];
      const everyone: Count = { who: "everyone", until: day, most: MAILS_A_DAY, message: "Naive has sent all the codes it sends in one day. Try again tomorrow." };
      const share: readonly Count[] = [
        { who: "new", until: day, most: opened, message: "" },
        { who: "new-again", until: day, most: Math.floor(opened / 2), after: [`${near}/day`, `${handle}/day`], message: "" },
      ];
      const spent = yield* full(share), opens = spent === null ? {} : { opens: hour };
      if (yield* take([...own, everyone, ...(has ? [] : share)])) return { mail: true, ...opens };
      const why = yield* full([...own, everyone]);
      if (why !== null) return yield* refusedBy(why);
      // Only the share of new addresses is spent. It is counted as asked for all the same, or whoever asks again and again
      // would learn from "five an hour" which address has an account.
      if (!(yield* take(own))) return yield* refusedBy(yield* full(own));
      return { mail: false, opens: hour };
    }),
  });
};
