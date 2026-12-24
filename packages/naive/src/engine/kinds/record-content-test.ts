/** What a generated kind's record says can change in every state but an ended one, and by whom (EE-525). */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { Effect } from "effect";
import { changeOf } from "../../../../kernel/src/door/content-change.ts";
import { app, memory, sign, start } from "../../../../kernel/src/index.ts";
import type { Actor, Instant, KindId, NodeId } from "../../../../kernel/src/machine/machine.ts";
import { BLOCKS } from "./blocks.ts";
import { NAIVE, REGISTERED } from "./index.ts";
import { blockProblems, type ResolvedBlock } from "./record-kind.ts";

const ADA: Actor = { kind: "person", id: "ada", verified: true };
const AT = "2026-12-23T12:00:00.000Z" as Instant;

test("every generated kind takes a content change in each state that has not ended", () => {
  for (const b of BLOCKS) {
    const kind = REGISTERED.get(b.kind as KindId)!;
    for (const s of Object.keys(b.states)) {
      const says = changeOf(kind.table, kind.initial!.s, [s], ADA);
      if (says.then === "refuse") { assert.equal(b.states[s]!.absorbing, true, `${b.kind} ${s}`); continue; }
      const out = kind.stepRaw({ s, data: { note: "old", gone: 1 }, causes: [] }, says.event, { set: { note: "new" }, removed: ["gone"] }, {
        actor: ADA, at: AT, admitted: false, override: null, party: () => false, depends: () => [],
      });
      assert.deepEqual([out.refused, out.to.s, out.to.data], [null, s, { note: "new" }], `${b.kind} ${s} ${says.event}`);
    }
  }
});

test("a policy in review goes back to draft by its own event, and a draft's words can change", () => {
  const policy = REGISTERED.get("policy" as KindId)!, line = (kind: string, payload: unknown) => ({ node: "policy/refunds" as NodeId, kind, payload, actor: ADA, at: AT, override: null });
  const out = policy.replayRaw!([line("create", { rule: "30 days" }), line("submit", {}), line("send-back", {}), line("amend", { set: { rule: "60 days" }, removed: [] })], AT);
  assert.deepEqual([out.anomalies, out.state.s, out.state.data], [[], "draft", { id: "", rule: "60 days" }]);
});

test("a block that names a content event as a move of its own is refused", () => {
  const policy = BLOCKS.find((b) => b.kind === "policy")!;
  const named = (e: string): ResolvedBlock => ({ ...policy, events: { ...policy.events, [e]: policy.events["submit"]! } });
  assert.deepEqual(blockProblems(policy, null), []);
  for (const e of ["amend", "revise"]) assert.match(blockProblems(named(e), null).join(), new RegExp(`${e} is how every kind's content changes`));
});

test("a founder's private record is read by the founder its id names, and one that names nobody by nobody", async () => {
  const key = generateKeyPairSync("ed25519"), ada = { actor: "ada", as: "act" } as const;
  const seen = await Effect.runPromise(Effect.scoped(Effect.gen(function* () {
    const m = yield* start(app({ products: [NAIVE] }), memory({ source: "box", signers: [{ ...ada, publicKey: key.publicKey }] }));
    const keep = (node: string, set: Readonly<Record<string, unknown>>) => Effect.flatMap(sign({ ...ada, key: key.privateKey }, { source: "box", events: [{ node, event: "keep", set }] }), m.act);
    const read = (actor?: string) => Effect.map(m.look(actor ? { actor, as: "act" } : undefined), (v) => [v.nodes("founder-private").map((n) => n.id), v.history("founder-private/ada").length]);
    yield* keep("founder-private/ada", { private: true, id: "ada", name: "Ada" });
    yield* keep("founder-private/puzzle", { private: true, note: "why me" });
    return [yield* read("ada"), yield* read("ben"), yield* read()];
  })));
  assert.deepEqual(seen, [[["founder-private/ada"], 1], [[], 0], [[], 0]]);
});
