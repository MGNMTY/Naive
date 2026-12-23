// The box kind (D13 section 10.1): build spec `box`, written before the bodies. One test per rule of
// docs/master/models/box-lifecycle/Box.tla, one per bug config replayed at the door, and one per edge case of the spec.
// Every test drives the kind through what its callers use: `transition` (the door's question), `boxAt` (the one read
// of the node), `deletesAfter`, and the registered table. None reads the kind's internals.
//
// Frozen by build spec box (docs/master/builds/box.json): a builder fills the bodies in box.ts and never edits this file.
//
//   node packages/naive/src/engine/kinds/box-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Actor, Instant, NodeId, NodeState, Occurrence } from "../../../../kernel/src/machine/machine.ts";
import { kindProblems } from "../../platform/graph/registry.ts";
import { registerKinds } from "./index.ts";
import { box, boxAt, deletesAfter, EVENTS, GRACE_MS, REGISTERED, STATES, transition } from "./box.ts";
import type { Answer, BoxData, BoxEvent, BoxState } from "./box.ts";

const DAY = 24 * 60 * 60 * 1000;
const T0 = "2026-12-16T00:00:00.000Z" as Instant;
const plus = (ms: number, from: Instant = T0) => new Date(Date.parse(from) + ms).toISOString() as Instant;
const NODE = "box/acme" as NodeId;
const ARCHIVE = "owners/acme/final.naive-archive";

const founder: Actor = { kind: "person", id: "ada", verified: true };
const unsigned: Actor = { kind: "person", id: "ada", verified: false };
const agent: Actor = { kind: "agent", id: "it-agent", session: null };
const worker: Actor = { kind: "worker", id: "w-1", role: "it", token: null };
const door: Actor = { kind: "system", id: "door" };
const cleanup: Actor = { kind: "system", id: "cleanup" };
const clock: Actor = { kind: "system", id: "clock" };
const SENDERS = [founder, unsigned, agent, worker, door, cleanup, clock] as const;

/** Who the kind says sends each event: a person's acts, the door's code, the cleanup singleton. */
const OWNER: Readonly<Record<BoxEvent, Actor>> = {
  found: founder, suspend: founder, resume: founder, close: founder, cancel: founder,
  provisioned: door, imported: door, "import-refused": door, archived: door, delete: cleanup,
};
const PERSON_EVENTS: readonly BoxEvent[] = ["found", "suspend", "resume", "close", "cancel"];
const DOOR_EVENTS: readonly BoxEvent[] = ["provisioned", "imported", "import-refused", "archived"];

/** The payload the door builds for each event, at the instant it admits it, with every right granted. */
const open = (event: BoxEvent, at: Instant, folder = false): unknown => {
  switch (event) {
    case "found": return { at, folder };
    case "close": return { close_right: true, at };
    case "suspend": case "resume": case "cancel": return { close_right: true };
    case "archived": return { archive: ARCHIVE };
    case "import-refused": return { why: "a record claims a state its kind cannot reach" };
    default: return {};
  }
};

interface Step { readonly event: BoxEvent; readonly at: Instant; readonly actor?: Actor; readonly payload?: unknown; readonly folder?: boolean }
const START: NodeState<BoxState, BoxData> = { s: box.initial.s, data: box.initial.data, causes: [] };
const ask = (state: NodeState<BoxState, BoxData>, s: Step): Answer =>
  transition(state, s.event, s.payload ?? open(s.event, s.at, s.folder), s.actor ?? OWNER[s.event], s.at);

/** Walks the steps from a state, each by its owner unless named, and fails the test at the first one that does not move. */
function walk(steps: readonly Step[], from: NodeState<BoxState, BoxData> = START): NodeState<BoxState, BoxData> {
  let state = from;
  for (const s of steps) {
    const a = ask(state, s);
    assert.equal(a.moved, true, `${s.event} from ${state.s} should move: ${JSON.stringify(a.refused)}`);
    state = a.to;
  }
  return state;
}
/** The node's log: one occurrence per admitted step. */
const logOf = (steps: readonly Step[]): Occurrence[] => steps.map((s) =>
  ({ node: NODE, kind: s.event, payload: s.payload ?? open(s.event, s.at, s.folder), actor: s.actor ?? OWNER[s.event], at: s.at, override: null }));

