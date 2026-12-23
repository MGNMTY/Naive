// Acceptance tests for B1 timeline event versions, pure v -> v + 1 upcasters,
// box release-pin chain checks, and Ed25519-signed snapshots cut on explicit release pin moves (EE-391).
//
//   node packages/naive/src/platform/graph/upcasters-test.ts

import assert from "node:assert/strict";
import { Effect } from "effect";
import { memoryFs, VentureFs } from "../../core/effect/fs.ts";
import { actOf, newKeyPair, signAct } from "../../core/signing.ts";
import { nodeId, type KindId } from "../../../../kernel/src/machine/machine.ts";
import { appendLine, journalFile } from "./timeline.ts";
import {
  checkBoxPinMove,
  checkUpcasterChain,
  createRegistry,
  cutReleasePinSnapshot,
  encodeVersionedEvent,
  eventVersionOf,
  getUpcaster,
  moveBoxReleasePin,
  readBoxSnapshots,
  readUpcastedTimeline,
  registerUpcaster,
  RELEASE_PIN_FILE,
  SNAPSHOT_CUT_REASON,
  SNAPSHOTS_FILE,
  upcastEvent,
  upcastTimeline,
  verifyPublishedPrefix,
  verifySignedSnapshot,
  versionedEvent,
  type SignedSnapshot,
  type VersionedEvent,
} from "./upcasters.ts";

const DIR = "/v";
const on = <A, E>(fs: ReturnType<typeof memoryFs>, effect: Effect.Effect<A, E, "kernel/Files">) => {
  const exit = Effect.runSyncExit(Effect.provideService(effect, VentureFs, fs));
  if (exit._tag === "Failure") throw exit.cause;
  return exit.value;
};
const exitOf = <A, E>(fs: ReturnType<typeof memoryFs>, effect: Effect.Effect<A, E, "kernel/Files">) =>
  Effect.runSyncExit(Effect.provideService(effect, VentureFs, fs));

let passed = 0;
const test = (name: string, fn: () => void): void => {
  fn();
  passed++;
  console.log(`ok ${name}`);
};

test("event versioning validates positive integers and legacy lines default to v1", () => {
  const ok = versionedEvent("budget.set", 2, { cents: 5000 });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.event.kind, "budget.set");
    assert.equal(ok.event.version, 2);
  }

  assert.equal(versionedEvent("", 1, {}).ok, false);
  assert.equal(versionedEvent("budget.set", 0, {}).ok, false);
  assert.equal(versionedEvent("budget.set", -1, {}).ok, false);
  assert.equal(versionedEvent("budget.set", 1.5, {}).ok, false);

  assert.equal(eventVersionOf({ kind: "budget.set", payload: { cents: 100 } }), 1);
  assert.equal(eventVersionOf({ kind: "budget.set", payload: { cents: 100, event_version: 3 } }), 3);
  assert.equal(eventVersionOf({ kind: "budget.set", version: 4, payload: { cents: 100 } }), 4);

  const encoded = encodeVersionedEvent(nodeId("budget" as KindId, "b-1"), "budget.set", 2, { cents: 5000 });
  assert.equal(encoded.ok, true);
  if (encoded.ok) {
    assert.equal(eventVersionOf(encoded.event), 2);
  }
});

test("registry accepts strictly pure v -> v + 1 steps and refuses gaps or duplicates", () => {
  const r0 = createRegistry();
  assert.equal(r0.ok, true);
  if (!r0.ok) return;

  const r1 = registerUpcaster(r0.registry, {
    kind: "budget.set",
    from: 1,
    to: 2,
    upcast: (p) => {
      const rec = p as { amount: number };
      return { cents: rec.amount * 100, currency: "USD" };
    },
  });
  assert.equal(r1.ok, true);
  if (!r1.ok) return;

  assert.notEqual(getUpcaster(r1.registry, "budget.set", 1), null);
  assert.equal(getUpcaster(r1.registry, "budget.set", 2), null);

  // Non-contiguous step v1 -> v3 must be refused.
  const badJump = registerUpcaster(r1.registry, {
    kind: "budget.set",
    from: 2,
    to: 4,
    upcast: (p) => p,
  });
  assert.equal(badJump.ok, false);

  // Same-version step v2 -> v2 must be refused.
  const badSame = registerUpcaster(r1.registry, {
    kind: "budget.set",
    from: 2,
    to: 2,
    upcast: (p) => p,
  });
  assert.equal(badSame.ok, false);

  // Duplicate (kind, from) must be refused.
  const dup = registerUpcaster(r1.registry, {
    kind: "budget.set",
    from: 1,
    to: 2,
    upcast: (p) => p,
  });
  assert.equal(dup.ok, false);
});

