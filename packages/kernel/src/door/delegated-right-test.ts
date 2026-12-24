// A move that is a person's may be given away beforehand: an agent that holds the class of decision makes it itself, at the head the door judges at (EE-017, model delegated-right).
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { guard, none } from "../machine/kind-aspects.ts";
import { describe, kindProblems, type Instant, type KindId, type NodeId, type NodeKind, type Parsed } from "../machine/machine.ts";
import type { Envelope } from "../ports/timeline.ts";
import { worldFrom, type Change } from "../reads/index.ts";
import { registryOf, type AnyKind, type Holds } from "../registry/kind-registry.ts";
import { judge } from "./judge.ts";

type Fields = Readonly<Record<string, unknown>>;
const act = (why: string, right?: string) =>
  ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, ...(right ? { right } : {}), parse: (raw: unknown): Parsed<Fields> => ({ ok: true, value: raw as Fields }) }) as const;
/** A bill a business pays: whoever keeps the books adds one and asks for its end, and only a person ends it. */
const bill: NodeKind<"absent" | "active" | "ending" | "ended", Fields, { add: Fields; ask: Fields; end: Fields }> = {
  id: "bill" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, active: { stage: "open" }, ending: { stage: "open" }, ended: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: { add: act("a person adds a bill", "bookkeeping"), ask: act("a person asks for its end", "bookkeeping"), end: act("only a person ends it") },
  moves: [{ from: "absent", on: "add", to: "active" }, { from: "active", on: "ask", to: "ending", when: ["not-paid-ahead"] }, { from: "ending", on: "end", to: "ended" }],
  guards: { "not-paid-ahead": guard({}, (c) => (c.state.data.ahead === true ? "it is paid ahead" : null)) },
  reduce: (data, e) => ({ ...data, ...e.payload }),
};
/** Who a business lets decide what, as a node of its own: a person's to change. */
const rights: NodeKind<"absent" | "kept", Fields, { keep: Fields }> = {
  id: "rights" as KindId, source: "events", effects: none("no-outside-world"), visibility: none("public-to-box"), states: { absent: { stage: "absent" }, kept: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: { keep: act("only a person gives a right away") }, moves: [{ from: "absent", on: "keep", to: "kept" }], reduce: (data, e) => ({ ...data, ...e.payload }),
};
const holds: Holds = (right, actor, nodes) => nodes("rights").some((n) => (n.own.data as Fields)[right] === actor.id);
const kinds = [bill, rights] as unknown as readonly AnyKind[], BILL = "bill/hosting" as NodeId, now = "2026-12-23T00:00:00.000Z" as Instant;
const model = await Effect.runPromise(registryOf([{ product: "shop", words: [], kinds, holds }]));
const GIVEN = { bookkeeping: "books" };
const world = (given: Fields | null, state: string | null = null, data: Fields = {}) =>
  worldFrom(new Map([...(given ? [["rights/ours" as NodeId, { s: "kept", data: given, causes: [] }] as const] : []), ...(state ? [[BILL, { s: state, data, causes: [] }] as const] : [])]), model, now);
const sent = (event: string, start: ReturnType<typeof world>, { set = {}, actor = "books", entryclass = "draft", node = BILL }: { set?: Fields; actor?: string; entryclass?: string; node?: NodeId } = {}) => {
  const envelope = { entryclass, actor, events: [{ node, kind: node.split("/")[0], event, seen: 1, override: null }] } as unknown as Envelope;
  const v = judge(envelope, [Object.keys(set).length ? { set, removed: [] } satisfies Change : null], start, model);
  return v._tag === "Refuse" ? `${v.refusal.rule}: ${v.refusal.why}` : v.outcome._tag === "moved" ? `moved under ${v.outcome.events[0]!.right ?? "no right"}` : v.outcome._tag;
};

test("an agent that was given the right makes the move itself, and the line says under which right", () => {
  assert.equal(sent("add", world(GIVEN), { set: { amount: 5 } }), "moved under bookkeeping");
  assert.equal(sent("ask", world(GIVEN, "active")), "moved under bookkeeping");
});

test("with no right given, another agent's, or one taken back, the move waits for a person (models/delegated-right, signed)", () => {
  assert.equal(sent("add", world(null)), "held");
  assert.equal(sent("add", world(GIVEN), { actor: "sales" }), "held");
  assert.equal(sent("add", world({ bookkeeping: "ana" })), "held");
});

test("the agent's word that it holds the right counts for nothing (models/delegated-right, claimed)", () => {
  assert.equal(sent("add", world(null), { set: { bookkeeping: "books", right: "bookkeeping" } }), "held");
  assert.equal(sent("keep", world(null), { node: "rights/ours" as NodeId, set: GIVEN }), "held", "an agent gives itself no right");
});

test("a right covers the moves that name it and no other", () => {
  assert.equal(sent("end", world(GIVEN, "ending")), "held");
});

test("a right to move a record is no right to change what a person approved in it (models/delegated-right, content)", () => {
  assert.equal(sent("ask", world(GIVEN, "active", { amount: 5 }), { set: { amount: 50 } }), "held");
});

test("a right passes no guard, and a person needs none", () => {
  assert.equal(sent("ask", world(GIVEN, "active", { ahead: true })), "guard: it is paid ahead");
  assert.equal(sent("add", world(null), { actor: "ana", entryclass: "act" }), "moved under no right");
});

test("a model whose products say nothing of rights lets no agent make a person's move", async () => {
  const plain = await Effect.runPromise(registryOf([{ product: "shop", words: [], kinds }]));
  assert.equal(plain.holds("bookkeeping", { kind: "agent", id: "books", session: null }, () => []), false);
});

test("only an act of a person's that an agent may ask for can be given away", () => {
  const wrong = describe({ ...bill, events: { ...bill.events, add: { ...bill.events.add, agent: "refuse", refuse_rule: "person-originates" } } } as unknown as NodeKind<string, unknown, Record<string, unknown>>);
  assert.match(kindProblems(new Map([[wrong.id, wrong]]), []).join("\n"), /bill: add names the right bookkeeping, and only an act/);
  assert.deepEqual([describe(bill).table.events.map((e) => e.right ?? null)], [["bookkeeping", "bookkeeping", null]]);
});
