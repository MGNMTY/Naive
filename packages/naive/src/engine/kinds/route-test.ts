// The route kind's rule (EE-305): locked beats held beats open, and the route has no events of its own.
import { test } from "node:test";
import assert from "node:assert/strict";
import { appendFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { Cause, CauseKey, EdgeKind, Effective, Instant, NodeId } from "../../../../statechart/src/machine.ts";
import { graphStates, type Edge, type OwnView } from "../../../../statechart/src/propagate.ts";
import { runSync } from "../../core/effect/run.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { EDGE_RULES } from "../../platform/graph/naive-words.ts";
import { resolve } from "../../records/routes/routes.ts";
import { allFlows, blockedForEffect, blockedWrite, recordRef, requireProblems, writersOf, type Flow } from "../prerequisites.ts";
import { REGISTERED, routeState } from "./route.ts";

const node = (id: string, stage: Effective["stage"], held = false): Effective => ({
  id: id as NodeId, own: { s: "x", data: null, causes: [] }, stage, standing: held ? "note" : "sound", level: null, capped_by: [],
  causes: held ? [{ key: "held:draft" as CauseKey, kind: "held", about: "a draft", weight: "note", roots: [] } satisfies Cause] : [],
});
const edges = (m: Partial<Record<EdgeKind, Effective[]>>) => (e: EdgeKind) => m[e] ?? [];

test("open when nothing it requires is undone and nothing it contains is held", () => {
  assert.equal(routeState(edges({ requires: [node("capability/site-build", "done")], contains: [node("marketing-message/hero", "open")] })).s, "open");
});
test("locked while its capability or a prerequisite is not done, and it names them", () => {
  const r = routeState(edges({ requires: [node("capability/site-build", "proposed"), node("record/strategy/pre-registration", "done")] }));
  assert.equal(r.s, "locked");
  assert.deepEqual(r.data.locks, ["capability/site-build"]);
});
test("held when open and the gate holds a draft on it", () => {
  const r = routeState(edges({ contains: [node("version-scope/v1", "proposed", true)] }));
  assert.equal(r.s, "held");
  assert.deepEqual(r.data.held, ["version-scope/v1"]);
});
test("locked beats held", () => {
  assert.equal(routeState(edges({ requires: [node("capability/x", "open")], contains: [node("r/1", "open", true)] })).s, "locked");
});
test("a route has no events: every event is refused", () => {
  const [k] = REGISTERED;
  assert.equal(k!.source, "edges");
  assert.equal(k!.stepRaw({ s: "open", data: null, causes: [] }, "lock", {}, { actor: { kind: "person", id: "p", verified: true }, at: "2026-01-01T00:00:00Z" as never, depends: () => [], override: null, party: () => false, admitted: false }).refused?.rule, "no-event");
});

// The same rule, reached the way a read reaches it: `graphStates` resolves the route from its edges, so the
// route's own state comes out of propagation and not out of what the caller already knew (EE-300 section 7).
test("graphStates derives a route from its edges", () => {
  const kinds = new Map(REGISTERED.map((k) => [k.id, k]));
  const route = "route/product%2Fversions" as NodeId;
  const view = (id: string, stage: Effective["stage"], causes: Cause[] = []): OwnView =>
    ({ id: id as NodeId, own: { s: "x", data: null, causes }, stage, level: null, version: null });
  const held: Cause = { key: "held:draft" as CauseKey, kind: "held", about: "a draft", weight: "note", roots: [] };
  const at = "2026-12-08T00:00:00Z" as Instant;
  const edge = (kind: EdgeKind, on: string): Edge =>
    ({ kind, dependent: route, on: on as NodeId, pin: null, valid: null, source: { from: "catalog", at: "t" } });

  const open = graphStates({
    own: [view("capability/site-build", "done"), view("version-scope/v1", "open")],
    edges: [edge("requires", "capability/site-build"), edge("contains", "version-scope/v1")], kinds, on: at, rules: EDGE_RULES,
  });
  assert.equal((open.get(route) as Effective).own.s, "open");

  const drafted = graphStates({
    own: [view("capability/site-build", "done"), view("version-scope/v1", "open", [held])],
    edges: [edge("requires", "capability/site-build"), edge("contains", "version-scope/v1")], kinds, on: at, rules: EDGE_RULES,
  });
  assert.equal((drafted.get(route) as Effective).own.s, "held");

  const shut = graphStates({
    own: [view("capability/site-build", "proposed"), view("version-scope/v1", "open", [held])],
    edges: [edge("requires", "capability/site-build"), edge("contains", "version-scope/v1")], kinds, on: at, rules: EDGE_RULES,
  });
  assert.equal((shut.get(route) as Effective).own.s, "locked");
  // And the third stratum still runs over it: the unmet requirement brings the route itself down.
  assert.equal((shut.get(route) as Effective).standing, "down");
});

// The lock itself (R3 of C1, docs/master/B7-ownership-and-master-records/models/prereq-lock/PrereqLock.tla): a route is
// refused only while every program that declares writing it is blocked, and the shipped programs leave no route like that
// for good. The business below starts with no record, no run and every function. No process Naive ships waits for a test
// plan as a whole (EE-700), so `waiting` is a business that says for itself that the vision does, as a founder may.
const FUNCTIONS = ["strategy", "products", "marketing-and-sales", "supply-chain", "service-delivery", "customer-service", "human-capital", "it", "finance", "assets", "risk-and-compliance", "external-relationships", "capabilities"];
const waiting = { "strategy/1.1.4": { records: ["strategy/pre-registration"] } };
const business = (workflows: Record<string, { records: string[] }> = {}): string => {
  const dir = mkdtempSync(join(tmpdir(), "route-lock-"));
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "acme", name: "Acme", type: "software-startup", phase: "discovery", departments: FUNCTIONS }));
  writeFileSync(join(dir, "naive.config.json"), JSON.stringify({ prerequisites: { set_by: { person: "founder", at: "2026-12-26T00:00:00.000Z" }, workflows } }));
  mkdirSync(join(dir, ".naive"));
  return dir;
};
/** One item's address at a route a program writes: `product/[id]` as `product/one`. */
const item = (table: string): string => table.replace("[id]", "one");
const locked = (dir: string, table: string): boolean => blockedWrite(dir, { route: item(table), table }) !== null;

