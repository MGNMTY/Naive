// The accounts of the Naive platform: who a person is, on every door they come through (D13, EE-363).
//
// Two proofs, and the order is the design. A mailed code shows that a person reads a mailbox. It opens nothing: it only
// starts a request that the account's passkey must finish. A touched passkey finishes it, and only then does a session
// exist. An account that has never had a passkey adds its first on the page, and then uses it.
//
//   ask -> code mailed -> start(address, code, the device's key) -> an address, a code to type there, and a device secret
//       -> page: the passkey approves the device's key -> collect(device) -> a session, and the passkey's answer
//
// The page belongs to the command line that asked for it, by a code its person types there. The address alone opens nothing,
// because a program on the same computer can read an address a browser is started with. A passkey that was added on the page
// counts for nothing until whoever sits at the command line says that it is theirs.
//
// What the passkey signs is a statement this service writes: this key, on this device, until then (EE-342). The answer goes
// back to the device, which shows it to each box, and the boxes check it themselves. Nothing here can act for the person.
//
// No method returns a stored secret as it is stored: see seal.ts.
import { Clock, Context, Data, Effect, Layer, Option, Redacted, Schema } from "effect";
import type { Approved } from "../../../naive/src/interfaces/hosted/acts.ts";
import { type ActsStatement, actsStatement, Assertion, PasskeyStatement } from "../../../naive/src/interfaces/hosted/approval.ts";
import { AccountId, CODE_MINUTES, CODE_TRIES, SignedOut, SignUpRefused, TooMany, Unavailable, type Held, type Opened, type SignOutScope, type Started } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { handleOf } from "./address.ts";
import { Boxes } from "./boxes.ts";
import { Later } from "./later.ts";
import { Limits } from "./limits.ts";
import { codeLetter, Mail } from "./mail.ts";
import { MOST_PASSKEYS, Passkeys } from "./passkeys.ts";
import type { Place } from "./place.ts";
import { Rows } from "./rows.ts";
import { hmac, same, seal, unseal } from "./seal.ts";
import { COMMAND_LINE, PASSKEY_PAGE, type Auth, type Keys, type Site, WAITING_PASSKEY } from "./settings.ts";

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

/** What a page is for: to let a device in, with the passkey that was just added to an account that had none, if it was; to add
 *  one more passkey; or to take one away. `about` is the row of the passkey it is about. */
export type Link = { readonly account: string; readonly userCode: string } & (
  | { readonly does: "signs-in"; readonly first: boolean; readonly about: string | null; readonly statement: ActsStatement }
  | { readonly does: "adds"; readonly about: string | null; readonly statement: PasskeyStatement | null }
  | { readonly does: "removes"; readonly about: string; readonly statement: PasskeyStatement });
/** The letters of the request, and for a device that signs in its key, what it calls itself, and when it asked: all a statement is made of. */
const LinkText = Schema.fromJsonString(Schema.Union([Schema.Tuple([Schema.NonEmptyString]), Schema.Tuple([Schema.NonEmptyString, Schema.NonEmptyString, Schema.NonEmptyString, Schema.Int])]));
/** A request as this service keeps it. */
const Asked = Schema.Struct({ userId: Schema.String, userCode: Schema.String, status: Schema.String, expiresAt: Schema.Union([Schema.String, Schema.Number]), does: Schema.Literals(["signs-in", "adds", "removes"]), about: Schema.NullOr(Schema.String), statement: Schema.NullOr(Schema.fromJsonString(PasskeyStatement)), touched: Schema.NullOr(Schema.String), passkey: Schema.NullOr(Schema.String), assertion: Schema.NullOr(Schema.fromJsonString(Assertion)) });
/** A passkey's answer on the page, and which one it was. */
export type Touch = Omit<Approved, "statement"> & { readonly row: string };
/** A key a device made, and what the device calls itself. */
export type NewDevice = { readonly key: string; readonly device: string };
/** What a device collects: its session, and what the passkey answered about its key; or that a new passkey waits for a yes; or
 *  that the change it asked for is made. */
