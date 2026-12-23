// One model of Polity in this process, and what a caller of it says and reads back.
import { generateKeyPairSync } from "node:crypto";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { act, localModel, look, sign, Timeline, type Act, type Envelope, type Line, type Signer } from "../../../src/index.ts";
import { POLITY } from "./kinds.ts";

/** Four people who are equals, one of them no party to anything, and an agent. */
const names = { ada: "act", ben: "act", cyd: "act", mal: "act", scout: "draft" } as const;
export type Who = keyof typeof names;
const pairs = new Map(Object.keys(names).map((n) => [n, generateKeyPairSync("ed25519")]));
export const signer = (actor: Who): Signer => ({ actor, as: names[actor], key: pairs.get(actor)!.privateKey });
export const polity = () => localModel({
  source: "polity", products: [POLITY],
  signers: Object.entries(names).map(([actor, as]) => ({ actor, as, publicKey: pairs.get(actor)!.publicKey })),
}).pipe(Layer.provideMerge(TestClock.layer()));

export type Told = { readonly node: string; readonly event: string; readonly set?: object; readonly removed?: readonly string[] };
export const seenOf = Effect.fnUntraced(function* (node: string) { return (yield* look()).node(node)?.seen ?? 0; });
export const lines = Effect.gen(function* () { return yield* (yield* Timeline).read(0); });
/** Signed on what the caller reads now, unless it names what it read before. */
export const signed = Effect.fnUntraced(function* (who: Who, events: readonly Told[], more: { readonly accepts?: number; readonly seen?: number; readonly id?: string } = {}) {
  const now = yield* look(), used = new Map<string, number>();
  const asks = events.map((e) => {
    const seen = more.seen ?? now.node(e.node)?.seen ?? 0;
    used.set(e.node, seen);
    return { node: e.node, event: e.event, set: e.set as Record<string, unknown> | undefined, removed: e.removed, seen };
  });
  const { seen: _, ...rest } = more;
  return yield* sign(signer(who), { source: "polity", events: asks, ...rest } as Act);
});
/** What the door says, checked against what the timeline holds after: a refusal leaves no line, or one that says refused. */
export const send = Effect.fnUntraced(function* (envelope: Envelope) {
  const before = (yield* lines).length;
  const said = yield* act(envelope).pipe(Effect.map((a) => a.outcome._tag as string), Effect.catch((e) => Effect.succeed(e._tag === "Refused" ? `refused, ${e.rule}: ${e.message}` : e._tag)));
  const after: readonly Line[] = yield* lines, line = after.length > before ? after.at(-1)! : null;
  return { said, line };
});
