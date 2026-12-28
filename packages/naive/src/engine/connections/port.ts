// The connection port: the one way a step reaches an outside tool
// (docs/master/C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md, EE-553).
//
//   const port = yield* Connections;
//   const { connection, link } = yield* port.askToSignIn(who, terms);   // a link for this person, good for half an hour
//   yield* port.signedIn(who, connection);                              // "connected", or "waiting", or "expired"
//   yield* port.read(who, connection, job, input);
//   yield* port.change(who, connection, job, { key, input, covers });   // at most once in the tool for one key
//
// Which connection may do what, whether a person said yes, and how a change stands are kept in Postgres and decided there
// (../../store/postgres/connections.sql). The port asks, calls the vendor through `Outside` (./nango.ts), and writes how it
// ended. A change with no answer is unclear. It is looked up in the tool once it can no longer land, and is never made
// again to be safe.
//
// Not built: the bridge for incoming events, and the look on a schedule for the ones Naive was not told about.

import { Context, Data, DateTime, Effect, Layer, Option, type Redacted, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { CannotRun, isNaiveError, type NaiveError, Refused } from "../../core/effect/errors.ts";
import { asKind } from "../../core/effect/tracer.ts";
import { canon, Records, type Session, type Value } from "../../store/postgres/records.ts";
import type { ConnectionStatus } from "../kinds/connection.ts";

/** One thing a step may ask of a service, by its own name. `tool` is what the service's catalog calls it, and `gives` what the tool is sent. */
export type ReadJob<I, O> = { readonly id: string; readonly service: string; readonly tool: string; readonly gives: (_input: I) => unknown; readonly output: Schema.Codec<O, unknown> };
/** A job that changes something there. */
export type ChangeJob<I, O, Kept> = ReadJob<I, O> & {
  /** What the business keeps of the answer: the tool's ids, never words or an address. */
  readonly kept: Schema.Codec<Kept, unknown>;
  readonly keep: (_out: O) => Kept;
  /** Looks for what an unanswered call made. `read` reaches the same connection. */
  readonly look: (_input: I, _at: DateTime.Utc, _read: ReadOver) => Effect.Effect<Looked<Kept>, ConnectionError>;
};
export type ReadOver = <I, O>(_job: ReadJob<I, O>, _input: I) => Effect.Effect<O, ConnectionError>;
export type Looked<Kept> = { readonly there: Kept } | "not-there" | "cannot-tell";

/** The sign-in is refused at the service, or gone. The connection is failing until the person signs in again. */
export class SignInRefused extends Data.TaggedError("SignInRefused")<{ readonly service: string; readonly message: string }> {}
/** The tool said no and did nothing. `missing` is true when what was asked about is not there. */
export class TurnedDown extends Data.TaggedError("TurnedDown")<{ readonly service: string; readonly message: string; readonly missing?: boolean }> {}
/** The service, or Naive's way to it, is not taking calls now. Nothing was done. `wait` is in milliseconds, when it was said. */
export class NotTaken extends Data.TaggedError("NotTaken")<{ readonly service: string; readonly message: string; readonly wait: number | null }> {}
/** No answer. A change may have been made. */
export class NoAnswer extends Data.TaggedError("NoAnswer")<{ readonly service: string; readonly message: string }> {}
/** A change that may have been made. It is looked up after `until`, by asking for the same change again, or by a person when the tool cannot say. */
export class Unclear extends Data.TaggedError("Unclear")<{ readonly service: string; readonly call: string; readonly until: string; readonly person: boolean; readonly message: string }> {}

export type OutsideError = SignInRefused | TurnedDown | NotTaken | NoAnswer;
export type ConnectionError = NaiveError | OutsideError | Unclear;

/** Where a person signs in. The address holds a secret of its own, so it is given to that person and kept nowhere. */
export type SignInLink = { readonly url: Redacted.Redacted; readonly until: DateTime.Utc };

/** The vendor that holds the sign-ins and calls the tools. Only its adapter knows it. */
export class Outside extends Context.Service<Outside, {
  /** A link that signs one person in. `ref` is all the vendor is told of who that is. `outside` names a sign-in to renew. */
  readonly link: (_to: { readonly service: string; readonly ref: string; readonly outside: string | null }) => Effect.Effect<SignInLink, OutsideError>;
  /** The sign-in made under `ref`, and whether the service still takes it. */
  readonly find: (_to: { readonly service: string; readonly ref: string }) => Effect.Effect<{ readonly outside: string; readonly works: boolean } | null, OutsideError>;
  /** Deletes a sign-in. One that is gone already counts as deleted. */
  readonly forget: (_to: { readonly service: string; readonly outside: string }) => Effect.Effect<void, OutsideError>;
  /** Calls one tool. `key` is there for a change: the vendor drops a repeat of it for a day. */
  readonly call: (_to: { readonly service: string; readonly outside: string; readonly tool: string; readonly input: unknown; readonly key?: string }) => Effect.Effect<unknown, OutsideError>;
}>()("naive/connections/Outside") {
  /** How long an answer is waited for. */
  static readonly PATIENCE = "60 seconds";
  /** How long a call may still land after it left: the vendor works on one for two minutes at most, and a minute for the road. */
  static readonly LANDS_WITHIN = "3 minutes";
}

/** A service as a business connects it: the words of its connection record, and the job that says whose account it is. */
export type Service = { readonly id: string; readonly terms: Value; readonly whose: Effect.Effect<string, ConnectionError, ReaderOf> };
/** Reads over a sign-in that is not connected yet, to see whose account it is. */
export class ReaderOf extends Context.Service<ReaderOf, ReadOver>()("naive/connections/ReaderOf") {}

export type Asked = { readonly connection: string; readonly status: ConnectionStatus; readonly link: SignInLink };
/** What became of a sign-in. `waiting` is not a no: a service does not say when a person turns it down, so the link runs out. */
export type SignedIn = { readonly is: "connected"; readonly account: string } | { readonly is: "waiting" | "expired" };
export type Change<I> = {
  /** Names this one change for good. The same key never makes a second one. */
  readonly key: string;
  readonly input: I;
  /** The hash of exactly what a person sees and says yes to, for a change that needs their yes. Worked out only when nothing was sent yet. */
  readonly covers?: Effect.Effect<string, ConnectionError>;
};

/** A change that left. `state` is `done`, or one whose answer nobody knows yet. */
export type Begun = { readonly call: string; readonly key: string; readonly connection: string; readonly job: string; readonly state: "calling" | "unclear" | "done"; readonly at: string };
type Stands = { readonly call: string; readonly connection: string; readonly job: string; readonly state: "calling" | "unclear" | "done" | "failed"; readonly over: boolean; readonly at: string; readonly lands_by: string; readonly outcome: unknown; readonly why: string | null; readonly again: boolean; readonly same: boolean; readonly outside: string | null };

export class Connections extends Context.Service<Connections, {
  readonly askToSignIn: (_who: Session, _service: Service) => Effect.Effect<Asked, ConnectionError>;
  readonly signedIn: (_who: Session, _service: Service, _connection: string) => Effect.Effect<SignedIn, ConnectionError>;
  /** Ends a connection here first, and then at the vendor. One the vendor would not delete now is left for `tidy`. */
  readonly end: (_who: Session, _connection: string) => Effect.Effect<void, ConnectionError>;
  /** Deletes at the vendor every sign-in whose connection was ended. Gives how many are still there. */
  readonly tidy: (_who: Session) => Effect.Effect<number, ConnectionError>;
  readonly read: <I, O>(_who: Session, _connection: string, _job: ReadJob<I, O>, _input: I) => Effect.Effect<O, ConnectionError>;
  /** A person's yes to one change as they saw it. */
  readonly permit: (_who: Session, _connection: string, _job: { readonly id: string }, _yes: { readonly key: string; readonly covers: string }) => Effect.Effect<void, ConnectionError>;
  /** Whether this person's newest yes to a change is a yes to exactly `covers`, or null when they said none. */
  readonly agreed: (_who: Session, _connection: string, _job: { readonly id: string }, _yes: { readonly key: string; readonly covers: string }) => Effect.Effect<boolean | null, ConnectionError>;
  /** Every change of these jobs this person made or may have made, the oldest first. One that failed is left out. */
  readonly begun: (_who: Session, _jobs: readonly { readonly id: string }[]) => Effect.Effect<readonly Begun[], ConnectionError>;
  readonly change: <I, O, K>(_who: Session, _connection: string, _job: ChangeJob<I, O, K>, _change: Change<I>) => Effect.Effect<K, ConnectionError>;
  /** What a change came to that was made already. */
  readonly made: <I, O, K>(_who: Session, _connection: string, _job: ChangeJob<I, O, K>, _key: string) => Effect.Effect<K, ConnectionError>;
  /** What became of a change, without making it: nothing when it was never tried or did not happen, and `Unclear` while nobody knows. */
  readonly became: <I, O, K>(_who: Session, _connection: string, _job: ChangeJob<I, O, K>, _change: Pick<Change<I>, "key" | "input">) => Effect.Effect<Option.Option<K>, ConnectionError>;
  /** What a person saw in the tool, when it could not be asked. */
  readonly looked: (_who: Session, _call: string, _there: boolean) => Effect.Effect<void, ConnectionError>;
}>()("naive/connections/Connections") {}

const told = (e: unknown): NaiveError => isNaiveError(e) ? e : new CannotRun({ message: `the business's connections cannot be reached: ${e instanceof Error ? e.message : String(e)}`, cause: e });
const unreadable = (service: string) => new NoAnswer({ service, message: `${service} answered in a form Naive cannot read` });
/** How often a second asker looks whether the first one's call has ended. */
const LOOK = "300 millis";

export const ConnectionsLive = Layer.effect(Connections, Effect.gen(function* () {
  const records = yield* Records, sql = yield* SqlClient.SqlClient, outside = yield* Outside;
  /** One call of a function of the tables, as this person. */
  const ask = <A = unknown>(who: Session, q: Effect.Effect<readonly { readonly it: A }[], unknown>): Effect.Effect<A, NaiveError> =>
    records.as(who, q).pipe(Effect.map((rows) => rows[0]?.it as A), Effect.mapError(told));

  /** One read of a tool, over a sign-in whose use was allowed already. */
  const readOver = (to: string): ReadOver => Effect.fnUntraced(function* (job, input) {
    const got = yield* outside.call({ service: job.service, outside: to, tool: job.tool, input: job.gives(input) });
    return yield* Schema.decodeUnknownEffect(job.output)(got).pipe(Effect.mapError(() => unreadable(job.service)));
  });
  /** Writes down that the service refuses this sign-in, whenever a call shows it. */
  const noticing = (who: Session, connection: string) => <A, E>(work: Effect.Effect<A, E>): Effect.Effect<A, E | NaiveError> =>
    Effect.tapError(work, (e) => e instanceof SignInRefused ? ask(who, sql`select connect_failed(${connection}, ${e.message}) as it`) : Effect.void);

  const askToSignIn = Effect.fn("naive.connection.ask")(function* (who: Session, service: Service) {
    const a = yield* ask<{ connection: string; ref: string; outside: string | null; status: ConnectionStatus }>(who, sql`select connect_ask(${service.id}, ${JSON.stringify(service.terms)}::text::json) as it`);
    const link = yield* outside.link({ service: service.id, ref: a.ref, outside: a.outside });
    yield* ask(who, sql`select connect_link(${a.connection}, ${DateTime.toDate(link.until)}) as it`);
    return { connection: a.connection, status: a.status, link } satisfies Asked;
  });

  const signedIn = Effect.fn("naive.connection.signed-in")(function* (who: Session, service: Service, connection: string) {
    const mine = yield* ask<{ ref: string; over: boolean; ended: boolean } | null>(who, sql`select sign_in_asked(${connection}) as it`);
    if (!mine) return yield* new Refused({ rule: "no-connection", message: `${who.person} has no connection ${connection}` });
    if (mine.ended) return yield* new Refused({ rule: "connection-ended", message: `connection ${connection} was ended. Connect again to make a new one.` });
    const found = yield* outside.find({ service: service.id, ref: mine.ref });
    if (!found?.works) return { is: mine.over ? "expired" : "waiting" } as const;
    const account = yield* service.whose.pipe(Effect.provideService(ReaderOf, readOver(found.outside)));
    yield* ask(who, sql`select connect_done(${connection}, ${found.outside}, ${account}) as it`);
    return { is: "connected", account } as const;
  });

  const tidy = Effect.fn("naive.connection.tidy")(function* (who: Session) {
    const left = yield* records.as(who, sql<{ connection: string; service: string; outside: string }>`select * from connect_left()`).pipe(Effect.mapError(told));
    const gone = yield* Effect.forEach(left, (l) => outside.forget(l).pipe(
      Effect.andThen(ask(who, sql`select connect_forgot(${l.connection}) as it`)), Effect.as(true), Effect.catch(() => Effect.succeed(false))), { concurrency: 4 });
    return gone.filter((g) => !g).length;
  });
  const end = Effect.fn("naive.connection.end")(function* (who: Session, connection: string) {
    yield* ask(who, sql`select connect_end(${connection}) as it`);
    yield* tidy(who);
  });

  const span = (job: { readonly id: string; readonly service: string }, change: boolean) => ({ attributes: { ...asKind("tool"), "connection.service": job.service, "connection.job": job.id, "connection.change": change } });
  /** Says on the span how a call ended, in one word. */
  const ending = <A, R>(work: Effect.Effect<A, ConnectionError, R>) => work.pipe(
    Effect.tap(() => Effect.annotateCurrentSpan({ "connection.ended": "done" })),
    Effect.tapError((e) => Effect.annotateCurrentSpan({ "connection.ended": e instanceof Refused ? `refused ${e.rule}` : e._tag })));

  const read = <I, O>(who: Session, connection: string, job: ReadJob<I, O>, input: I) => ending(Effect.gen(function* () {
    const to = yield* ask<string>(who, sql`select read_begin(${connection}, ${job.id}) as it`);
    return yield* readOver(to)(job, input).pipe(noticing(who, connection));
  })).pipe(Effect.withSpan("naive.connection.call", span(job, false)));

  const stands = (who: Session, key: string, asks: string) => ask<Stands | null>(who, sql`select call_stands(${key}, ${asks}) as it`);
  const settle = (who: Session, call: string, state: "unclear" | "done" | "failed", o: { readonly outcome?: unknown; readonly why?: string; readonly again?: boolean } = {}) =>
    ask(who, sql`select call_end(${call}::uuid, ${state}, ${o.outcome === undefined ? null : JSON.stringify(o.outcome)}::text::jsonb, ${o.why ?? null}, ${o.again ?? false}) as it`);

  const keptOf = <I, O, K>(job: ChangeJob<I, O, K>, key: string, s: Stands) => Schema.decodeUnknownEffect(job.kept)(s.outcome).pipe(
    Effect.mapError(() => new Refused({ rule: "made-unnamed", message: `a person saw that ${key} was made, so it is not made again. Naive has no id for it.` })));

  /** Everything about one change, asked for by one person. `sameInput` is false when the asker knows its name and not what was sent. */
  const oneChange = <I, O, K>(who: Session, connection: string, job: ChangeJob<I, O, K>, c: Change<I>, sameInput: boolean) => {
    const unclear = (s: Pick<Stands, "call" | "lands_by">, person = false) => new Unclear({ service: job.service, call: s.call, until: s.lands_by, person, message: person ? `${job.service} cannot say whether ${c.key} was made, so a person has to look` : `${c.key} may have been made. Naive looks after ${s.lands_by}.` });

    const asks = canon(job.gives(c.input)), standing = stands(who, c.key, asks);
    /** One call that was written down already. */
    const go = Effect.fnUntraced(function* (call: string, to: string) {
      yield* Effect.annotateCurrentSpan({ "connection.call": call });
      return yield* outside.call({ service: job.service, outside: to, tool: job.tool, input: job.gives(c.input), key: call }).pipe(
        Effect.flatMap((got) => Schema.decodeUnknownEffect(job.output)(got).pipe(Effect.mapError(() => unreadable(job.service)))),
        Effect.map(job.keep),
        Effect.tap((k) => Effect.flatMap(Schema.encodeEffect(job.kept)(k).pipe(Effect.orDie), (outcome) => settle(who, call, "done", { outcome }))),
        noticing(who, connection),
        Effect.catch((e: OutsideError | NaiveError) => Effect.gen(function* () {
          if (e instanceof NoAnswer) {
            yield* settle(who, call, "unclear", { why: e.message });
            const s = yield* standing;
            return yield* s ? unclear(s) : e;
          }
          // What the tool turned down is turned down again. A sign-in or a pause can change, so those may be tried again.
          if (!isNaiveError(e)) yield* settle(who, call, "failed", { why: e.message, again: !(e instanceof TurnedDown) });
          return yield* e;
        })),
      );
    });
    /** Looks in the tool for what an earlier call made. */
    const lookUp = Effect.fnUntraced(function* (s: Stands) {
      if (s.outside === null) return yield* unclear(s, true);
      const saw = yield* job.look(c.input, DateTime.makeUnsafe(s.at), readOver(s.outside)).pipe(
        noticing(who, connection), Effect.catchTag("SignInRefused", () => Effect.succeed("cannot-tell" as const)));
      if (saw === "cannot-tell") return yield* unclear(s, true);
      if (saw === "not-there") yield* settle(who, s.call, "failed", { why: "it was looked for and is not there", again: true });
      else yield* settle(who, s.call, "done", { outcome: yield* Schema.encodeEffect(job.kept)(saw.there).pipe(Effect.orDie) });
      return saw === "not-there" ? null : saw.there;
    });
    /** What an earlier try of this change came to, or null when it may be tried now. */
    const earlier: (_s: Stands) => Effect.Effect<Option.Option<K>, ConnectionError> = Effect.fnUntraced(function* (s: Stands) {
      if (s.state === "failed") return Option.none();
      if (sameInput && !s.same || s.job !== job.id || s.connection !== connection) return yield* new Refused({ rule: "key-used", message: `${c.key} already names another change` });
      if (s.state === "done") return Option.some(yield* keptOf(job, c.key, s));
      if (s.over) return Option.fromNullishOr(yield* lookUp(s));
      if (s.state === "unclear") return yield* unclear(s);
      yield* Effect.sleep(LOOK);
      const next = yield* standing;
      return next ? yield* earlier(next) : Option.none();
    });

    return { asks, standing, earlier, go };
  };

  const change = <I, O, K>(who: Session, connection: string, job: ChangeJob<I, O, K>, c: Change<I>): Effect.Effect<K, ConnectionError> => {
    const { asks, standing, earlier, go } = oneChange(who, connection, job, c, true);
    return ending(Effect.gen(function* () {
      const was = yield* standing, done = was ? yield* earlier(was) : Option.none<K>();
      if (Option.isSome(done)) return done.value;
      const seen: Effect.Effect<string | null, ConnectionError> = c.covers ?? Effect.succeed(null);
      const covers = yield* seen.pipe(Effect.catch((e) => Effect.gen(function* () {
        // What a person saw may be gone because the same change was made while this one was reading it.
        const now = yield* standing, made = now && now.state !== "failed" ? yield* earlier(now) : Option.none<K>();
        return Option.isSome(made) ? { made: made.value } : yield* e;
      })));
      if (covers !== null && typeof covers !== "string") return covers.made;
      const began = yield* ask<{ readonly go: string; readonly outside: string } | { readonly stands: Stands }>(who, sql`select call_begin(${c.key}, ${connection}, ${job.id}, ${asks}, ${covers}, ${Outside.LANDS_WITHIN}::text::interval) as it`);
      if ("go" in began) return yield* go(began.go, began.outside);
      if (began.stands.state === "failed") return yield* new TurnedDown({ service: job.service, message: began.stands.why ?? "it was turned down" });
      // Somebody else asked for the same change a moment ago.
      const theirs = yield* earlier(began.stands);
      return Option.isSome(theirs) ? theirs.value : yield* new TurnedDown({ service: job.service, message: "the same change, asked for a moment ago, was not made" });
    })).pipe(Effect.withSpan("naive.connection.call", span(job, true)));
  };

  const became = Effect.fnUntraced(function* <I, O, K>(who: Session, connection: string, job: ChangeJob<I, O, K>, c: Pick<Change<I>, "key" | "input">) {
    const { standing, earlier } = oneChange(who, connection, job, c, false), was = yield* standing;
    return was ? yield* earlier(was) : Option.none<K>();
  });
  const made = Effect.fnUntraced(function* <I, O, K>(who: Session, connection: string, job: ChangeJob<I, O, K>, key: string) {
    const s = yield* stands(who, key, "");
    if (s?.state !== "done" || s.connection !== connection || s.job !== job.id) return yield* new Refused({ rule: "not-made", message: `${key} was not made over ${connection}` });
    return yield* keptOf(job, key, s);
  });
  const permit = (who: Session, connection: string, job: { readonly id: string }, yes: { readonly key: string; readonly covers: string }) => Effect.asVoid(ask(who, sql`select permit_change(${yes.key}, ${connection}, ${job.id}, ${yes.covers}) as it`));
  const agreed = (who: Session, connection: string, job: { readonly id: string }, yes: { readonly key: string; readonly covers: string }) => ask<boolean | null>(who, sql`select yes_stands(${yes.key}, ${connection}, ${job.id}, ${yes.covers}) as it`).pipe(Effect.map((it) => it ?? null));
  const begun = (who: Session, jobs: readonly { readonly id: string }[]) => records.as(who, sql<Begun>`
    select call::text as call, key, connection, job, state, to_json(at) #>> '{}' as at from call c
    where business = here() and person = me() and state <> 'failed' and ${sql.in("job", jobs.map((j) => j.id))} order by c.at, call`).pipe(Effect.mapError(told));
  const looked = (who: Session, call: string, there: boolean) => Effect.asVoid(ask(who, sql`select call_looked(${call}::uuid, ${there}) as it`));
  return Connections.of({ askToSignIn, signedIn, end, tidy, read, permit, agreed, begun, change, made, became, looked });
}));