export type Collected = { readonly state: "signed-in"; readonly session: Redacted.Redacted<string>; readonly approved: Omit<Approved, "statement"> } | { readonly state: "confirm"; readonly passkey: Held } | { readonly state: "changed" } | { readonly state: "waiting" };

export type AccountsShape = {
  /** Mails a code. The answer is the same whether or not the address has an account: with `opens`, a code went out only if
   *  it has one, and that is when more open for an address that does not. */
  readonly ask: (address: Redacted.Redacted<string>, place: Place) => Effect.Effect<{ minutes: number; opens?: string }, TooMany | Unavailable>;
  /** Trades a right code for a link to the passkey page. It opens nothing by itself. */
  readonly start: (address: Redacted.Redacted<string>, code: Redacted.Redacted<string>, device: NewDevice) => Effect.Effect<Started, SignUpRefused | Unavailable>;
  /** The page again for someone signed in, whose device made a new key because the last one ran out. */
  readonly again: (account: AccountId, device: NewDevice) => Effect.Effect<Started, Unavailable>;
  /** The passkey of the account approved this link's statement. It holds once. */
  readonly approve: (link: Link, touch: Touch) => Effect.Effect<void, SignUpRefused | Unavailable>;
  /** The passkey that was made on this link's page. It waits. */
  readonly added: (link: Link, row: string) => Effect.Effect<Held, SignUpRefused | Unavailable>;
  /** Whoever sits at the command line says whether the passkey that waits is theirs. True when it counts from now on. */
  readonly confirm: (device: Redacted.Redacted<string>, yes: boolean) => Effect.Effect<{ readonly counts: boolean }, SignUpRefused | Unavailable>;
  /** The page for one more passkey, or for one that goes, for somebody signed in. */
  readonly changes: (caller: { account: AccountId; token: string }, asked: { readonly does: "adds" } | { readonly does: "removes"; readonly mark: string }) => Effect.Effect<Opened, SignUpRefused | Unavailable>;
  /** The session and the passkey's answer, once and only once, after the passkey was touched. */
  readonly collect: (device: Redacted.Redacted<string>) => Effect.Effect<Collected, SignUpRefused | Unavailable>;
  /** The account of a session, and the session's own stored token for signing it out. */
  readonly who: (session: Redacted.Redacted<string>) => Effect.Effect<{ account: AccountId; token: string }, SignedOut | Unavailable>;
  /** Whether a session still stands, by its id: an assistant's token names the session it came from. */
  readonly stands: (sessionId: string, account: string) => Effect.Effect<boolean, Unavailable>;
  readonly signOut: (caller: { account: AccountId; token: string }, scope: SignOutScope) => Effect.Effect<void, Unavailable>;
  /** Opens a link the page was given, for whoever types the code that the command line shows. */
  readonly link: (sealed: string, typed: string) => Effect.Effect<Link, NotTyped | SignUpRefused | Unavailable>;
};
export class Accounts extends Context.Service<Accounts, AccountsShape>()("hosted/Accounts") {}

/** What was typed on the page is not the code the command line shows. */
export class NotTyped extends Data.TaggedError("NotTyped")<{ readonly message: string }> {}
const notTyped = new NotTyped({ message: "That is not the code your command line shows. Look at the line that begins with: The page asks for this code." });
/** Letters and digits nobody mistakes for one another. */
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const plain = (typed: string): string => typed.toUpperCase().replace(/[^A-Z0-9]/g, "");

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

