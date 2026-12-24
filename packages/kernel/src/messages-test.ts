// Two executable models exchange messages, as an application sees it: a court issues a ruling, and a shop that a case of
// its own names the court for learns of it once. Each has its own timeline, keys and kinds, and this process is the network.
import assert from "node:assert/strict";
import { createPublicKey, generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { Cause, type Context, Effect, Exit, Layer, Scope } from "effect";
import { TestClock } from "effect/testing";
import * as kernel from "./index.ts";
import { prevOf } from "./durable/message.ts";
import { runsOwed } from "./durable/owed.ts";
import { checkpointHolds, signCheckpoint } from "./ports/timeline-proofs.ts";

const { act, localModel, localPeers, look, memoryKeyring, memoryTimeline, none, NotNow, program, sign, Timeline } = kernel;
const MINUTE = 60_000, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
type Fields = Readonly<Record<string, unknown>>;
const row = { refuse_rule: null, parse: (raw: unknown) => ({ ok: true, value: raw as Fields }) as const };
const person = { ...row, class: "act", by: { who: "person" }, agent: "hold" } as const;
const field = (f: string) => f as kernel.FieldPath;

interface Ruling { readonly shop?: string; readonly on?: string; readonly text?: string; readonly after?: readonly kernel.LineRef[] }
const tells = (event: string) => (n: { readonly data: Ruling }, line: kernel.LineRef): kernel.Message =>
  ({ to: n.data.shop!.trim(), events: [{ node: n.data.on!, event, set: { text: n.data.text, said: line } }], ...(n.data.after ? { after: n.data.after } : {}) });
const message = { bound: { seconds: 30 }, undo: "irreversible", approval: "person" } as const;
const ruling: kernel.NodeKind<"absent" | "issued" | "reversed", Ruling, { issue: Fields; correct: Fields; reverse: Fields; remind: Fields }> = {
  id: "ruling" as kernel.KindId, source: "events", visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, issued: { stage: "open", timers: [{ timer: "month", fires: "remind", due: (at) => new Date(Date.parse(at) + 30 * DAY).toISOString() as kernel.Instant }] }, reversed: { stage: "gone", absorbing: true } }, initial: { s: "absent", data: {} },
  events: {
    issue: { ...person, why: "a clerk issues a ruling" }, reverse: { ...person, why: "a clerk reverses a ruling" },
    correct: { ...person, why: "a clerk corrects the record, and nobody is told" },
    remind: { ...row, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "a month went by" },
  },
  moves: [{ from: "absent", on: "issue", to: "issued" }, { from: "issued", on: "issue", to: "same" }, { from: "issued", on: "correct", to: "same" }, { from: "issued", on: "remind", to: "same" }, { from: "issued", on: "reverse", to: "reversed" }],
  reduce: (data, e) => ({ ...data, ...e.payload }),
  effects: [{ on: "remind", program: program("court/Remind"), bound: { seconds: 30 }, undo: "compensated", approval: "none", message: tells("reminded") }, { on: "issue", program: program("court/Issue"), ...message, message: tells("ruled") }, { on: "reverse", program: program("court/Reverse"), ...message, message: tells("reversed") }],
};
const hears = { ...row, class: "observation", by: { who: "party", field: field("court") }, agent: "refuse", refuse_rule: "wrong-party", why: "only {court}, the court the case names, says what it ruled" } as const;
const kase: kernel.NodeKind<"absent" | "filed" | "ruled" | "reversed", Fields, { file: Fields; ruled: Fields; reversed: Fields; reminded: Fields }> = {
  id: "case" as kernel.KindId, source: "events", visibility: none("public-to-box"), effects: none("no-outside-world"),
  states: { absent: { stage: "absent" }, filed: { stage: "open" }, ruled: { stage: "open" }, reversed: { stage: "gone" } }, initial: { s: "absent", data: {} },
  events: { file: { ...person, why: "an owner files a case and names its court" }, ruled: hears, reversed: hears, reminded: hears },
  moves: [{ from: "absent", on: "file", to: "filed" }, { from: "filed", on: "ruled", to: "ruled" }, { from: "ruled", on: "reminded", to: "same" }, { from: "ruled", on: "reversed", to: "reversed" }],
  reduce: (data, e) => ({ ...data, ...e.payload }),
};
/** It names a person, so what it says is kept under their key. Its message can be made, and be empty, of a summons that says nothing. */
const summons: kernel.NodeKind<"absent" | "served", Fields, { serve: Fields }> = {
  id: "summons" as kernel.KindId, source: "events", visibility: none("public-to-box"), about: { person: field("who") },
  states: { absent: { stage: "absent" }, served: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: { serve: { ...person, why: "a clerk serves a summons" } }, moves: [{ from: "absent", on: "serve", to: "served" }],
  reduce: (data, e) => ({ ...data, ...e.payload }),
  effects: [{ on: "serve", program: program("court/Serve"), ...message, message: ({ data }) => ({ to: "shop", events: [{ node: "case/7", event: "ruled", set: { text: data["text"] } }] }) }],
};
const product = (name: string, ...kinds: readonly unknown[]): kernel.Product => ({ product: name, words: [], kinds: kinds as readonly kernel.AnyKind[] });
const MODELS = { court: product("court", ruling, summons), shop: product("shop", kase), registry: product("registry", ruling) };
type Name = keyof typeof MODELS;

const pair = () => generateKeyPairSync("ed25519");
const ada = pair(), bot = pair();
type Services = Layer.Success<ReturnType<typeof localModel>>;
type Deliver = kernel.PeersShape["deliver"];
type Key = kernel.PeersShape["key"];

/** Lets every fiber run until none has more to do. It counts turns of the event loop and no clock. */
const turn = Effect.promise(() => new Promise((r) => setTimeout(r, 0)));
const quiet = Effect.gen(function* () { for (let t = 0; t < 20; t++) { for (let i = 0; i < 40; i++) yield* Effect.yieldNow; yield* turn; } });
const later = (ms: number) => TestClock.adjust(ms).pipe(Effect.andThen(quiet));

/** The models of one test, and the network between them, which the test may break. */
const network = Effect.gen(function* () {
  const peers = localPeers(), sent: kernel.Envelope[] = [], keys = new Map<string, ReturnType<typeof pair>>(), stores = new Map<string, typeof Timeline.Service>(), rings = new Map<string, kernel.Keyring>();
  const wire: { through: (deliver: Deliver) => Deliver; key: (key: Key, whoAsks: Name) => Key } = { through: (deliver) => deliver, key: (key) => key };
  const deliver: Deliver = (to, m) => { sent.push(m); return wire.through(peers.deliver)(to, m); };
  const all = yield* Effect.scope;
  /** Starts a process that runs the model. Its timeline and its keys outlive it, and its engine's memory does not. */
  const start = Effect.fnUntraced(function* (name: Name) {
    if (!stores.has(name)) { keys.set(name, pair()); rings.set(name, memoryKeyring()); stores.set(name, yield* Effect.provide(Timeline, memoryTimeline())); }
    const scope = yield* Scope.fork(all);
    const context: Context.Context<Services> = yield* Layer.buildWithScope(localModel({
      source: name, products: [MODELS[name]], peers: { ...peers, deliver, key: (source) => wire.key(peers.key, name)(source) }, receipts: keys.get(name)!.privateKey, timeline: Layer.succeed(Timeline, stores.get(name)!), keys: Effect.succeed(rings.get(name)!),
      signers: [{ actor: "ada", as: "act", publicKey: ada.publicKey }, { actor: "bot", as: "draft", publicKey: bot.publicKey }, { actor: "bot", as: "observation", publicKey: bot.publicKey }],
    }), scope);
    yield* quiet;
    const run = <A, E>(body: Effect.Effect<A, E, Services>) => Effect.provideContext(body, context);
    const node = (id: string) => run(Effect.map(look({ actor: "ada", as: "act" }), (v) => v.node(id)));
    return {
      stop: Scope.close(scope, Exit.void), run, node,
      /** Signs on what the signer reads now, and sends it without waiting for what it starts. */
      say: (event: string, id: string, set?: Fields) => run(Effect.gen(function* () {
        const seen = (yield* look({ actor: "ada", as: "act" })).node(id)?.seen ?? 0;
        return yield* act(yield* sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: name, events: [{ node: id, event, seen, ...(set ? { set } : {}) }] }));
      })),
      lines: run(Effect.gen(function* () { return yield* (yield* Timeline).read(0); })),
      /** Its runs, in the order they began. */
      runs: run(Effect.map(look({ actor: "ada", as: "act" }), (v) => [...v.own.keys()].flatMap((id) => (id.startsWith("run/") ? [v.node(id)!] : [])))),
    };
  });
  return { peers, wire, sent, keys, start };
});
const it = (what: string, body: Effect.Effect<void, unknown, Scope.Scope>) => test(what, () => Effect.runPromise(
  TestClock.setTime(Date.parse("2027-01-01T00:00:00.000Z")).pipe(Effect.andThen(body), Effect.scoped, Effect.catchCause((c) => Effect.die(new Error(Cause.pretty(c)))), Effect.provide(TestClock.layer())),
));
const issue = { shop: "shop", on: "case/7", text: "pay by May" };
type Model = Effect.Success<ReturnType<Effect.Success<typeof network>["start"]>>;
const states = (m: Model) => Effect.map(m.runs, (all) => all.map((r) => r.s));
const causes = (m: Model, id: string) => Effect.map(m.node(id), (n) => (n?.causes ?? []).map((c) => c.kind));
/** The events other models' messages brought, in the order they were decided. */
const events = (m: Model) => Effect.map(m.lines, (all) => all.flatMap((l) => (l.envelope.message ? l.envelope.events.map((e) => `${e.event} ${e.node}`) : [])));
/** The lines another model's messages have here: whose, their place there, and what became of them. */
const heard = (m: Model) => Effect.map(m.lines, (all) => all.flatMap((l) => (l.envelope.message ? [[l.envelope.actor, l.envelope.message.seq, l.outcome._tag]] : [])));
const both = Effect.gen(function* () {
  const net = yield* network, court = yield* net.start("court"), shop = yield* net.start("shop");
  for (const id of ["case/7", "case/8"]) yield* shop.say("file", id, { court: "court" });
  return { ...net, court, shop };
});

