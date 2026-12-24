// The connection a person gives their AI, over HTTP: the tools of ../../naive/src/interfaces/mcp/connect.ts at /mcp.
// Every request brings its own key and is signed in on its own, so a key taken away stops working at the next request.
// It must run on many copies at once, any of which may stop, so nothing a request needs may live in one copy's memory.
import { Effect, Layer, Option } from "effect";
import { McpProtocol, McpServer } from "effect/ai";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";
import { about, NaiveTools, Who } from "../../naive/src/interfaces/mcp/connect.ts";
import { Records } from "../../naive/src/store/postgres/records.ts";

const keyOf = (header: string | undefined): Option.Option<string> => Option.fromNullishOr(/^Bearer (\S+)$/i.exec(header ?? "")?.[1]);
const signInFirst = HttpServerResponse.text("Sign in: send the connection's key as a Bearer token.", { status: 401, headers: { "www-authenticate": "Bearer" } });

const SignIn = HttpRouter.middleware<{ provides: Who }>()(Effect.gen(function* () {
  const records = yield* Records;
  return (work) => Effect.gen(function* () {
    const key = keyOf((yield* HttpServerRequest.HttpServerRequest).headers["authorization"]);
    if (Option.isNone(key)) return signInFirst;
    const me = yield* records.connect(key.value).pipe(Effect.map(Option.some), Effect.catchTag("Refused", () => Effect.succeed(Option.none())), Effect.orDie);
    return Option.isNone(me) ? signInFirst : yield* Effect.provideService(work, Who, me.value);
  });
}));

/** Subscriptions are off: one would keep a copy running, and hear nothing of a change made on another copy. */
export const Connection = McpServer.layerHttp({ ...about, path: "/mcp", protocols: [McpProtocol.v2026_07_28, McpProtocol.v2025_11_25, McpProtocol.v2025_06_18, McpProtocol.v2025_03_26], allowSubscriptions: false, registrations: NaiveTools }).pipe(Layer.provide(SignIn.layer));

type Handler = (_request: Request) => Promise<Response>;
const SESSION = "mcp-session-id", VERSION = "mcp-protocol-version";
/**
 * Before 2026-07-28 a client opened a session, which Effect's server keeps in one copy's memory: on any other copy the
 * client was told its session is unknown. Those protocols let a server give no session, so an older client is given
 * none here, and each of its requests gets a session of its own that ends with the answer.
 */
export const withoutSessions = (handler: Handler): Handler => async (request) => {
  if (request.method !== "POST" || new URL(request.url).pathname !== "/mcp" || request.headers.get(VERSION) === McpProtocol.v2026_07_28.protocolVersion) return handler(request);
  const body = await request.text(), again = (text: string, session?: string) => {
    const headers = new Headers(request.headers);
    headers.delete(SESSION); headers.delete("content-length");
    if (session !== undefined) headers.set(SESSION, session); else headers.delete(VERSION);
    return handler(new Request(request.url, { method: "POST", headers, body: text }));
  };
  if (/"method"\s*:\s*"initialize"/.test(body)) {
    const opened = await again(body), headers = new Headers(opened.headers);
    headers.delete(SESSION);
    return new Response(opened.body, { status: opened.status, headers });
  }
  // A client that names no version speaks the first one that could leave it out.
  const protocolVersion = request.headers.get(VERSION) ?? McpProtocol.v2025_03_26.protocolVersion;
  const opened = await again(JSON.stringify({ jsonrpc: "2.0", id: 0, method: "initialize", params: { protocolVersion, capabilities: {}, clientInfo: { name: "older client", version: "0" } } }));
  const session = opened.headers.get(SESSION);
  if (session === null) return opened;
  await opened.text();
  return again(body, session);
};
