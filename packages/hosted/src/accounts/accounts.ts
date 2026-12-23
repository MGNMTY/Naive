// The accounts of the Naive platform: who a person is, on every door they come through (D13, EE-363).
//
// Two proofs, and the order is the design. A mailed code shows that a person reads a mailbox. It opens nothing: it only
// starts a request that the account's passkey must finish. A touched passkey finishes it, and only then does a session
// exist. An account that has never had a passkey adds its first on the page, and then uses it.
//
//   ask -> code mailed -> start(address, code, the device's key) -> link and device secret
//       -> page: the passkey approves the device's key -> collect(device) -> a session, and the passkey's answer
//
// What the passkey signs is a statement this service writes: this key, on this device, until then (EE-342). The answer goes
// back to the device, which shows it to each box, and the boxes check it themselves. Nothing here can act for the person.
//
// No method returns a stored secret as it is stored: see seal.ts.
import { Clock, Context, Data, Effect, Layer, Option, Redacted, Schema } from "effect";
import { Approved } from "../../../naive/src/interfaces/hosted/acts.ts";
import { type ActsStatement, actsStatement, Assertion } from "../../../naive/src/interfaces/hosted/approval.ts";
import { AccountId, CODE_MINUTES, SignedOut, SignUpRefused, TooMany, Unavailable, type SignOutScope, type Started } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { handleOf } from "./address.ts";
import { Later } from "./later.ts";
import { Limits } from "./limits.ts";
import { codeLetter, Mail } from "./mail.ts";
import type { Place } from "./place.ts";
import { Rows } from "./rows.ts";
import { seal, unseal } from "./seal.ts";
import { CODE_TRIES, COMMAND_LINE, PASSKEY_PAGE, type Auth, type DeviceRow, type Keys, type Site } from "./settings.ts";

/** Better Auth refused, or could not answer. `code` is its own word for why. */
export class AuthRefused extends Data.TaggedError("AuthRefused")<{ readonly code: string; readonly status: number; readonly cause: unknown }> {}

const authRefused = (cause: unknown): AuthRefused => {
  const e = cause as { body?: { code?: string; error?: string }; statusCode?: number } | null;
  return new AuthRefused({ code: e?.body?.code ?? e?.body?.error ?? "UNKNOWN", status: e?.statusCode ?? 500, cause });
};

/** One call into Better Auth, with its refusal as a tagged error. */
export const asked = <A>(call: () => Promise<A>): Effect.Effect<A, AuthRefused> => Effect.tryPromise({ try: call, catch: authRefused });

/** The platform's Better Auth and what it was made from. */
export class Platform extends Context.Service<Platform, { readonly auth: Auth; readonly site: Site; readonly keys: Keys }>()("hosted/Platform") {}

/** What a link opens: the account that asked, the code to compare, whether the account has a passkey to add first, and what
 *  its passkey approves. The statement travels inside the sealed link, so it is stored nowhere. */
export type Link = { readonly account: string; readonly userCode: string; readonly first: boolean; readonly statement: ActsStatement };
/** The code, the device's key, what it calls itself, and when it asked: all a statement is made of. */
const LinkText = Schema.fromJsonString(Schema.Tuple([Schema.NonEmptyString, Schema.NonEmptyString, Schema.NonEmptyString, Schema.Int]));
/** A key a device made, and what the device calls itself. */
export type NewDevice = { readonly key: string; readonly device: string };
/** What a device collects: its session, and what the passkey answered about its key. */
export type Collected = { readonly session: Redacted.Redacted<string>; readonly approved: Omit<Approved, "statement"> };
/** What a passkey answered, while the device has not collected it. */
const Kept = Schema.Struct({ status: Schema.String, expiresAt: Schema.Union([Schema.String, Schema.Number]), passkey: Schema.NullOr(Schema.String), assertion: Schema.NullOr(Schema.fromJsonString(Assertion)) });

