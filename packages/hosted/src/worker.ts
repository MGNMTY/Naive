// The Naive platform's Worker: the entry point of what Naive hosts (D13). In front it answers for accounts: the command
// line's API, the one page for a passkey, OAuth for assistants, and an MCP endpoint that reads. Behind it are the boxes, one
// Durable Object each, reached at /b/<box>/. It finds out which account asks and passes the request on; the box decides, by
// signatures this Worker cannot make. It is run on one machine and is not deployed anywhere (not built).
//
// Each request builds its own services. Better Auth prepares itself with calls to the database, and on Workers a
// promise started by one request may not be awaited by another.
import { Clock, Effect, Layer, Logger, Option, Redacted, Schema } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { AccountsUnavailable, Accounts as BoxAccounts } from "../../naive/src/interfaces/hosted/accounts.ts";
import type { BoxEnv } from "../../naive/src/interfaces/hosted/box-object.ts";
import { toBoxes } from "../../naive/src/interfaces/hosted/front.ts";
import { TooMany } from "../../naive/src/interfaces/sign-up/contract.ts";
import { Accounts, AccountsLive, Platform } from "./accounts/accounts.ts";
import { ApiRoutes } from "./accounts/api.ts";
import { type PageAnswer, shownName, STEPS } from "./accounts/browser.ts";
import { Later } from "./accounts/later.ts";
import { type Limits, LimitsInDatabase } from "./accounts/limits.ts";
import { CloudflareMail, type EmailBinding, type Mail } from "./accounts/mail.ts";
import { answerMcp } from "./accounts/mcp.ts";
import { Passkeys, PasskeysLive } from "./accounts/passkeys.ts";
import { type DoorKind, Doors, placeOf } from "./accounts/place.ts";
import { type Database, type Rows, RowsInDatabase } from "./accounts/rows.ts";
import { sweep } from "./accounts/sweep.ts";
import { ALLOW_PAGE, API_PATH, type Keys, makeAuth, MCP_PATH, PASSKEY_PAGE } from "./accounts/settings.ts";
import { Boxes, BoxesLive } from "./accounts/boxes.ts";
import { PAGE, STYLE } from "./page/html.ts";

/** The class of every box and of the platform's own object, by the name wrangler.jsonc gives it. */
export { BoxObject as Box } from "../../naive/src/interfaces/hosted/box-object.ts";

/** The page's script, put here by build.ts. */
declare const PAGE_SCRIPT: string;

/** One of Cloudflare's rate limiters. */
type RateLimit = { readonly limit: (of: { key: string }) => Promise<{ success: boolean }> };

/** What the Worker is given, and the boxes behind it (BoxEnv). The four secrets are set by name and never written in a file. */
export type Env = BoxEnv & {
  readonly MAIL_FROM: string;
  readonly ACCOUNTS_SECRET: string;
  readonly ADDRESS_KEY: string;
  readonly TOKEN_SIGNING_KEY: string;
  readonly ACCOUNTS: Database;
  readonly EMAIL: EmailBinding;
  readonly PER_CONNECTION: RateLimit;
};

const Text = Schema.Struct({ PLATFORM_ORIGIN: Schema.String.check(Schema.isPattern(/^https?:\/\/[^/]+$/)), PASSKEY_DOMAIN: Schema.NonEmptyString, MAIL_FROM: Schema.NonEmptyString, ACCOUNTS_SECRET: Schema.String.check(Schema.isMinLength(32)), ADDRESS_KEY: Schema.String.check(Schema.isMinLength(32)), TOKEN_SIGNING_KEY: Schema.NonEmptyString, KEYS_MASTER: Schema.String.check(Schema.isPattern(/^[A-Za-z0-9+/]{43}=$/)) });

/** What Workers give beside the request: a way to go on after the answer. */
export type AfterAnswer = { readonly waitUntil: (work: Promise<unknown>) => void };

type Services = Accounts | Passkeys | Platform | Boxes | Rows | Mail | Limits | Doors | Later;

