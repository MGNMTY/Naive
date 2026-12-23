// The platform's API for a person's account, version 1 (D13, EE-363). One definition: the Worker implements it
// (packages/hosted/src/accounts/api.ts), the command line calls it (client.ts), and neither writes a path or a
// shape of its own. It imports no server code, so the command line never ships the platform's.
//
// What a person may know about a refusal is `why`, a closed list. `message` is the sentence the command line prints.
import { Context, type Effect, Schema } from "effect";
import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiMiddleware, HttpApiSecurity } from "effect/http-api";

/** How long a mailed code can be used. */
export const CODE_MINUTES = 5;
/** How long the page's link can be used. */
export const LINK_MINUTES = 10;
/** How long a session on a command line lasts. */
export const SESSION_DAYS = 30;

/** The id of an account: random, and the same on every door the person comes through. */
export const AccountId = Schema.NonEmptyString.pipe(Schema.brand("AccountId"));
export type AccountId = typeof AccountId.Type;

/** An address a person typed. It is redacted from the moment it is read, so no log or error can print it. */
export const TypedAddress = Schema.RedactedFromValue(Schema.String.check(Schema.isTrimmed(), Schema.isMaxLength(254), Schema.isPattern(/^[^\s@<>"',;:\\()[\]]+@[^\s@.]+(\.[^\s@.]+)+$/)), { label: "address" });

const isZone = (zone: string): boolean => {
  try { return Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone.length > 0; } catch { return false; }
};

/**
 * The three facts of a person that sign-up asks for, with the question and the refusal in a person's words. The keys,
 * the questions and the rules are those of the kind `founder-fact` (engine/first-day), which is not on main yet.
 */
export const FACTS = {
  name: { ask: "What is your name?", refusal: "a name is not empty", value: Schema.String.check(Schema.isTrimmed(), Schema.isNonEmpty(), Schema.isMaxLength(200)) },
  country: { ask: "Which country do you live in? (two letters)", refusal: "a country is its two-letter code, such as US", value: Schema.String.check(Schema.isPattern(/^[A-Z]{2}$/)) },
  time_zone: { ask: "Which time zone are you in?", refusal: "a time zone is an IANA name, such as America/Chicago", value: Schema.String.check(Schema.makeFilter((zone: string) => isZone(zone))) },
} as const;
export const FactKey = Schema.Literals(["name", "country", "time_zone"]);
export type FactKey = typeof FactKey.Type;
export const FACT_KEYS: readonly FactKey[] = FactKey.literals;

export const Facts = Schema.Struct({
  name: Schema.optionalKey(FACTS.name.value),
  country: Schema.optionalKey(FACTS.country.value),
  time_zone: Schema.optionalKey(FACTS.time_zone.value),
});
export type Facts = typeof Facts.Type;

export const OrganizationName = Schema.String.check(Schema.isTrimmed(), Schema.isNonEmpty(), Schema.isMaxLength(200));
export const Organization = Schema.Struct({ id: Schema.NonEmptyString, name: OrganizationName });
export type Organization = typeof Organization.Type;

/** Who the platform says the caller is, and how far their sign-up has come. */
export const Me = Schema.Struct({ account: AccountId, facts: Facts, organization: Schema.optionalKey(Organization) });
export type Me = typeof Me.Type;

/** Why a step of signing up is refused. */
export const Why = Schema.Literals(["wrong-code", "expired-code", "too-many-tries", "expired-link", "closed-by-person", "not-a-fact"]);
export type Why = typeof Why.Type;

/** A step the platform will not take, with the reason a person can act on. */
export class SignUpRefused extends Schema.TaggedError<SignUpRefused>()("SignUpRefused", { why: Why, message: Schema.String }, { httpApiStatus: 422 }) {}
/** The caller has no session, or it was signed out or ran out. */
export class SignedOut extends Schema.TaggedError<SignedOut>()("SignedOut", { message: Schema.String }, { httpApiStatus: 401 }) {}
/** Too many codes were asked for. */
export class TooMany extends Schema.TaggedError<TooMany>()("TooMany", { message: Schema.String }, { httpApiStatus: 429 }) {}
/** The platform could not answer. Nothing about the cause is sent. */
export class Unavailable extends Schema.TaggedError<Unavailable>()("Unavailable", { message: Schema.String }, { httpApiStatus: 503 }) {}

/** What the command line gets once the mailed code was right: a page to open, and a secret only it can collect with. */
export const Started = Schema.Struct({
  /** Known only to this command line. With it, and after the passkey is touched, it collects its session once. */
  device: Schema.RedactedFromValue(Schema.NonEmptyString),
  /** The page to open. The part after # is a secret and never reaches a server's log. */
  page: Schema.NonEmptyString,
  /** The short code the page shows too, so the person sees that the page belongs to this command line. */
  compare: Schema.NonEmptyString,
  /** True when the account has no passkey yet, so the page adds the first one. */
  first: Schema.Boolean,
  poll_seconds: Schema.Number,
});
export type Started = typeof Started.Type;

export const Collected = Schema.Union([
  Schema.Struct({ state: Schema.Literal("waiting") }),
  Schema.Struct({ state: Schema.Literal("signed-in"), session: Schema.RedactedFromValue(Schema.NonEmptyString) }),
]);

export const SignOutScope = Schema.Literals(["here", "everywhere"]);
export type SignOutScope = typeof SignOutScope.Type;

/** The account a request's session belongs to, and the one act on that session: ending it. */
export class Caller extends Context.Service<Caller, { readonly account: AccountId; readonly signOut: (scope: SignOutScope) => Effect.Effect<void, Unavailable> }>()("hosted/Caller") {}

/** Every endpoint but the three of signing in asks for a session. */
export class Session extends HttpApiMiddleware.Service<Session, { provides: Caller; requires: never }>()("hosted/Session", {
  requiredForClient: true,
  security: { bearer: HttpApiSecurity.bearer },
  error: [SignedOut, Unavailable],
}) {}

export class SignUpGroup extends HttpApiGroup.make("signUp")
  .add(
    HttpApiEndpoint.post("code", "/code", { payload: Schema.Struct({ address: TypedAddress }), success: Schema.Struct({ minutes: Schema.Number }), error: [TooMany, Unavailable] }),
    HttpApiEndpoint.post("start", "/start", { payload: Schema.Struct({ address: TypedAddress, code: Schema.RedactedFromValue(Schema.String) }), success: Started, error: [SignUpRefused, TooMany, Unavailable] }),
    HttpApiEndpoint.post("collect", "/collect", { payload: Schema.Struct({ device: Schema.RedactedFromValue(Schema.String) }), success: Collected, error: [SignUpRefused, Unavailable] }),
  )
  .prefix("/v1/sign-up") {}

export class MeGroup extends HttpApiGroup.make("me")
  .add(
    HttpApiEndpoint.get("read", "/me", { success: Me, error: Unavailable }),
    HttpApiEndpoint.put("fact", "/me/facts/:key", { params: { key: FactKey }, payload: Schema.Struct({ value: Schema.String }), success: Me, error: [SignUpRefused, Unavailable] }),
    HttpApiEndpoint.put("organization", "/me/organization", { payload: Schema.Struct({ name: OrganizationName }), success: Me, error: Unavailable }),
    HttpApiEndpoint.post("signOut", "/sign-out", { payload: Schema.Struct({ scope: SignOutScope }), success: Schema.Struct({ signed_out: SignOutScope }), error: Unavailable }),
  )
  .middleware(Session)
  .prefix("/v1") {}

export class PlatformApi extends HttpApi.make("naive-platform").add(SignUpGroup).add(MeGroup) {}
