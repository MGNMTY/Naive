// The approval page and what it asks of. The link to a change, /approve/<draft>, is an address and carries no right of its own:
// whoever opens it signs in with a passkey, sees only what they may see, and answers only what is theirs to answer.
//
//   GET  /approve/<draft>                 the page
//   GET  /api/changes                     what waits for whoever asks (a signed-in browser, or a key in `authorization`)
//   GET  /api/changes/<draft>             one change in plain words
//   POST /api/changes/<draft>/question    a button was pressed: what the passkey must sign (a signed-in browser alone)
//   POST /api/changes/<draft>/answer      what the passkey signed (a signed-in browser alone)
import { createServer } from "node:http";
import { NodeHttpServer } from "@effect/platform-node";
import { PgClient } from "@effect/sql-pg";
import { ByteSize, Effect, Layer, Redacted, Schema } from "effect";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";
import { MaxBodySize } from "effect/http/HttpIncomingMessage";
import type { ServeError } from "effect/http/HttpServerError";
import type { SqlError } from "effect/sql/SqlError";
import { CannotRun, Refused } from "../../core/effect/errors.ts";
import { RecordsLive } from "../../store/postgres/records.ts";
import { Approvals, ApprovalsLive, type Asker } from "./approvals.ts";
import { pageScript } from "./page/build.ts";
import { PAGE, STYLE } from "./page/html.ts";
import { Answered, Asked, type Site } from "./question.ts";
import { AUTH_PATH, OPEN, SignIn, SignInLive } from "./sign-in.ts";

const SAFE = {
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "cache-control": "no-store", "cross-origin-opener-policy": "same-origin",
};
const STATUS: Readonly<Record<string, number>> = { "signed-out": 401, "no-access": 401, "person-only": 403, "not-yours": 403, "other-site": 403, "no-draft": 404, "bad-request": 400 };
const say = (body: unknown, status = 200) => HttpServerResponse.jsonUnsafe(body, { status });
const refused = (why: string, message: string) => say({ why, message }, STATUS[why] ?? 409);

const Link = HttpRouter.schemaPathParams(Schema.Struct({ draft: Schema.String.check(Schema.isUUID()) }));

const asker = Effect.gen(function* () {
  const { headers } = yield* HttpServerRequest.HttpServerRequest, approvals = yield* Approvals, signIn = yield* SignIn;
  const key = headers["authorization"]?.match(/^Bearer (.+)$/)?.[1];
  if (key !== undefined) return yield* approvals.byKey(key);
  const person = yield* signIn.who(headers["cookie"] ?? "");
  return person === null ? yield* new Refused({ rule: "signed-out", message: "Use your passkey to see this." }) : yield* approvals.byPasskey(person);
});

/** One answer of the platform: what the work gives, or why not, in words. What broke is logged here and never sent. */
const told = <A, E, R>(work: Effect.Effect<A, E, R>) => work.pipe(Effect.map((a) => say(a)), Effect.catch((e) => {
  if (e instanceof Refused) return Effect.succeed(refused(e.rule, e.message));
  if (Schema.isSchemaError(e)) return Effect.succeed(refused("bad-request", "This is not an address or an answer Naive knows."));
  return Effect.logError("an approval request failed", e).pipe(Effect.as(say({ why: "unavailable", message: "Naive could not do that just now. Nothing was changed. Try again in a minute." }, 503)));
}));

const Routes = (site: Site, script: string) => {
  /** A request that acts must come from the page itself. */
  const fromPage = <A, E, R>(work: (_who: Asker, _draft: string) => Effect.Effect<A, E, R>) => told(Effect.gen(function* () {
    const { headers } = yield* HttpServerRequest.HttpServerRequest;
    if (headers["origin"] !== site.origin) return yield* new Refused({ rule: "other-site", message: "Only Naive's own page can answer." });
    return yield* work(yield* asker, (yield* Link).draft);
  }));
  const file = (body: string, contentType: string) => Effect.succeed(HttpServerResponse.text(body, { contentType }));
  return HttpRouter.addAll([
    HttpRouter.route("GET", "/approve/:draft", file(PAGE, "text/html; charset=utf-8")),
    HttpRouter.route("GET", "/approve.js", file(script, "text/javascript; charset=utf-8")),
    HttpRouter.route("GET", "/approve.css", file(STYLE, "text/css; charset=utf-8")),
    HttpRouter.route("GET", "/api/changes", told(Effect.gen(function* () { return yield* (yield* Approvals).waiting(yield* asker); }))),
    HttpRouter.route("GET", "/api/changes/:draft", told(Effect.gen(function* () { const { draft } = yield* Link; return yield* (yield* Approvals).look(yield* asker, draft); }))),
    HttpRouter.route("POST", "/api/changes/:draft/question", fromPage((who, draft) => Effect.gen(function* () { return yield* (yield* Approvals).ask(who, draft, yield* HttpServerRequest.schemaBodyJson(Asked)); }))),
    HttpRouter.route("POST", "/api/changes/:draft/answer", fromPage((who, draft) => Effect.gen(function* () { return yield* (yield* Approvals).answer(who, draft, yield* HttpServerRequest.schemaBodyJson(Answered)); }))),
    HttpRouter.route("*", `${AUTH_PATH}/*`, Effect.gen(function* () {
      const request = yield* HttpServerRequest.HttpServerRequest;
      if (!OPEN.has(request.url.split("?")[0]!)) return refused("no-draft", "There is nothing here.");
      return HttpServerResponse.fromWeb(yield* (yield* SignIn).handle(yield* HttpServerRequest.toWeb(request)));
    }).pipe(Effect.catch((e) => Effect.logError("signing in failed", e).pipe(Effect.as(say({ why: "unavailable", message: "Signing in did not work just now. Try again in a minute." }, 503)))))),
  ]).pipe(Layer.provide(HttpRouter.middleware(Effect.map(HttpServerResponse.setHeaders(SAFE))).layer));
};

export type Serving = { readonly origin: string; readonly port: number; readonly approver: Redacted.Redacted<string>; readonly secret: Redacted.Redacted<string> };
export const siteOf = (origin: string): Site => ({ origin: new URL(origin).origin, domain: new URL(origin).hostname });

/** The server, with any more routes beside its own (./local/local.ts adds some for one machine). */
export const ServerLive = (o: Serving, more: ReturnType<typeof Routes> = Layer.empty): Layer.Layer<never, CannotRun | SqlError | ServeError> => Layer.unwrap(Effect.gen(function* () {
  const site = siteOf(o.origin);
  if (Redacted.value(o.secret).length < 32) return yield* new CannotRun({ message: "NAIVE_SIGN_IN_SECRET needs 32 characters or more" });
  const database = PgClient.layer({ url: o.approver });
  return HttpRouter.serve(Layer.mergeAll(Routes(site, yield* pageScript), more), { disableLogger: true, disableListenLog: true }).pipe(
    Layer.provide(ApprovalsLive(site)), Layer.provide(SignInLive(site, o.secret, o.approver)), Layer.provide(RecordsLive), Layer.provide(database),
    Layer.provide(Layer.succeed(MaxBodySize, ByteSize.bytes(65_536))),
    Layer.provide(NodeHttpServer.layer(() => createServer(), { port: o.port, host: "127.0.0.1" })));
}));