/** On every answer. The page may run its own script and nothing else, and no other site may frame it. */
const GUARDS = {
  "cache-control": "no-store",
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "permissions-policy": "publickey-credentials-create=(self), publickey-credentials-get=(self)",
} as const;

const guarded = (response: Response): Response => {
  const out = new Response(response.body, response);
  for (const [name, value] of Object.entries(GUARDS)) out.headers.set(name, value);
  return out;
};
const json = (body: unknown, status = 200, cookies: readonly string[] = []): Response => {
  const out = new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  for (const cookie of cookies) out.headers.append("set-cookie", cookie);
  return out;
};
const tooMany = ({ message }: TooMany): Response => json({ _tag: "TooMany", message }, 429);
const file = (body: string, type: string): Response => new Response(body, { headers: { "content-type": `${type}; charset=utf-8` } });

/** What names the caller's machine or network. It is taken off before any library sees the request. */
const NAMES_A_MACHINE = ["cf-connecting-ip", "cf-connecting-ipv6", "cf-pseudo-ipv4", "true-client-ip", "x-real-ip", "x-forwarded-for", "forwarded", "user-agent", "cf-ipcountry", "cf-ray"];
const nameless = (request: Request): Request => {
  const headers = new Headers(request.headers);
  for (const name of NAMES_A_MACHINE) headers.delete(name);
  return new Request(request, { headers });
};

const AUTHORIZE = `${API_PATH}/oauth2/authorize`;
/** The parts of Better Auth that are open as they are. With `authorize`, `token` and `register` below they are all of it: OAuth for assistants, and nothing about codes or passkeys. */
const OPEN: Readonly<Record<string, string>> = {
  [`${API_PATH}/oauth2/revoke`]: "POST",
  [`${API_PATH}/jwks`]: "GET",
};
/** The person is asked about an assistant every time, so a yes given once is never used again unseen. An assistant that asks
 *  not to have a question shown ("none") is told that one is needed: no yes is kept (browser.ts). */
const authorize = (request: Request): Request => {
  const url = new URL(request.url), prompt = (url.searchParams.get("prompt") ?? "").split(" ").filter(Boolean);
  if (prompt.includes("none") || prompt.includes("consent")) return request;
  url.searchParams.set("prompt", [...prompt, "consent"].join(" "));
  return new Request(url, request);
};
/** What an assistant may say about itself. The rest of RFC 7591, an address to write to among it, is dropped unread. */
const REGISTERS = ["client_name", "redirect_uris", "grant_types", "response_types", "token_endpoint_auth_method", "application_type", "scope"];

const register = Effect.fnUntraced(function* (request: Request) {
  yield* (yield* Doors).knock("register");
  const said: unknown = yield* Effect.promise(() => request.json().catch(() => null));
  if (typeof said !== "object" || said === null) return json({ error: "invalid_client_metadata" }, 400);
  const kept = Object.fromEntries(Object.entries(said).filter(([name]) => REGISTERS.includes(name)).map(([name, value]) => [name, name === "client_name" && typeof value === "string" ? shownName(value) : value]));
  const { auth } = yield* Platform;
  return yield* Effect.promise(() => auth.handler(new Request(request.url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(kept) })));
});

const TokenAnswer = Schema.Struct({ access_token: Schema.String });
const SessionClaim = Schema.fromJsonString(Schema.Struct({ sid: Schema.NonEmptyString }));
/** The claims of a token Better Auth just made, read and not judged. */
const claimsOf = (token: string): string => { try { return atob((token.split(".")[1] ?? "").replaceAll("-", "+").replaceAll("_", "/")); } catch { return ""; } };

/**
 * Trades an assistant's code or refresh token. By Better Auth's design a refresh token with `offline_access` outlives
 * the session it came from. Here it does not: a token that names no standing session is not handed out, so signing out
 * everywhere, or 30 days, ends an assistant and sends it back to the person.
 */