export type AccountsShape = {
  /** Mails a code. The answer is the same whether or not the address has an account: with `opens`, a code went out only if
   *  it has one, and that is when more open for an address that does not. */
  readonly ask: (address: Redacted.Redacted<string>, place: Place) => Effect.Effect<{ minutes: number; opens?: string }, TooMany | Unavailable>;
  /** Trades a right code for a link to the passkey page. It opens nothing by itself. */
  readonly start: (address: Redacted.Redacted<string>, code: Redacted.Redacted<string>, device: NewDevice) => Effect.Effect<Started, SignUpRefused | Unavailable>;
  /** The page again for someone signed in, whose device made a new key because the last one ran out. */
  readonly again: (account: AccountId, device: NewDevice) => Effect.Effect<Started, Unavailable>;
  /** The passkey of the account approved this link's statement. It holds once. */
  readonly approve: (link: Link, approved: Omit<Approved, "statement">) => Effect.Effect<void, SignUpRefused | Unavailable>;
  /** The session and the passkey's answer, once and only once, after the passkey was touched. */
  readonly collect: (device: Redacted.Redacted<string>) => Effect.Effect<Option.Option<Collected>, SignUpRefused | Unavailable>;
  /** The account of a session, and the session's own stored token for signing it out. */
  readonly who: (session: Redacted.Redacted<string>) => Effect.Effect<{ account: AccountId; token: string }, SignedOut | Unavailable>;
  /** Whether a session still stands, by its id: an assistant's token names the session it came from. */
  readonly stands: (sessionId: string, account: string) => Effect.Effect<boolean, Unavailable>;
  readonly signOut: (caller: { account: AccountId; token: string }, scope: SignOutScope) => Effect.Effect<void, Unavailable>;
  /** Opens a link the page was given. */
  readonly link: (sealed: string) => Effect.Effect<Link, SignUpRefused | Unavailable>;
};
export class Accounts extends Context.Service<Accounts, AccountsShape>()("hosted/Accounts") {}

const down = new Unavailable({ message: "Naive could not answer just now. Nothing was changed. Try again in a minute." });
/** Said on the page and in the command line alike. */
export const linkEnded = new SignUpRefused({ why: "expired-link", message: "That took too long, or was done already. Run naive sign-up again: nothing you did is lost." });

/** What a person is told for each of Better Auth's words about a code. Anything else is the platform's own fault. */
const codeRefusal = (e: AuthRefused): SignUpRefused | Unavailable => {
  switch (e.code) {
    // One word for all of them. A second one would tell a stranger that this address asked for a code not long ago.
    case "INVALID_OTP":
    case "OTP_EXPIRED":
    case "TOO_MANY_ATTEMPTS": return new SignUpRefused({ why: "wrong-code", message: `That code does not work. A code is good once, for ${CODE_MINUTES} minutes and ${CODE_TRIES} tries: look at the newest mail from Naive.` });
    default: return down;
  }
};

