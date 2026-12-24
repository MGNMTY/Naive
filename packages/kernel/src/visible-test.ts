// What a reader sees, held to one rule: change anything they may not read, and what they read stays the same.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import * as kernel from "./index.ts";

const { act, edgeWord, edgeWordsOf, localModel, look, nodeId, producer, sign } = kernel;
const path = (p: string) => p as kernel.FieldPath;
interface Card { readonly owner?: string; readonly text?: string; readonly secret?: string; readonly on?: readonly string[] }
/** Two kinds alike but for who may read them. */
const card = (id: string, visibility?: kernel.Visibility<Card>) => ({
  id: id as kernel.KindId, source: "events", effects: kernel.none("no-outside-world"), states: { absent: { stage: "absent" }, open: { stage: "open" }, lost: { stage: "gone" } }, initial: { s: "absent", data: {} },
  events: {
    write: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person writes a card", parse: (raw) => ({ ok: true, value: raw as Card }) },
    lose: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person loses a card", parse: () => ({ ok: true, value: {} }) },
  },
  moves: [{ from: "absent", on: "write", to: "open" }, { from: "open", on: "write", to: "same" }, { from: "open", on: "lose", to: "lost" }],
  reduce: (data, e) => (e.kind === "write" ? { ...data, ...e.payload } : data),
  raises: (e) => (e.kind === "lose" ? [{ kind: "anomaly", about: "lost", weight: "down" }] : []),
  produces: producer(["cards:rests" as never], ({ data }) => (data.on ?? []).map((on) => ({ kind: "cards:rests" as never, on: on as kernel.NodeId, at: path("on[]") }))),
  visibility: visibility ?? kernel.none("public-to-box"),
} satisfies kernel.NodeKind<"absent" | "open" | "lost", Card, { write: Card; lose: object }>) as unknown as kernel.AnyKind;
const owner: kernel.Audience = { who: "party", field: path("owner") };
const cards: kernel.Product = {
  product: "cards", words: edgeWordsOf({ "cards:rests": edgeWord("the dependent rests on the other", [{ when: { standing: "down" }, cause: "upstream", weight: "impaired" }]) } as never),
  kinds: [card("open"), card("lent", { node: { who: "any", of: [owner, { who: "granted", by: "pass" as kernel.KindId, over: path("on[]"), to: path("text") }] }, history: owner }), card("pass", { node: owner, history: owner }), card("own", { node: owner, history: owner }), card("part", { node: { who: "anyone" }, history: { who: "role", role: "auditor" }, fields: { secret: owner } }), card("under", { node: { who: "readers", of: [path("on[]")] }, history: { who: "person" } })],
};
const who = { ada: "act", ben: "act", bot: "draft" } as const, keys = new Map(Object.keys(who).map((n) => [n, generateKeyPairSync("ed25519")]));
type Who = keyof typeof who;
const model = () => localModel({ source: "cards", products: [cards], signers: Object.entries(who).map(([actor, as]) => ({ actor, as, publicKey: keys.get(actor)!.publicKey })) }).pipe(Layer.provideMerge(TestClock.layer()));
const say = Effect.fnUntraced(function* (actor: Who, node: string, set: Card, event = "write") {
  const seen = (yield* look({ actor: "ada", as: "act" })).node(node)?.seen ?? 0;
  return yield* act(yield* sign({ actor, as: who[actor], key: keys.get(actor)!.privateKey }, { source: "cards", events: [{ node, event, seen, ...(event === "write" ? { set: set as Record<string, unknown> } : {}) }] }));
});
/** Everything a read gives but the count of the whole timeline's lines, which any receipt shows too. */
const all = (reader?: kernel.Reader) => Effect.map(look(reader), (v) => {
  const nodes = ["open", "own", "part", "under", "relation", "run"].flatMap(v.nodes);
  return { nodes: nodes.map(({ seen: _s, ...n }) => n), own: [...v.own], waiting: v.waiting.map(({ seq: _q, asks, ...w }) => ({ ...w, asks: asks?.map(({ seen: _n, ...a }) => a) })), history: nodes.map((n) => v.history(n.id).map(({ seq: _h, ...h }) => h)) };
});
const run = <A, E>(body: Effect.Effect<A, E, Layer.Success<ReturnType<typeof model>>>) => Effect.runPromise(body.pipe(Effect.provide(model())));

/** One model in which only what ben may not read differs: the words, the owner's edges, how many cards there are, and a draft. */
const told = (secret: string, more: boolean) => Effect.gen(function* () {
  yield* say("ada", "own/a", { owner: "ada", text: secret });
  yield* say("ada", "part/p", { owner: "ada", text: "for all", secret });
  yield* say("ada", "under/u", { on: ["own/a"], text: secret });
  yield* say("ada", "open/o", { text: "for all", on: more ? ["own/a", "own/b"] : ["own/a"] });
  if (more) {
    yield* say("ada", "own/b", { owner: "ada", text: "another" });
    yield* say("ada", "own/b", {}, "lose");
    yield* say("bot", "own/a", { text: "a guess" });
    yield* say("bot", "part/p", { secret: "a guess" });
    yield* say("bot", "own/new", { owner: "ada", text: "a guess" });
  }
  yield* say("ada", "own/a", {}, "lose");
});

