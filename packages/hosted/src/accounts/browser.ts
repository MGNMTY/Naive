// What the one page may ask the platform for. The page is only for touching a passkey, and for saying yes to an
// assistant: everything else is typed in the command line.
//
// These are the only ways in from a browser. Better Auth's own endpoints for codes, passkeys and device requests are
// not reachable from outside (worker.ts): its device endpoint takes any account id, and its passkey endpoint puts what
// it is given in the address, which servers log.
import { Clock, Data, Effect, Schema } from "effect";
import { challengeOf, notApproved, readingStatement, ReadingStatement, type Statement } from "../../../naive/src/interfaces/hosted/approval.ts";
import { SignUpRefused, type TooMany, Unavailable } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { Accounts, asked, type AuthRefused, compareCode, linkEnded, Platform } from "./accounts.ts";
import { spkiOf } from "./passkey-key.ts";
import { Doors } from "./place.ts";
import { Rows } from "./rows.ts";
import { seal, unseal } from "./seal.ts";
import { ALLOW_PAGE, API_PATH, PASSKEY_PAGE, tokenKeyOf } from "./settings.ts";

/** How long the browser itself stays signed in after a touch, to answer one assistant's request. */
const BROWSER_MINUTES = 10;

/** A step of the page is refused. `message` is what the page shows. */
export class PageRefused extends Data.TaggedError("PageRefused")<{ readonly why: "not-this-page" | "other-account" | "has-passkey" | "no-passkey" | "touch-again" | "not-understood"; readonly message: string }> {}

/** What the page gets back: a body, and the cookies Better Auth set on the way. */
export type PageAnswer = { readonly body: unknown; readonly cookies: readonly string[] };
const answer = (body: unknown, cookies: readonly string[] = []): PageAnswer => ({ body, cookies });

const Response_ = Schema.Record(Schema.String, Schema.Unknown);
const LinkBody = Schema.Struct({ link: Schema.String });
const AddBody = Schema.Struct({ link: Schema.String, response: Response_ });
const TouchBody = Schema.Struct({ response: Response_, link: Schema.optionalKey(Schema.String), query: Schema.optionalKey(Schema.String) });
const QueryBody = Schema.Struct({ query: Schema.String });
const AnswerBody = Schema.Struct({ query: Schema.String, allow: Schema.Boolean, grant: Schema.optionalKey(Schema.String), response: Schema.optionalKey(Response_) });
const TouchOptions = Schema.Struct({ link: Schema.optionalKey(Schema.String) });
/** The parts of a browser's answer that say which passkey was used, and prove it. */
const Touched = Schema.Struct({ id: Schema.NonEmptyString, response: Schema.Struct({ clientDataJSON: Schema.NonEmptyString, authenticatorData: Schema.NonEmptyString, signature: Schema.NonEmptyString }) });

const read = <S extends Schema.Constraint & { readonly DecodingServices: never }>(schema: S, body: unknown) =>
  Schema.decodeUnknownEffect(schema)(body).pipe(Effect.mapError(() => new PageRefused({ why: "not-understood", message: "The page sent something Naive does not read. Open the address from your command line again." })));

const down = new Unavailable({ message: "Naive could not answer just now. Try again in a minute." });

/** An assistant's word for itself as a person may be shown it: one short line, and nothing in it that hides or turns round. */
export const shownName = (said: string): string => {
  const plain = [...said.replace(/\s+/g, " ").replace(/\p{C}/gu, "").trim()];
  return plain.length === 0 ? "An assistant with no name" : plain.length <= 80 ? plain.join("") : `${plain.slice(0, 79).join("")}\u2026`;
};
/** Where an answer goes: the host, or the whole address when it has none, as an app's own address does. */
const sendsTo = (address: string): string => {
  const url = URL.parse(address);
  return url === null ? "nowhere Naive can read" : url.host || `${url.protocol}${url.pathname}`;
};

/** The cookies of a request without the browser's own session, so whoever is signed in there has no part in a step. */
const withoutSession = (cookie: string | null): string => (cookie ?? "").split(/;\s*/).filter((c) => c !== "" && !c.split("=")[0]!.endsWith("session_token")).join("; ");
const isSessionCookie = (setCookie: string): boolean => setCookie.split(";")[0]!.split("=")[0]!.endsWith("session_token");
const shortLived = (setCookie: string): string => (isSessionCookie(setCookie) ? setCookie.replace(/Max-Age=\d+/i, `Max-Age=${BROWSER_MINUTES * 60}`) : setCookie);

const passkeyRefusal = (e: AuthRefused): PageRefused | SignUpRefused | Unavailable => {
  switch (e.code) {
    case "HAS_PASSKEY": return new PageRefused({ why: "has-passkey", message: "This account already has a passkey, so a mailed code cannot add another one. Open the address again and touch the passkey you have." });
    case "LINK_ENDED": return linkEnded;
    case "CHALLENGE_NOT_FOUND": return new PageRefused({ why: "touch-again", message: "That took too long, or was done already. Try again." });
    case "PASSKEY_NOT_FOUND": return new PageRefused({ why: "no-passkey", message: "Naive does not know that passkey. Choose the one you made for Naive." });
    default: return e.status >= 500 ? down : new PageRefused({ why: "touch-again", message: "The passkey was not accepted. Try again, and use the passkey you made for Naive." });
  }
};