const token = Effect.fnUntraced(function* (request: Request) {
  const { auth } = yield* Platform;
  const response = yield* Effect.promise(() => auth.handler(request));
  if (!response.ok) return response;
  const made = yield* Effect.promise(() => response.clone().json()).pipe(Effect.flatMap(Schema.decodeUnknownEffect(TokenAnswer)), Effect.flatMap((t) => Schema.decodeUnknownEffect(SessionClaim)(claimsOf(t.access_token))), Effect.option);
  return Option.isSome(made) ? response : json({ error: "invalid_grant", error_description: "signed out" }, 400);
});

/** One step of the page: only from this origin, only as JSON. */
const step = Effect.fnUntraced(function* (request: Request, path: string) {
  const { site } = yield* Platform;
  if (request.headers.get("origin") !== site.origin || !(request.headers.get("content-type") ?? "").startsWith("application/json")) return json({ why: "not-this-page", message: "Open the address from your command line." }, 403);
  const body: unknown = yield* Effect.promise(() => request.json().catch(() => null));
  return yield* STEPS[path]!(body, request.headers.get("cookie")).pipe(
    Effect.map((said: PageAnswer) => json(said.body, 200, said.cookies)),
    Effect.catchTags({
      PageRefused: (e) => Effect.succeed(json({ why: e.why, message: e.message }, 422)),
      SignUpRefused: (e) => Effect.succeed(json({ why: e.why, message: e.message }, 422)),
      TooMany: (e) => Effect.succeed(json({ why: "too-many", message: e.message }, 429)),
      Unavailable: (e) => Effect.succeed(json({ why: "unavailable", message: e.message }, 503)),
    }),
  );
});

/** Before an account founds a box: it is counted, and the platform's own object hears of the passkeys the account has now. */
const founds = (doors: Doors["Service"], passkeys: Passkeys["Service"], boxes: Boxes["Service"]) => (account: string): Effect.Effect<Response | null> => doors.knock("ask").pipe(
  Effect.andThen(passkeys.changes(account)), Effect.flatMap((changes) => boxes.tells(account, changes)), Effect.as(null),
  Effect.catchTag("TooMany", (e) => Effect.succeed(tooMany(e))),
  Effect.catch(() => Effect.succeed(json({ refused: "not-now", message: "this cannot be answered now; send the same again" }, 503))),
);

/** The account whose session a request to a box carries. A cookie is never read here. */
const accountOf = (accounts: Accounts["Service"]) => (headers: Headers) => {
  const session = /^Bearer (\S+)$/i.exec(headers.get("authorization") ?? "")?.[1];
  if (session === undefined) return Effect.succeedNone;
  return accounts.who(Redacted.make(session)).pipe(Effect.map(({ account }) => Option.some<string>(account)), Effect.catchTags({ SignedOut: () => Effect.succeedNone, Unavailable: (cause) => Effect.fail(new AccountsUnavailable({ cause })) }));
};

