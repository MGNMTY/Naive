// A guard may ask for every node of a kind, and the door answers from the timeline: the sender of an event never does.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { guard, none } from "../machine/kind-aspects.ts";
import { describe, producer, type Actor, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type Parsed, type StepCtx } from "../machine/machine.ts";
import type { Envelope } from "../ports/timeline.ts";
import { worldFrom, type Change } from "../reads/index.ts";
import { registryOf, type AnyKind } from "../registry/kind-registry.ts";
import { judge } from "./judge.ts";

type Fields = Readonly<Record<string, unknown>>;
const by = { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "grants-reach", why: "only a person moves a key", parse: (raw: unknown): Parsed<Fields> => ({ ok: true, value: raw as Fields }) } as const;
/** A key whose last active one is never revoked, and one rule that asks for a kind this model may lack. */
const key: NodeKind<"absent" | "active" | "revoked", Fields, { issue: Fields; revoke: Fields; transfer: Fields }> = {
  id: "key" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, active: { stage: "open" }, revoked: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: { issue: by, revoke: by, transfer: by },
  moves: [{ from: "absent", on: "issue", to: "active" }, { from: "active", on: "revoke", to: "revoked", when: ["not-last"] }, { from: "active", on: "transfer", to: "same", when: ["no-lock"] }],
  guards: {
    "not-last": guard({ kinds: ["key"] }, (c) => (c.nodes("key").filter((k) => k.own.s === "active").length > 1 ? null : "it is the last active key")),
    "no-lock": guard({ kinds: ["lock"] }, (c) => (c.nodes("lock").length === 0 ? null : "a lock holds it")),
  },
  /** A key may name the one that takes over from it, which nobody may have issued yet. */
  produces: producer(["requires"], ({ data }) => (typeof data.heir === "string" ? [{ kind: "requires", on: data.heir as NodeId, at: "heir" as FieldPath }] : [])),
  reduce: (data, e) => ({ ...data, ...e.payload }),
};
const K1 = "key/k1" as NodeId, K2 = "key/k2" as NodeId, now = "2026-12-23T00:00:00.000Z" as Instant;
const model = await Effect.runPromise(registryOf([{ product: "shop", words: [], kinds: [key as unknown as AnyKind] }]));
const world = (...active: readonly NodeId[]) => worldFrom(new Map(active.map((id) => [id, { s: "active", data: {}, causes: [] }])), model, now);
const sent = (events: readonly (readonly [NodeId, string, Fields?])[], start = world(K1, K2)) => {
  const envelope = { entryclass: "act", actor: "ada", events: events.map(([node, event]) => ({ node, kind: "key", event, seen: 1, override: null })) } as unknown as Envelope;
  const v = judge(envelope, events.map(([, , set]): Change | null => (set ? { set, removed: [] } : null)), start, model);
  return v._tag === "Refuse" ? `${v.refusal.rule}: ${v.refusal.why}` : v.outcome._tag;
};

test("a guard reads every node of a kind, so a rule about the whole model holds", () => {
  assert.equal(sent([[K1, "revoke"]]), "moved");
  assert.equal(sent([[K1, "revoke"]], world(K1)), "guard: it is the last active key");
});

test("a node that only a reference names was never written, so it is no node of its kind", () => {
  const one = worldFrom(new Map([[K1, { s: "active", data: { heir: K2 }, causes: [] }]]), model, now);
  assert.deepEqual(one.nodes("key")?.map((k) => k.id), [K1]);
  assert.deepEqual(one.depends(K1, "requires").map((k) => k.stage), ["absent"]);
});

test("what the sender says of the other nodes changes nothing", () => {
  assert.equal(sent([[K1, "revoke", { last: false, nodes: ["key/k2"], active: 2 }]], world(K1)), "guard: it is the last active key");
});

test("two events of one envelope are judged in turn, each on what the one before left", () => {
  assert.equal(sent([[K1, "revoke"], [K2, "revoke"]]), "guard: it is the last active key");
  assert.equal(sent([["key/k3" as NodeId, "issue"], [K1, "revoke"]], world(K1)), "moved");
});

test("a guard that asks for nodes nobody can name does not hold, even when none would have let it pass", () => {
  const unread = /^guard: no-lock reads every lock, and nothing here can say which there are$/;
  assert.match(sent([[K1, "transfer"]]), unread);
  const ada: Actor = { kind: "person", id: "ada", verified: true };
  const ctx: StepCtx = { actor: ada, at: now, depends: () => [], override: null, party: () => false, admitted: false };
  const one = describe(key).stepRaw({ s: "active", data: {}, causes: [] }, "transfer", {}, ctx);
  assert.match(`guard: ${one.refused?.why}`, unread);
});

test("replay takes the guard's answer from the line and asks for no node", () => {
  const ctx: StepCtx = { actor: { kind: "person", id: "ada", verified: true }, at: now, depends: () => [], override: null, party: () => false, admitted: true, guards: () => true };
  assert.equal(describe(key).stepRaw({ s: "active", data: {}, causes: [] }, "revoke", {}, ctx).to.s, "revoked");
});

test("a guard knows which node it is asked of, so nobody takes a name that is another's", () => {
  const seat: typeof key = { ...key, id: "seat" as KindId, moves: [{ from: "absent", on: "issue", to: "active", when: ["own-name"] }, ...key.moves.slice(1)],
    guards: { ...key.guards, "own-name": guard({}, (c) => (c.node === `seat/${c.actor.id}` ? null : `${c.actor.id} takes a seat in their own name`)) } };
  const ctx: StepCtx = { actor: { kind: "person", id: "ada", verified: true }, at: now, depends: () => [], override: null, party: () => false, admitted: false };
  const take = (more: Partial<StepCtx>) => describe(seat).stepRaw({ s: "absent", data: {}, causes: [] }, "issue", {}, { ...ctx, ...more });
  assert.equal(take({ node: "seat/ada" as NodeId }).to.s, "active");
  assert.equal(take({ node: "seat/ben" as NodeId }).refused?.why, "ada takes a seat in their own name");
  assert.match(take({}).refused?.why ?? "", /^own-name reads its own node's id/);
});

test("the door names the node to its guards", () => {
  const own = { ...key, guards: { ...key.guards, "no-lock": guard({}, (c: { readonly node: NodeId }) => (c.node === K1 ? null : `it is ${c.node}`)) } };
  const envelope = (node: NodeId) => ({ entryclass: "act", actor: "ada", events: [{ node, kind: "key", event: "transfer", seen: 1, override: null }] }) as unknown as Envelope;
  const kinds = new Map([...model.kinds, [own.id, describe(own)]]);
  assert.equal(judge(envelope(K1), [null], world(K1, K2), { ...model, kinds })._tag, "Line");
  assert.equal(judge(envelope(K2), [null], world(K1, K2), { ...model, kinds })._tag, "Refuse");
});
