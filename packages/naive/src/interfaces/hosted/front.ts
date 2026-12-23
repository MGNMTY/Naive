// The Worker in front of the boxes: it finds out who is asking and which box they mean, and passes the request on as it is.
// Whether they may do what they ask is for the box to say.
import { Cause, Effect, type Layer, ManagedRuntime, Option } from "effect";
import { LIMITS } from "../../../../kernel/src/ports/timeline-sql.ts";
import { Accounts } from "./accounts.ts";
import { noBusiness, notNow, refusal } from "./answers.ts";
import type { BoxEnv } from "./box-object.ts";
import { regionOf } from "./boxes.ts";

const pass = Effect.fn("hosted/front")(function* (request: Request, env: Pick<BoxEnv, "BOXES">) {
  const [, box] = /^\/b\/([^/]+)\/./.exec(new URL(request.url).pathname) ?? [];
  if (box === undefined) return refusal("no-such-path", "there is nothing here");
  if (Option.isNone(yield* (yield* Accounts).who(request.headers))) return refusal("no-account", "sign in first");
  const region = regionOf(box);
  if (region === null) return noBusiness(box);
  if (request.method === "POST") {
    const length = Number(request.headers.get("content-length") ?? "none");
    if (Number.isNaN(length)) return refusal("no-length", "say how long the act is");
    if (length > LIMITS.envelopeBytes) return refusal("too-large", `an act holds ${LIMITS.envelopeBytes} bytes at most`);
  }
  // The answer is taken whole, because an object that ends while it answers would leave whoever asked with half of one.
  const told = yield* Effect.tryPromise(() => { const there = env.BOXES.jurisdiction(region); return there.get(there.idFromName(box)).fetch(request); });
  return new Response(yield* Effect.tryPromise(() => told.arrayBuffer()), told);
}, Effect.catchCause((cause) => Effect.as(Effect.logWarning("a box was not reached", Cause.pretty(cause)), notNow())));

/** The Worker over whoever answers for the accounts. */
export const platform = (accounts: Layer.Layer<"naive/Accounts">) => {
  const runtime = ManagedRuntime.make(accounts);
  return { fetch: (request: Request, env: BoxEnv): Promise<Response> => runtime.runPromise(pass(request, env)) };
};