it("a ruling a person issues in one model lands once in the other, and the first learns that it did", Effect.gen(function* () {
  const { court, shop, sent, keys } = yield* both;
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  const there = yield* shop.node("case/7"), line = (yield* shop.lines).at(-1)!, [ruled] = yield* court.lines;
  assert.deepEqual([there?.s, there?.data["text"], there?.data["said"]], ["ruled", "pay by May", { source: "court", seq: 1 }]);
  assert.deepEqual([yield* heard(shop), sent.length], [[["court", 1, "moved"]], 1]);
  assert.deepEqual([yield* states(court), (yield* court.node("ruling/77"))?.standing], [["done"], "sound"]);
  // The shop can show anyone who has the court's line that the court kept it, with the court's key alone.
  const { receipt } = line.envelope.message!;
  assert.equal(receipt.line, ruled!.hash);
  assert.ok(checkpointHolds(receipt.signed, createPublicKey(keys.get("court")!.privateKey)));
}));

it("an answer that is lost is asked for again, and the other model lands the message once (models/two-doors, unkeyed)", Effect.gen(function* () {
  const { court, shop, sent, wire } = yield* both;
  let calls = 0;
  wire.through = (deliver) => (to, m) => Effect.andThen(deliver(to, m), (a) => (++calls < 3 ? Effect.fail(new NotNow({ why: "the line dropped" })) : Effect.succeed(a)));
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  assert.deepEqual([yield* states(court), (yield* shop.node("case/7"))?.s], [["reconciling"], "ruled"]);
  yield* later(MINUTE);
  assert.equal(calls, 2);
  yield* later(MINUTE);
  assert.equal(calls, 2);
  yield* later(MINUTE);
  assert.deepEqual([calls, yield* states(court), yield* heard(shop)], [3, ["done"], [["court", 1, "moved"]]]);
  assert.deepEqual([new Set(sent.map((m) => JSON.stringify(m))).size, (yield* court.runs)[0]?.data["why"]], [1, null]);
}));

