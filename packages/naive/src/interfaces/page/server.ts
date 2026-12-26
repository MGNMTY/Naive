// Naive's own page, where a person who is asked something signs in and answers. The link a harness opens, /q/<question>, is an
// address and carries no right of its own: whoever opens it signs in, sees what waits for them and nothing of anybody else.
//
//   GET  /  /q/<question>  /first  /sign-up  the page: everything that waits, one question, a first passkey, or signing up
//   POST /api/sign-up/code  /prove  /about   a code by mail, the code typed, and their name and their business's (./sign-up.ts)
//   POST /api/sign-up/start                  a business that just began asks its founder something
//   POST /api/first                          what a browser needs to make the first passkey of whoever a link is for
//   GET  /api/questions  /api/questions/<q>  what waits for whoever is signed in
//   POST /api/questions/<q>/ask              a button was pressed: what the passkey must sign
//   POST /api/questions/<q>/answer           what the passkey signed
//   GET  /api/answers/<id>                   what became of an answer
//   GET  /m/<mail>                           the page: one mail as its reader will get it, before a yes
//   GET  /api/mails  /api/mails/<m>          the mails that wait for a yes, as they stand in Gmail now
//   POST /api/mails/<m>/ask  /answer         as for a question
//   GET  /accounts/gmail                     the page: connect a person's own Gmail to one of their businesses
//   GET  /api/accounts/gmail                 what is connected now
//   POST /api/accounts/gmail/ask             connect or disconnect was pressed: what the passkey must sign
//   POST /api/accounts/gmail/do              what it signed, and where to go on to sign in
//   GET  /api/accounts/gmail/<business>/<connection>  whether the sign-in at Google is done, and whose account it is
import { createServer } from "node:http";
import { NodeHttpServer } from "@effect/platform-node";
import { PgClient } from "@effect/sql-pg";
import { ByteSize, Effect, Layer, ManagedRuntime, type Redacted, Result, Schema } from "effect";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";
import { MaxBodySize } from "effect/http/HttpIncomingMessage";
import type { ServeError } from "effect/http/HttpServerError";
import type { SqlError } from "effect/sql/SqlError";
import { type CannotRun, Refused } from "../../core/effect/errors.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { ConnectionsLive, type Outside } from "../../engine/connections/port.ts";
import { NangoLive } from "../../engine/connections/nango.ts";
import { RecordsLive } from "../../store/postgres/records.ts";
import { Accounts, AccountsLive } from "./accounts.ts";
import { Answers, AnswersLive } from "./answers.ts";
import { pageScript } from "./browser/build.ts";
import { PAGE, STYLE } from "./browser/html.ts";
import { Mails, MailsLive } from "./mails.ts";
import { NoPost, Post, type PostShape } from "./post.ts";
import { AUTH_PATH, type LetIn, OPEN, SignIn, SignInLive } from "./sign-in.ts";
import { About, AskCode, beginFor, SignUp, SignUpLive, TypedCode } from "./sign-up.ts";
import type { Who } from "./signing.ts";
import { type Look, Pressed, type Site, siteOf, Touched, Wish } from "./statement.ts";

const SAFE = {
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "cache-control": "no-store", "cross-origin-opener-policy": "same-origin",
};
const STATUS: Readonly<Record<string, number>> = { "signed-out": 401, "other-site": 403, "not-signed": 403, "link-ended": 403, outside: 503, nothing: 404, "too-many": 429, "bad-request": 400, incomplete: 422 };
const say = (body: unknown, status = 200) => HttpServerResponse.jsonUnsafe(body, { status });
const refused = (why: string, message: string) => say({ why, message }, STATUS[why] ?? 409);
const Question = HttpRouter.schemaPathParams(Schema.Struct({ code: Schema.String.check(Schema.isPattern(/^[a-z0-9]{5}$/)) }));
const Answer = HttpRouter.schemaPathParams(Schema.Struct({ id: Schema.String.check(Schema.isUUID()) }));

const Mail = HttpRouter.schemaPathParams(Schema.Struct({ mail: Schema.String.check(Schema.isUUID()) }));
const Joining = HttpRouter.schemaPathParams(Schema.Struct({ business: Schema.String, connection: Schema.String }));

const cookieOf = Effect.map(HttpServerRequest.HttpServerRequest, (r) => r.headers["cookie"] ?? "");
const asker = Effect.gen(function* () {
  const who = yield* (yield* SignIn).who(yield* cookieOf);
  return who ?? (yield* new Refused({ rule: "signed-out", message: "Use your passkey to see this." }));
});
/** What the work gives, or why not, in words. What broke is logged here and never sent. */
const told = <A, E, R>(work: Effect.Effect<A, E, R>) => work.pipe(Effect.map((a) => HttpServerResponse.isHttpServerResponse(a) ? a : say(a)), Effect.catch((e) => {
  if (e instanceof Refused) return Effect.succeed(refused(e.rule, e.message));
  if (Schema.isSchemaError(e)) return Effect.succeed(refused("bad-request", "This is not an address or an answer Naive knows."));
  return Effect.logError("the page could not answer", e).pipe(Effect.as(say({ why: "unavailable", message: "Naive could not do that just now. Try again in a minute." }, 503)));
}));

