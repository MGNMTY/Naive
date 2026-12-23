// The platform's API for a person's account, version 1 (D13, EE-363). One definition: the Worker implements it
// (packages/hosted/src/accounts/api.ts), the command line calls it (client.ts), and neither writes a path or a
// shape of its own. It imports no server code, so the command line never ships the platform's.
//
// What a person may know about a refusal is `why`, a closed list. `message` is the sentence the command line prints.
import { Context, type Effect, Schema } from "effect";
import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiMiddleware, HttpApiSecurity } from "effect/http-api";
import { Approved, PasskeyChange } from "../hosted/acts.ts";
import { ActsStatement } from "../hosted/approval.ts";

/** How long a mailed code can be used. */
export const CODE_MINUTES = 5;
/** How many wrong tries end a mailed code. */
export const CODE_TRIES = 3;
/** How long the page's link can be used. */
export const LINK_MINUTES = 10;
/** How long a session on a command line lasts. */
export const SESSION_DAYS = 30;

/** The id of an account: random, and the same on every door the person comes through. */
export const AccountId = Schema.NonEmptyString.pipe(Schema.brand("AccountId"));
export type AccountId = typeof AccountId.Type;

/** An address a person typed. It is redacted from the moment it is read, so no log or error can print it. */
export const TypedAddress = Schema.RedactedFromValue(Schema.String.check(Schema.isTrimmed(), Schema.isMaxLength(254), Schema.isPattern(/^[^\s@<>"',;:\\()[\]]+@[^\s@.]+(\.[^\s@.]+)+$/)), { label: "address" });

/** A device's public key, base64 of its SPKI DER bytes. The private half never leaves the device. */
export const DeviceKey = Schema.String.check(Schema.isPattern(/^[A-Za-z0-9+/]{59}=$/));
/** What a device is called on the page, in plain words that name nobody: "a Mac". */
export const DeviceLabel = Schema.String.check(Schema.isPattern(/^[\w .,()-]{1,60}$/));

/** A person's own space: its box, who they are in it, and whether its founding is finished. Null before it is founded. */
export const Space = Schema.Struct({ box: Schema.NonEmptyString, person: Schema.NonEmptyString, state: Schema.Literals(["provisioning", "active"]) });
export type Space = typeof Space.Type;
/** Why a step of signing up is refused. */
export const Why = Schema.Literals(["wrong-code", "expired-link", "closed-by-person", "passkey"]);
export type Why = typeof Why.Type;

/** A step the platform will not take, with the reason a person can act on. */
export class SignUpRefused extends Schema.TaggedError<SignUpRefused>()("SignUpRefused", { why: Why, message: Schema.String }, { httpApiStatus: 422 }) {}
/** The caller has no session, or it was signed out or ran out. */
export class SignedOut extends Schema.TaggedError<SignedOut>()("SignedOut", { message: Schema.String }, { httpApiStatus: 401 }) {}
/** Too many codes were asked for. */
export class TooMany extends Schema.TaggedError<TooMany>()("TooMany", { message: Schema.String }, { httpApiStatus: 429 }) {}
/** The platform could not answer. Nothing about the cause is sent. */
export class Unavailable extends Schema.TaggedError<Unavailable>()("Unavailable", { message: Schema.String }, { httpApiStatus: 503 }) {}

/** A code was asked for. With `opens`, Naive has no mail left for new addresses until then, and a code went out only if the
 *  address has an account. The answer is the same for both, so it tells nobody which addresses have one. */
export const CodeAsked = Schema.Struct({ minutes: Schema.Number, opens: Schema.optionalKey(Schema.String) });

/** A page to open, and a secret only this command line can collect with. */
const Page = {
  /** Known only to this command line. With it, and after the passkey is touched, it collects its session once. */
  device: Schema.RedactedFromValue(Schema.NonEmptyString),
  /** The page to open. By itself it opens nothing: it asks for the code. Other programs on a computer can see an address that a
   *  browser is started with, so the address may not be what lets somebody in. */
  page: Schema.NonEmptyString,
  /** The code a person reads on this command line and types on the page, so that the page belongs to whoever sits here. */
  code: Schema.NonEmptyString,
  poll_seconds: Schema.Number,
};
/** What the command line gets once the mailed code was right. */
export const Started = Schema.Struct({
  ...Page,
  /** What the passkey will be asked to approve: this device's key, what the device is called, and until when. */
  statement: ActsStatement,
  /** True when the account has no passkey yet, so the page adds the first one. */
  first: Schema.Boolean,
});
export type Started = typeof Started.Type;
/** The page for a change of somebody's passkeys. */
export const Opened = Schema.Struct(Page);
export type Opened = typeof Opened.Type;

/** A passkey as its person tells it from another: a short mark worked out from its public half, when it was added, and whether
 *  it is kept in an account that syncs or on one device. `here` is the one that let this command line in. */
export const Held = Schema.Struct({ mark: Schema.NonEmptyString, added_at: Schema.String, synced: Schema.Boolean, here: Schema.Boolean });
export type Held = typeof Held.Type;
/** The mark of a passkey: eight letters and digits of its id, in two halves. The command line works it out itself for what it sends to a box. */
export const markOf = (keyId: string): string => { const mark = keyId.slice(4, 12).toUpperCase(); return `${mark.slice(0, 4)}-${mark.slice(4)}`; };

export const Collected = Schema.Union([
  Schema.Struct({ state: Schema.Literal("waiting") }),
  /** A passkey was added on the page. It counts for nothing until whoever sits here says that it is theirs. */
  Schema.Struct({ state: Schema.Literal("confirm"), passkey: Held }),
  /** The change of the person's passkeys is made. */
  Schema.Struct({ state: Schema.Literal("changed") }),
  /** The session, and what the passkey answered. The device keeps the answer: it lets the device's key into each box. */
  Schema.Struct({ state: Schema.Literal("signed-in"), session: Schema.RedactedFromValue(Schema.NonEmptyString), approved: Schema.Struct({ passkey: Approved.fields.passkey, assertion: Approved.fields.assertion }) }),
]);

export const SignOutScope = Schema.Literals(["here", "everywhere"]);
export type SignOutScope = typeof SignOutScope.Type;

/** All the platform itself can say of the caller: their account, their space, their passkeys, and every change of those since the
 *  first, as a passkey answered it. Who they are and what they run is in their boxes, which answer to a signature only. */
export const Me = Schema.Struct({ account: AccountId, space: Schema.NullOr(Space), passkeys: Schema.Array(Held), changes: Schema.Array(PasskeyChange) });
export type Me = typeof Me.Type;

/** The account a request's session belongs to, and the one act on that session: ending it. */
export class Caller extends Context.Service<Caller, { readonly account: AccountId; readonly session: string; readonly signOut: (scope: SignOutScope) => Effect.Effect<void, Unavailable> }>()("hosted/Caller") {}

/** Every endpoint but the four of signing in asks for a session. */
export class Session extends HttpApiMiddleware.Service<Session, { provides: Caller; requires: never }>()("hosted/Session", {
  requiredForClient: true,
  security: { bearer: HttpApiSecurity.bearer },
  error: [SignedOut, Unavailable],
}) {}

export class SignUpGroup extends HttpApiGroup.make("signUp")
  .add(
    HttpApiEndpoint.post("code", "/code", { payload: Schema.Struct({ address: TypedAddress }), success: CodeAsked, error: [TooMany, Unavailable] }),
    HttpApiEndpoint.post("start", "/start", { payload: Schema.Struct({ address: TypedAddress, code: Schema.RedactedFromValue(Schema.String), key: DeviceKey, device: DeviceLabel }), success: Started, error: [SignUpRefused, TooMany, Unavailable] }),
    HttpApiEndpoint.post("collect", "/collect", { payload: Schema.Struct({ device: Schema.RedactedFromValue(Schema.String) }), success: Collected, error: [SignUpRefused, Unavailable] }),
    /** Whoever sits at the command line says whether the passkey that was just added is theirs. */
    HttpApiEndpoint.post("confirm", "/confirm", { payload: Schema.Struct({ device: Schema.RedactedFromValue(Schema.String), yes: Schema.Boolean }), success: Schema.Struct({ counts: Schema.Boolean }), error: [SignUpRefused, Unavailable] }),
  )
  .prefix("/v1/sign-up") {}

export class MeGroup extends HttpApiGroup.make("me")
  .add(
    HttpApiEndpoint.get("read", "/me", { success: Me, error: Unavailable }),
    /** The same person on the same device after its key ran out: the page again, without a mailed code. */
    HttpApiEndpoint.post("device", "/me/device", { payload: Schema.Struct({ key: DeviceKey, device: DeviceLabel }), success: Started, error: [TooMany, Unavailable] }),
    /** The page for one more passkey, or for one that goes, by its mark. */
    HttpApiEndpoint.post("passkeys", "/me/passkeys", { payload: Schema.Union([Schema.Struct({ does: Schema.Literal("adds") }), Schema.Struct({ does: Schema.Literal("removes"), mark: Schema.String })]), success: Opened, error: [SignUpRefused, TooMany, Unavailable] }),
    HttpApiEndpoint.post("signOut", "/sign-out", { payload: Schema.Struct({ scope: SignOutScope }), success: Schema.Struct({ signed_out: SignOutScope }), error: Unavailable }),
  )
  .middleware(Session)
  .prefix("/v1") {}

export class PlatformApi extends HttpApi.make("naive-platform").add(SignUpGroup).add(MeGroup) {}