const founded = (folder = false): Step[] => [{ event: "found", at: T0, folder }, { event: "provisioned", at: T0 }];
const toActive = (): Step[] => founded(false);
const closedAt = (at: Instant): Step[] => [...toActive(), { event: "close", at }];
const archivedAt = (at: Instant): Step[] => [...closedAt(at), { event: "archived", at }];

/** Refused by the one machine for the reason a caller branches on. */
function refused(a: Answer, rule: "authority" | "guard" | "no-row", refuseRule: string | null = null, why?: RegExp): void {
  assert.equal(a.moved, false, "it must not move");
  assert.equal(a.held, false, "a box's events are refused, never held");
  assert.equal(a.refused?.rule, rule, JSON.stringify(a.refused));
  if (rule === "authority") assert.equal(a.refused?.refuse_rule, refuseRule);
  if (why) assert.match(a.refused?.why ?? "", why);
}

test("box 1: registration-ready: one kind named box, breaking none of the machine's rules, the machine its contract declares, in the one registry", () => {
  assert.equal(REGISTERED.length, 1);
  const k = REGISTERED[0]!;
  assert.equal(k.id, "box");
  assert.deepEqual(kindProblems(new Map([[k.id, k]])), []);
  const contract = JSON.parse(readFileSync(new URL("../../../../../docs/master/D13-hosted-platform/kinds/box.json", import.meta.url), "utf8")) as { machine: { table: unknown } };
  assert.deepEqual(k.table, contract.machine.table, "the table is the one docs/master/D13-hosted-platform/kinds/box.json declares");
  assert.ok(registerKinds().some((r) => r.id === "box"), "index.ts registers the box kind");
});

test("box 2: the machine is total, the door's answer is the one machine's step, nothing is held, and every event moves for its owner", () => {
  const k = REGISTERED[0]!;
  const at = plus(31 * DAY);
  const data: BoxData = { folder: true, founded_at: T0, closed_at: T0, archive: ARCHIVE };
  let answers = 0;
  for (const s of STATES) for (const e of EVENTS) for (const who of SENDERS) {
    const state = { s, data, causes: [] };
    const payload = open(e, at, true);
    const a = transition(state, e, payload, who, at);
    const m = k.stepRaw(state, e, payload, { actor: who, at, depends: () => [], override: null, party: () => false, admitted: false });
    assert.ok((STATES as readonly string[]).includes(a.to.s), `${s} on ${e} gives a state of the kind`);
    assert.equal(a.held, false, `${e} is never held`);
    assert.deepEqual({ s: a.to.s, moved: a.moved, rule: a.refused?.rule ?? null }, { s: m.to.s, moved: m.moved, rule: m.refused?.rule ?? null }, `${s} on ${e} by ${who.kind}`);
    answers++;
  }
  assert.equal(answers, STATES.length * EVENTS.length * SENDERS.length);
  for (const e of EVENTS) {
    const moves = STATES.some((s) => transition({ s, data, causes: [] }, e, open(e, at, true), OWNER[e], at).moved);
    assert.ok(moves, `${e} moves from some state for its owner`);
  }
});

test("box 3 (PersonActsArePersons): found, suspend, resume, close and cancel move only for a person; a model, an agent or a worker is refused as person-originates, and so is a system", () => {
  const at = T0;
  const from: Record<string, NodeState<BoxState, BoxData>> = {
    found: START, suspend: walk(toActive()), close: walk(toActive()),
    resume: walk([...toActive(), { event: "suspend", at }]), cancel: walk(archivedAt(at)),
  };
  for (const e of PERSON_EVENTS) {
    assert.equal(ask(from[e]!, { event: e, at }).moved, true, `a signed person's ${e} moves`);
    for (const who of [agent, worker, door, cleanup, clock]) refused(ask(from[e]!, { event: e, at, actor: who }), "authority", "person-originates");
  }
});

