// Acceptance tests for an item finished by a person's acceptance (D12, EE-360): the accept-unanswered bug path of
// docs/master/daedalus/models/roadmap-plan replayed against the code, the person gate kept apart from it, a seeded bad input for
// each new plan check, and today's plan read at HEAD. Frozen by the build spec docs/master/daedalus/builds/roadmap-acceptance.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import { derive, planChanges, problems, roadmapState, type Facts, type Item, type Roadmap } from "./roadmap-state.ts";
import { runPromise } from "../../../packages/naive/src/core/effect/run.ts";

const AGREED = "cmsg_agreed";
const plan = { says: "", phases: [{ phase: 0, title: "zero" }], agreed_by: "EE-1" };
const item = (id: string, o: Partial<Item> = {}): Item => ({ id, phase: 0, title: id, after: [], agreed_by: AGREED, ...o });
const roadmap = (items: readonly Item[]): Roadmap => ({ plan, items });
const facts = (builds: readonly string[] = []): Facts => ({ views: new Map(), decisions: new Map(), builds: new Set(builds) });
const state = (r: Roadmap, f: Facts, id: string) => derive(r, f).flatMap((p) => p.items).find((i) => i.id === id)!.state;
const ask = { person: "Torian", output: "the audit's verdicts" };

test("accept-unanswered: an item that names an output to accept reads built until the person's message answers, then done", () => {
  assert.equal(state(roadmap([item("a", { accepts: ask })]), facts(), "a"), "built");
  assert.equal(state(roadmap([item("a", { accepts: { ...ask, answered_by: "cmsg_yes" } })]), facts(), "a"), "done");
});

test("an acceptance and builds together: building until merged, built until accepted, then done", () => {
  const r = (answered?: string) => roadmap([item("a", { builds: ["w1"], accepts: answered ? { ...ask, answered_by: answered } : ask })]);
  assert.equal(state(r(), facts(), "a"), "building");
  assert.equal(state(r(), facts(["w1"]), "a"), "built");
  assert.equal(state(r("cmsg_yes"), facts(["w1"]), "a"), "done");
});

test("the person gate is a precondition, never a deliverable: an answered waits_on alone leaves the item unplanned", () => {
  const r = roadmap([item("a", { waits_on: { person: "Torian", for: "the transfer", answered_by: "cmsg_yes" } })]);
  assert.equal(state(r, facts(), "a"), "unplanned");
});

test("an accepted item still waits on what it comes after", () => {
  const r = roadmap([item("b"), item("a", { after: ["b"], accepts: { ...ask, answered_by: "cmsg_yes" } })]);
  assert.equal(state(r, facts(), "a"), "waiting");
});

test("seeded bad plans: a malformed acceptance answer, and a milestone that names an output", () => {
  assert.ok(problems(roadmap([item("a", { accepts: { ...ask, answered_by: "yes" } })])).some((p) => p.includes("accepted by")));
  assert.ok(problems(roadmap([item("b"), item("m", { after: ["b"], milestone: true, accepts: ask })])).some((p) => p.includes("milestone m")));
});

test("uncited: naming an output to accept, or a scope note, is intent and needs a new agreed_by; the answer needs none", () => {
  const base = roadmap([item("a")]);
  assert.ok(planChanges(base, roadmap([item("a", { accepts: ask })]), []).some((p) => p.includes("a changes what was agreed")));
  assert.deepEqual(planChanges(base, roadmap([item("a", { accepts: ask, agreed_by: "cmsg_new" })]), []), []);
  assert.ok(planChanges(base, roadmap([item("a", { scope: "moves docs/reference" })]), []).some((p) => p.includes("a changes what was agreed")));
  const asked = roadmap([item("a", { accepts: ask })]);
  assert.deepEqual(planChanges(asked, roadmap([item("a", { accepts: { ...ask, answered_by: "cmsg_yes" } })]), []), []);
});

test("today's plan: bm-7 names the audit's verdicts, accepted by Torian at 03:19Z, and bm-8's scope moves docs/reference", async () => {
  const { roadmap: r } = await runPromise(roadmapState(process.cwd(), "HEAD"));
  const bm7 = r.items.find((i) => i.id === "bm-7-codebase-audit")!;
  assert.equal(bm7.accepts?.answered_by, "cmsg_01TRojivaFzywKqAKrsycdv88CuniPtyShC12nCjo3KWYT");
  const bm8 = r.items.find((i) => i.id === "bm-8-migration")!;
  assert.ok(bm8.scope?.includes("docs/reference"));
  assert.equal(bm8.agreed_by, "cmsg_01TRojivaFzywKqAKrsycdv8Gmh8xpf389V4tcWJQH7ZUr");
});