export const AccountsLive: Layer.Layer<Accounts, never, Platform | Mail | Limits | Rows | Later | Passkeys | Boxes> = Layer.effect(Accounts, Effect.gen(function* () {
  const { auth, site, keys } = yield* Platform;
  const mail = yield* Mail;
  const limits = yield* Limits;
  const rows = yield* Rows;
  const later = yield* Later;
  const passkeys = yield* Passkeys;
  const boxes = yield* Boxes;
  const context = asked(() => auth.$context).pipe(Effect.mapError(() => down));
  const orDown = Effect.mapError((_: AuthRefused): Unavailable => down);

  const ask = Effect.fn("hosted/Accounts.ask")(function* (address: Redacted.Redacted<string>, place: Place) {
    const handle = yield* handleOf(keys.address, address);
    const has = yield* rows.first(`select 1 as "has" from "passkey" where "name" != '${WAITING_PASSKEY}' and "userId" = (select "id" from "user" where "email" = ?)`, handle).pipe(Effect.mapError(() => down));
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

  /** The code to type on the page of one request. It is worked out with a key that never leaves here, so whoever has the page's
   *  address, and everything that is in it, does not have the code. */
  const codeOf = (userCode: string) => hmac(keys.accounts, `naive/typed/${userCode}`).pipe(Effect.map((hash) => Array.from(Buffer.from(hash, "base64url").subarray(0, 8), (byte) => LETTERS[byte % 32]).join("")));
  /** One request of an account: a page, the code to type there, and the secret that collects what comes of it. */
  const asks = Effect.fnUntraced(function* (account: string, does: Link["does"], more: readonly [] | readonly [string, string, number], about?: { readonly row: string; readonly statement: string }) {
    const grant = yield* asked(() => auth.api.deviceCode({ body: { client_id: COMMAND_LINE, user_id: account } })).pipe(orDown);
    const code = grant.user_code, typed = yield* codeOf(code);
    yield* (about === undefined ? rows.first(`update "deviceCode" set "does" = ? where "userCode" = ?`, does, code) : rows.first(`update "deviceCode" set "does" = ?, "about" = ?, "statement" = ? where "userCode" = ?`, does, about.row, about.statement, code)).pipe(Effect.mapError(() => down));
    const link = yield* seal(keys.accounts, "link", Buffer.from(JSON.stringify([code, ...more])).toString("base64url"));
    return {
      device: Redacted.make(yield* seal(keys.accounts, "device", grant.device_code)),
      page: `${site.origin}${PASSKEY_PAGE}#${link}`,
      code: `${typed.slice(0, 4)}-${typed.slice(4)}`,
      poll_seconds: grant.interval,
    } satisfies Opened;
  });
  /** The page for one account and one device's key. */
  const opens = Effect.fnUntraced(function* (account: string, { key, device }: NewDevice): Effect.fn.Return<Started, Unavailable> {
    const held = yield* passkeys.held(account);
    // The time is this service's own, so a device whose clock is wrong is not let in for longer.
    const at = yield* Clock.currentTimeMillis;
    return { ...yield* asks(account, "signs-in", [key, device, at]), statement: actsStatement(key, device, at), first: held.length === 0 };
  });

  const start = Effect.fn("hosted/Accounts.start")(function* (address: Redacted.Redacted<string>, code: Redacted.Redacted<string>, device: NewDevice) {
    const handle = yield* handleOf(keys.address, address);
    const signedIn = yield* asked(() => auth.api.signInEmailOTP({ body: { email: handle, otp: Redacted.value(code).replace(/\s/g, "") } })).pipe(Effect.mapError(codeRefusal));
    const ctx = yield* context;
    // Better Auth makes a session for a right code. The mailbox alone must open nothing, so it ends here, unseen.
    yield* asked(() => ctx.internalAdapter.deleteSession(signedIn.token)).pipe(orDown);
    return yield* opens(signedIn.user.id, device);
  });

  /** The platform's own object hears of a change at once, and again before each founding (worker.ts) if it did not. */
  const tells = (account: string) => later(passkeys.changes(account).pipe(Effect.flatMap((all) => boxes.tells(account, all))));

  const added = Effect.fn("hosted/Accounts.added")(function* (link: Link, row: string) {
    const made = yield* passkeys.one("id", row);
    if (made === null || made.account !== link.account || !made.waits) return yield* linkEnded;
    const statement = link.does === "adds" ? passkeys.statement("adds", made.key, yield* Clock.currentTimeMillis) : "";
    // One request adds one passkey.
    const kept = yield* rows.first(`update "deviceCode" set "about" = ?, "statement" = nullif(?, '') where "userCode" = ? and "status" = 'pending' and "about" is null returning "id"`, row, statement, link.userCode).pipe(Effect.mapError(() => down));
    if (kept === null) return yield* linkEnded;
    return made.shown;
  });

  const approve = Effect.fn("hosted/Accounts.approve")(function* (link: Link, { row, passkey, assertion }: Touch) {
    // One statement writes the answer, and only the first counts. With a new passkey the request goes on waiting, for the command line.
    const kept = yield* rows.first(`update "deviceCode" set "status" = ?, "touched" = ?, "passkey" = ?, "assertion" = ? where "userCode" = ? and "status" = 'pending' and "assertion" is null returning "id"`, link.does === "signs-in" && link.about === null ? "approved" : "pending", row, passkey, JSON.stringify(assertion), link.userCode).pipe(Effect.mapError(() => down));
    if (kept === null) return yield* linkEnded;
    if (link.does === "removes") yield* Effect.andThen(passkeys.removes(link.userCode), tells(link.account));
  });

  /** The request a device's secret belongs to. */
  const requestOf = Effect.fnUntraced(function* (device: Redacted.Redacted<string>) {
    const code = yield* unseal(keys.accounts, "device", Redacted.value(device));
    if (Option.isNone(code)) return yield* linkEnded;
    const row = yield* rows.first(`select * from "deviceCode" where "deviceCode" = ?`, code.value).pipe(Effect.map(Schema.decodeUnknownOption(Asked)), Effect.mapError(() => down));
    return { code: code.value, row: Option.getOrNull(row) };
  });

  const confirm = Effect.fn("hosted/Accounts.confirm")(function* (device: Redacted.Redacted<string>, yes: boolean) {
    const { row } = yield* requestOf(device);
    if (row === null || row.status !== "pending" || row.assertion === null || row.does === "removes" || new Date(row.expiresAt).getTime() <= (yield* Clock.currentTimeMillis)) return yield* linkEnded;
    yield* (yes ? passkeys.counts(row.userCode) : passkeys.drops(row.userCode));
    if (yes && row.does === "adds") yield* tells(row.userId);
    return { counts: yes };
  });

  const changes = Effect.fn("hosted/Accounts.changes")(function* (caller: { account: AccountId; token: string }, wanted: { readonly does: "adds" } | { readonly does: "removes"; readonly mark: string }) {
    const here = yield* passkeys.letIn(caller.token), held = yield* passkeys.held(caller.account, here ?? undefined), no = (message: string) => new SignUpRefused({ why: "passkey", message });
    if (wanted.does === "adds") {
      if (held.length >= MOST_PASSKEYS) return yield* no(`An account has ${MOST_PASSKEYS} passkeys at most. Remove one first, with naive passkey remove.`);
      return yield* asks(caller.account, "adds", []);
    }
    const goes = held.find((p) => plain(p.shown.mark) === plain(wanted.mark));
    if (goes === undefined) return yield* no("You have no passkey with that mark. Look at them with naive passkey list.");
    if (held.length === 1) return yield* no("This is your only passkey, so it stays: without it nobody could open your account again, and you could not either. Add another one first, with naive passkey add.");
    // Its sign-ins end with it, and this command line still has to tell the person's boxes.
    if (goes.shown.here) return yield* no("That passkey let this computer in. Run naive sign-out and naive sign-in, use another passkey, and then remove this one.");
    return yield* asks(caller.account, "removes", [], { row: goes.row, statement: passkeys.statement("removes", goes.key, yield* Clock.currentTimeMillis) });
  });

  const collect = Effect.fn("hosted/Accounts.collect")(function* (device: Redacted.Redacted<string>): Effect.fn.Return<Collected, SignUpRefused | Unavailable> {
    const { code, row } = yield* requestOf(device);
    // Better Auth deletes the row as it hands out the session, so the answer is read before. While the row waits nothing is
    // asked of Better Auth, or a touch between the two calls would hand out a session with no answer.
    if (row !== null && row.status === "pending" && new Date(row.expiresAt).getTime() > (yield* Clock.currentTimeMillis)) {
      if (row.assertion === null || row.does === "removes" || row.about === null) return { state: "waiting" };
      const waits = yield* passkeys.one("id", row.about);
      return waits === null ? yield* linkEnded : { state: "confirm", passkey: waits.shown };
    }
    if (row !== null && row.status === "denied" && row.does !== "signs-in") return yield* new SignUpRefused({ why: "closed-by-person", message: "That was closed on the page, or your passkeys changed in between. This changed nothing." });
    if (row !== null && row.status === "approved" && row.does !== "signs-in") {
      yield* rows.first(`delete from "deviceCode" where "userCode" = ?`, row.userCode).pipe(Effect.mapError(() => down));
      return { state: "changed" };
    }
    const granted = yield* asked(() => auth.api.deviceToken({ body: { grant_type: "urn:ietf:params:oauth:grant-type:device_code", device_code: code, client_id: COMMAND_LINE } })).pipe(
      Effect.catchTag("AuthRefused", (e): Effect.Effect<null, SignUpRefused | Unavailable> => {
        switch (e.code) {
          case "authorization_pending":
          case "slow_down": return Effect.succeed(null);
          case "access_denied": return Effect.fail(new SignUpRefused({ why: "closed-by-person", message: "You said on the page that this was not you. Nothing was signed in." }));
          case "expired_token":
          case "invalid_grant": return Effect.fail(linkEnded);
          default: return Effect.fail(down);
        }
      }),
    );
    if (granted === null) return { state: "waiting" };
    if (row === null || row.passkey === null || row.assertion === null || row.touched === null) return yield* down;
    yield* passkeys.keepsLetIn({ token: granted.access_token }, row.touched);
    return { state: "signed-in", session: Redacted.make(yield* seal(keys.accounts, "session", granted.access_token)), approved: { passkey: row.passkey, assertion: row.assertion } };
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

  const link = Effect.fn("hosted/Accounts.link")(function* (sealed: string, typed: string): Effect.fn.Return<Link, NotTyped | SignUpRefused | Unavailable> {
    const text = yield* unseal(keys.accounts, "link", sealed);
    if (Option.isNone(text)) return yield* linkEnded;
    const [code, key, device, at] = yield* Schema.decodeUnknownEffect(LinkText)(Buffer.from(text.value, "base64url").toString("utf8")).pipe(Effect.mapError(() => linkEnded));
    // Before anything is said of the request: whoever has the address alone does not learn whether it stands.
    if (!same(plain(typed), yield* codeOf(code))) return yield* notTyped;
    const found = yield* rows.first(`select * from "deviceCode" where "userCode" = ?`, code).pipe(Effect.map(Schema.decodeUnknownOption(Asked)), Effect.mapError(() => down));
    const row = Option.getOrNull(found);
    if (row === null || row.status !== "pending" || row.assertion !== null || new Date(row.expiresAt).getTime() <= Date.now()) return yield* linkEnded;
    const { userId: account, about, statement } = row, base = { account, userCode: code };
    if (row.does === "adds") return { ...base, does: "adds", about, statement };
    if (row.does === "removes") return about === null || statement === null ? yield* linkEnded : { ...base, does: "removes", about, statement };
    if (key === undefined || device === undefined || at === undefined) return yield* linkEnded;
    return { ...base, does: "signs-in", about, first: (yield* passkeys.held(account)).length === 0, statement: actsStatement(key, device, at) };
  });

  return { ask, start, again: opens, approve, added, confirm, changes, collect, who, stands, signOut, link };
}));