it("a call that never comes back is a lost answer once its bound is over", Effect.gen(function* () {
  const { court, shop, wire } = yield* both;
  wire.through = (deliver) => (to, m) => Effect.andThen(deliver(to, m), Effect.never);
  yield* court.say("issue", "ruling/77", issue); yield* quiet; yield* later(29_000);
  assert.deepEqual(yield* states(court), ["running"]);
  yield* later(1_000);
  assert.deepEqual([yield* states(court), (yield* court.runs)[0]?.data["why"]], [["reconciling"], "no answer in 30 seconds"]);
  wire.through = (deliver) => deliver;
  yield* later(MINUTE);
  assert.deepEqual([yield* states(court), yield* heard(shop)], [["done"], [["court", 1, "moved"]]]);
}));

it("a message that cannot be made fails its run and says why, and keeps none after it waiting", Effect.gen(function* () {
  const { court, shop, sent } = yield* both;
  yield* court.say("issue", "ruling/1", { text: "to nobody", on: 7 }); yield* quiet;
  yield* court.say("issue", "ruling/2", issue); yield* quiet;
  assert.deepEqual([yield* states(court), yield* heard(shop), sent.map((m) => m.message?.prev)], [["failed", "done"], [["court", 5, "moved"]], [null]]);
  assert.match(String((yield* court.runs)[0]?.data["why"]), /^the message broke: /);
  // Nor one that sets out at the same moment, before anyone knows the first cannot be made.
  const two = yield* sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: "court", events: [
    { node: "ruling/3", event: "issue", set: { text: "to nobody", on: 7 } }, { node: "ruling/4", event: "issue", set: { ...issue, on: "case/8" } },
  ] });
  yield* court.run(kernel.admit(two));
  const owed = runsOwed("court", yield* court.lines, []).filter((k) => k.cause._tag === "Line" && k.cause.envelope === two.id);
  assert.equal(yield* court.run(prevOf(owed[1]!, "2027-01-01T00:00:00.000Z" as kernel.Instant)), sent[0]?.id);
}));

it("a message one model cannot take keeps none to another waiting", Effect.gen(function* () {
  const { court, shop } = yield* both;
  yield* court.say("issue", "ruling/1", { ...issue, shop: "registry" }); yield* quiet;
  yield* court.say("issue", "ruling/2", issue); yield* quiet;
  assert.deepEqual([yield* states(court), (yield* court.runs)[0]?.data["why"], yield* events(shop)], [["reconciling", "done"], "registry is not running", ["ruled case/7"]]);
}));