test("NoDeadlock: a route stays open while one of its declared writers can run, and is locked when every one waits", () => {
  const dir = business(waiting);
  assert.equal(locked(dir, "strategy/goals/[id]"), false, "a program that writes goals waits for nothing");
  const waits = blockedWrite(dir, { route: "strategy/vision", table: "strategy/vision" });
  assert.deepEqual(waits?.workflows, ["strategy/1.1.4"], "its only writer waits");
  assert.deepEqual(waits?.missing.map((m) => [m.kind, m.ref]), [["record", "strategy/pre-registration"]], "and the lock names the record it waits for");
  write(dir, "strategy/pre-registration");
  assert.equal(locked(dir, "strategy/vision"), false, "once that record is there, the route is open");
});

/** Puts one live record at a route, registered, which is the one status a shipped program asks for. */
const write = (dir: string, table: string): void => {
  const { r } = resolve(item(table));
  if (r?.kind !== "record") return;
  const file = ventureFile(dir, r.files[0]!.replace(/\*\*\/\*|\*/, "one"));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ id: "one", status: "registered" }));
};

for (const [name, workflows] of [["as Naive ships them", {}], ["with a wait the business sets", waiting]] as const)
test(`NoDeadlock: from an empty business every shipped program comes to run, and no route it writes is locked when its turn comes, ${name}`, () => {
  const dir = business(workflows);
  const shut: string[] = [];
  const makes = (id: string, table: string): void => { if (locked(dir, table)) shut.push(`${id} makes ${table}, which is locked`); else write(dir, table); };
  // A record no program declares writing is a person's to give, and that route is never locked.
  const needed = new Set([...allFlows().values()].flatMap((w) => w.requires?.records ?? []).map((ref) => recordRef(ref).route));
  for (const route of needed) if (writersOf(route).length === 0) makes("a person", route);
  const ran = new Set<string>();
  for (let ready = [""]; ready.length > 0;) {
    ready = [...runSync(blockedForEffect(dir))].filter(([id, v]) => v.met && !ran.has(id)).map(([id]) => id);
    if (ran.size === 0 && workflows === waiting) assert.ok(ready.length > 0 && !ready.includes("strategy/1.1.4"), "some programs may start and one waits, or this walk proves nothing");
    for (const id of ready) {
      for (const table of allFlows().get(id)!.writes ?? []) makes(id, table);
      appendFileSync(join(dir, ".naive/workflow-runs.jsonl"), `${JSON.stringify({ workflow: id, at: "2026-12-26T00:00:00.000Z", outcome: "done", program: { version: "v" } })}\n`);
      ran.add(id);
    }
  }
  assert.deepEqual(shut, []);
  assert.deepEqual([...allFlows().keys()].filter((id) => !ran.has(id)), [], "these programs wait for good");
});

test("NoDeadlock: the cross-function check refuses a route whose only writer waits on the program that needs the route, and passes it once that program declares the write", () => {
  const needs = (writes: readonly string[], records: readonly string[]): Map<string, Flow> => new Map([
    ["a/intake", { id: "intake", function: "a", requires: { records }, writes }],
    ["b/1.1.4", { id: "1.1.4", function: "b", requires: { meetings: ["a/intake"] }, writes: ["product/[id]"] }],
  ]);
  const check = (m: Map<string, Flow>) => requireProblems(m, { recordRoute: (r) => r !== "strategy/pre-registration", hasWorkflow: (id) => m.has(id) });
  assert.match(check(needs([], ["product"]))[0]?.error ?? "", /requires is a cycle/);
  assert.deepEqual(check(needs(["product/[id]"], [])), []);
});
