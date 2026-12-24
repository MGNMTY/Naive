/** The fields an event writes itself, such as who claimed a build: part of the move, and nobody else's to write (model own-fields). */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { Effect, type Layer } from "effect";
import { act, localModel, look, none, sign, type AnyKind, type KindId, type NodeKind } from "./index.ts";

const names = { ada: "act", scout: "draft", rover: "draft" } as const;
type Who = keyof typeof names;
const pairs = new Map(Object.keys(names).map((n) => [n, generateKeyPairSync("ed25519")]));
const parse = <P,>() => (raw: unknown) => ({ ok: true, value: raw as P }) as const;
type Job = { readonly spec?: string; readonly held_by?: string };
const job: NodeKind<"absent" | "ready" | "claimed", Job, { agree: { spec: string }; claim: object }> = {
  id: "job" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, ready: { stage: "open" }, claimed: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: {
    agree: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person agrees a job", parse: parse() },
    claim: { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, sets: ["held_by"], why: "anyone claims a job", parse: parse() },
  },
  moves: [{ from: "absent", on: "agree", to: "ready" }, { from: "ready", on: "claim", to: "claimed" }],
  reduce: (data, e, _, { by }) => (e.kind === "claim" ? { ...data, held_by: by.id } : { ...data, ...e.payload }),
};
const model = () => localModel({
  source: "jobs", products: [{ product: "jobs", words: [], kinds: [job as unknown as AnyKind] }],
  signers: Object.entries(names).map(([actor, as]) => ({ actor, as, publicKey: pairs.get(actor)!.publicKey })),
});
const it = (name: string, body: Effect.Effect<void, unknown, Layer.Success<ReturnType<typeof model>>>) => test(name, () => Effect.runPromise(body.pipe(Effect.provide(model()))));
const say = Effect.fnUntraced(function* (who: Who, event: string, set: Record<string, unknown> = {}) {
  const seen = (yield* look()).node("job/a")?.seen ?? 0;
  return yield* act(yield* sign({ actor: who, as: names[who], key: pairs.get(who)!.privateKey }, { source: "jobs", events: [{ node: "job/a", event, set, seen }] }))
    .pipe(Effect.map((a): string => a.outcome._tag), Effect.catchTag("Refused", (e) => Effect.succeed(`${e.rule}: ${e.message}`)));
});
const job_a = Effect.map(look(), (v) => v.node("job/a")?.data);
const agreed = Effect.gen(function* () { assert.equal(yield* say("ada", "agree", { spec: "the door" }), "moved"); });

it("an agent claims work a person agreed, because the claim is its own to write (models/own-fields, content)", Effect.gen(function* () {
  yield* agreed;
  assert.equal(yield* say("scout", "claim"), "moved");
  assert.deepEqual(yield* job_a, { spec: "the door", held_by: "scout" });
}));

it("the holder is who signed the claim, whatever name the claim carries (models/own-fields, sender)", Effect.gen(function* () {
  yield* agreed;
  assert.equal(yield* say("scout", "claim", { held_by: "rover" }), "moved");
  assert.equal((yield* job_a)?.["held_by"], "scout");
}));

it("no other event writes the holder, for a person too (models/own-fields, anywrite)", Effect.gen(function* () {
  yield* agreed;
  yield* say("scout", "claim");
  for (const who of ["rover", "ada"] as const) for (const event of ["amend", "revise"]) assert.match(yield* say(who, event, { held_by: "rover" }), /^frozen: job\/a: only claim writes held_by/, `${who} ${event}`);
  assert.equal((yield* job_a)?.["held_by"], "scout");
}));

it("a claim that also rewrites what was agreed waits for a person (models/own-fields, wide)", Effect.gen(function* () {
  yield* agreed;
  assert.equal(yield* say("scout", "claim", { spec: "mine" }), "held");
  assert.deepEqual(yield* job_a, { spec: "the door" });
}));