const Routes = (site: Site, script: string, mayJoin: boolean) => {
  /** A request that acts must come from the page itself. */
  const fromPage = <A, E, R>(work: Effect.Effect<A, E, R>) => told(Effect.gen(function* () {
    if ((yield* HttpServerRequest.HttpServerRequest).headers["origin"] !== site.origin) return yield* new Refused({ rule: "other-site", message: "Only Naive's own page can do this." });
    return yield* work;
  }));
  const about = <A, E, R>(work: (_who: Who, _code: string) => Effect.Effect<A, E, R>) => Effect.flatMap(asker, (who) => Effect.flatMap(Question, ({ code }) => work(who, code)));
  const mail = <A, E, R>(work: (_who: Who, _mail: string) => Effect.Effect<A, E, R>) => Effect.flatMap(asker, (who) => Effect.flatMap(Mail, (m) => work(who, m.mail)));
  const file = (body: string, contentType: string) => Effect.succeed(HttpServerResponse.text(body, { contentType })), page = file(mayJoin ? PAGE : PAGE.replace(/<p id="new">.*<\/p>/, ""), "text/html; charset=utf-8");
  return HttpRouter.addAll([
    HttpRouter.route("GET", "/", page), HttpRouter.route("GET", "/q/:code", page), HttpRouter.route("GET", "/m/:mail", page), HttpRouter.route("GET", "/first", page), HttpRouter.route("GET", "/sign-up", page), HttpRouter.route("GET", "/accounts/gmail", page),
    HttpRouter.route("GET", "/page.js", file(script, "text/javascript; charset=utf-8")),
    HttpRouter.route("GET", "/page.css", file(STYLE, "text/css; charset=utf-8")),
    HttpRouter.route("POST", "/api/first", fromPage(Effect.gen(function* () {
      const { secret } = yield* HttpServerRequest.schemaBodyJson(Schema.Struct({ secret: Schema.String }));
      const { options, cookies } = yield* (yield* SignIn).first(secret), headers = new Headers({ "content-type": "application/json" });
      for (const c of cookies) headers.append("set-cookie", c);
      return HttpServerResponse.fromWeb(new Response(JSON.stringify(options), { headers }));
    }))),
    HttpRouter.route("POST", "/api/sign-up/code", fromPage(Effect.gen(function* () { return yield* (yield* SignUp).code(yield* HttpServerRequest.schemaBodyJson(AskCode)); }))),
    HttpRouter.route("POST", "/api/sign-up/prove", fromPage(Effect.gen(function* () { return yield* (yield* SignUp).prove(yield* HttpServerRequest.schemaBodyJson(TypedCode)); }))),
    HttpRouter.route("POST", "/api/sign-up/about", fromPage(Effect.gen(function* () { return yield* (yield* SignUp).about(yield* HttpServerRequest.schemaBodyJson(About)); }))),
    HttpRouter.route("POST", "/api/sign-up/start", fromPage(Effect.gen(function* () { return yield* (yield* SignUp).start(yield* asker); }))),
    HttpRouter.route("GET", "/api/questions", told(Effect.gen(function* () { return yield* (yield* Answers).look(yield* asker, null); }))),
    HttpRouter.route("GET", "/api/questions/:code", told(about((who, code) => Effect.flatMap(Answers, (a) => a.look(who, code))))),
    HttpRouter.route("POST", "/api/questions/:code/ask", fromPage(about((who, code) => Effect.gen(function* () { return yield* (yield* Answers).ask(who, code, yield* HttpServerRequest.schemaBodyJson(Pressed)); })))),
    HttpRouter.route("POST", "/api/questions/:code/answer", fromPage(about((who, code) => Effect.gen(function* () { return yield* (yield* Answers).answer(who, code, yield* HttpServerRequest.schemaBodyJson(Touched)); })))),
    HttpRouter.route("GET", "/api/mails", told(Effect.gen(function* () { return { is: "nothing", more: yield* (yield* Mails).waiting(yield* asker) } satisfies Look; }))),
    HttpRouter.route("GET", "/api/mails/:mail", told(mail((who, m) => Effect.flatMap(Mails, (x) => x.look(who, m))))),
    HttpRouter.route("POST", "/api/mails/:mail/ask", fromPage(mail((who, m) => Effect.gen(function* () { return yield* (yield* Mails).ask(who, m, yield* HttpServerRequest.schemaBodyJson(Pressed)); })))),
    HttpRouter.route("POST", "/api/mails/:mail/answer", fromPage(mail((who, m) => Effect.gen(function* () { return yield* (yield* Mails).answer(who, m, yield* HttpServerRequest.schemaBodyJson(Touched)); })))),
    HttpRouter.route("GET", "/api/answers/:id", told(Effect.gen(function* () { return yield* (yield* Answers).came(yield* asker, (yield* Answer).id); }))),
    HttpRouter.route("GET", "/api/accounts/gmail", told(Effect.gen(function* () { return yield* (yield* Accounts).list(yield* asker); }))),
    HttpRouter.route("POST", "/api/accounts/gmail/ask", fromPage(Effect.gen(function* () { return yield* (yield* Accounts).ask(yield* asker, yield* HttpServerRequest.schemaBodyJson(Wish)); }))),
    HttpRouter.route("POST", "/api/accounts/gmail/do", fromPage(Effect.gen(function* () { return yield* (yield* Accounts).does(yield* asker, yield* HttpServerRequest.schemaBodyJson(Touched)); }))),
    HttpRouter.route("GET", "/api/accounts/gmail/:business/:connection", told(Effect.gen(function* () { const { business, connection } = yield* Joining; return yield* (yield* Accounts).joined(yield* asker, business, connection); }))),
    HttpRouter.route("*", `${AUTH_PATH}/*`, told(Effect.gen(function* () {
      const request = yield* HttpServerRequest.HttpServerRequest;
      if (!OPEN.has(request.url.split("?")[0]!)) return yield* new Refused({ rule: "nothing", message: "There is nothing here." });
      return HttpServerResponse.fromWeb(yield* (yield* SignIn).handle(yield* HttpServerRequest.toWeb(request)));
    }))),
  ]).pipe(Layer.provide(HttpRouter.middleware(Effect.map(HttpServerResponse.setHeaders(SAFE))).layer));
};

