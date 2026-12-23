// The Worker's side of the platform's API (packages/naive/src/interfaces/sign-up/contract.ts). Every answer is about
// the caller's own account: no request names an account, so none can ask for another person's.
import { Effect, Layer, Option, Schema } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { Caller, FACTS, PlatformApi, Session, SignUpRefused, Unavailable, type FactKey, type Me, type SignOutScope } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { Accounts } from "./accounts.ts";
import { FounderSpace } from "./founder-space.ts";

const SignUpHandlers = HttpApiBuilder.group(PlatformApi, "signUp", Effect.fn(function* (handlers) {
  const accounts = yield* Accounts;
  return handlers.handleAll({
    code: ({ payload }) => accounts.ask(payload.address),
    start: ({ payload }) => accounts.start(payload.address, payload.code),
    collect: ({ payload }) => accounts.collect(payload.device).pipe(Effect.map(Option.match({
      onNone: () => ({ state: "waiting" as const }),
      onSome: (session) => ({ state: "signed-in" as const, session }),
    }))),
  });
}));

const MeHandlers = HttpApiBuilder.group(PlatformApi, "me", Effect.fn(function* (handlers) {
  const spaces = yield* FounderSpace;
  const noSpace = Effect.mapError(() => new Unavailable({ message: "Naive could not reach your space just now. Try again in a minute." }));
  const me = Effect.gen(function* () {
    const { account } = yield* Caller;
    return { account, ...(yield* spaces.read(account).pipe(noSpace)) } satisfies Me;
  });
  return handlers.handleAll({
    read: () => me,
    fact: Effect.fn(function* ({ params, payload }: { params: { key: FactKey }; payload: { value: string } }) {
      const { account } = yield* Caller;
      if (!Schema.is(FACTS[params.key].value)(payload.value)) return yield* new SignUpRefused({ why: "not-a-fact", message: FACTS[params.key].refusal });
      yield* spaces.state(account, params.key, payload.value).pipe(noSpace);
      return yield* me;
    }),
    organization: Effect.fn(function* ({ payload }: { payload: { name: string } }) {
      const { account } = yield* Caller;
      yield* spaces.name(account, payload.name).pipe(noSpace);
      return yield* me;
    }),
    signOut: Effect.fn(function* ({ payload }: { payload: { scope: SignOutScope } }) {
      yield* (yield* Caller).signOut(payload.scope);
      return { signed_out: payload.scope };
    }),
  });
}));

/** Reads the caller from the session the command line sends. A cookie is never read here. */
const SessionLive = Layer.effect(Session, Effect.gen(function* () {
  const accounts = yield* Accounts;
  return Session.of({
    bearer: Effect.fn(function* (httpEffect, { credential }) {
      const caller = yield* accounts.who(credential);
      return yield* Effect.provideService(httpEffect, Caller, { account: caller.account, signOut: (scope) => accounts.signOut(caller, scope) });
    }),
  });
}));

export const ApiRoutes = HttpApiBuilder.layer(PlatformApi, { openapiPath: "/v1/openapi.json" }).pipe(
  Layer.provide([SignUpHandlers, MeHandlers]),
  Layer.provide(SessionLive),
);