/** Sends one request into Better Auth and returns its body and cookies, or its refusal. */
const through = Effect.fnUntraced(function* (path: string, body: unknown, cookie: string) {
  const { auth, site } = yield* Platform;
  const response = yield* asked(() => auth.handler(new Request(`${site.origin}${API_PATH}${path}`, { method: "POST", headers: { "content-type": "application/json", origin: site.origin, ...(cookie ? { cookie } : {}) }, body: JSON.stringify(body) })));
  const json = yield* Effect.promise(() => response.json().catch(() => ({})) as Promise<Record<string, unknown>>);
  if (!response.ok) return yield* asked(() => Promise.reject({ body: json, statusCode: response.status }));
  return { json, cookies: response.headers.getSetCookie() };
});

/** What the browser is asked for: a passkey of this domain, over the hash of exactly this statement. */
const optionsFor = (domain: string, statement: Statement) => ({ challenge: challengeOf(statement), rpId: domain, userVerification: "required", timeout: 300_000 });

/** The passkey's answer to a statement, checked as every box will check it again, and only if it is this account's passkey. */
const approvedBy = Effect.fnUntraced(function* (account: string, statement: Statement, response: unknown) {
  const { auth, site } = yield* Platform;
  const { id, response: { clientDataJSON, authenticatorData, signature } } = yield* read(Touched, response);
  const row = yield* asked(() => auth.$context.then((ctx) => ctx.adapter.findOne<{ userId: string; publicKey: string }>({ model: "passkey", where: [{ field: "credentialID", value: id }] }))).pipe(Effect.mapError(() => down));
  if (row === null) return yield* new PageRefused({ why: "no-passkey", message: "Naive does not know that passkey. Choose the one you made for Naive." });
  if (row.userId !== account) return yield* new PageRefused({ why: "other-account", message: "That passkey belongs to another account, so nothing was signed in. Use the passkey of the address you typed." });
  const passkey = spkiOf(row.publicKey), assertion = { client_data: clientDataJSON, authenticator_data: authenticatorData, signature };
  if (passkey === null || notApproved(site, passkey, statement, assertion) !== null) return yield* new PageRefused({ why: "touch-again", message: "The passkey was not accepted. Try again, and use the passkey you made for Naive." });
  return { passkey, assertion };
});

/** The account signed in in this browser, for answering an assistant, and that sign-in's id. */
const browserAccount = Effect.fnUntraced(function* (cookie: string) {
  const { auth } = yield* Platform;
  const found = yield* asked(() => auth.api.getSession({ headers: new Headers({ cookie }) })).pipe(Effect.mapError(() => down));
  if (!found) return yield* new PageRefused({ why: "touch-again", message: "Touch your passkey first. Go back to your assistant and connect again." });
  return { account: found.user.id, session: found.session.id };
});
/** What the person is asked to approve about an assistant, sealed, so the page brings back the words it showed. */
const Grant = Schema.fromJsonString(ReadingStatement);
const grantEnded = new PageRefused({ why: "touch-again", message: "That request has ended. Go back to your assistant and connect again." });

type Step = (body: unknown, cookie: string | null) => Effect.Effect<PageAnswer, PageRefused | SignUpRefused | TooMany | Unavailable, Accounts | Platform | Rows | Doors>;

