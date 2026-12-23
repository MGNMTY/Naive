// The Worker's side of the platform's API (packages/naive/src/interfaces/sign-up/contract.ts). Every answer is about
// the caller's own account: no request names an account, so none can ask for another person's.
import { Effect, Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { Caller, PlatformApi, Session, Unavailable, type Me, type SignOutScope } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { Boxes } from "./boxes.ts";
import { Accounts, type NewDevice } from "./accounts.ts";
import { Passkeys } from "./passkeys.ts";
import { Doors } from "./place.ts";

const SignUpHandlers = HttpApiBuilder.group(PlatformApi, "signUp", Effect.fn(function* (handlers) {
  const accounts = yield* Accounts, { knock, place } = yield* Doors;
  return handlers.handleAll({
    code: ({ payload }) => knock("ask").pipe(Effect.andThen(accounts.ask(payload.address, place))),
    start: ({ payload }) => knock("ask").pipe(Effect.andThen(accounts.start(payload.address, payload.code, payload))),
    collect: ({ payload }) => accounts.collect(payload.device),
    confirm: ({ payload }) => accounts.confirm(payload.device, payload.yes),
  });
}));

const MeHandlers = HttpApiBuilder.group(PlatformApi, "me", Effect.fn(function* (handlers) {
  const accounts = yield* Accounts, boxes = yield* Boxes, passkeys = yield* Passkeys, { knock } = yield* Doors;
  return handlers.handleAll({
    read: Effect.fn(function* () {
      const { account, session } = yield* Caller, here = yield* passkeys.letIn(session);
      return { account, passkeys: (yield* passkeys.held(account, here ?? undefined)).map((p) => p.shown), changes: yield* passkeys.changes(account), space: yield* boxes.spaceOf(account).pipe(Effect.mapError(() => new Unavailable({ message: "Naive could not look up your space just now. Try again in a minute." }))) } satisfies Me;
    }),
    device: Effect.fn(function* ({ payload }: { payload: NewDevice }) { yield* knock("ask"); return yield* accounts.again((yield* Caller).account, payload); }),
    passkeys: Effect.fn(function* ({ payload }: { payload: { readonly does: "adds" } | { readonly does: "removes"; readonly mark: string } }) {
      yield* knock("ask");
      const { account, session } = yield* Caller;
      return yield* accounts.changes({ account, token: session }, payload);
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
      return yield* Effect.provideService(httpEffect, Caller, { account: caller.account, session: caller.token, signOut: (scope) => accounts.signOut(caller, scope) });
    }),
  });
}));

export const ApiRoutes = HttpApiBuilder.layer(PlatformApi, { openapiPath: "/v1/openapi.json" }).pipe(
  Layer.provide([SignUpHandlers, MeHandlers]),
  Layer.provide(SessionLive),
);
