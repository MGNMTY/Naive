/** A node's keepers: who may change what it says, say what it depends on, and turn down a draft of either (model keepers). */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { Effect, type Layer } from "effect";
import { act, localModel, look, none, sign, type AnyKind, type Ask, type FieldPath, type KindId, type NodeKind, type Signer } from "./index.ts";

const names = { ada: "act", mal: "act", bot: "draft" } as const;
type Who = keyof typeof names;
const pairs = new Map(Object.keys(names).map((n) => [n, generateKeyPairSync("ed25519")]));
const signer = (actor: Who): Signer => ({ actor, as: names[actor], key: pairs.get(actor)!.privateKey });
type Page = { readonly owner?: string; readonly text?: string };
/** A page its owner keeps. Anybody may star it, because `sets` makes that part of the move and none of what it says. */
const page: NodeKind<"absent" | "written", Page, { write: { text: string }; star: { stars: number } }> = {
  id: "page" as KindId, source: "events", effects: none("no-outside-world"), visibility: none("public-to-box"), keepers: "owner" as FieldPath,
  states: { absent: { stage: "absent" }, written: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: {
    write: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, sets: ["owner"], why: "a person writes a page", parse: (raw) => ({ ok: true, value: raw as { text: string } }) },
    star: { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, sets: ["stars"], why: "anyone stars a page", parse: (raw) => ({ ok: true, value: raw as { stars: number } }) },
  },
  moves: [{ from: "absent", on: "write", to: "written" }, { from: "written", on: "star", to: "same" }],
  reduce: (data, e, _, { by }) => ({ ...data, ...e.payload, ...(e.kind === "write" ? { owner: by.id } : {}) }),
};
const model = () => localModel({
  source: "pages", products: [{ product: "pages", words: [], kinds: [page as unknown as AnyKind] }],
  signers: Object.entries(names).map(([actor, as]) => ({ actor, as, publicKey: pairs.get(actor)!.publicKey })),
});
const it = (name: string, body: Effect.Effect<void, unknown, Layer.Success<ReturnType<typeof model>>>) => test(name, () => Effect.runPromise(body.pipe(Effect.provide(model()))));

const A = "page/a", R = "relation/r";
const say = Effect.fnUntraced(function* (who: Who, events: readonly Ask[], accepts?: number) {
  const now = yield* look(), asks = events.map((e) => ({ ...e, seen: now.node(e.node)?.seen ?? 0 }));
  return yield* act(yield* sign(signer(who), { source: "pages", events: asks, ...(accepts === undefined ? {} : { accepts }) }))
    .pipe(Effect.map((a): string => a.outcome._tag), Effect.catchTag("Refused", (e) => Effect.succeed(`${e.rule}: ${e.message}`)));
});
const declines = (who: Who, seq: number) => Effect.flatMap(sign(signer(who), { source: "pages", declines: seq }), act)
  .pipe(Effect.map((a): string => a.outcome._tag), Effect.catchTag("Refused", (e) => Effect.succeed(e.rule)));
const start = Effect.gen(function* () { assert.equal(yield* say("ada", [{ node: A, event: "write", set: { text: "hello" } }]), "moved"); });
const edit = (text: string): Ask => ({ node: A, event: "amend", set: { text } });
const onto = (dependent: string): readonly Ask[] => [{ node: R, event: "propose", set: { edge: "requires", dependent, on: "page/b", valid: null } }, { node: R, event: "assert" }];
const text = Effect.map(look(), (v) => v.node(A)?.data["text"]), standing = Effect.map(look(), (v) => v.node(A)?.standing);

it("a stranger changes nothing a page says, and may still make a move that is anyone's (models/keepers, open)", Effect.gen(function* () {
  yield* start;
  // `revise`, because only a person's event leads here, so the page is settled.
  for (const event of ["amend", "revise"]) assert.match(yield* say("mal", [{ ...edit("mine"), event }]), /^authority: only whoever page\/a names at owner changes what it says, and mal is not/);
  assert.match(yield* say("mal", [{ node: A, event: "star", set: { stars: 1, text: "mine" } }]), /^authority/);
  assert.equal(yield* say("mal", [{ node: A, event: "star", set: { stars: 1 } }]), "moved");
  assert.equal(yield* say("ada", [{ ...edit("hello again"), event: "revise" }]), "moved");
  assert.equal(yield* text, "hello again");
}));

it("a stranger puts no edge on a page, and so shows no harm on it (models/keepers, edges)", Effect.gen(function* () {
  yield* start;
  assert.match(yield* say("mal", onto(A)), /^authority: only whoever page\/a names at owner changes what it depends on/);
  assert.equal(yield* say("mal", onto(A).slice(0, 1)), "moved", "anyone proposes one, which puts no edge there");
  assert.match(yield* say("mal", onto(A).slice(1)), /^authority/);
  assert.equal(yield* standing, "sound");
  assert.equal(yield* say("ada", onto(A).slice(1)), "moved");
  assert.equal(yield* standing, "down");
  assert.match(yield* say("mal", [{ node: R, event: "retract", set: { why: "mine" } }]), /^authority/);
}));

it("nobody puts an edge on a page before anyone started it (models/keepers, early)", Effect.gen(function* () {
  for (const who of ["mal", "ada"] as const) assert.match(yield* say(who, onto(A)), /^authority/, who);
  assert.equal(yield* say("ada", [{ node: A, event: "write", set: { text: "hello" } }]), "moved");
  assert.equal(yield* standing, "sound");
}));

it("a draft of a change or an edge waits for the page's keeper, and a stranger answers neither (models/keepers, decline)", Effect.gen(function* () {
  yield* start;
  for (const asks of [[{ ...edit("bot's"), event: "revise" }], onto(A)]) {
    assert.equal(yield* say("bot", asks), "held");
    const draft = (yield* look()).waiting.at(-1)!;
    assert.equal(yield* declines("mal", draft.seq), "authority");
    assert.match(yield* say("mal", draft.asks!, draft.seq), /^authority: the draft waits for whoever page\/a names at owner/);
    assert.equal(yield* say("ada", draft.asks!, draft.seq), "moved");
  }
  assert.deepEqual([yield* text, yield* standing, (yield* look()).waiting], ["bot's", "down", []]);
}));

it("a draft says what it asks, and that the page moved since it was written", Effect.gen(function* () {
  yield* start;
  yield* say("bot", [{ ...edit("bot's"), event: "revise" }]);
  const [fresh] = (yield* look()).waiting;
  assert.deepEqual([fresh?.asks, fresh?.stale, fresh?.by], [[{ node: A, event: "revise", seen: 1, set: { text: "bot's" }, removed: [] }], false, "bot"]);
  yield* say("ada", [{ ...edit("ada's"), event: "revise" }]);
  assert.equal((yield* look()).waiting[0]?.stale, true);
}));