it("an answer that does not prove the message was kept there is no answer", Effect.gen(function* () {
  const { court, shop, wire } = yield* both;
  const other = (yield* shop.run(act(yield* sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: "shop", events: [{ node: "case/9", event: "file" }] }))));
  wire.through = () => () => Effect.succeed(other);
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  assert.deepEqual([yield* states(court), (yield* court.runs)[0]?.data["why"], yield* heard(shop)], [["reconciling"], "the answer is not shop's receipt for this message", []]);
  wire.through = (deliver) => deliver;
  yield* later(MINUTE);
  assert.deepEqual([yield* states(court), yield* heard(shop)], [["done"], [["court", 1, "moved"]]]);
}));

it("a model that cannot read its sender's key now says so and leaves no line, and takes the same message once it can", Effect.gen(function* () {
  const { court, shop, sent, wire } = yield* both, before = (yield* shop.lines).length;
  wire.key = (key, whoAsks) => (whoAsks === "shop" ? () => Effect.fail(new NotNow({ why: "the key store does not answer" })) : key);
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  const no = yield* shop.run(act(sent[0]!)).pipe(Effect.flip);
  assert.deepEqual([no._tag, (yield* shop.lines).length, yield* states(court)], ["NotNow", before, ["reconciling"]]);
  wire.key = (key) => key;
  yield* later(MINUTE);
  assert.deepEqual([yield* states(court), yield* heard(shop)], [["done"], [["court", 1, "moved"]]]);
  assert.deepEqual(sent[1], sent[0]);
}));

it("a sender that cannot read the other's key now has no answer yet, and asks again until it can check the receipt", Effect.gen(function* () {
  const { court, shop, wire } = yield* both;
  wire.key = (key, whoAsks) => (whoAsks === "court" ? () => Effect.fail(new NotNow({ why: "the key store does not answer" })) : key);
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  assert.deepEqual([yield* states(court), (yield* court.runs)[0]?.data["why"], yield* heard(shop)], [["reconciling"], "the key store does not answer", [["court", 1, "moved"]]]);
  wire.key = (key) => key;
  yield* later(MINUTE);
  assert.deepEqual([yield* states(court), yield* heard(shop)], [["done"], [["court", 1, "moved"]]]);
}));

it("a process that dies after the line is kept and before it sends is followed by one that sends it (models/two-doors, sendfirst)", Effect.gen(function* () {
  const net = yield* both, { shop, sent } = net;
  const asked = yield* sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: "court", events: [{ node: "ruling/77", event: "issue", set: issue }] });
  yield* net.court.run(kernel.admit(asked));
  // The message is what the first line said, also when the ruling says something else by the time it is made.
  yield* net.court.run(kernel.admit(yield* sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: "court", events: [{ node: "ruling/77", event: "correct", seen: 1, set: { text: "pay by June" } }] })));
  yield* net.court.stop; yield* quiet;
  assert.deepEqual([sent.length, yield* heard(shop)], [0, []]);
  const again = yield* net.start("court");
  assert.deepEqual([yield* states(again), yield* heard(shop), (yield* shop.node("case/7"))?.data["text"]], [["done"], [["court", 1, "moved"]], "pay by May"]);
}));

it("a refused act sends nothing, so the other model never hears what the first did not keep (models/two-doors, sendfirst)", Effect.gen(function* () {
  const { court, shop, sent } = yield* both;
  yield* court.say("reverse", "ruling/77", issue).pipe(Effect.flip); yield* quiet;
  assert.deepEqual([sent.length, yield* heard(shop), yield* court.lines], [0, [], []]);
}));

it("a process that dies while it sends is followed by one that sends the same message, which lands once", Effect.gen(function* () {
  const net = yield* both, { shop, sent, wire } = net;
  wire.through = (deliver) => (to, m) => Effect.andThen(deliver(to, m), Effect.never);
  yield* net.court.say("issue", "ruling/77", issue); yield* quiet;
  assert.deepEqual([yield* states(net.court), yield* heard(shop)], [["running"], [["court", 1, "moved"]]]);
  yield* net.court.stop;
  wire.through = (deliver) => deliver;
  const again = yield* net.start("court");
  assert.deepEqual([yield* states(again), yield* heard(shop), sent.length], [["done"], [["court", 1, "moved"]], 2]);
  assert.deepEqual(sent[1], sent[0]);
}));

