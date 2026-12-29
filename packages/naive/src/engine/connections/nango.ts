// Nango behind the connection port (EE-362, EE-553): the only code that knows Nango. Nango keeps every sign-in and
// refreshes it. Naive holds one key, NANGO_API_KEY, which goes to Nango's API and nowhere else, and never asks Nango for a
// sign-in's own tokens.
//
//   nangoOver   `Outside` over whichever HttpClient is in scope, so a test puts its own service there
//   NangoLive   the same over fetch
//
// Each request is one span with Nango's status and its id for the call. It holds no address of a request, because one
// names a sign-in, and none of what was sent. Our trace id is not sent.
//
// When Gmail itself says no, Nango answers 424 `script_http_error` with Gmail's own status under `upstream`. Once a
// person took the access away at Google, the same 424 holds Nango's own error inside, `invalid_credentials`, and its status is
// not Gmail's. No receipt of a real run shows either yet (./README.md). When Nango itself turns a call down (a 4xx of its
// own), the call never reached Gmail, so it failed. Every other failure of a change does not say whether Gmail acted,
// so it counts as no answer, and the change is looked up.

import { Config, DateTime, Effect, Layer, Redacted, Schedule, Schema } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest, type HttpClientResponse } from "effect/http";
import { NoAnswer, NotTaken, Outside, type OutsideError, SignInRefused, TurnedDown } from "./port.ts";

const API = "https://api.nango.dev";
const Link = Schema.Struct({ data: Schema.Struct({ connect_link: Schema.String, expires_at: Schema.String }) });
const SignIns = Schema.Struct({ connections: Schema.Array(Schema.Struct({ connection_id: Schema.String, provider_config_key: Schema.String, errors: Schema.Array(Schema.Struct({ type: Schema.String })) })) });
const Problem = Schema.Struct({ error: Schema.Struct({ code: Schema.String, payload: Schema.optional(Schema.Unknown), upstream: Schema.optional(Schema.Struct({ status: Schema.Number, body: Schema.optional(Schema.Unknown) })), original: Schema.optional(Schema.Struct({ status: Schema.String, output: Schema.optional(Schema.Unknown) })) }) });
type Problem = typeof Problem.Type["error"];

/** What Nango calls a sign-in it no longer has or can no longer renew. Deleting and calling name it differently. */
const GONE: ReadonlySet<string> = new Set(["invalid_credentials", "connection_not_found", "unknown_connection"]);
const Inside = Schema.Struct({ error: Schema.Struct({ code: Schema.String }) });
/** Nango's own error inside a tool's. Its code is a word, and Gmail's is a number. Pure. */
const insideOf = (payload: unknown): string | null => Schema.is(Inside)(payload) ? payload.error.code : null;
/** Google says "too many" with a 403 as well as a 429, and names it in the reason. Pure. */
const tooMany = (up: { readonly status: number; readonly body?: unknown }): boolean => up.status === 429 || up.status === 403 && /"reason":"(?:userRateLimitExceeded|rateLimitExceeded|dailyLimitExceeded|quotaExceeded)"/.test(JSON.stringify(up.body) ?? "");
/** How long to wait, in milliseconds, as the answer says it. Pure. */
const waitOf = (headers: Readonly<Record<string, string | undefined>>, now: number): number | null => {
  const after = Number(headers["retry-after"] ?? NaN), reset = Number(headers["x-ratelimit-reset"] ?? NaN);
  return Number.isFinite(after) ? after * 1000 : Number.isFinite(reset) ? Math.max(0, reset * 1000 - now) : null;
};

