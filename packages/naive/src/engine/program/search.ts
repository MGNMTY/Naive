// Naive's own web search (docs/master/B15-programs/searching-the-web.md, EE-547): one step that asks a search service a
// question and gives back pages, or the exact reason it could not. A harness's own search is never one of the services.
//
//   const search = yield* WebSearch;
//   yield* search.ready(dir);                                  // the service the founder chose, or why there is none
//   const found = yield* search.find(dir, { query, objective });   // { service, request, cost, pages }
//
// Where the service comes from: the business's naive.config.json `search` block (service, key_env, base_url), which a
// person sets, and with none there, Exa on our own account (EXA_API_KEY, NAIVE_SEARCH_BASE_URL). The key is named and never
// written, as a model's is (../../core/effect/model.ts): it is read at the call and put in the one header its service
// wants. With no such variable set none is sent, and the service says what it thinks of that.
//
// Every search is one span, `naive.search`: the service, its request id, how many pages came back, the cost, why it
// failed, and the id of the harness's tool call it was made for. It holds neither the key nor the words searched for,
// which stay with the run (Observability, Redaction), and the service is not sent our trace id.
//
// Not built: the month's limit (WS-5), telling our own staff that our search is down, and a key held by the hosted Naive
// platform in place of an environment variable.

import { Context, Data, Effect, Layer, Redacted, Schema } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import { NaiveConfig } from "../../core/effect/config.ts";
import { withoutKey, type ToolLack } from "../../core/effect/model.ts";
import { asKind } from "../../core/effect/tracer.ts";

/** What to look for, and what the search is for: which pages come first, which to leave out, which facts to pull. Never from a field about a person. */
export type Search = { readonly query: string; readonly objective: string };
/** One page a search found. `words` is the text the service read there. It tells a model where to look and proves nothing. */
const FoundPage = Schema.Struct({ url: Schema.String, title: Schema.String, words: Schema.String });
/** What a search came to, as the run's journal keeps it. `at` is where the service itself is found, for a record that says where a search was run. */
export const Found = Schema.Struct({ service: Schema.String, at: Schema.String, request: Schema.String, cost: Schema.NullOr(Schema.Number), pages: Schema.Array(FoundPage) });
export type Found = typeof Found.Type;

/** Why a search could not run, as the run asks about it. */
export class SearchLacks extends Data.TaggedError("SearchLacks")<{ readonly lack: ToolLack }> {}

export type WebSearchShape = {
  /** The service this business searches with, or why it has none. It calls nobody. */
  readonly ready: (dir: string) => Effect.Effect<string, SearchLacks>;
  readonly find: (dir: string, search: Search) => Effect.Effect<Found, SearchLacks>;
};
/** The search service. Yield it inside Effect.gen: `const search = yield* WebSearch`. */
export const WebSearch = Context.Service<"naive/WebSearch", WebSearchShape>("naive/WebSearch");

/** The id of the tool call a harness made to Naive, so a search can be joined to it (WS-11). Null outside a harness. */
export const HarnessCall: Context.Reference<string | null> = Context.Reference<string | null>("naive/HarnessCall", { defaultValue: () => null });

type Pages = Pick<Found, "request" | "cost" | "pages">;
/** One service a founder may choose: where it answers, how it takes its key and a search, and how its answer reads. */
type Service = {
  readonly name: string; readonly at: string; readonly base: string; readonly path: string; readonly key: string;
  readonly sign: (_key: string) => Readonly<Record<string, string>>;
  readonly body: (_s: Search) => Readonly<Record<string, unknown>>;
  readonly read: (_body: unknown) => Effect.Effect<Pages, Schema.SchemaError>;
};
const text = Schema.optional(Schema.NullOr(Schema.String)), many = Schema.optional(Schema.NullOr(Schema.Array(Schema.String)));
const ExaAnswer = Schema.Struct({ requestId: Schema.String, costDollars: Schema.optional(Schema.Struct({ total: Schema.Number })), results: Schema.Array(Schema.Struct({ url: Schema.String, title: text, highlights: many })) });
const FirecrawlAnswer = Schema.Struct({ id: text, data: Schema.Struct({ web: Schema.optional(Schema.Array(Schema.Struct({ url: Schema.String, title: text, description: text }))) }) });
const ParallelAnswer = Schema.Struct({ search_id: Schema.String, results: Schema.Array(Schema.Struct({ url: Schema.String, title: text, excerpts: many })) });
const byHeader = (key: string): Readonly<Record<string, string>> => ({ "x-api-key": key });