it("a message that comes before the one its sender sent first waits for it, and leaves no line until then", Effect.gen(function* () {
  const { court, shop, wire } = yield* both;
  let lost = true;
  wire.through = (deliver) => (to, m) => (m.events[0]?.event === "ruled" && lost ? Effect.fail(new NotNow({ why: "the line dropped" })) : deliver(to, m));
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  yield* court.say("reverse", "ruling/77"); yield* quiet;
  assert.deepEqual([yield* events(shop), (yield* court.runs).map((r) => r.s)], [[], ["reconciling", "reconciling"]]);
  assert.match(String((yield* court.runs)[1]?.data["why"]), /^shop waits for court's message before it/);
  lost = false;
  yield* later(MINUTE); yield* later(2 * MINUTE);
  assert.deepEqual([yield* events(shop), yield* states(court)], [["ruled case/7", "reversed case/7"], ["done", "done"]]);
}));

it("a message waits for the line of a third model that caused it (models/causal-order, noafter)", Effect.gen(function* () {
  const net = yield* both, { court, shop, wire } = net, registry = yield* net.start("registry");
  yield* shop.say("file", "case/9", { court: "registry" });
  let lost = true;
  wire.through = (deliver) => (to, m) => (m.source === "court" && lost ? Effect.fail(new NotNow({ why: "the line dropped" })) : deliver(to, m));
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  yield* registry.say("issue", "ruling/1", { ...issue, on: "case/9", after: [{ source: "court", seq: 1 }, { source: "shop", seq: 1 }] }); yield* quiet;
  assert.deepEqual([yield* events(shop), (yield* registry.runs)[0]?.data["why"]], [[], "shop waits for line 1 of court"]);
  lost = false;
  yield* later(MINUTE); yield* later(2 * MINUTE);
  assert.deepEqual(yield* events(shop), ["ruled case/7", "ruled case/9"]);
}));

it("a message the other model refuses leaves a refused line there, its sender is told, and the next one goes through (models/causal-order, norefusedline)", Effect.gen(function* () {
  const { court, shop, sent } = yield* both;
  yield* shop.say("file", "case/9", { court: "registry" });
  yield* court.say("issue", "ruling/1", { ...issue, on: "case/9" }); yield* quiet;
  yield* court.say("issue", "ruling/2", issue); yield* quiet;
  assert.deepEqual((yield* heard(shop)).map((x) => x[2]), ["refused", "moved"]);
  assert.deepEqual([(yield* shop.node("case/9"))?.s, (yield* shop.node("case/7"))?.s], ["filed", "ruled"]);
  assert.deepEqual([yield* states(court), (yield* court.runs)[0]?.data["why"]], [["failed", "done"], "shop refused it: wrong-party"]);
  assert.deepEqual([yield* causes(court, "ruling/1"), yield* causes(court, "ruling/2")], [["run-failed"], []]);
  assert.equal(sent[1]?.message?.prev, sent[0]?.id);
  // The same message again is answered as it was, and the refusal stands until the court says something else.
  const lines = (yield* shop.lines).length, same = yield* shop.run(act(sent[0]!));
  assert.deepEqual([same.outcome, (yield* shop.lines).length], [{ _tag: "refused", rule: "wrong-party" }, lines]);
  yield* later(DAY);
  assert.equal(sent.length, 2);
  // The same message would get the same answer, so a person says it again with a new event and settles this one.
  const run = (yield* court.runs)[0]!.id, no = yield* court.say("retry", run).pipe(Effect.flip);
  assert.match(no.message, /^the other model has refused this message/);
  yield* court.say("issue", "ruling/1", { ...issue, on: "case/8" }); yield* quiet;
  assert.deepEqual([yield* states(court), yield* causes(court, "ruling/1")], [["failed", "done", "done"], ["run-failed"]]);
  yield* court.say("settle", run); yield* quiet;
  assert.deepEqual([yield* states(court), yield* causes(court, "ruling/1"), sent.length], [["settled", "done", "done"], [], 3]);
}));

it("a person tries a failed message again, which is the same message, and it lands once though it had landed before (models/two-doors, unkeyed)", Effect.gen(function* () {
  const net = yield* both, { shop, peers, sent, wire } = net;
  wire.through = (deliver) => (to, m) => Effect.andThen(deliver(to, m), Effect.fail(new NotNow({ why: "the line dropped" })));
  yield* net.court.say("issue", "ruling/77", issue); yield* quiet;
  wire.through = (deliver) => deliver;
  peers.set("shop", "deleted"); yield* later(MINUTE);
  assert.deepEqual([yield* states(net.court), yield* causes(net.court, "ruling/77"), yield* heard(shop)], [["failed"], ["run-failed"], [["court", 1, "moved"]]]);
  const run = (yield* net.court.runs)[0]!.id;
  // Still deleted, the second try fails as the first did, and the node shows it all along.
  yield* net.court.say("retry", run); yield* quiet;
  assert.deepEqual([yield* states(net.court), yield* causes(net.court, "ruling/77"), sent.length], [["failed"], ["run-failed"], 3]);
  peers.set("shop", "active"); yield* later(DAY);
  assert.equal(sent.length, 3);
  // A process that never saw the first tries makes the same bytes.
  yield* net.court.stop;
  const court = yield* net.start("court");
  yield* court.say("retry", run); yield* quiet;
  assert.deepEqual([yield* states(court), yield* causes(court, "ruling/77"), yield* heard(shop)], [["done"], [], [["court", 1, "moved"]]]);
  assert.deepEqual([sent.length, new Set(sent.map((m) => JSON.stringify(m))).size, (yield* court.runs).length], [4, 1, 1]);
}));

it("a message that never arrived keeps no later one waiting, whether or not a person settled it", Effect.gen(function* () {
  const { court, shop, peers, sent } = yield* both;
  peers.set("shop", "deleted");
  yield* court.say("issue", "ruling/1", issue); yield* quiet; yield* court.say("issue", "ruling/2", issue); yield* quiet;
  yield* court.say("settle", (yield* court.runs)[1]!.id);
  peers.set("shop", "active");
  yield* court.say("issue", "ruling/3", issue); yield* quiet;
  assert.deepEqual([yield* states(court), yield* events(shop), sent[2]?.message?.prev], [["failed", "settled", "done"], ["ruled case/7"], null]);
}));

const summoned = { who: "ada", text: "ada owes the shop" };
/** What the runner last said of each run, by the lines alone: a run is read by whoever reads its node, and nobody reads that of somebody erased. */
const lastSaid = (m: Model) => Effect.map(m.lines, (all) => [...new Map(all.flatMap((l) => l.envelope.events.flatMap((e) => (e.kind === "run" ? [[e.node, e.event] as const] : [])))).values()]);
/** What a person who still knows the run's name gets for what they say of it: "moved", or why not. */
const saysOf = (m: Model, run: string, event: string, more: object = {}) => m.run(Effect.gen(function* () {
  const seen = (yield* m.lines).findLast((l) => l.nodeSeqs[run] !== undefined)!.nodeSeqs[run]!;
  return yield* act(yield* sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: "court", events: [{ node: run, event, seen, ...more }] })).pipe(
    Effect.map((a) => a.outcome._tag as string), Effect.catch((e) => Effect.succeed(e._tag === "Refused" ? e.rule : e._tag)));
}));
it("a message about somebody erased is not sent again and says nothing in the sender, and what the other model was told is its own (models/box-erasure)", Effect.gen(function* () {
  const net = yield* both, { shop, sent, wire } = net;
  wire.through = (deliver) => (to, m) => Effect.andThen(deliver(to, m), Effect.fail(new NotNow({ why: "the line dropped" })));
  yield* net.court.say("serve", "summons/1", summoned); yield* quiet;
  assert.deepEqual([yield* states(net.court), (yield* shop.node("case/7"))?.data["text"], sent.length], [["reconciling"], "ada owes the shop", 1]);
  const run = (yield* net.court.runs)[0]!.id;
  yield* net.court.say("erase", "erasure/ada");
  wire.through = (deliver) => deliver;
  yield* later(DAY);
  assert.deepEqual([yield* lastSaid(net.court), sent.length, (yield* net.court.node("summons/1"))?.data], [["fail"], 1, {}]);
  // Its failure asks no person for anything, no person tries it again, and no other process does.
  assert.deepEqual(yield* causes(net.court, "summons/1"), []);
  assert.equal(yield* saysOf(net.court, run, "retry"), "erased");
  yield* net.court.stop;
  const court = yield* net.start("court");
  yield* later(DAY);
  assert.equal(sent.length, 1);
  assert.doesNotMatch(JSON.stringify(yield* court.lines), /owes the shop/);
  // The shop keeps what it was told until somebody erases it there, and the next message waits for nothing.
  yield* court.say("issue", "ruling/2", { ...issue, on: "case/8" }); yield* quiet;
  assert.deepEqual([(yield* shop.node("case/7"))?.data["text"], yield* events(shop), sent[1]?.message?.prev], ["ada owes the shop", ["ruled case/7", "ruled case/8"], null]);
}));