test("what a reader may not read changes nothing in what they read", async () => {
  for (const reader of [undefined, { actor: "ben", as: "act" }, { actor: "ben", as: "act", roles: ["clerk"] }] as const) {
    const [one, other] = [await run(told("one", false).pipe(Effect.andThen(all(reader)))), await run(told("other", true).pipe(Effect.andThen(all(reader))))];
    // The edge itself is what an open card says, so the card's own list differs and nothing else does.
    const but = (v: typeof one) => JSON.stringify(v).replaceAll('"on":["own/a","own/b"]', '"on":["own/a"]');
    assert.equal(but(other), but(one));
    assert.deepEqual(one.nodes.map((n) => n.id), ["open/o", "part/p"]);
    assert.deepEqual(one.nodes[1]!.data, { owner: "ada", text: "for all" });
  }
});

test("harm from a node they may not read is shown, and the node is not named", () => run(Effect.gen(function* () {
  yield* told("x", true);
  const cause = (v: kernel.View) => v.node("open/o")!;
  const ben = cause(yield* look({ actor: "ben", as: "act" })), ada = cause(yield* look({ actor: "ada", as: "act" }));
  assert.deepEqual([ben.standing, ada.standing], ["impaired", "impaired"]);
  assert.deepEqual(ben.causes.map((c) => [c.about, c.roots]), [["a node this reader may not read", []]]);
  assert.ok(ada.causes.some((c) => c.roots.includes("own/a" as kernel.NodeId)) && ada.causes.length === 2);
})));

test("the owner reads all of it, drafts too, and an agent reads the draft it made", () => run(Effect.gen(function* () {
  yield* told("x", true);
  const ada = yield* look({ actor: "ada", as: "act" }), bot = yield* look({ actor: "bot", as: "draft" });
  assert.deepEqual([ada.node("own/a")?.data["text"], ada.node("part/p")?.data["secret"], ada.node("under/u")?.data["text"]], ["x", "x", "x"]);
  assert.deepEqual([ada.waiting.length, bot.waiting.length, bot.node("own/a")], [3, 3, null]);
  assert.deepEqual(ada.history("own/a").map((h) => [h.by, h.event]), [["ada", "write"], ["ada", "lose"]]);
})));

test("a role reads what its audience names, and a person's history is no agent's", () => run(Effect.gen(function* () {
  yield* told("x", false);
  const events = (reader: kernel.Reader) => Effect.map(look(reader), (v) => [v.history("part/p").length, v.history("under/u").length]);
  assert.deepEqual(yield* events({ actor: "ben", as: "act", roles: ["auditor"] }), [1, 0]);
  assert.deepEqual(yield* events({ actor: "ada", as: "act" }), [0, 1]);
  assert.deepEqual(yield* events({ actor: "ada", as: "draft" }), [0, 0]);
})));

test("nodes that name each other as whose readers they have are read by nobody, and one written before what it names is read with it", () => run(Effect.gen(function* () {
  yield* say("ada", "under/x", { on: ["under/y"] });
  yield* say("ada", "under/y", { on: ["under/x"] });
  assert.deepEqual((yield* look({ actor: "ada", as: "act" })).nodes("under"), []);
  // Written before what it names, and still read once that is read.
  yield* say("ada", "under/z", { on: ["under/w"] });
  yield* say("ada", "under/w", { on: ["open/o"] });
  yield* say("ada", "open/o", {});
  assert.deepEqual((yield* look({ actor: "ben", as: "act" })).nodes("under").map((n) => n.id), ["under/w", "under/z"]);
})));

test("an edge a person asserted is read by whoever may read both its ends", () => run(Effect.gen(function* () {
  yield* told("x", false);
  yield* act(yield* sign({ actor: "ada", as: "act", key: keys.get("ada")!.privateKey }, { source: "cards", events: [
    { node: nodeId("relation" as kernel.KindId, "r"), event: "propose", set: { edge: "cards:rests", dependent: "part/p", on: "own/a", valid: null } },
  ] }));
  const count = (actor: string) => Effect.map(look({ actor, as: "act" }), (v) => v.nodes("relation").length);
  assert.deepEqual([yield* count("ada"), yield* count("ben")], [1, 0]);
})));

test("a grant lets whoever it names read what it covers, until it is taken back", () => run(Effect.gen(function* () {
  const lent = Effect.map(look({ actor: "bot", as: "draft" }), (v) => [...v.own.keys()]);
  yield* say("ada", "lent/a", { owner: "ada" });
  yield* say("ada", "lent/b", { owner: "ada" });
  const before = yield* lent;
  yield* say("ada", "pass/1", { owner: "ada", text: "bot", on: ["lent/a"] });
  const during = yield* lent;
  yield* say("ada", "pass/1", {}, "lose");
  assert.deepEqual([before, during, yield* lent], [[], ["lent/a"], []]);
  assert.equal((yield* look({ actor: "ada", as: "act" })).nodes("lent").length, 2);
})));
