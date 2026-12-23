// The front of the boxes, inside the platform's Worker: it finds out who is asking and which box they mean, and passes the
// request on. Whether they may do what they ask is for the box to say, by a signature this Worker cannot make.
import { Cause, Effect, type Layer, ManagedRuntime, Option } from "effect";
import { LIMITS } from "../../../../kernel/src/ports/timeline-sql.ts";
import { Accounts } from "./accounts.ts";
import { FOUND, noBusiness, notNow, refusal } from "./answers.ts";
import { type BoxEnv, objectOf } from "./box-object.ts";
import { PLATFORM, regionOf } from "./boxes.ts";
import { ACCOUNT } from "./platform.ts";
import { SIGNED } from "./reader.ts";

/** `knocks` is asked before an account founds a box, the one request here that costs the platform something for good. What it gives back is the answer. */
export const toBoxes = Effect.fn("hosted/front")(function* (request: Request, env: Pick<BoxEnv, "BOXES">, knocks: (account: string) => Effect.Effect<Response | null> = () => Effect.succeed(null)) {
  const url = new URL(request.url), [, box, path] = /^\/b\/([^/]+)\/(.+)$/.exec(url.pathname) ?? [];
  if (box === undefined) return refusal("no-such-path", "there is nothing here");
  const who = yield* (yield* Accounts).who(request.headers);
  if (Option.isNone(who)) return refusal("no-account", "sign in first");
  if (regionOf(box) === null) return noBusiness(box);
  const founding = path === FOUND;
  if (founding && request.method !== "POST") return refusal("no-such-path", "there is nothing here");
  const closed = founding ? yield* knocks(who.value) : null;
  if (closed !== null) return closed;
  if (request.method === "POST") {
    const length = Number(request.headers.get("content-length") ?? "none");
    if (Number.isNaN(length)) return refusal("no-length", "say how long the act is");
    if (length > LIMITS.envelopeBytes) return refusal("too-large", `an act holds ${LIMITS.envelopeBytes} bytes at most`);
  }
  // Only what a box reads goes on: the signature, never the session, and never a header that is this Worker's own to set.
  const signature = request.headers.get(SIGNED), headers = { ...(signature === null ? {} : { [SIGNED]: signature }), ...(founding ? { [ACCOUNT]: who.value } : {}) };
  const body = request.method === "POST" ? yield* Effect.tryPromise(() => request.text()) : undefined;
  // The answer is taken whole, because an object that ends while it answers would leave whoever asked with half of one.
  const told = yield* Effect.tryPromise(() => objectOf(env.BOXES, founding ? PLATFORM : box).fetch(new Request(url, { method: request.method, headers, ...(body === undefined ? {} : { body }) })));
  return new Response(yield* Effect.tryPromise(() => told.arrayBuffer()), told);
}, Effect.catchCause((cause) => Effect.as(Effect.logWarning("a box was not reached", Cause.pretty(cause)), notNow())));

/** The front alone, over whoever answers for the accounts, for the box's own tests. */
export const frontOver = (accounts: Layer.Layer<"naive/Accounts">) => {
  const runtime = ManagedRuntime.make(accounts);
  return { fetch: (request: Request, env: BoxEnv): Promise<Response> => runtime.runPromise(toBoxes(request, env)) };
};