export const AccountsLive: Layer.Layer<Accounts, never, Platform | Mail | Limits | Rows | Later> = Layer.effect(Accounts, Effect.gen(function* () {
  const { auth, site, keys } = yield* Platform;
  const mail = yield* Mail;
  const limits = yield* Limits;
  const rows = yield* Rows;
  const later = yield* Later;
  const context = asked(() => auth.$context).pipe(Effect.mapError(() => down));
  const orDown = Effect.mapError((_: AuthRefused): Unavailable => down);

  const ask = Effect.fn("hosted/Accounts.ask")(function* (address: Redacted.Redacted<string>, place: Place) {
    const handle = yield* handleOf(keys.address, address);
    const has = yield* rows.first(`select 1 as "has" from "passkey" where "userId" = (select "id" from "user" where "email" = ?)`, handle).pipe(Effect.mapError(() => down));
    const { mail: goes, opens } = yield* limits.code(handle, has !== null, place).pipe(Effect.catchTags({
      LimitReached: (e) => Effect.fail(new TooMany({ message: e.message })),
      LimitsUnavailable: () => Effect.fail(down),
    }));
    const code = yield* asked(() => auth.api.createVerificationOTP({ body: { email: handle, type: "sign-in" } })).pipe(orDown);
    const sends = mail.send(codeLetter(address, code, CODE_MINUTES)).pipe(Effect.tapError((e) => Effect.logWarning("a code was not sent", e.code)));
    // Sent after the answer, so neither the words nor the time they take say whether this address has an account.
    if (opens !== undefined) {
      if (goes) yield* later(sends);
      return { minutes: CODE_MINUTES, opens: new Date(opens).toISOString() };
    }
    yield* sends.pipe(Effect.mapError(() => new Unavailable({ message: "The code was not sent. Try again in a minute." })));
    return { minutes: CODE_MINUTES };
  });

  /** The page for one account and one device's key. */
  const opens = Effect.fnUntraced(function* (account: string, { key, device }: NewDevice): Effect.fn.Return<Started, Unavailable> {
    const ctx = yield* context;
    const held = yield* asked(() => ctx.adapter.findOne({ model: "passkey", where: [{ field: "userId", value: account }] })).pipe(orDown);
    const grant = yield* asked(() => auth.api.deviceCode({ body: { client_id: COMMAND_LINE, user_id: account } })).pipe(orDown);
    // The time is this service's own, so a device whose clock is wrong is not let in for longer.
    const at = yield* Clock.currentTimeMillis;
    const link = yield* seal(keys.accounts, "link", Buffer.from(JSON.stringify([grant.user_code, key, device, at] satisfies typeof LinkText.Type)).toString("base64url"));
    return {
      statement: actsStatement(key, device, at),
      device: Redacted.make(yield* seal(keys.accounts, "device", grant.device_code)),
      page: `${site.origin}${PASSKEY_PAGE}#${link}`,
      compare: compareCode(grant.user_code),
      first: held === null,
      poll_seconds: grant.interval,
    };
  });

  const start = Effect.fn("hosted/Accounts.start")(function* (address: Redacted.Redacted<string>, code: Redacted.Redacted<string>, device: NewDevice) {
    const handle = yield* handleOf(keys.address, address);
    const signedIn = yield* asked(() => auth.api.signInEmailOTP({ body: { email: handle, otp: Redacted.value(code).replace(/\s/g, "") } })).pipe(Effect.mapError(codeRefusal));
    const ctx = yield* context;
    // Better Auth makes a session for a right code. The mailbox alone must open nothing, so it ends here, unseen.
    yield* asked(() => ctx.internalAdapter.deleteSession(signedIn.token)).pipe(orDown);
    return yield* opens(signedIn.user.id, device);
  });

  const approve = Effect.fn("hosted/Accounts.approve")(function* ({ userCode }: Link, { passkey, assertion }: Omit<Approved, "statement">) {
    // One statement writes both, so a request is never finished without the answer its device needs, and only the first counts.
    const kept = yield* rows.first(`update "deviceCode" set "status" = 'approved', "passkey" = ?, "assertion" = ? where "userCode" = ? and "status" = 'pending' returning "id"`, passkey, JSON.stringify(assertion), userCode).pipe(Effect.mapError(() => down));
    if (kept === null) return yield* linkEnded;
  });

  const collect = Effect.fn("hosted/Accounts.collect")(function* (device: Redacted.Redacted<string>) {
    const code = yield* unseal(keys.accounts, "device", Redacted.value(device));
    if (Option.isNone(code)) return yield* linkEnded;
    // Better Auth deletes the row as it hands out the session, so the answer is read before. While the row waits nothing is
    // asked of Better Auth, or a touch between the two calls would hand out a session with no answer.
    const row = yield* rows.first(`select "status", "expiresAt", "passkey", "assertion" from "deviceCode" where "deviceCode" = ?`, code.value).pipe(Effect.map(Schema.decodeUnknownOption(Kept)), Effect.mapError(() => down));
    if (Option.isSome(row) && row.value.status === "pending" && new Date(row.value.expiresAt).getTime() > (yield* Clock.currentTimeMillis)) return Option.none();
    const granted = yield* asked(() => auth.api.deviceToken({ body: { grant_type: "urn:ietf:params:oauth:grant-type:device_code", device_code: code.value, client_id: COMMAND_LINE } })).pipe(
      Effect.asSome,
      Effect.catchTag("AuthRefused", (e): Effect.Effect<Option.Option<never>, SignUpRefused | Unavailable> => {
        switch (e.code) {
          case "authorization_pending":
          case "slow_down": return Effect.succeedNone;
          case "access_denied": return Effect.fail(new SignUpRefused({ why: "closed-by-person", message: "You said on the page that this was not you. Nothing was signed in." }));
          case "expired_token":
          case "invalid_grant": return Effect.fail(linkEnded);
          default: return Effect.fail(down);
        }
      }),
    );
    if (Option.isNone(granted)) return Option.none();
    const { passkey = null, assertion = null } = Option.getOrElse(row, () => ({}) as Partial<typeof Kept.Type>);
    if (passkey === null || assertion === null) return yield* down;
    return Option.some({ session: Redacted.make(yield* seal(keys.accounts, "session", granted.value.access_token)), approved: { passkey, assertion } });
  });

  const who = Effect.fn("hosted/Accounts.who")(function* (session: Redacted.Redacted<string>) {
    const signedOut = new SignedOut({ message: "You are signed out here. Run naive sign-in." });
    const token = yield* unseal(keys.accounts, "session", Redacted.value(session));
    if (Option.isNone(token)) return yield* signedOut;
    const ctx = yield* context;
    const found = yield* asked(() => ctx.internalAdapter.findSession(token.value)).pipe(orDown);
    if (!found || new Date(found.session.expiresAt).getTime() <= Date.now()) return yield* signedOut;
    return { account: AccountId.make(found.user.id), token: token.value };
  });

  const stands = Effect.fn("hosted/Accounts.stands")(function* (sessionId: string, account: string) {
    const ctx = yield* context;
    const row = yield* asked(() => ctx.adapter.findOne<{ userId: string; expiresAt: Date | string }>({ model: "session", where: [{ field: "id", value: sessionId }] })).pipe(orDown);
    return row !== null && row.userId === account && new Date(row.expiresAt).getTime() > Date.now();
  });

  const signOut = Effect.fn("hosted/Accounts.signOut")(function* (caller: { account: AccountId; token: string }, scope: SignOutScope) {
    const ctx = yield* context;
    yield* asked(() => (scope === "here" ? ctx.internalAdapter.deleteSession(caller.token) : ctx.internalAdapter.deleteUserSessions(caller.account))).pipe(orDown);
    // With the sessions gone everywhere, no yes that was given to an assistant stands either.
    if (scope === "everywhere") yield* rows.first(`delete from "oauthConsent" where "userId" = ?`, caller.account).pipe(Effect.mapError(() => down));
  });

  const link = Effect.fn("hosted/Accounts.link")(function* (sealed: string) {
    const text = yield* unseal(keys.accounts, "link", sealed);
    if (Option.isNone(text)) return yield* linkEnded;
    const [code, key, device, at] = yield* Schema.decodeUnknownEffect(LinkText)(Buffer.from(text.value, "base64url").toString("utf8")).pipe(Effect.mapError(() => linkEnded));
    const ctx = yield* context;
    const row = yield* asked(() => ctx.adapter.findOne<DeviceRow>({ model: "deviceCode", where: [{ field: "userCode", value: code }] })).pipe(orDown);
    if (!row?.userId || row.status !== "pending" || new Date(row.expiresAt).getTime() <= Date.now()) return yield* linkEnded;
    const account = row.userId;
    const held = yield* asked(() => ctx.adapter.findOne({ model: "passkey", where: [{ field: "userId", value: account }] })).pipe(orDown);
    return { account, userCode: row.userCode, first: held === null, statement: actsStatement(key, device, at) };
  });

  return { ask, start, again: opens, approve, collect, who, stands, signOut, link };
}));

/** Eight letters and digits in two halves, easy to compare by eye. */
export const compareCode = (userCode: string): string => `${userCode.slice(0, 4)}-${userCode.slice(4)}`;