/** Every service Naive can search with. A new one is a row here. */
export const SERVICES: Readonly<Record<string, Service>> = {
  exa: {
    name: "Exa", at: "https://exa.ai", base: "https://api.exa.ai", path: "/search", key: "EXA_API_KEY", sign: byHeader,
    body: (s) => ({ query: s.query, objective: s.objective, type: "auto", contents: { highlights: true } }),
    read: (b) => Effect.map(Schema.decodeUnknownEffect(ExaAnswer)(b), (a) => ({ request: a.requestId, cost: a.costDollars?.total ?? null, pages: a.results.map((r) => ({ url: r.url, title: r.title ?? r.url, words: (r.highlights ?? []).join("\n") })) })),
  },
  firecrawl: {
    // It takes no aim beside the words, and it counts in credits, whose price depends on the plan, so the cost is not known.
    name: "Firecrawl", at: "https://firecrawl.dev", base: "https://api.firecrawl.dev", path: "/v2/search", key: "FIRECRAWL_API_KEY", sign: (key) => ({ authorization: `Bearer ${key}` }),
    body: (s) => ({ query: s.query, limit: 10 }),
    read: (b) => Effect.map(Schema.decodeUnknownEffect(FirecrawlAnswer)(b), (a) => ({ request: a.id ?? "", cost: null, pages: (a.data.web ?? []).map((r) => ({ url: r.url, title: r.title ?? r.url, words: r.description ?? "" })) })),
  },
  parallel: {
    name: "Parallel", at: "https://parallel.ai", base: "https://api.parallel.ai", path: "/v1/search", key: "PARALLEL_API_KEY", sign: byHeader,
    body: (s) => ({ objective: `${s.query}. ${s.objective}`, search_queries: [s.query] }),
    read: (b) => Effect.map(Schema.decodeUnknownEffect(ParallelAnswer)(b), (a) => ({ request: a.search_id, cost: null, pages: a.results.map((r) => ({ url: r.url, title: r.title ?? r.url, words: (r.excerpts ?? []).join("\n") })) })),
  },
};
/** The service a business searches with until a person names another. */
export const DEFAULT_SERVICE = "exa";
/** The services by the names a person types, in words. Pure. */
export const serviceNames = (): string => Object.keys(SERVICES).join(", ").replace(/, (\w+)$/, " or $1");

/** Which of the five reasons a status means, or null when the search ran. Exa answers 402 to a call with no key. Pure. */
export const reasonOf = (status: number): ToolLack["reason"] | null =>
  status >= 200 && status < 300 ? null : status === 401 || status === 402 ? "not-signed-in" : status === 408 || status === 429 || status >= 500 ? "not-answering" : "refused";

/** What a service said when it turned a call down, in its own words. Pure. */
const wordsOf = (body: unknown): string => {
  const at = (v: unknown, k: string): unknown => (typeof v === "object" && v !== null ? (v as Readonly<Record<string, unknown>>)[k] : undefined);
  const said = [at(body, "error"), at(at(body, "error"), "message"), at(body, "message")].find((x): x is string => typeof x === "string") ?? "";
  return said.trim().replace(/\s+/g, " ").slice(0, 300);
};

type Env = Readonly<Record<string, string | undefined>>;
type Chosen = { readonly id: string; readonly service: Service; readonly url: string; readonly key_env: string; readonly ours: boolean };

/** How long one search may take before the service counts as not answering. */
const PATIENCE = "30 seconds";