export const nangoOver = Layer.effect(Outside, Effect.gen(function* () {
  const http = yield* HttpClient.HttpClient;

  /** Why a call did not come back with a result. Nango's own words are left out: they may repeat what was sent. */
  const whyNot = (service: string, status: number, said: Problem | null, wait: number | null): OutsideError => {
    const inside = insideOf(said?.payload), code = inside ?? said?.code ?? "no reason given";
    const up = said?.upstream, gone = `${service} does not take this sign-in any more`;
    if (up && up.status < 500 && inside === null) {
      if (up.status === 401) return new SignInRefused({ service, message: `${gone} (401)` });
      if (tooMany(up)) return new NotTaken({ service, message: `${service} takes no more calls now`, wait });
      return new TurnedDown({ service, message: `${service} turned it down (${up.status})`, missing: up.status === 404 });
    }
    if (GONE.has(code)) return new SignInRefused({ service, message: `${gone} (${code})` });
    if (status === 429) return new NotTaken({ service, message: "too many calls at once", wait });
    if (status === 401 || status === 403) return new NotTaken({ service, message: `Naive's own key was not taken (${code})`, wait: null });
    return status < 500 && status !== 424 ? new TurnedDown({ service, message: `${service} turned it down (${status} ${code})` }) : new NoAnswer({ service, message: `the call failed on its way (${status} ${code})` });
  };

  const send = (service: string, request: HttpClientRequest.HttpClientRequest): Effect.Effect<unknown, OutsideError> => Effect.gen(function* () {
    const key = yield* Config.Redacted("NANGO_API_KEY").pipe(Effect.mapError(() => new NotTaken({ service, message: "Naive has no key for Nango: NANGO_API_KEY is not set", wait: null })));
    const response: HttpClientResponse.HttpClientResponse | null = yield* http.execute(request.pipe(HttpClientRequest.prependUrl(API), HttpClientRequest.acceptJson, HttpClientRequest.bearerToken(key))).pipe(
      Effect.provideService(HttpClient.TracerDisabledWhen, () => true),
      Effect.timeout(Outside.PATIENCE),
      // The cause holds the request, and the request holds the key.
      Effect.catch(() => Effect.succeed(null)));
    yield* Effect.annotateCurrentSpan({ "nango.status": response?.status ?? "none", ...(response?.headers["x-nango-invocation-id"] ? { "nango.call": response.headers["x-nango-invocation-id"] } : {}) });
    if (!response) return yield* new NoAnswer({ service, message: `no answer in ${Outside.PATIENCE}` });
    const body = yield* response.json.pipe(Effect.timeout(Outside.PATIENCE), Effect.mapError(() => new NoAnswer({ service, message: "the answer broke off" })));
    if (response.status < 300) return body;
    const said = yield* Schema.decodeUnknownEffect(Problem)(body).pipe(Effect.map((p) => p.error), Effect.orElseSucceed(() => null));
    if (response.status === 409) return said?.original?.status === "succeeded" ? said.original.output : yield* new NoAnswer({ service, message: "the same call was made before and did not succeed" });
    return yield* whyNot(service, response.status, said, waitOf(response.headers, DateTime.toEpochMillis(yield* DateTime.now)));
  }).pipe(Effect.withSpan("naive.nango", { kind: "client" }));

  /** A request that changes nothing outside is tried again when it was not taken or not answered. A long wait is told and not waited for. */
  const again = <A>(work: Effect.Effect<A, OutsideError>) => work.pipe(Effect.retry({
    schedule: Schedule.exponential("200 millis"), times: 3, while: (e) => e instanceof NoAnswer || e instanceof NotTaken && e.wait !== null && e.wait < 2000 }));
  const shaped = <A, I>(service: string, shape: Schema.Codec<A, I>, work: Effect.Effect<unknown, OutsideError>) =>
    Effect.flatMap(work, (b) => Schema.decodeUnknownEffect(shape)(b).pipe(Effect.mapError(() => new NoAnswer({ service, message: "Nango answered in a form its documentation does not have" }))));

  return Outside.of({
    link: ({ service, ref, outside }) => shaped(service, Link, again(send(service, HttpClientRequest.post(outside === null ? "/connect/sessions" : "/connect/sessions/reconnect").pipe(
      HttpClientRequest.bodyJsonUnsafe({ tags: { connection: ref }, ...(outside === null ? { allowed_integrations: [service] } : { connection_id: outside, integration_id: service }) }))))).pipe(
      Effect.map(({ data }) => ({ url: Redacted.make(data.connect_link), until: DateTime.makeUnsafe(data.expires_at) }))),
    find: ({ service, ref }) => shaped(service, SignIns, again(send(service, HttpClientRequest.get("/connections").pipe(HttpClientRequest.setUrlParams({ "tags[connection]": ref }))))).pipe(
      // Two sign-ins under one link are the same person trying twice. One that works goes before one that does not.
      Effect.map(({ connections }) => connections.filter((c) => c.provider_config_key === service).map((c) => ({ outside: c.connection_id, works: !c.errors.some((e) => e.type === "auth") })).toSorted((a, b) => Number(b.works) - Number(a.works))[0] ?? null)),
    forget: ({ service, outside }) => Effect.asVoid(again(send(service, HttpClientRequest.delete(`/connections/${encodeURIComponent(outside)}`).pipe(HttpClientRequest.setUrlParams({ provider_config_key: service }))))).pipe(
      Effect.catchTag("SignInRefused", () => Effect.void)),
    call: ({ service, outside, tool, input, key }) => {
      const once = send(service, HttpClientRequest.post(`/connections/${encodeURIComponent(outside)}/tools/${encodeURIComponent(tool)}/calls`).pipe(
        HttpClientRequest.setHeaders({ "Provider-Config-Key": service, ...(key === undefined ? {} : { "Nango-Dedup-Key": key }) }), HttpClientRequest.bodyJsonUnsafe({ input })));
      return key === undefined ? again(once) : once;
    },
  });
}));

export const NangoLive = nangoOver.pipe(Layer.provide(FetchHttpClient.layer));