test("Upcast-nocheck guard: missing upcaster step refuses box pin move naming kind, version and step", () => {
  const reg = createRegistry([
    {
      kind: "budget.set",
      from: 1,
      to: 2,
      upcast: (p) => ({ ...(p as Record<string, unknown>), currency: "USD" }),
    },
  ]);
  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  // Missing v2 -> v3 when moving to v3.
  const chain = checkUpcasterChain(reg.registry, "budget.set", 1, 3);
  assert.equal(chain.ok, false);
  if (!chain.ok) {
    assert.equal(chain.missing.kind, "budget.set");
    assert.equal(chain.missing.writtenVersion, 1);
    assert.equal(chain.missing.targetVersion, 3);
    assert.equal(chain.missing.missingFrom, 2);
    assert.equal(chain.missing.missingTo, 3);
    assert.match(chain.missing.reason, /budget.set/);
    assert.match(chain.missing.reason, /v2/);
    assert.match(chain.missing.reason, /v3/);
  }

  const events: VersionedEvent[] = [
    { kind: "budget.set", version: 1, payload: { cents: 100 } },
    { kind: "budget.set", version: 2, payload: { cents: 200, currency: "USD" } },
  ];
  const check = checkBoxPinMove(events, { "budget.set": 3 }, reg.registry);
  assert.equal(check.ok, false);
  if (!check.ok) {
    assert.ok(check.missing.some((m) => m.kind === "budget.set" && m.missingFrom === 2 && m.missingTo === 3));
  }
});

test("on-read upcasting chains v -> v + 1 without mutating input payloads", () => {
  const reg = createRegistry([
    {
      kind: "budget.set",
      from: 1,
      to: 2,
      upcast: (p) => ({ cents: (p as { dollars: number }).dollars * 100, currency: "USD" }),
    },
    {
      kind: "budget.set",
      from: 2,
      to: 3,
      upcast: (p) => ({ ...(p as { cents: number; currency: string }), precision: "minor" }),
    },
  ]);
  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  const originalPayload = { dollars: 42 };
  const input: VersionedEvent = { kind: "budget.set", version: 1, payload: originalPayload };
  const out = upcastEvent(input, 3, reg.registry);
  assert.equal(out.ok, true);
  if (out.ok) {
    assert.equal(out.event.version, 3);
    assert.deepEqual(out.event.payload, { cents: 4200, currency: "USD", precision: "minor" });
  }
  // Input object was not mutated.
  assert.deepEqual(originalPayload, { dollars: 42 });

  const tl = upcastTimeline(
    [
      { kind: "budget.set", version: 1, payload: { dollars: 10 } },
      { kind: "budget.set", version: 2, payload: { cents: 2500, currency: "USD" } },
      { kind: "budget.set", version: 3, payload: { cents: 3000, currency: "EUR", precision: "minor" } },
    ],
    { "budget.set": 3 },
    reg.registry,
  );
  assert.equal(tl.ok, true);
  if (tl.ok) {
    assert.deepEqual(tl.events.map((e) => e.version), [3, 3, 3]);
    assert.deepEqual(tl.events[0]?.payload, { cents: 1000, currency: "USD", precision: "minor" });
    assert.deepEqual(tl.events[1]?.payload, { cents: 2500, currency: "USD", precision: "minor" });
    assert.deepEqual(tl.events[2]?.payload, { cents: 3000, currency: "EUR", precision: "minor" });
  }
});

test("signed snapshots cut on explicit release pin moves verify and detect tampering", () => {
  const keys = newKeyPair();
  const other = newKeyPair();
  const snap = cutReleasePinSnapshot({
    business: "acme",
    releasePin: "naive-0.4.0",
    targetVersions: { "budget.set": 2 },
    head: "a".repeat(64),
    lastSeq: 5,
    stateImage: { totalCents: 4200 },
    at: "2026-12-20T15:00:00.000Z",
    privateKeyPem: keys.privateKeyPem,
    publicKey: keys.publicKey,
  });

  assert.equal(snap.snapshot.cut_reason, SNAPSHOT_CUT_REASON);
  assert.equal(verifySignedSnapshot(snap, keys.publicKey).ok, true);
  assert.equal(verifySignedSnapshot(snap, other.publicKey).ok, false);

  // Tampered state image must fail verification.
  const tampered: SignedSnapshot = {
    ...snap,
    snapshot: { ...snap.snapshot, state_image: { totalCents: 9999 } },
  };
  assert.equal(verifySignedSnapshot(tampered, keys.publicKey).ok, false);

  // Tampered head must fail verification.
  const tamperedHead: SignedSnapshot = {
    ...snap,
    snapshot: { ...snap.snapshot, head: "b".repeat(64) },
  };
  assert.equal(verifySignedSnapshot(tamperedHead, keys.publicKey).ok, false);
});

