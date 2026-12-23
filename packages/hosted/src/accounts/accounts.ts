// The accounts of the Naive platform: who a person is, on every door they come through (D13, EE-363).
//
// Two proofs, and the order is the design. A mailed code shows that a person reads a mailbox. It opens nothing: it only
// starts a request that the account's passkey must finish. A touched passkey finishes it, and only then does a session
// exist. The one exception is an account that has never had a passkey: there the page adds the first.
//
//   ask -> code mailed -> start(address, code) -> link and device secret -> page: passkey -> collect(device) -> session
//
// No method returns a stored secret as it is stored: see seal.ts.
import { Context, Data, Effect, Layer, Option, Redacted } from "effect";
import { AccountId, CODE_MINUTES, SignedOut, SignUpRefused, TooMany, Unavailable, type SignOutScope, type Started } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { handleOf } from "./address.ts";
import { Limits } from "./limits.ts";
import { codeLetter, Mail } from "./mail.ts";
import { seal, unseal } from "./seal.ts";
import { COMMAND_LINE, PASSKEY_PAGE, type Auth, type DeviceRow, type Keys, type Site } from "./settings.ts";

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

/** What a link opens: the account that asked, the code to compare, and whether the account's first passkey is added. */
export type Link = { readonly account: string; readonly userCode: string; readonly first: boolean };

export type AccountsShape = {
  /** Mails a code. The answer is the same whether or not the address has an account. */
  readonly ask: (address: Redacted.Redacted<string>) => Effect.Effect<{ minutes: number }, TooMany | Unavailable>;
  /** Trades a right code for a link to the passkey page. It opens nothing by itself. */
  readonly start: (address: Redacted.Redacted<string>, code: Redacted.Redacted<string>) => Effect.Effect<Started, SignUpRefused | Unavailable>;
  /** The session, once and only once, after the passkey was touched. */
  readonly collect: (device: Redacted.Redacted<string>) => Effect.Effect<Option.Option<Redacted.Redacted<string>>, SignUpRefused | Unavailable>;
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
    case "INVALID_OTP": return new SignUpRefused({ why: "wrong-code", message: "That is not the code, or it was used already. Look at the newest mail from Naive." });
    case "OTP_EXPIRED": return new SignUpRefused({ why: "expired-code", message: `That code has ended: a code works for ${CODE_MINUTES} minutes.` });
    case "TOO_MANY_ATTEMPTS": return new SignUpRefused({ why: "too-many-tries", message: "That code was tried too often and no longer works." });
    default: return down;
  }
};

export const AccountsLive: Layer.Layer<Accounts, never, Platform | Mail | Limits> = Layer.effect(Accounts, Effect.gen(function* () {
  const { auth, site, keys } = yield* Platform;
  const mail = yield* Mail;
  const limits = yield* Limits;
  const context = asked(() => auth.$context).pipe(Effect.mapError(() => down));
  const orDown = Effect.mapError((_: AuthRefused): Unavailable => down);

  const ask = Effect.fn("hosted/Accounts.ask")(function* (address: Redacted.Redacted<string>) {
    const handle = yield* handleOf(keys.address, address);
    yield* limits.code(handle).pipe(Effect.catchTags({
      LimitReached: (e) => Effect.fail(new TooMany({ message: e.message })),
      LimitsUnavailable: () => Effect.fail(down),
    }));
    const code = yield* asked(() => auth.api.createVerificationOTP({ body: { email: handle, type: "sign-in" } })).pipe(orDown);
    yield* mail.send(codeLetter(address, code, CODE_MINUTES)).pipe(Effect.mapError(() => new Unavailable({ message: "Naive could not send the mail just now. Try again in a minute." })));
    return { minutes: CODE_MINUTES };
  });

  const start = Effect.fn("hosted/Accounts.start")(function* (address: Redacted.Redacted<string>, code: Redacted.Redacted<string>) {
    const handle = yield* handleOf(keys.address, address);
    const signedIn = yield* asked(() => auth.api.signInEmailOTP({ body: { email: handle, otp: Redacted.value(code).replace(/\s/g, "") } })).pipe(Effect.mapError(codeRefusal));
    const ctx = yield* context;
    // Better Auth makes a session for a right code. The mailbox alone must open nothing, so it ends here, unseen.
    yield* asked(() => ctx.internalAdapter.deleteSession(signedIn.token)).pipe(orDown);
    const account = signedIn.user.id;
    const held = yield* asked(() => ctx.adapter.findOne({ model: "passkey", where: [{ field: "userId", value: account }] })).pipe(orDown);
    const grant = yield* asked(() => auth.api.deviceCode({ body: { client_id: COMMAND_LINE, user_id: account } })).pipe(orDown);
    const link = yield* seal(keys.accounts, "link", grant.user_code);
    return {
      device: Redacted.make(yield* seal(keys.accounts, "device", grant.device_code)),
      page: `${site.origin}${PASSKEY_PAGE}#${link}`,
      compare: compareCode(grant.user_code),
      first: held === null,
      poll_seconds: grant.interval,
    };
  });

  const collect = Effect.fn("hosted/Accounts.collect")(function* (device: Redacted.Redacted<string>) {
    const code = yield* unseal(keys.accounts, "device", Redacted.value(device));
    if (Option.isNone(code)) return yield* linkEnded;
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
    return Option.some(Redacted.make(yield* seal(keys.accounts, "session", granted.value.access_token)));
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
  });

  const link = Effect.fn("hosted/Accounts.link")(function* (sealed: string) {
    const code = yield* unseal(keys.accounts, "link", sealed);
    if (Option.isNone(code)) return yield* linkEnded;
    const ctx = yield* context;
    const row = yield* asked(() => ctx.adapter.findOne<DeviceRow>({ model: "deviceCode", where: [{ field: "userCode", value: code.value }] })).pipe(orDown);
    if (!row?.userId || row.status !== "pending" || new Date(row.expiresAt).getTime() <= Date.now()) return yield* linkEnded;
    const account = row.userId;
    const held = yield* asked(() => ctx.adapter.findOne({ model: "passkey", where: [{ field: "userId", value: account }] })).pipe(orDown);
    return { account, userCode: row.userCode, first: held === null };
  });

  return { ask, start, collect, who, stands, signOut, link };
}));

/** Eight letters and digits in two halves, easy to compare by eye. */
export const compareCode = (userCode: string): string => `${userCode.slice(0, 4)}-${userCode.slice(4)}`;
