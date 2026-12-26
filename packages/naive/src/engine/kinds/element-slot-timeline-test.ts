// Judge-only slot proposals and timeline emission for element-slot transitions (EE-302, EE-336, B1).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { MemoryFs } from "../../core/effect/fs.ts";
import type { Actor } from "../../../../kernel/src/machine/machine.ts";
import { readTimeline } from "../../platform/graph/timeline.ts";
import { slotNode, type SlotState } from "./element-slot.ts";
import {
  emitSlotTransition,
  proposeSlot,
  slotRawEvent,
  SlotTransitionHeld,
  SlotTransitionRefused,
} from "./element-slot-timeline.ts";

const DIR = "/v";
const AT = "2026-12-20T18:00:00.000Z";
const JUDGE: Actor = { kind: "system", id: "naive:judge" };
const AGENT: Actor = { kind: "agent", id: "builder", session: "s1" };
const PERSON: Actor = { kind: "person", id: "torian", verified: true };
const WORKER: Actor = { kind: "worker", id: "w1", role: "analyst", token: null };
const EVIDENCE: Actor = { kind: "system", id: "naive:evidence" };
const CLOCK: Actor = { kind: "system", id: "clock" };

const at = (s: SlotState, method: "producer" | "person" | null = null) => ({ s, data: { source: null, method } });
const proposal = { source: "evidence: 9.2.1 outputs", p: 0.85 };

const runOk = <A, E>(eff: Effect.Effect<A, E, "kernel/Files">, fs = MemoryFs({})): A =>
  Effect.runSync(eff.pipe(Effect.provide(fs)));

const runErr = <A, E>(eff: Effect.Effect<A, E, "kernel/Files">, fs = MemoryFs({})): E =>
  Effect.runSync(Effect.flip(eff).pipe(Effect.provide(fs)));

test("judge proposal succeeds and emits an element-slot event to the timeline", () => {
  const fs = MemoryFs({});
  const out = runOk(
    proposeSlot({
      dir: DIR,
      element: "9.2.1",
      slot: "outputs",
      from: at("absent"),
      actor: JUDGE,
      payload: proposal,
      at: AT,
      key: "slot-9.2.1-outputs-propose-1",
    }),
    fs,
  );
  assert.equal(out.node, slotNode("9.2.1", "outputs"));
  assert.equal(out.from, "absent");
  assert.equal(out.to.s, "proposed");
  assert.equal(out.to.data.source, proposal.source);
  assert.equal(out.appended.events.length, 1);
  assert.equal(out.appended.events[0]?.node, slotNode("9.2.1", "outputs"));
  assert.equal(out.appended.events[0]?.kind, "propose");

  const tl = runOk(readTimeline(DIR, () => null), fs);
  assert.equal(tl.events.length, 1);
  assert.equal(tl.events[0]?.node, slotNode("9.2.1", "outputs"));
  assert.equal(tl.events[0]?.kind, "propose");
  assert.deepEqual(tl.events[0]?.payload, { ...proposal, event_version: 1 }, "a line read back carries the version of its event");
});

test("non-judge actors are rejected with SlotTransitionRefused and emit nothing to the timeline", () => {
  for (const actor of [AGENT, PERSON, WORKER, EVIDENCE, CLOCK]) {
    const fs = MemoryFs({});
    const err = runErr(
      proposeSlot({
        dir: DIR,
        element: "9.2.1",
        slot: "outputs",
        from: at("absent"),
        actor,
        payload: proposal,
        at: AT,
        key: `reject-${actor.kind}-${actor.id}`,
      }),
      fs,
    );
    assert.ok(err instanceof SlotTransitionRefused);
    assert.equal(err._tag, "SlotTransitionRefused");
    assert.equal(err.rule, "authority");
    assert.equal(err.event, "propose");
    assert.equal(err.element, "9.2.1");
    assert.equal(err.slot, "outputs");
    assert.deepEqual(err.actor, actor);

    const tl = runOk(readTimeline(DIR, () => null), fs);
    assert.equal(tl.events.length, 0);
  }
});