export const STEPS: Readonly<Record<string, Step>> = {
  /** What the page shows first: which device asked, until when it may act, and whether a passkey is added before. */
  [`${PASSKEY_PAGE}/request`]: Effect.fn("hosted/page.request")(function* (body: unknown) {
    const link = yield* (yield* Accounts).link((yield* read(LinkBody, body)).link);
    return answer({ first: link.first, compare: compareCode(link.userCode), device: link.statement.device, until: link.statement.until });
  }),

  [`${PASSKEY_PAGE}/add/options`]: Effect.fn("hosted/page.addOptions")(function* (body: unknown, cookie: string | null) {
    const link = yield* (yield* Accounts).link((yield* read(LinkBody, body)).link);
    const { auth } = yield* Platform;
    // Each question for a passkey is a row, so asking for one is counted.
    yield* (yield* Doors).knock("page");
    const made = yield* asked(() => auth.api.generatePasskeyRegistrationOptions({ query: { context: link.userCode }, headers: new Headers({ cookie: withoutSession(cookie) }), returnHeaders: true })).pipe(Effect.mapError(passkeyRefusal));
    return answer(made.response, made.headers.getSetCookie());
  }),

  [`${PASSKEY_PAGE}/add/verify`]: Effect.fn("hosted/page.addVerify")(function* (body: unknown, cookie: string | null) {
    const { link, response } = yield* read(AddBody, body);
    yield* (yield* Accounts).link(link);
    yield* through("/passkey/verify-registration", { response }, withoutSession(cookie)).pipe(Effect.mapError(passkeyRefusal));
    // Having a passkey approves nothing. The page asks for it next.
    return answer({ added: true });
  }),

  [`${PASSKEY_PAGE}/touch/options`]: Effect.fn("hosted/page.touchOptions")(function* (body: unknown, cookie: string | null) {
    const { link } = yield* read(TouchOptions, body), { auth, site } = yield* Platform;
    if (link !== undefined) return answer(optionsFor(site.passkeyDomain, (yield* (yield* Accounts).link(link)).statement));
    yield* (yield* Doors).knock("page");
    const made = yield* asked(() => auth.api.generatePasskeyAuthenticationOptions({ headers: new Headers({ cookie: withoutSession(cookie) }), returnHeaders: true })).pipe(Effect.mapError(passkeyRefusal));
    return answer(made.response, made.headers.getSetCookie());
  }),

  /** A touch approves a device's key (a link), or signs this browser in to answer an assistant (the query it came with). */
  [`${PASSKEY_PAGE}/touch/verify`]: Effect.fn("hosted/page.touchVerify")(function* (body: unknown, cookie: string | null) {
    const { link, query, response } = yield* read(TouchBody, body), accounts = yield* Accounts;
    if (link !== undefined) {
      const asks = yield* accounts.link(link);
      yield* accounts.approve(asks, yield* approvedBy(asks.account, asks.statement, response));
      return answer({ done: true });
    }
    if (query === undefined) return yield* new PageRefused({ why: "not-this-page", message: "Nothing asked for a passkey. Start in your command line with naive sign-up." });
    const touched = yield* through("/passkey/verify-authentication", { response, oauth_query: query }, withoutSession(cookie)).pipe(Effect.mapError(passkeyRefusal));
    return answer({ next: touched.json["url"] }, touched.cookies.map(shortLived));
  }),

  /** "This was not me": the request ends, and the command line that made it is told. */
  [`${PASSKEY_PAGE}/refuse`]: Effect.fn("hosted/page.refuse")(function* (body: unknown) {
    const { userCode } = yield* (yield* Accounts).link((yield* read(LinkBody, body)).link);
    const { auth } = yield* Platform;
    yield* asked(() => auth.$context.then((ctx) => ctx.adapter.update({ model: "deviceCode", where: [{ field: "userCode", value: userCode }, { field: "status", value: "pending" }], update: { status: "denied" } }))).pipe(Effect.mapError(() => down));
    return answer({ done: true });
  }),

  /** What an assistant asks for. Its name is its own word for itself, so the page says so and shows where it sends. */
  [`${ALLOW_PAGE}/request`]: Effect.fn("hosted/page.allowRequest")(function* (body: unknown, cookie: string | null) {
    const params = new URLSearchParams((yield* read(QueryBody, body)).query), id = params.get("client_id") ?? "";
    yield* browserAccount(cookie ?? "");
    const { auth, site, keys } = yield* Platform;
    const client = yield* asked(() => auth.api.getOAuthClientPublic({ query: { client_id: id }, headers: new Headers({ cookie: cookie ?? "" }) })).pipe(Effect.mapError(() => new PageRefused({ why: "not-this-page", message: "Naive does not know that assistant. Go back to it and connect again." })));
    const assistant = shownName(client.client_name ?? ""), statement = readingStatement(id, assistant, tokenKeyOf(keys.signing), yield* Clock.currentTimeMillis);
    const grant = yield* seal(keys.accounts, "grant", JSON.stringify(statement));
    return answer({ assistant, sends_to: sendsTo(params.get("redirect_uri") ?? ""), until: statement.until, grant, options: optionsFor(site.passkeyDomain, statement) });
  }),

  [`${ALLOW_PAGE}/answer`]: Effect.fn("hosted/page.allowAnswer")(function* (body: unknown, cookie: string | null) {
    const { query, allow, grant = "", response } = yield* read(AnswerBody, body), { account, session } = yield* browserAccount(cookie ?? "");
    if (allow) {
      const { keys } = yield* Platform, rows = yield* Rows, text = yield* unseal(keys.accounts, "grant", grant);
      const statement = yield* Schema.decodeUnknownEffect(Grant)(text._tag === "Some" ? text.value : "").pipe(Effect.mapError(() => grantEnded));
      if (statement.client !== new URLSearchParams(query).get("client_id")) return yield* grantEnded;
      const { assertion } = yield* approvedBy(account, statement, response);
      // Kept before the assistant gets a token, so no token is out that no box would take.
      yield* rows.first(`insert or replace into "letIn" ("session", "client", "statement", "assertion") values (?, ?, ?, ?)`, session, statement.client, JSON.stringify(statement), JSON.stringify(assertion)).pipe(Effect.mapError(() => down));
    }
    const said = yield* through("/oauth2/consent", { accept: allow, oauth_query: query }, cookie ?? "").pipe(Effect.mapError(() => grantEnded));
    // Better Auth keeps a yes, and would answer the next request with it. Here each request is a question of its own.
    yield* (yield* Rows).first(`delete from "oauthConsent" where "userId" = ?`, account).pipe(Effect.mapError(() => down));
    return answer({ next: said.json["url"] ?? said.json["redirect_uri"] });
  }),
};