it("a message about somebody erased that waits is never sent, nobody can say to send it, and a person drops it without a word", Effect.gen(function* () {
  const { court, shop, peers, sent } = yield* both;
  peers.set("shop", "paused");
  yield* court.say("serve", "summons/1", summoned); yield* quiet; yield* later(7 * DAY + HOUR);
  yield* court.say("serve", "summons/2", summoned); yield* quiet;
  assert.deepEqual(yield* states(court), ["held", "reconciling"]);
  const before = sent.length, run = (yield* court.runs)[0]!.id;
  yield* court.say("erase", "erasure/ada");
  peers.set("shop", "active");
  yield* later(DAY);
  assert.deepEqual([yield* saysOf(court, run, "approve"), yield* saysOf(court, run, "cancel", { override: { guard: "none", reason: "ada called" } }), yield* saysOf(court, run, "cancel", { set: { why: "ada called" } })], ["erased", "erased", "erased"]);
  assert.equal(yield* saysOf(court, run, "cancel"), "moved");
  yield* later(DAY);
  assert.deepEqual([yield* lastSaid(court), sent.length, yield* heard(shop)], [["cancel", "fail"], before, []]);
  assert.doesNotMatch(JSON.stringify(yield* court.lines), /ada called/);
  // It is over, and nothing is held for ever.
  assert.equal(yield* saysOf(court, run, "cancel"), "no-row");
}));

it("a model that is paused or closing answers not now, and takes the message as it was when it comes back (models/closing-receiver, refuseclosing)", Effect.gen(function* () {
  const { court, shop, peers } = yield* both;
  peers.set("shop", "paused");
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  yield* court.say("correct", "ruling/77", { text: "pay by June" });
  yield* later(DAY); peers.set("shop", "closing"); yield* later(DAY);
  assert.deepEqual([yield* states(court), (yield* court.runs)[0]?.data["why"], yield* heard(shop)], [["reconciling"], "shop is paused", []]);
  assert.deepEqual(yield* causes(court, "ruling/77"), []);
  peers.set("shop", "active");
  yield* later(HOUR);
  assert.deepEqual([yield* states(court), (yield* shop.node("case/7"))?.data["text"]], [["done"], "pay by May"]);
}));