/** `database` is the address of the records signed in as naive_page. What a person sees and answers goes through NAIVE_DATABASE_URL (../signed-in.ts). */
export type Serving = { readonly origin: string; readonly port: number; readonly database: Redacted.Redacted; readonly secret: Redacted.Redacted; /** The same database, signed in as naive_app. */ readonly records: Redacted.Redacted; /** The same database, signed in as naive_begin. Without it nobody can sign up here. */ readonly begins?: Redacted.Redacted | undefined };
export const ServerLive = (o: Serving, vendor: Layer.Layer<Outside> = NangoLive, mail: Layer.Layer<"naive/PagePost"> = NoPost): Layer.Layer<never, CannotRun | SqlError | ServeError, VentureServices> => Layer.unwrap(Effect.gen(function* () {
  const site = siteOf(o.origin), gmail = Layer.merge(AccountsLive(site), MailsLive(site)).pipe(Layer.provide(Layer.provideMerge(ConnectionsLive.pipe(Layer.provide(vendor)), RecordsLive).pipe(Layer.provide(PgClient.layer({ url: o.records, maxConnections: 4 })))));
  const post: PostShape = yield* Effect.provide(Post, o.begins ? mail : NoPost), services = yield* Effect.context<VentureServices>();
  const begins = o.begins ? yield* Effect.acquireRelease(Effect.sync(() => ManagedRuntime.make(PgClient.layer({ url: o.begins!, maxConnections: 2 }))), (r) => r.disposeEffect) : null;
  // Better Auth asks for this in the middle of adding a passkey, and it knows no Effect.
  const letIn: LetIn = (secret) => begins === null ? Promise.resolve(Result.fail(new Refused({ rule: "link-ended", message: "LINK_ENDED" }))) : begins.runPromise(beginFor(secret).pipe(Effect.provideContext(services), Effect.result, Effect.flatMap((r) => Result.isFailure(r) && !(r.failure instanceof Refused) ? Effect.die(r.failure) : Effect.succeed(r as Result.Result<string, Refused>))));
  return HttpRouter.serve(Routes(site, yield* pageScript, post.open), { disableLogger: true, disableListenLog: true }).pipe(
    Layer.provide(AnswersLive(site)), Layer.provide(gmail), Layer.provide(SignUpLive(site).pipe(Layer.provide(Layer.succeed(Post, post)))), Layer.provide(SignInLive(site, o.secret, o.database, letIn)), Layer.provide(PgClient.layer({ url: o.database, maxConnections: 4 })),
    Layer.provide(Layer.succeed(MaxBodySize, ByteSize.bytes(262_144))),
    Layer.provide(NodeHttpServer.layer(() => createServer(), { port: o.port, host: "127.0.0.1" })));
}));