test("Upcast-rewrite guard and EE-391 end-to-end: pin move cuts signed snapshot, preserves raw journal bytes, and retires old upcasters", () => {
  const fs = memoryFs();
  const founder = newKeyPair();
  const worker = newKeyPair();
  const boxSigner = newKeyPair();
  const budgetNode = nodeId("budget" as KindId, "q1");

  // Write two v1 events to the timeline.
  const ev1 = encodeVersionedEvent(budgetNode, "budget.set", 1, { dollars: 10 });
  const ev2 = encodeVersionedEvent(budgetNode, "budget.set", 1, { dollars: 25 });
  assert.equal(ev1.ok && ev2.ok, true);
  if (!ev1.ok || !ev2.ok) return;

  on(fs, appendLine(DIR, "runs", { at: "2026-12-20T10:00:00.000Z", kind: "run" }, [ev1.event], "k1"));
  on(fs, appendLine(DIR, "runs", { at: "2026-12-20T10:05:00.000Z", kind: "run" }, [ev2.event], "k2"));

  // Publish a checkpoint of the raw journal lines before any pin move (Upcast.tla Checkpoint).
  const runsPath = journalFile(DIR, "runs") ?? "";
  const rawBefore = fs.files.get(runsPath) ?? "";
  const publishedLines = rawBefore.trim().split("\n");
  assert.equal(publishedLines.length, 2);

  // 1. A non-person (worker) act attempting to move the pin is refused.
  const emptyReg = createRegistry();
  assert.equal(emptyReg.ok, true);
  if (!emptyReg.ok) return;

  const workerAct = signAct(
    actOf({
      business: "acme",
      route: "box/release-pin",
      action: "move",
      input: { releasePin: "naive-0.2.0", targetVersions: { "budget.set": 2 } },
      holder: { kind: "worker", id: "bot-1" },
      at: "2026-12-20T11:00:00.000Z",
    }),
    worker.privateKeyPem,
    worker.publicKey,
  );
  const workerExit = exitOf(
    fs,
    moveBoxReleasePin(
      DIR,
      {
        business: "acme",
        releasePin: "naive-0.2.0",
        targetVersions: { "budget.set": 2 },
        signedAct: workerAct,
        actorPublicKey: worker.publicKey,
        snapshotPrivateKeyPem: boxSigner.privateKeyPem,
        snapshotPublicKey: boxSigner.publicKey,
        at: "2026-12-20T11:00:00.000Z",
        computeStateImage: (evs) => ({ count: evs.length }),
      },
      emptyReg.registry,
    ),
  );
  assert.equal(workerExit._tag, "Failure");

  // 2. Founder moves pin v1 -> v2 WITHOUT upcaster: refused (Upcast-nocheck.cfg).
  const founderMoveV2 = signAct(
    actOf({
      business: "acme",
      route: "box/release-pin",
      action: "move",
      input: { releasePin: "naive-0.2.0", targetVersions: { "budget.set": 2 } },
      holder: { kind: "person", id: "torian" },
      at: "2026-12-20T11:01:00.000Z",
    }),
    founder.privateKeyPem,
    founder.publicKey,
  );
  const noUpcasterExit = exitOf(
    fs,
    moveBoxReleasePin(
      DIR,
      {
        business: "acme",
        releasePin: "naive-0.2.0",
        targetVersions: { "budget.set": 2 },
        signedAct: founderMoveV2,
        actorPublicKey: founder.publicKey,
        snapshotPrivateKeyPem: boxSigner.privateKeyPem,
        snapshotPublicKey: boxSigner.publicKey,
        at: "2026-12-20T11:01:00.000Z",
        computeStateImage: (evs) => ({ count: evs.length }),
      },
      emptyReg.registry,
    ),
  );
  assert.equal(noUpcasterExit._tag, "Failure");

  // 3. Ship v1 -> v2 upcaster and move pin to naive-0.2.0: admitted, cuts signed snapshot, rewrites NO lines!
  const regV2 = createRegistry([
    {
      kind: "budget.set",
      from: 1,
      to: 2,
      upcast: (p) => ({ cents: (p as { dollars: number }).dollars * 100, currency: "USD" }),
    },
  ]);
  assert.equal(regV2.ok, true);
  if (!regV2.ok) return;

  const movedV2 = on(
    fs,
    moveBoxReleasePin(
      DIR,
      {
        business: "acme",
        releasePin: "naive-0.2.0",
        targetVersions: { "budget.set": 2 },
        signedAct: founderMoveV2,
        actorPublicKey: founder.publicKey,
        snapshotPrivateKeyPem: boxSigner.privateKeyPem,
        snapshotPublicKey: boxSigner.publicKey,
        at: "2026-12-20T11:02:00.000Z",
        computeStateImage: (evs) => ({
          totalCents: evs.reduce((sum, e) => sum + ((e.payload as { cents: number }).cents ?? 0), 0),
        }),
      },
      regV2.registry,
    ),
  );
  assert.equal(movedV2.releasePin, "naive-0.2.0");
  assert.equal(movedV2.upcastedCount, 2);
  assert.equal(movedV2.retiredCount, 0);
  assert.equal(movedV2.snapshot.snapshot.cut_reason, SNAPSHOT_CUT_REASON);
  assert.deepEqual(movedV2.snapshot.snapshot.state_image, { totalCents: 3500 });
  assert.equal(verifySignedSnapshot(movedV2.snapshot, boxSigner.publicKey).ok, true);

  // ChainVerifies: raw journal bytes are identical before and after the pin move.
  const rawAfterV2 = fs.files.get(runsPath) ?? "";
  assert.equal(rawAfterV2, rawBefore);
  assert.equal(verifyPublishedPrefix(publishedLines, rawAfterV2.trim().split("\n")), true);

  // Snapshots and release-pin files exist.
  assert.equal(fs.files.has(`${DIR}/${SNAPSHOTS_FILE}`), true);
  assert.equal(fs.files.has(`${DIR}/${RELEASE_PIN_FILE}`), true);
  const snaps = on(fs, readBoxSnapshots(DIR, boxSigner.publicKey));
  assert.equal(snaps.length, 1);

  // 4. Write a v2 event AFTER the v2 snapshot, then retire v1 -> v2 upcaster and move to v3 with ONLY v2 -> v3!
  const ev3 = encodeVersionedEvent(budgetNode, "budget.set", 2, { cents: 500, currency: "USD" });
  assert.equal(ev3.ok, true);
  if (!ev3.ok) return;
  on(fs, appendLine(DIR, "runs", { at: "2026-12-20T12:00:00.000Z", kind: "run" }, [ev3.event], "k3"));

  // Registry has ONLY v2 -> v3 (v1 -> v2 is retired thanks to the signed snapshot!).
  const regV3Only = createRegistry([
    {
      kind: "budget.set",
      from: 2,
      to: 3,
      upcast: (p) => ({ ...(p as { cents: number; currency: string }), precision: "minor" }),
    },
  ]);
  assert.equal(regV3Only.ok, true);
  if (!regV3Only.ok) return;

  const founderMoveV3 = signAct(
    actOf({
      business: "acme",
      route: "box/release-pin",
      action: "move",
      input: { releasePin: "naive-0.3.0", targetVersions: { "budget.set": 3 } },
      holder: { kind: "person", id: "torian" },
      at: "2026-12-20T12:05:00.000Z",
    }),
    founder.privateKeyPem,
    founder.publicKey,
  );
  const movedV3 = on(
    fs,
    moveBoxReleasePin(
      DIR,
      {
        business: "acme",
        releasePin: "naive-0.3.0",
        targetVersions: { "budget.set": 3 },
        signedAct: founderMoveV3,
        actorPublicKey: founder.publicKey,
        snapshotPrivateKeyPem: boxSigner.privateKeyPem,
        snapshotPublicKey: boxSigner.publicKey,
        at: "2026-12-20T12:05:00.000Z",
        computeStateImage: (evs, base) => {
          const prev = (base?.snapshot.state_image as { totalCents?: number } | undefined)?.totalCents ?? 0;
          const added = evs.reduce((sum, e) => sum + ((e.payload as { cents: number }).cents ?? 0), 0);
          return { totalCents: prev + added, precision: "minor" };
        },
      },
      regV3Only.registry,
    ),
  );
  assert.equal(movedV3.releasePin, "naive-0.3.0");
  assert.equal(movedV3.retiredCount, 2);
  assert.equal(movedV3.upcastedCount, 1);
  assert.deepEqual(movedV3.snapshot.snapshot.state_image, { totalCents: 4000, precision: "minor" });

  // Published checkpoint from v1 is STILL an exact prefix of the raw journal!
  const rawAfterV3 = fs.files.get(runsPath) ?? "";
  assert.equal(verifyPublishedPrefix(publishedLines, rawAfterV3.trim().split("\n")), true);

  // Reading the upcasted timeline from the latest signed snapshot returns the verified snapshot and empty suffix.
  const readRes = on(fs, readUpcastedTimeline(DIR, { "budget.set": 3 }, regV3Only.registry, boxSigner.publicKey));
  assert.equal(readRes.snapshot?.snapshot.release_pin, "naive-0.3.0");
  assert.equal(readRes.events.length, 0);
});

console.log(`\n${passed} tests passed`);
