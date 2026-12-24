// An edge pinned to what a node said goes stale once the node says something else, so a guard can refuse work built on it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { guard, none } from "../machine/kind-aspects.ts";
import { describe, producer, type EdgeKind, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type Parsed, type Sha } from "../machine/machine.ts";
import type { Envelope } from "../ports/timeline.ts";
import { versionOf, worldFrom, type Change } from "../reads/index.ts";
import { registryOf, type AnyKind } from "../registry/kind-registry.ts";
import { edgeWord, edgeWordsOf } from "../vocabulary/kernel-words.ts";
import { judge } from "./judge.ts";

type Fields = Readonly<Record<string, unknown>>;
const act = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone", parse: (raw: unknown): Parsed<Fields> => ({ ok: true, value: raw as Fields }) } as const;
const PRINTS = "shop:prints" as EdgeKind;
/** A price a page prints, and a page that goes out only while every price it prints is the one it was made with. */
const price: NodeKind<"none" | "set" | "over", Fields, { set: Fields; end: Fields }> = {
  id: "price" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { none: { stage: "absent" }, set: { stage: "open" }, over: { stage: "gone", absorbing: true } },
  initial: { s: "none", data: {} },
  events: { set: act, end: act },
  moves: [{ from: "none", on: "set", to: "set" }, { from: "set", on: "end", to: "over" }],
  reduce: (data, e) => ({ ...data, ...e.payload }),
};
const PRICE = describe(price);
const page: NodeKind<"none" | "made" | "out", Fields, { make: Fields; send: Fields }> = {
  id: "page" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { none: { stage: "absent" }, made: { stage: "open" }, out: { stage: "done" } },
  initial: { s: "none", data: {} },
  events: { make: act, send: act },
  moves: [{ from: "none", on: "make", to: "made" }, { from: "made", on: "send", to: "out", when: ["current"] }],
  guards: { current: guard({ kinds: ["page"] }, (c) => (c.nodes("page").some((p) => p.causes.some((x) => x.kind === "stale")) ? "a price moved" : null)) },
  produces: producer([PRINTS], ({ data }) => (data.pin ? [{ kind: PRINTS, on: TEA, pin: data.pin as Sha, at: "pin" as FieldPath }] : [])),
  reduce: (data, e) => ({ ...data, ...e.payload }),
};
const TEA = "price/tea" as NodeId, PAGE = "page/menu" as NodeId, now = "2026-12-23T00:00:00.000Z" as Instant;
const prints = edgeWord("the page prints the other node's value", [{ when: { moved_past_pin: true }, cause: "stale", weight: "note" }]);
const model = await Effect.runPromise(registryOf([{ product: "shop", words: edgeWordsOf({ [PRINTS]: prints }), kinds: [price, page] as unknown as readonly AnyKind[] }]));
const said = (data: Fields, s = "set") => ({ s, data, causes: [] });
const world = (tea: ReturnType<typeof said>, pin: string | null) => worldFrom(new Map([[TEA, tea], [PAGE, said({ pin }, "made")]]), model, now);
const causes = (w: ReturnType<typeof world>) => w.nodes("page")![0]!.causes.map((c) => c.key);
const send = (events: readonly (readonly [NodeId, string, Fields?])[], start: ReturnType<typeof world>) => {
  const envelope = { entryclass: "act", actor: "ada", events: events.map(([node, event]) => ({ node, kind: node.split("/")[0], event, seen: 1, override: null })) } as unknown as Envelope;
  const v = judge(envelope, events.map(([, , set]): Change | null => (set ? { set, removed: [] } : null)), start, model);
  return v._tag === "Refuse" ? `${v.refusal.rule}: ${v.refusal.why}` : v.outcome._tag;
};
const two = said({ euros: 2, of: "tea" }), pin = versionOf(PRICE, two);

test("an edge pinned to what a node says now brings nothing", () => {
  assert.deepEqual(causes(world(two, pin)), []);
  assert.equal(send([[PAGE, "send"]], world(two, pin)), "moved");
});

test("the edge goes stale when the node says something else, and is sound again when it says the same again", () => {
  assert.equal(causes(world(said({ euros: 3, of: "tea" }), pin)).length, 1);
  assert.equal(send([[PAGE, "send"]], world(said({ euros: 3, of: "tea" }), pin)), "guard: a price moved");
  assert.deepEqual(causes(world(said({ of: "tea", euros: 2 }), pin)), [], "the order the fields were written in is no change");
});

test("a node that moved is past the pin, although it says the same", () => {
  assert.equal(causes(world(said({ euros: 2, of: "tea" }, "over"), pin)).length, 1);
});

test("harm to a node is no change to what it says", () => {
  assert.equal(versionOf(PRICE, two), versionOf(PRICE, { ...two, causes: [{ kind: "blocked" }] } as never));
});

test("a change earlier in one envelope makes what follows it stale", () => {
  assert.equal(send([[TEA, "amend", { euros: 4 }], [PAGE, "send"]], world(two, pin)), "guard: a price moved");
});

test("an edge that pins nothing never goes stale", () => {
  assert.deepEqual(causes(world(said({ euros: 9 }), null)), []);
});

test("a kind may say which part of it others build on, and a change to the rest leaves their edges sound", async () => {
  const named = { ...price, says: ({ data }: { readonly data: Fields }) => data.euros } as unknown as AnyKind, over = said({ euros: 2, of: "green tea" }, "over");
  const other = await Effect.runPromise(registryOf([{ product: "shop", words: edgeWordsOf({ [PRINTS]: prints }), kinds: [named, page as unknown as AnyKind] }]));
  const at = (tea: typeof over) => worldFrom(new Map([[TEA, tea], [PAGE, said({ pin: versionOf(other.kinds.get("price" as KindId)!, two) }, "made")]]), other, now);
  assert.deepEqual([causes(at(over)).length, causes(at(said({ euros: 3, of: "tea" }))).length], [0, 1]);
});