const route = Effect.fnUntraced(function* (request: Request, env: Env) {
  const { auth, site } = yield* Platform;
  const url = new URL(request.url);
  const { pathname } = url;
  // A passkey belongs to one domain, and so does this page. Any other name for this Worker is turned away.
  if (url.origin !== site.origin) return new Response(`This is Naive's platform under another name. It lives at ${site.origin}.\n`, { status: 421 });
  const plain = nameless(request);
  if (request.method === "GET" && (pathname === PASSKEY_PAGE || pathname === ALLOW_PAGE)) return file(PAGE, "text/html");
  if (request.method === "GET" && pathname === "/passkey.js") return file(PAGE_SCRIPT, "text/javascript");
  if (request.method === "GET" && pathname === "/passkey.css") return file(STYLE, "text/css");
  if (request.method === "POST" && Object.hasOwn(STEPS, pathname)) return yield* step(plain, pathname);
  if (pathname === MCP_PATH) return request.method === "POST" ? yield* answerMcp(plain) : new Response(null, { status: 405, headers: { allow: "POST" } });
  if (pathname === `${API_PATH}/oauth2/register` && request.method === "POST") return yield* register(plain).pipe(Effect.catchTag("TooMany", (e) => Effect.succeed(tooMany(e))));
  if (pathname === `${API_PATH}/oauth2/token` && request.method === "POST") return yield* token(plain);
  if (pathname === AUTHORIZE && request.method === "GET") return yield* Effect.promise(() => auth.handler(authorize(plain)));
  if (OPEN[pathname] === request.method || (request.method === "GET" && pathname.startsWith("/.well-known/"))) return yield* Effect.promise(() => auth.handler(plain));
  if (pathname.startsWith("/b/")) return yield* toBoxes(plain, env, founds(yield* Doors, yield* Passkeys, yield* Boxes)).pipe(Effect.provideService(BoxAccounts, { who: accountOf(yield* Accounts) }));
  if (pathname.startsWith("/v1/")) {
    const context = yield* Effect.context<Services>();
    const api = HttpRouter.toWebHandler(ApiRoutes.pipe(Layer.provide(Layer.succeedContext(context)), Layer.provideMerge(HttpServer.layerServices)), { disableLogger: true });
    return yield* Effect.promise(() => api.handler(plain)).pipe(Effect.ensuring(Effect.promise(() => api.dispose())));
  }
  return new Response("Not found\n", { status: 404 });
});

/** What one place asks for in a minute is counted by the hash of its network, for the doors that cost something. */
const doorsOf = Effect.fnUntraced(function* (env: Env, keys: Keys, request: Request, later: Later["Service"]) {
  const now = yield* Clock.currentTimeMillis, place = yield* placeOf(keys.accounts, request.headers.get("cf-connecting-ip") ?? "", now);
  return Doors.of({
    place,
    knock: Effect.fnUntraced(function* (kind: DoorKind) {
      const { success } = yield* Effect.promise(() => env.PER_CONNECTION.limit({ key: `${kind}/${place.near}` }));
      if (!success) return yield* new TooMany({ message: "That is a lot of requests from one place. Wait a minute." });
      yield* later(sweep(env.ACCOUNTS));
    }),
  });
});

/** The Worker. It fails closed: with a setting missing it answers nothing. */
export default {
  fetch: (request: Request, env: Env, context: AfterAnswer): Promise<Response> => {
    const logs = Logger.layer([Logger.consoleJson]);
    const later = Later.of((work) => Effect.sync(() => context.waitUntil(Effect.runPromise(work.pipe(Effect.catchCause(() => Effect.logError("work after an answer failed")), Effect.provide(logs))))));
    const answer = Effect.gen(function* () {
      const text = yield* Schema.decodeUnknownEffect(Text)(env);
      const site = { origin: text.PLATFORM_ORIGIN, passkeyDomain: text.PASSKEY_DOMAIN };
      const keys = { accounts: Redacted.make(text.ACCOUNTS_SECRET), address: Redacted.make(text.ADDRESS_KEY), signing: Redacted.make(text.TOKEN_SIGNING_KEY) };
      const base = Layer.mergeAll(Layer.sync(Platform, () => ({ auth: makeAuth(site, keys, env.ACCOUNTS), site, keys })), CloudflareMail(env.EMAIL, text.MAIL_FROM), LimitsInDatabase(env.ACCOUNTS), RowsInDatabase(env.ACCOUNTS), BoxesLive(env), Layer.succeed(Later, later), Layer.effect(Doors, doorsOf(env, keys, request, later)));
      return yield* route(request, env).pipe(Effect.provide(AccountsLive.pipe(Layer.provideMerge(PasskeysLive), Layer.provideMerge(base))));
    });
    return Effect.runPromise(answer.pipe(
      Effect.map(guarded),
      // The cause may quote what a person sent, so only the fact is logged.
      Effect.catchCause(() => Effect.logError("a request failed").pipe(Effect.as(guarded(json({ _tag: "Unavailable", message: "Naive could not answer just now. Try again in a minute." }, 503))))),
      Effect.provide(logs),
    ));
  },
};
