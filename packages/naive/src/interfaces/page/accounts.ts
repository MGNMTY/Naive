// A person connects their own Gmail to one of their businesses on Naive's page, or ends that
// (docs/master/A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md, part 4, EE-554).
//
//   a button is pressed -> the passkey signs exactly that wish -> a fresh link to Google -> Google's own answer -> whose account it is
//
// The sign-in itself, its record and its rights are the connection port's (../../engine/connections/port.ts). The link holds a
// secret: it goes to the browser that signed the wish, and is neither logged nor kept.
import { Context, Effect, Layer, Redacted, Schema } from "effect";
import type * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { isNaiveError, type NaiveError, Refused } from "../../core/effect/errors.ts";
import { GMAIL } from "../../engine/connections/gmail.ts";
import { type ConnectionError, Connections } from "../../engine/connections/port.ts";
import { Records } from "../../store/postgres/records.ts";
import { type Key, signing, type Who } from "./signing.ts";
import { type Account, type GoSignIn, type Joined, type Site, type Touched, type ToTouch, Wish } from "./statement.ts";

type Failure = NaiveError | SqlError;
export type AccountsShape = {
  /** One slot for each business where this person may connect an account. */
  readonly list: (_who: Who) => Effect.Effect<readonly Account[], Failure>;
  readonly ask: (_who: Who, _wish: Wish) => Effect.Effect<ToTouch, Failure>;
  /** Does what was signed. A wish to connect gives where to go on; one to disconnect gives nothing. */
  readonly does: (_who: Who, _touched: Touched) => Effect.Effect<GoSignIn | null, Failure>;
  readonly joined: (_who: Who, _business: string, _connection: string) => Effect.Effect<Joined, Failure>;
};
export const Accounts = Context.Service<"naive/PageAccounts", AccountsShape>("naive/PageAccounts");

const refuse = (rule: string, message: string) => new Refused({ rule, message });
const NOTHING = refuse("nothing", "There is no such account of yours here.");
const WORDS: Readonly<Record<string, string>> = {
  "another-account": "You signed in to a different mailbox than before. Sign in to the same one, or disconnect it first and then connect the other one.",
  "connection-ended": "This connection was ended. Connect your Gmail again to make a new one.",
  "no-connection": NOTHING.message,
};
/** What the port could not do, as a person can act on it. */
const toldOf = (e: ConnectionError): Effect.Effect<never, NaiveError> => {
  if (e instanceof Refused) return Effect.fail(refuse(e.rule, WORDS[e.rule] ?? e.message));
  if (isNaiveError(e)) return Effect.fail(e);
  return Effect.logWarning(`Gmail could not be reached for a sign-in: ${e._tag}: ${e.message}`).pipe(Effect.andThen(Effect.fail(refuse("outside", "Google could not be asked just now. Nothing was changed. Try again in a minute."))));
};
const inWords = <A>(work: Effect.Effect<A, ConnectionError>): Effect.Effect<A, NaiveError> => Effect.catch(work, toldOf);
const CODE = `account:${GMAIL.id}`;
const mayConnect = (k: Key): boolean => k.writes.some((t) => t === "*" || t === "connection");
const Signed = Schema.fromJsonString(Schema.Struct(Wish.fields));

export const AccountsLive = (site: Site): Layer.Layer<"naive/PageAccounts", never, SqlClient.SqlClient | Connections | "naive/BusinessRecords"> => Layer.effect(Accounts, Effect.gen(function* () {
  const { keys, ask, signed } = yield* signing(site), port = yield* Connections, records = yield* Records;
  const mine = (who: Who) => Effect.map(keys(who, "5 minutes"), (all) => all.filter(mayConnect));
  const keyTo = (who: Who, business: string) => Effect.flatMap(mine(who), (all) => { const k = all.find((x) => x.business === business); return k ? Effect.succeed(k) : Effect.fail(NOTHING); });
  const sessionOf = (k: Key) => records.connect(k.key);

  const list: AccountsShape["list"] = Effect.fn("page.accounts")(function* (who) {
    return yield* Effect.forEach(yield* mine(who), (k) => Effect.gen(function* () {
      const session = yield* sessionOf(k), slot = { business: k.business, called: k.called };
      for (const r of (yield* records.list(session, "connection")).filter((c) => c.value["system"] === GMAIL.terms["system"] && (c.value["status"] === "connected" || c.value["status"] === "failing"))) {
        const now = yield* port.signedIn(session, GMAIL, r.id).pipe(
          Effect.map((s): Account => s.is === "connected" ? { ...slot, connection: r.id, is: "connected", account: s.account } : { ...slot, connection: r.id, is: "broken", account: null }),
          // A connection of somebody else in the business is not shown here.
          Effect.catch((e) => e instanceof Refused && e.rule === "no-connection" ? Effect.succeed(null) : Effect.succeed<Account>({ ...slot, connection: r.id, is: e instanceof Refused || e._tag === "SignInRefused" ? "broken" : "unknown", account: null })));
        if (now) return now;
      }
      return { ...slot, connection: null, is: "none", account: null } satisfies Account;
    }), { concurrency: 4 });
  });
  const does: AccountsShape["does"] = Effect.fn("page.account.do")(function* (who, touched) {
    const wish = yield* Schema.decodeUnknownEffect(Signed)(yield* signed(who, CODE, touched)).pipe(Effect.catchTag("SchemaError", Effect.orDie));
    const session = yield* sessionOf(yield* keyTo(who, wish.business));
    if (wish.does === "disconnect") { yield* inWords(port.end(session, wish.connection ?? "")); return null; }
    const { connection, link } = yield* inWords(port.askToSignIn(session, GMAIL)), url = URL.parse(Redacted.value(link.url));
    if (url?.protocol !== "https:") return yield* refuse("outside", "The address to sign in at is not a safe one, so it is not opened.");
    return { connection, url: url.href };
  });
  return {
    list, does,
    ask: Effect.fn("page.account.ask")(function* (who, wish) { yield* keyTo(who, wish.business); return yield* ask(who, { business: wish.business, code: CODE }, wish); }),
    joined: Effect.fn("page.account.joined")(function* (who, business, connection) { return yield* inWords(port.signedIn(yield* sessionOf(yield* keyTo(who, business)), GMAIL, connection)); }),
  };
}));