test("box 4 (DoorReportsImport): provisioned, imported, import-refused and archived move only for the door's code; anyone else is refused as wrong-party", () => {
  const from: Record<string, NodeState<BoxState, BoxData>> = {
    provisioned: walk([{ event: "found", at: T0, folder: true }]),
    imported: walk(founded(true)), "import-refused": walk(founded(true)),
    archived: walk(closedAt(T0)),
  };
  for (const e of DOOR_EVENTS) {
    assert.equal(ask(from[e]!, { event: e, at: T0 }).moved, true, `the door's ${e} moves`);
    for (const who of [founder, agent, worker, cleanup, clock]) refused(ask(from[e]!, { event: e, at: T0, actor: who }), "authority", "wrong-party");
  }
});

test("box 5 (OnlyCleanupDeletes): only the cleanup singleton deletes, even once the grace period is over and the final archive is written", () => {
  const closing = walk(archivedAt(T0));
  const after = plus(GRACE_MS);
  for (const who of [founder, agent, worker, door, clock]) refused(ask(closing, { event: "delete", at: after, actor: who }), "authority", "wrong-party");
  assert.equal(ask(closing, { event: "delete", at: after }).to.s, "deleted");
});

test("box 6 (DeletedAfterGrace): the grace period is 30 days from the close: a delete 1 ms before is refused by a guard, at 30 days it moves", () => {
  assert.equal(GRACE_MS, 30 * DAY);
  const closing = walk(archivedAt(T0));
  refused(ask(closing, { event: "delete", at: plus(GRACE_MS - 1) }), "guard", null, /grace/);
  assert.equal(ask(closing, { event: "delete", at: plus(GRACE_MS) }).to.s, "deleted");
});

test("box 7 (FinalArchiveBeforeDelete): a close clears the archive: one written before a cancel does not count for the next close", () => {
  const T1 = plus(DAY);
  const again = walk([...archivedAt(T0), { event: "cancel", at: T0 }, { event: "close", at: T1 }]);
  const after = plus(GRACE_MS, T1);
  refused(ask(again, { event: "delete", at: after }), "guard", null, /archive/);
  const written = walk([{ event: "archived", at: T1 }], again);
  assert.equal(ask(written, { event: "delete", at: after }).to.s, "deleted");
});

test("box 8 (RefusedFoundsNothing): a refused import leaves no box and no since, and a later found founds afresh", () => {
  const refusedImport: Step[] = [...founded(true), { event: "import-refused", at: T0 }];
  assert.equal(walk(refusedImport).s, "absent");
  assert.deepEqual(boxAt(logOf(refusedImport), plus(DAY)), { state: "absent", has_box: false, since: null, deletes_after: null });
  const T1 = plus(DAY);
  const again: Step[] = [...refusedImport, { event: "found", at: T1, folder: true }, { event: "provisioned", at: T1 }, { event: "imported", at: T1 }];
  assert.deepEqual(boxAt(logOf(again), plus(2 * DAY)), { state: "active", has_box: true, since: T1, deletes_after: null });
});

test("box 9 (Box-anysender.cfg replayed): each step of TLC's bug path sent by the wrong party is refused, and the box moves only when its owner sends it", () => {
  // The path that breaks OnlyCleanupDeletes: found, provisioned, close and archived by an agent, the grace period, delete by a person.
  const path: { step: Step; wrong: Actor; rule: string }[] = [
    { step: { event: "found", at: T0 }, wrong: agent, rule: "person-originates" },
    { step: { event: "provisioned", at: T0 }, wrong: agent, rule: "wrong-party" },
    { step: { event: "close", at: T0 }, wrong: agent, rule: "person-originates" },
    { step: { event: "archived", at: T0 }, wrong: agent, rule: "wrong-party" },
    { step: { event: "delete", at: plus(GRACE_MS) }, wrong: founder, rule: "wrong-party" },
  ];
  let state = START;
  for (const { step, wrong, rule } of path) {
    const a = ask(state, { ...step, actor: wrong });
    refused(a, "authority", rule);
    assert.equal(a.to.s, state.s, "a refused step leaves the node where it was");
    state = walk([step], state);
  }
  assert.equal(state.s, "deleted");
});

