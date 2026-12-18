// Acceptance tests for the roadmap as live graph state (D12, EE-360): each bug path of docs/master/daedalus/models/roadmap-plan
// replayed against the code, a seeded bad input for every plan check, and tonight's real history replayed with
// today's plan. Frozen by the build spec docs/master/daedalus/builds/roadmap-plan.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import { derive, mermaid, planChanges, problems, roadmapState, since, type Facts, type Item, type Roadmap, type ViewFacts } from "./roadmap-state.ts";
import { runProcess } from "../../../packages/naive/src/core/effect/process.ts";
import { runPromise } from "../../../packages/naive/src/core/effect/run.ts";

const AGREED = "cmsg_agreed";
const plan = { says: "", phases: [{ phase: 0, title: "zero" }], agreed_by: "EE-1" };
const item = (id: string, o: Partial<Item> = {}): Item => ({ id, phase: 0, title: id, after: [], agreed_by: AGREED, ...o });
const roadmap = (items: readonly Item[], agreed = "EE-1"): Roadmap => ({ plan: { ...plan, agreed_by: agreed }, items });
const view = (o: Partial<ViewFacts> = {}): ViewFacts => ({ verified: true, hasGapTable: true, implemented: true, openLines: 0, stageDone: true, ...o });
const facts = (builds: readonly string[] = [], o: Partial<Facts> = {}): Facts => ({ views: new Map(), decisions: new Map(), builds: new Set(builds), ...o });
const state = (r: Roadmap, f: Facts, id: string) => derive(r, f).flatMap((p) => p.items).find((i) => i.id === id)!.state;

test("vacuous-done: an item that lists nothing is unplanned, never done; a milestone is done when what it follows is", () => {
  const r = roadmap([item("a", { builds: ["w1"] }), item("b", { after: ["a"] }), item("m", { after: ["a"], milestone: true })]);
  assert.equal(state(r, facts(["w1"]), "b"), "unplanned");
  assert.equal(state(r, facts(["w1"]), "m"), "done");
  assert.equal(state(r, facts([]), "m"), "waiting");
});

test("an item is building until every build it lists is merged, and done after", () => {
  const r = roadmap([item("a", { builds: ["w1", "w2"] })]);
  assert.equal(state(r, facts(["w1"]), "a"), "building");
  assert.equal(state(r, facts(["w1", "w2"]), "a"), "done");
});

test("a regression: a reverted build makes the item and everything after it open again, and since() names it first", () => {
  const r = roadmap([item("a", { builds: ["w1"] }), item("b", { after: ["a"], builds: ["w2"] })]);
  const before = derive(r, facts(["w1", "w2"]));
  const after = derive(r, facts(["w2"]));
  assert.equal(state(r, facts(["w2"]), "a"), "building");
  assert.equal(state(r, facts(["w2"]), "b"), "waiting");
  const changes = since(before, after);
  assert.ok(changes[0]!.startsWith("regressed"), changes.join("; "));
  assert.ok(changes.some((c) => c.includes("a: done -> building")));
});

test("gate-ignored: an item that waits on a person is never done until a person's message answers", () => {
  const waiting = item("a", { builds: ["w1"], waits_on: { person: "Torian", for: "the repository transfer" } });
  assert.equal(state(roadmap([waiting]), facts(["w1"]), "a"), "waiting-on-person");
  const answered = item("a", { builds: ["w1"], waits_on: { person: "Torian", for: "the repository transfer", answered_by: "cmsg_answer" } });
  assert.equal(state(roadmap([answered]), facts(["w1"]), "a"), "done");
});

test("the standing item never ends, and a phase does not wait on it", () => {
  const r = roadmap([item("fixes", { standing: true, builds: ["w1"] }), item("a", { builds: ["w2"] })]);
  const [p] = derive(r, facts(["w1", "w2"]));
  assert.equal(p!.items.find((i) => i.id === "fixes")!.state, "standing");
  assert.equal(p!.state, "done");
});

test("decisions in force and designs verified are gates of their own", () => {
  const r = roadmap([item("a", { designs: ["A5"], decisions: ["EE-9"] })]);
  assert.equal(state(r, facts([], { views: new Map([["A5", view({ verified: false })]]) }), "a"), "undesigned");
  assert.equal(state(r, facts([], { views: new Map([["A5", view({ implemented: false })]]), decisions: new Map([["EE-9", "proposed"]]) }), "a"), "undecided");
  assert.equal(state(r, facts([], { views: new Map([["A5", view({ implemented: false })]]), decisions: new Map([["EE-9", "in-force"]]) }), "a"), "done");
});

test("seeded bad plans: a dangling follow, a cycle, a follow of the standing item, a build on two items, a bad agreed_by", () => {
  const has = (r: Roadmap, text: string) => assert.ok(problems(r).some((p) => p.includes(text)), `${text}: ${problems(r).join("; ")}`);
  has(roadmap([item("a", { after: ["gone"] })]), "unknown item gone");
  has(roadmap([item("a", { after: ["b"] }), item("b", { after: ["a"] })]), "cycle");
  has(roadmap([item("s", { standing: true }), item("a", { after: ["s"] })]), "standing item s");
  has(roadmap([item("a", { builds: ["w1"] }), item("b", { builds: ["w1"] })]), "build w1 is listed by a and b");
  has(roadmap([item("a", { agreed_by: "Torian said so" })]), "names no person's message or EE id");
  assert.deepEqual(problems(roadmap([item("a"), item("b", { after: ["a"] })])), []);
});

