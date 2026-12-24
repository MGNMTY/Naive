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

export const LongLived = McpServer.layerHttp({ ...about, path: "/mcp", protocols: [McpProtocol.v2026_07_28, McpProtocol.v2025_11_25, McpProtocol.v2025_06_18, McpProtocol.v2025_03_26], registrations: NaiveTools }).pipe(Layer.provide(SignIn.layer));
export const RequestScoped = McpServer.layerHttpRequestScoped({ ...about, path: "/mcp", protocols: [McpProtocol.v2026_07_28], registrations: NaiveTools }).pipe(Layer.provide(SignIn.layer));