test("box 10 (Box-nograce.cfg replayed): found, provisioned, close, archived and delete in one instant: the delete is refused and the box stays closing", () => {
  const closing = walk(archivedAt(T0));
  const a = ask(closing, { event: "delete", at: T0 });
  refused(a, "guard", null, /grace/);
  assert.equal(a.to.s, "closing");
});

test("box 11 (Box-oldexport.cfg replayed): an export and an act before the close count for nothing: 30 days on, the delete waits for the archive written after the close", () => {
  // The export and the act are not events of the kind: the node goes found, provisioned, close, as TLC's path does.
  const closing = walk(closedAt(T0));
  const after = plus(GRACE_MS);
  refused(ask(closing, { event: "delete", at: after }), "guard", null, /archive/);
  assert.equal(walk([{ event: "archived", at: after }, { event: "delete", at: after }], closing).s, "deleted");
});

test("box 12: a founding act with a business folder imports before the box serves acts; one without serves acts at once", () => {
  assert.equal(walk(founded(true)).s, "importing");
  assert.equal(walk([...founded(true), { event: "imported", at: T0 }]).s, "active");
  assert.equal(walk(founded(false)).s, "active");
  refused(ask(walk(founded(false)), { event: "imported", at: T0 }), "no-row");
});

test("box 13 (D13 gap row 6): one node per business id: found is refused in every state but absent, and nothing leaves deleted", () => {
  const states = [
    walk([{ event: "found", at: T0 }]), walk(founded(true)), walk(toActive()),
    walk([...toActive(), { event: "suspend", at: T0 }]), walk(closedAt(T0)),
  ];
  for (const s of states) refused(ask(s, { event: "found", at: T0 }), "no-row");
  const deleted = walk([...archivedAt(T0), { event: "delete", at: plus(GRACE_MS) }]);
  assert.equal(deleted.s, "deleted");
  for (const e of EVENTS) {
    const a = ask(deleted, { event: e, at: plus(GRACE_MS + DAY) });
    assert.equal(a.moved, false, `${e} does not leave deleted`);
    assert.equal(a.to.s, "deleted");
  }
});

test("box 14: the final archive is written only while the box is closing: archived before a close has no row, so an export never stands in for it", () => {
  refused(ask(walk(toActive()), { event: "archived", at: T0 }), "no-row");
  refused(ask(walk([...toActive(), { event: "suspend", at: T0 }]), { event: "archived", at: T0 }), "no-row");
  refused(ask(walk([{ event: "found", at: T0 }]), { event: "archived", at: T0 }), "no-row");
  const closing = walk(closedAt(T0));
  const written = ask(closing, { event: "archived", at: T0 });
  assert.equal(written.to.s, "closing", "archived keeps the box closing");
  assert.equal(ask(written.to, { event: "delete", at: plus(GRACE_MS) }).to.s, "deleted", "and is the archive the delete reads");
});

test("box 15 (D13 gap row 12): only the founder or a holder of the close right suspends, resumes, closes or cancels a box", () => {
  const noRight = { close_right: false };
  refused(ask(walk(toActive()), { event: "suspend", at: T0, payload: noRight }), "guard", null, /close right/);
  refused(ask(walk([...toActive(), { event: "suspend", at: T0 }]), { event: "resume", at: T0, payload: noRight }), "guard", null, /close right/);
  refused(ask(walk(toActive()), { event: "close", at: T0, payload: { close_right: false, at: T0 } }), "guard", null, /close right/);
  refused(ask(walk(closedAt(T0)), { event: "cancel", at: T0, payload: noRight }), "guard", null, /close right/);
  assert.equal(walk([...toActive(), { event: "suspend", at: T0 }, { event: "close", at: T0 }]).s, "closing", "a suspended box may be closed");
});