test("no-list-check: a build record added with no item listing it fails; listed, it passes", () => {
  const base = roadmap([item("a")]);
  assert.ok(planChanges(base, base, ["w9"]).some((p) => p.includes("build record w9 is not listed")));
  assert.deepEqual(planChanges(base, roadmap([item("a", { builds: ["w9"] })]), ["w9"]), []);
});

test("drop-builds: a listed build is never unlisted; moved to the standing item, it passes", () => {
  const base = roadmap([item("fixes", { standing: true }), item("a", { builds: ["w1"] })]);
  const dropped = roadmap([item("fixes", { standing: true }), item("a")]);
  assert.ok(planChanges(base, dropped, []).some((p) => p.includes("build w1 was listed by a")));
  const moved = roadmap([item("fixes", { standing: true, builds: ["w1"] }), item("a")]);
  assert.deepEqual(planChanges(base, moved, []), []);
  const removed = roadmap([item("fixes", { standing: true }), ], "cmsg_removal");
  assert.ok(planChanges(base, removed, []).some((p) => p.includes("build w1 was listed by a")));
});

test("no-rewire: removing an item keeps the order of what remains, unless the follower cites a change", () => {
  const base = roadmap([item("a"), item("b", { after: ["a"] }), item("c", { after: ["b"] })]);
  const unwired = roadmap([item("a"), item("c")], "cmsg_removal");
  assert.ok(planChanges(base, unwired, []).some((p) => p.includes("c no longer comes after a")));
  const rewired = roadmap([item("a"), item("c", { after: ["a"] })], "cmsg_removal");
  assert.deepEqual(planChanges(base, rewired, []), []);
  const cited = roadmap([item("a"), item("c", { agreed_by: "cmsg_c_starts_now" })], "cmsg_removal");
  assert.deepEqual(planChanges(base, cited, []), []);
});

test("uncited: a change to intent with the same agreed_by fails; a new citation passes; listing builds needs none", () => {
  const base = roadmap([item("a"), item("b")]);
  assert.ok(planChanges(base, roadmap([item("a"), item("b", { after: ["a"] })]), []).some((p) => p.includes("b changes what was agreed")));
  assert.deepEqual(planChanges(base, roadmap([item("a"), item("b", { after: ["a"], agreed_by: "cmsg_new" })]), []), []);
  assert.ok(planChanges(base, roadmap([item("a"), item("b"), item("c")]), []).some((p) => p.includes("adds c")));
  assert.deepEqual(planChanges(base, roadmap([item("a"), item("b"), item("c")], "cmsg_add"), []), []);
  assert.deepEqual(planChanges(base, roadmap([item("a", { builds: ["w1"] }), item("b")]), ["w1"]), []);
  const answered = roadmap([item("a", { waits_on: { person: "Torian", for: "x" } })]);
  assert.deepEqual(planChanges(answered, roadmap([item("a", { waits_on: { person: "Torian", for: "x", answered_by: "cmsg_yes" } })]), []), []);
});

test("the chart colours every item by its state and draws every follow", () => {
  const r = roadmap([item("a", { builds: ["w1"] }), item("b", { after: ["a"], builds: ["w2"] })]);
  const chart = mermaid(r, derive(r, facts(["w1"]))).join("\n");
  assert.match(chart, /^flowchart/);
  assert.match(chart, /a\["a<br\/>done"\]:::done/);
  assert.match(chart, /b\["b<br\/>building"\]:::building/);
  assert.match(chart, /a --> b/);
  assert.match(chart, /classDef building/);
});

// Tonight's real history (2026-12-17), replayed with today's plan: the state each build-method step had at each merge.
const root = new URL("../../..", import.meta.url).pathname;
const HISTORY: readonly (readonly [string, string, Readonly<Record<string, string>>])[] = [
  ["#736", "9e4d5217", { "bm-1-design-on-main": "undesigned", "bm-2-five-step-and-decisions": "waiting", "bm-3-enforcement": "waiting", "bm-4-view-sections": "waiting", "bm-5-extension-sdk": "waiting" }],
  ["#738", "2ddd2f4a", { "bm-1-design-on-main": "undesigned", "bm-2-five-step-and-decisions": "waiting", "bm-4-view-sections": "waiting" }],
  ["#739", "6b7c4b53", { "bm-1-design-on-main": "done", "bm-2-five-step-and-decisions": "done", "bm-3-enforcement": "building", "bm-4-view-sections": "building", "bm-5-extension-sdk": "building" }],
  ["#742", "47f74cfe", { "bm-1-design-on-main": "done", "bm-2-five-step-and-decisions": "done", "bm-3-enforcement": "building", "bm-4-view-sections": "done", "bm-5-extension-sdk": "building" }],
  ["#748", "29172e40", { "bm-1-design-on-main": "done", "bm-2-five-step-and-decisions": "done", "bm-3-enforcement": "building", "bm-4-view-sections": "done", "bm-5-extension-sdk": "building", "bm-6-build-method-extension": "waiting" }],
];

test("tonight's history: at each merge, today's plan derives what actually happened", async () => {
  const head = (await runPromise(runProcess({ feature: "test", command: "git", args: ["rev-parse", "HEAD"], cwd: root }))).stdout.trim();
  for (const [pr, sha, expected] of HISTORY) {
    const { phases } = await runPromise(roadmapState(root, sha, head));
    const got = Object.fromEntries(phases.flatMap((p) => p.items).filter((i) => i.id in expected).map((i) => [i.id, i.state]));
    assert.deepEqual(got, expected, `at ${pr} (${sha})`);
  }
});
