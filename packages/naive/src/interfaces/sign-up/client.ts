// The command line's client of the Naive platform, made from the contract. The address of the platform is read from
// NAIVE_PLATFORM_URL. There is no address to fall back on yet, because the platform is not running anywhere.
import { Context, Effect, Layer, Redacted } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import { HttpApiClient, HttpApiMiddleware } from "effect/http-api";
import { Refused } from "../../core/effect/errors.ts";
import { PlatformApi, Session } from "./contract.ts";

export class PlatformClient extends Context.Service<PlatformClient, HttpApiClient.ForApi<typeof PlatformApi>>()("naive/PlatformClient") {}

/** The platform's origin: https anywhere, and plain http only on this machine, because the session travels to it. */
export const platformUrl = Effect.fn("naive/sign-up.platformUrl")(function* () {
  const named = process.env.NAIVE_PLATFORM_URL?.trim();
  if (!named) return yield* new Refused({ rule: "platform", message: "the Naive platform is not running anywhere yet, so there is nothing to sign up to.", hint: "To try it on this machine, run node packages/hosted/local/platform.ts and set NAIVE_PLATFORM_URL to the address it prints." });
  const url = URL.parse(named);
  if (!url || !(url.protocol === "https:" || (url.protocol === "http:" && url.hostname === "localhost"))) return yield* new Refused({ rule: "platform", message: "NAIVE_PLATFORM_URL is not an https address (http is for localhost only)." });
  return url.origin;
});

/** A client that sends this session, or none while signing in. */
export const clientLayer = (platform: string, session: Redacted.Redacted<string> | undefined): Layer.Layer<PlatformClient> =>
  Layer.effect(PlatformClient, HttpApiClient.make(PlatformApi, { transformClient: HttpClient.mapRequest(HttpClientRequest.prependUrl(platform)) })).pipe(
    Layer.provide(HttpApiMiddleware.layerClient(Session, ({ next, request }) => next(session === undefined ? request : HttpClientRequest.bearerToken(request, session)))),
    Layer.provide(FetchHttpClient.layer),
  );