/** The search over the services above, for one harness call or none. `env` is where the key's variable is read. */
export const WebSearchLive = (call: string | null = null, env: Env = process.env): Layer.Layer<"naive/WebSearch", never, "naive/NaiveConfig"> => Layer.effect(WebSearch, Effect.gen(function* () {
  const client = yield* HttpClient.HttpClient, config = yield* NaiveConfig;
  const chosen = Effect.fnUntraced(function* (dir: string) {
    const set = (yield* config.read(dir).pipe(Effect.mapError((e) => new SearchLacks({ lack: { tool: "search", reason: "not-chosen", says: e.message, service: "its own settings", ours: false } })))).search;
    const id = set?.service ?? DEFAULT_SERVICE, service = Object.hasOwn(SERVICES, id) ? SERVICES[id]! : null;
    if (!service) return yield* new SearchLacks({ lack: { tool: "search", reason: "not-built", says: `Naive cannot search with ${id}. It can with ${serviceNames()}`, service: id, ours: false } });
    // A key or an address of their own makes it their account, Exa included.
    const ours = id === DEFAULT_SERVICE && !set?.key_env && !set?.base_url;
    return { id, service, ours, url: `${((ours ? env["NAIVE_SEARCH_BASE_URL"] : set?.base_url) ?? service.base).replace(/\/$/, "")}${service.path}`, key_env: set?.key_env ?? service.key } satisfies Chosen;
  });
  const find = Effect.fn("naive.search", { attributes: { ...asKind("tool"), ...(call === null ? {} : { "harness.tool_call": call }) } })(function* (dir: string, search: Search) {
    const c = yield* chosen(dir), key = env[c.key_env] === undefined ? undefined : Redacted.make(env[c.key_env]!);
    yield* Effect.annotateCurrentSpan({ "search.service": c.id });
    const lacks = Effect.fnUntraced(function* (reason: ToolLack["reason"], says: string) {
      yield* Effect.annotateCurrentSpan({ "search.lacks": reason });
      return yield* new SearchLacks({ lack: { tool: "search", reason, says, service: c.service.name, ours: c.ours, key_env: c.key_env } });
    });
    const request = HttpClientRequest.post(c.url).pipe(HttpClientRequest.setHeaders(key ? c.service.sign(Redacted.value(key)) : {}), HttpClientRequest.bodyJsonUnsafe(c.service.body(search)));
    const got = yield* client.execute(request).pipe(
      Effect.flatMap((r) => Effect.map(Effect.orElseSucceed(r.json, () => null), (body: unknown) => ({ status: r.status, body }))),
      Effect.provideService(HttpClient.TracerPropagationEnabled, false),
      Effect.timeout(PATIENCE),
      Effect.catch(() => Effect.succeed(null)),
    );
    if (!got) return yield* lacks("not-answering", `${c.service.name} could not be reached, or did not answer in ${PATIENCE}`);
    yield* Effect.annotateCurrentSpan({ "search.status": got.status });
    const reason = reasonOf(got.status), said = withoutKey(wordsOf(got.body), key && Redacted.value(key));
    if (reason) return yield* lacks(reason, `${c.service.name} answered ${got.status}${said ? `. It said: ${said}` : ""}`);
    const read = yield* c.service.read(got.body).pipe(Effect.catch(() => Effect.succeed(null)));
    if (!read) return yield* lacks("not-built", `${c.service.name} answered in a form Naive cannot read`);
    yield* Effect.annotateCurrentSpan({ "search.request": read.request, "search.pages": read.pages.length, ...(read.cost === null ? {} : { "search.cost": read.cost }) });
    return { service: c.service.name, at: c.service.at, ...read } satisfies Found;
  });
  return { ready: (dir) => Effect.map(chosen(dir), (c) => c.service.name), find };
})).pipe(Layer.provide(FetchHttpClient.layer));

/** A search over saved pages, by the words searched for: words not in the map find nothing. For tests and rehearsals. */
export const WebSearchFake = (saved: Readonly<Record<string, Found["pages"]>> | ((_s: Search) => Found["pages"]) = {}): Layer.Layer<"naive/WebSearch"> =>
  Layer.succeed(WebSearch, {
    ready: () => Effect.succeed("saved pages"),
    find: (_dir, s) => Effect.succeed({ service: "saved pages", at: "https://saved.example.com", request: "saved", cost: null, pages: typeof saved === "function" ? saved(s) : saved[s.query] ?? [] }),
  });
