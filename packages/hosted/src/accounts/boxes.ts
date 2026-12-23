// What the platform's Worker may ask of the boxes on somebody's behalf. It is very little: which space an account founded,
// from the platform's own object, and a read an assistant shows its person's approval for. The boxes decide.
import { Context, Data, Effect, Layer, Schema } from "effect";
import { type BoxEnv, objectOf } from "../../../naive/src/interfaces/hosted/box-object.ts";
import { PLATFORM } from "../../../naive/src/interfaces/hosted/boxes.ts";
import { LET_IN, type LetIn } from "../../../naive/src/interfaces/hosted/reader.ts";
import { Space } from "../../../naive/src/interfaces/sign-up/contract.ts";

/** An object did not answer, or answered what it never says. */
export class BoxUnavailable extends Data.TaggedError("BoxUnavailable")<{ readonly cause: unknown }> {}
export type Told = { readonly status: number; readonly body: unknown };
export type BoxesShape = {
  /** The account's own space, or null before it is founded. */
  readonly spaceOf: (account: string) => Effect.Effect<Space | null, BoxUnavailable>;
  /** One read in a box for an assistant, with all it shows of its person's approval. */
  readonly read: (box: string, path: string, letIn: LetIn) => Effect.Effect<Told, BoxUnavailable>;
};
export class Boxes extends Context.Service<Boxes, BoxesShape>()("hosted/Boxes") {}

const SpaceAnswer = Schema.Struct({ space: Schema.NullOr(Space) });

export const BoxesLive = (env: Pick<BoxEnv, "BOXES">): Layer.Layer<Boxes> => {
  const get = (object: string, path: string, headers: Record<string, string> = {}): Effect.Effect<Told, BoxUnavailable> => Effect.tryPromise({
    try: () => objectOf(env.BOXES, object).fetch(new Request(`https://box${path}`, { headers })).then((r) => r.json().then((body: unknown) => ({ status: r.status, body }))),
    catch: (cause) => new BoxUnavailable({ cause }),
  });
  return Layer.succeed(Boxes, {
    spaceOf: (account) => get(PLATFORM, `/accounts/${encodeURIComponent(account)}`).pipe(Effect.flatMap(({ body }) => Schema.decodeUnknownEffect(SpaceAnswer)(body)), Effect.map(({ space }) => space), Effect.mapError((cause) => new BoxUnavailable({ cause }))),
    read: (box, path, letIn) => get(box, `/b/${box}/${path}`, { [LET_IN]: Buffer.from(JSON.stringify(letIn)).toString("base64") }),
  });
};