it("only a model that is deleted refuses without judging, and then nothing is sent again", Effect.gen(function* () {
  const { court, peers, sent } = yield* both;
  peers.set("shop", "deleted");
  yield* court.say("issue", "ruling/77", issue); yield* quiet; yield* later(DAY);
  assert.deepEqual([yield* states(court), yield* causes(court, "ruling/77"), sent.length], [["failed"], ["run-failed"], 1]);
}));

it("after seven days with no answer the sender's node is stale and a person says to send it again, also to a new process (models/closing-receiver, nobound)", Effect.gen(function* () {
  const net = yield* both, { shop, peers, sent } = net;
  peers.set("shop", "paused");
  yield* net.court.say("issue", "ruling/77", issue); yield* quiet;
  yield* later(7 * DAY - HOUR);
  assert.deepEqual([yield* states(net.court), yield* causes(net.court, "ruling/77")], [["reconciling"], []]);
  yield* later(HOUR);
  const [run] = yield* net.court.runs, now = yield* net.court.node("ruling/77");
  assert.deepEqual([run?.s, run?.data["why"], now?.standing, now?.causes.map((c) => [c.kind, ...c.roots])], ["held", "no answer in seven days: shop is paused", "impaired", [["stale", run?.id]]]);
  // Nobody is asked again until a person says so, whatever comes back and whoever starts.
  peers.set("shop", "active");
  const before = sent.length;
  yield* later(DAY); yield* net.court.stop;
  const court = yield* net.start("court");
  yield* later(DAY);
  assert.deepEqual([sent.length, yield* heard(shop), yield* causes(court, "ruling/77")], [before, [], ["stale"]]);
  peers.set("shop", "paused");
  yield* court.say("approve", run!.id); yield* quiet;
  assert.deepEqual([yield* states(court), yield* causes(court, "ruling/77")], [["reconciling"], []]);
  // It has another seven days, and the same process hears the person a second time and begins again a minute at a time.
  yield* later(7 * DAY + HOUR);
  assert.deepEqual(yield* states(court), ["held"]);
  yield* court.say("approve", run!.id); yield* quiet;
  peers.set("shop", "active");
  yield* later(MINUTE);
  assert.deepEqual([yield* states(court), yield* causes(court, "ruling/77"), yield* heard(shop)], [["done"], [], [["court", 1, "moved"]]]);
  const ended = (yield* court.runs)[0]!.data;
  assert.deepEqual([new Set(sent.map((m) => m.id)).size, ended["why"], ended["stays"]], [1, null, []]);
}));

it("a person drops a message nobody answered, and stops one that is still being sent", Effect.gen(function* () {
  const { court, shop, peers, sent } = yield* both;
  peers.set("shop", "paused");
  yield* court.say("issue", "ruling/1", issue); yield* quiet; yield* later(7 * DAY + HOUR);
  yield* court.say("cancel", (yield* court.runs)[0]!.id); yield* quiet;
  yield* court.say("issue", "ruling/2", { ...issue, on: "case/8" }); yield* quiet;
  yield* court.say("cancel", (yield* court.runs)[1]!.id); yield* quiet;
  const before = sent.length;
  peers.set("shop", "active");
  yield* later(2 * DAY);
  assert.deepEqual([yield* states(court), sent.length, yield* heard(shop)], [["cancelled", "cancelled"], before, []]);
  // Whether the last one sent arrived nobody knows, and both runs say so.
  assert.deepEqual((yield* court.runs).map((r) => r.data["stays"]), [["send"], ["send"]]);
  assert.deepEqual([yield* causes(court, "ruling/1"), yield* causes(court, "ruling/2")], [[], []]);
}));

it("a message nobody can deliver stops keeping the next one waiting once its seven days are over", Effect.gen(function* () {
  const { court, shop, wire } = yield* both;
  wire.through = (deliver) => (to, m) => (m.events[0]?.node === "case/7" ? Effect.fail(new NotNow({ why: "too large for the line" })) : deliver(to, m));
  yield* court.say("issue", "ruling/1", issue); yield* quiet; yield* later(6 * DAY);
  yield* court.say("issue", "ruling/2", { ...issue, on: "case/8" }); yield* quiet; yield* later(HOUR);
  assert.deepEqual(yield* events(shop), []);
  yield* later(DAY); yield* later(2 * HOUR);
  assert.deepEqual([yield* states(court), yield* events(shop)], [["held", "done"], ["ruled case/8"]]);
  // The one that was given up can still be sent, after the one that overtook it.
  wire.through = (deliver) => deliver;
  yield* court.say("approve", (yield* court.runs)[0]!.id); yield* quiet;
  const { s, data } = (yield* court.runs)[0]!;
  assert.deepEqual([s, data["why"], data["stays"], yield* events(shop)], ["done", null, [], ["ruled case/8", "ruled case/7"]]);
}));