test("judge proposal with empty source or over declared state is refused and emits nothing", () => {
  const fs = MemoryFs({});
  const emptySource = runErr(
    proposeSlot({
      dir: DIR,
      element: "9.2.1",
      slot: "outputs",
      from: at("absent"),
      actor: JUDGE,
      payload: { source: "   ", p: null },
      at: AT,
      key: "empty-source",
    }),
    fs,
  );
  assert.ok(emptySource instanceof SlotTransitionRefused);
  assert.equal(emptySource.rule, "guard");

  const overDeclared = runErr(
    proposeSlot({
      dir: DIR,
      element: "9.2.1",
      slot: "outputs",
      from: at("declared"),
      actor: JUDGE,
      payload: proposal,
      at: AT,
      key: "over-declared",
    }),
    fs,
  );
  assert.ok(overDeclared instanceof SlotTransitionRefused);
  assert.equal(overDeclared.rule, "no-row");

  const tl = runOk(readTimeline(DIR, () => null), fs);
  assert.equal(tl.events.length, 0);
});

test("full lifecycle transitions emit ordered events to the timeline and retry with same key is idempotent", () => {
  const fs = MemoryFs({});
  const s1 = runOk(
    proposeSlot({
      dir: DIR,
      element: "9.2.1",
      slot: "outputs",
      from: at("absent"),
      actor: JUDGE,
      payload: proposal,
      at: AT,
      key: "k-propose",
    }),
    fs,
  );
  const s1Retry = runOk(
    proposeSlot({
      dir: DIR,
      element: "9.2.1",
      slot: "outputs",
      from: at("absent"),
      actor: JUDGE,
      payload: proposal,
      at: AT,
      key: "k-propose",
    }),
    fs,
  );
  assert.equal(s1Retry.appended.seq, s1.appended.seq);

  const s2 = runOk(
    emitSlotTransition({
      dir: DIR,
      element: "9.2.1",
      slot: "outputs",
      from: s1.to,
      event: "declare",
      actor: PERSON,
      at: AT,
      key: "k-declare",
    }),
    fs,
  );
  assert.equal(s2.to.s, "declared");

  const s3 = runOk(
    emitSlotTransition({
      dir: DIR,
      element: "9.2.1",
      slot: "outputs",
      from: s2.to,
      event: "prove",
      actor: EVIDENCE,
      payload: { method: "producer", level: 3 },
      at: AT,
      key: "k-prove",
    }),
    fs,
  );
  assert.equal(s3.to.s, "verified");
  assert.equal(s3.to.data.method, "producer");

  const tl = runOk(readTimeline(DIR, () => null), fs);
  assert.deepEqual(
    tl.events.map((e) => ({ node: e.node, kind: e.kind })),
    [
      { node: slotNode("9.2.1", "outputs"), kind: "propose" },
      { node: slotNode("9.2.1", "outputs"), kind: "declare" },
      { node: slotNode("9.2.1", "outputs"), kind: "prove" },
    ],
  );
});

test("held agent declare fails with SlotTransitionHeld and level 1 proof fails with SlotTransitionRefused, emitting nothing", () => {
  const fs = MemoryFs({});
  const held = runErr(
    emitSlotTransition({
      dir: DIR,
      element: "9.2.1",
      slot: "outputs",
      from: at("proposed"),
      event: "declare",
      actor: AGENT,
      at: AT,
      key: "k-agent-declare",
    }),
    fs,
  );
  assert.ok(held instanceof SlotTransitionHeld);
  assert.equal(held._tag, "SlotTransitionHeld");
  assert.equal(held.event, "declare");

  const level1 = runErr(
    emitSlotTransition({
      dir: DIR,
      element: "1",
      slot: "outputs",
      from: at("declared"),
      event: "prove",
      actor: EVIDENCE,
      payload: { method: "producer", level: 1 },
      at: AT,
      key: "k-level1-prove",
    }),
    fs,
  );
  assert.ok(level1 instanceof SlotTransitionRefused);
  assert.equal(level1.rule, "guard");

  assert.deepEqual(slotRawEvent("9.2.1", "outputs", "propose", proposal), {
    node: slotNode("9.2.1", "outputs"),
    kind: "propose",
    payload: proposal,
  });

  const tl = runOk(readTimeline(DIR, () => null), fs);
  assert.equal(tl.events.length, 0);
});