test("box 16: found and close carry the instant the door admits them, so a close is never back-dated into its grace period", () => {
  refused(ask(walk(toActive()), { event: "close", at: T0, payload: { close_right: true, at: plus(-GRACE_MS) } }), "guard");
  refused(ask(START, { event: "found", at: T0, payload: { at: plus(-DAY), folder: false } }), "guard");
});

test("box 17: a close may be cancelled until the cleanup singleton deletes, after the grace period too; after the delete a cancel has no row", () => {
  const closing = walk(archivedAt(T0));
  const late = ask(closing, { event: "cancel", at: plus(GRACE_MS + DAY) });
  assert.equal(late.to.s, "active");
  assert.equal(deletesAfter(late.to.data), null, "a cancelled close no longer counts down");
  const deleted = walk([{ event: "delete", at: plus(GRACE_MS) }], closing);
  refused(ask(deleted, { event: "cancel", at: plus(GRACE_MS) }), "no-row");
});

test("box 18: boxAt answers does this business have a box, since when, and when it may be deleted", () => {
  assert.deepEqual(boxAt([], T0), { state: "absent", has_box: false, since: null, deletes_after: null });
  assert.deepEqual(boxAt(logOf([{ event: "found", at: T0 }]), T0), { state: "provisioning", has_box: true, since: T0, deletes_after: null });
  const T1 = plus(5 * DAY);
  const closing = [...toActive(), { event: "close" as const, at: T1 }];
  assert.deepEqual(boxAt(logOf(closing), T1), { state: "closing", has_box: true, since: T0, deletes_after: plus(GRACE_MS, T1) });
  const gone = [...closing, { event: "archived" as const, at: T1 }, { event: "delete" as const, at: plus(GRACE_MS, T1) }];
  assert.deepEqual(boxAt(logOf(gone), plus(GRACE_MS + DAY, T1)), { state: "deleted", has_box: false, since: null, deletes_after: null });
});

test("box 19: deletesAfter is the close plus 30 days, and null before a close (the contract's worked examples)", () => {
  const base = walk(toActive()).data;
  assert.equal(deletesAfter(base), null);
  assert.equal(deletesAfter(walk(closedAt(T0)).data), "2027-01-15T00:00:00.000Z");
  assert.equal(deletesAfter({ ...base, closed_at: "2026-12-16T22:30:00.000Z" as Instant }), "2027-01-15T22:30:00.000Z");
});

test("box 20: the D13 runtime view replayed, with a cancel and a second close: the delete counts 30 days from the last close", () => {
  const T1 = plus(3 * DAY), T2 = plus(10 * DAY);
  const steps: Step[] = [
    { event: "found", at: T0, folder: true }, { event: "provisioned", at: T0 }, { event: "imported", at: T0 },
    { event: "close", at: T1 }, { event: "archived", at: T1 }, { event: "cancel", at: plus(DAY, T1) },
    { event: "close", at: T2 }, { event: "archived", at: T2 },
  ];
  const closing = walk(steps);
  refused(ask(closing, { event: "delete", at: plus(29 * DAY, T2) }), "guard", null, /grace/);
  assert.deepEqual(boxAt(logOf(steps), plus(29 * DAY, T2)), { state: "closing", has_box: true, since: T0, deletes_after: plus(GRACE_MS, T2) });
  const all: Step[] = [...steps, { event: "delete", at: plus(GRACE_MS, T2) }];
  assert.equal(walk(all).s, "deleted");
  assert.equal(boxAt(logOf(all), plus(GRACE_MS + DAY, T2)).state, "deleted");
});