it("nobody but the other model sends its messages, and none is taken by a model it is not for", Effect.gen(function* () {
  const net = yield* both, { court, shop, sent, keys } = net, mal = pair();
  const registry = yield* net.start("registry");
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  yield* court.say("issue", "ruling/78", { ...issue, on: "case/8" }); yield* quiet;
  const real = sent[1]!.message!, before = (yield* shop.lines).length;
  const says = (actor: string, key: typeof mal, over: Partial<typeof real> = {}, source = "court", as: "observation" | "act" = "observation") =>
    sign({ actor, as, key: key.privateKey }, { source, events: [{ node: "case/8", event: "reversed" }], message: { ...real, prev: null, ...over } });
  const theirs = keys.get("court")!;
  const lies: Record<string, readonly [Model, Effect.Effect<kernel.Envelope>, RegExp]> = {
    "a stranger's key": [shop, says("court", mal), /the signature is not court's/],
    "a system the shop knows, in the court's name": [shop, says("bot", bot), /signed by it, not by bot/],
    "a person of the shop's, in the court's name": [shop, says("ada", ada, {}, "court", "act"), /signed for/],
    "a model nobody knows": [shop, says("mint", mal, {}, "mint"), /no model here is known as mint/],
    "the court's line under the wrong place": [shop, says("court", theirs, { seq: real.seq + 1 }), /does not prove line/],
    "a line of another model": [shop, says("court", theirs, { receipt: { ...real.receipt, signed: signCheckpoint({ ...real.receipt.signed.checkpoint, source: "mint" }, theirs.privateKey) } }), /does not prove line/],
    "an act of the shop's own person that says it is a message": [shop, says("ada", ada, {}, "shop", "act"), /signed for/],
    "a line the court never kept": [shop, says("court", theirs, { receipt: { ...real.receipt, line: "0".repeat(64) } }), /does not prove line/],
    "the court's own message, changed on the way": [shop, Effect.succeed({ ...sent[0]!, id: "x" }), /the signature is not court's/],
    "the court's message to the shop, carried to another": [registry, Effect.succeed(sent[0]!), /signed for shop, not registry/],
    "a message with nothing that says whose": [shop, Effect.map(says("court", theirs), ({ message: _m, ...e }) => e), /signed for court, not shop/],
  };
  for (const [what, [model, lie, why]] of Object.entries(lies)) {
    const no = yield* model.run(act(yield* lie)).pipe(Effect.flip);
    assert.ok(no._tag === "Unsigned" && why.test(no.why), `${what}: ${no._tag} ${"why" in no ? no.why : ""}`);
  }
  assert.deepEqual([(yield* shop.lines).length, (yield* registry.lines).length, (yield* shop.node("case/8"))?.s], [before, 0, "ruled"]);
}));

it("two rulings issued at once both land once, in the order the first model kept them", Effect.gen(function* () {
  const { court, shop } = yield* both;
  yield* Effect.all([court.say("issue", "ruling/1", issue), court.say("issue", "ruling/2", { ...issue, on: "case/8" })], { concurrency: "unbounded" });
  yield* quiet; yield* later(MINUTE); yield* later(2 * MINUTE);
  const kept = (yield* court.lines).flatMap((l) => l.envelope.events.flatMap((e) => (e.event === "issue" ? [l.seq] : [])));
  assert.deepEqual([yield* states(court), yield* heard(shop)], [["done", "done"], kept.map((seq) => ["court", seq, "moved"])]);
}));

it("one line that says two things to one model sends both, in the line's order", Effect.gen(function* () {
  const { court, shop, sent } = yield* both;
  yield* court.run(act(yield* sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: "court", events: [
    { node: "ruling/1", event: "issue", set: issue }, { node: "ruling/2", event: "issue", set: { ...issue, on: "case/8" } },
  ] })));
  yield* quiet; yield* later(MINUTE); yield* later(2 * MINUTE);
  assert.deepEqual([yield* events(shop), yield* heard(shop)], [["ruled case/7", "ruled case/8"], [["court", 1, "moved"], ["court", 1, "moved"]]]);
  const about = (node: string) => sent.find((m) => m.events[0]?.node === node);
  assert.deepEqual([about("case/7")?.message?.prev, about("case/8")?.message?.prev], [null, about("case/7")?.id]);
}));

it("a date that comes sends its message once, after the ones before it", Effect.gen(function* () {
  const { court, shop, sent } = yield* both;
  yield* court.say("issue", "ruling/77", issue); yield* quiet;
  yield* later(30 * DAY); yield* later(DAY);
  assert.deepEqual([yield* events(shop), yield* states(court)], [["ruled case/7", "reminded case/7"], ["done", "done"]]);
  assert.deepEqual([sent[1]?.message?.prev, sent[1]?.message?.seq, sent[1]?.time], [sent[0]?.id, 1, "2027-01-31T00:00:00.000Z"]);
}));
