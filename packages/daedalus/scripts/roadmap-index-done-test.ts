// Frozen acceptance tests for when the master roadmap index calls an item done (D12 "The master roadmap" point 7,
// EE-360, EE-418): a merged build never finishes an item, because no build says the item needs no more. The gates and
// what follows an item are unchanged; only what the index shows is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { INDEX, roadmapIndex, shownItem, shownPhase } from "./roadmap-index.ts";
import { derive, fsReader, planChanges, problems, readRoadmap, report, type ExitRow, type Facts, type Item, type Roadmap, type ViewFacts } from "./roadmap-state.ts";
import { runPromise } from "../../kernel/src/ports/run.ts";
import { NodeFs } from "../../kernel/src/ports/fs.ts";
import { Effect } from "effect";

const root = new URL("../../..", import.meta.url).pathname;
const item = (id: string, o: Partial<Item> = {}): Item => ({ id, product: "naive", phase: 0, title: `title ${id}`, after: [], agreed_by: "EE-1", ...o });
const roadmap = (items: readonly Item[], exit: readonly ExitRow[] = []): Roadmap => ({
  plan: { says: "", agreed_by: "EE-1", products: [{ id: "naive", title: "Naive" }], phases: [{ product: "naive", phase: 0, title: "zero", exit }] },
  items,
});
const finished: ViewFacts = { verified: true, hasGapTable: true, implemented: true, openLines: 0, stageDone: true };
const facts: Facts = { views: new Map([["V1", finished], ["V2", { ...finished, openLines: 1 }]]), decisions: new Map([["EE-9", "in-force"]]), builds: new Set(["w1", "w2"]) };
const line = (items: readonly Item[], id: string): string => {
  const r = roadmap(items);
  const found = roadmapIndex(r, derive(r, facts)).split("\n").find((l) => l.startsWith(`- \`${id}\`: `));
  assert.ok(found, `${id} has a line`);
  return found;
};
const accepted = { person: "Torian", output: "the verdicts", answered_by: "cmsg_yes" };

test("merged builds alone read in progress, with how many merged and what is missing", () => {
  const two = line([item("a", { builds: ["w1", "w2"] })], "a");
  assert.ok(two.includes("(in progress, 2 builds merged, until "), two);
  assert.ok(two.includes("closed_by"), two);
  assert.ok(!two.includes("done"), two);
  assert.ok(line([item("a", { builds: ["w1"], scope: "more than w1" })], "a").includes("(in progress, 1 build merged, until "));
});

test("closed_by reads done only once every gate passes", () => {
  assert.ok(line([item("a", { builds: ["w1"], scope: "s", closed_by: "cmsg_built" })], "a").endsWith("(done)"));
  assert.ok(line([item("a", { builds: ["w1", "w9"], closed_by: "cmsg_built" })], "a").includes("(building, until "));
});

test("a verified design and a decision in force close nothing", () => {
  assert.ok(line([item("a", { designs: ["V1"] })], "a").includes("(in progress, 0 builds merged, until "));
  assert.ok(line([item("a", { decisions: ["EE-9"] })], "a").includes("(in progress, 0 builds merged, until "));
});

test("an accepted output closes an item only when the item covers nothing else", () => {
  assert.ok(line([item("a", { accepts: accepted })], "a").endsWith("(done)"));
  assert.ok(line([item("a", { accepts: accepted, scope: "the verdicts, then the builds cut from them" })], "a").includes("(in progress, 0 builds merged, "));
  assert.ok(line([item("a", { accepts: accepted, builds: ["w1"] })], "a").includes("(in progress, 1 build merged, "));
});

test("finished views close an item with no scope beyond them", () => {
  assert.ok(line([item("a", { views: ["V1"], builds: ["w1"] })], "a").endsWith("(done)"));
  assert.ok(line([item("a", { views: ["V1"], scope: "and more" })], "a").includes("(in progress, "));
  assert.ok(line([item("a", { views: ["V1", "V2"] })], "a").includes("(built, until "));
});

test("a milestone is done when everything it comes after is, and in progress while one of them is not closed", () => {
  const m = item("m", { after: ["a"], milestone: true });
  assert.ok(line([item("a", { builds: ["w1"], closed_by: "EE-5" }), m], "m").endsWith("(done)"));
  const open = line([item("a", { builds: ["w1"] }), m], "m");
  assert.ok(open.includes("(in progress, ") && open.includes("every item it comes after"), open);
  assert.ok(!open.includes("closed_by"), "a milestone takes no closed_by");
});

test("a phase reads in progress where it read built, exit-unmet or done over an item nobody closed", () => {
  const row: ExitRow = { capability: "used", level: 7, evidence: "a consumer" };
  const phase = (items: readonly Item[], exit: readonly ExitRow[] = []) => shownPhase(derive(roadmap(items, exit), facts)[0]!);
  const open = item("a", { builds: ["w1"] });
  const closed = item("a", { builds: ["w1"], closed_by: "EE-5" });
  assert.equal(phase([open]), "in progress");
  assert.equal(phase([open], [row]), "in progress");
  assert.equal(phase([open, item("b", { accepts: { person: "Torian", output: "x" } })]), "in progress");
  assert.equal(phase([open, item("b", { builds: ["w9"] })]), "building");
  assert.equal(phase([closed]), "done");
  assert.equal(phase([closed], [row]), "exit-unmet");
  const r = roadmap([open], [row]);
  assert.ok(roadmapIndex(r, derive(r, facts)).includes("### 0. zero: in progress"));
});

test("the gates are unchanged: what follows an item that nobody closed still starts, and the report says it is not closed", () => {
  const r = roadmap([item("a", { builds: ["w1"] }), item("b", { after: ["a"], builds: ["w9"] }), item("c", { builds: ["w2"], closed_by: "EE-5" })]);
  const [p] = derive(r, facts);
  const of = (id: string) => p!.items.find((i) => i.id === id)!;
  assert.equal(of("a").state, "done");
  assert.equal(shownItem(of("a")), "in progress");
  assert.equal(of("b").state, "building");
  assert.equal(shownItem(of("c")), "done");
  const out = report([p!]);
  assert.ok(out.some((l) => l.trim().startsWith("a: done, not closed: 1 build merged, until ")), out.join("\n"));
  assert.ok(out.some((l) => l.trim() === "c: done"), out.join("\n"));
});

test("seeded bad plans: a closed_by that names no person's message or EE id, and one on the standing item or a milestone", () => {
  const bad = (items: readonly Item[], text: string) => assert.ok(problems(roadmap(items)).some((p) => p.includes(text)), problems(roadmap(items)).join("; "));
  bad([item("a", { builds: ["w1"], closed_by: "the agent" })], "a is closed by \"the agent\"");
  bad([item("s", { standing: true, closed_by: "EE-5" })], "the standing item s");
  bad([item("a"), item("m", { after: ["a"], milestone: true, closed_by: "EE-5" })], "the milestone m");
  assert.deepEqual(problems(roadmap([item("a", { builds: ["w1"], closed_by: "cmsg_built" })])), []);
});

test("closing an item needs no new agreed_by, and an item that then covers something else is closed again or not at all", () => {
  const open = roadmap([item("a", { builds: ["w1"], scope: "one" })]);
  const closed = roadmap([item("a", { builds: ["w1"], scope: "one", closed_by: "cmsg_built" })]);
  const wider = (o: Partial<Item>) => roadmap([item("a", { builds: ["w1"], scope: "one and two", agreed_by: "cmsg_wider", ...o })]);
  assert.deepEqual(planChanges(open, closed, []), []);
  assert.ok(planChanges(closed, wider({ closed_by: "cmsg_built" }), []).some((p) => p.includes("a covers something else") && p.includes("closed_by")));
  assert.deepEqual(planChanges(closed, wider({}), []), []);
  assert.deepEqual(planChanges(closed, wider({ closed_by: "cmsg_built_again" }), []), []);
  const later = roadmap([item("a", { builds: ["w1", "w2"], scope: "one", closed_by: "cmsg_built" })]);
  assert.deepEqual(planChanges(closed, later, ["w2"]), [], "a later fix is listed without closing it again");
});

test("on this repository no item the committed index calls done rests on merged builds alone", async () => {
  const r = await runPromise(readRoadmap(fsReader(root)).pipe(Effect.provide(NodeFs)));
  assert.ok(r);
  const committed = (await readFile(`${root}/${INDEX}`, "utf8")).split("\n");
  const wrong = r.items
    .filter((i) => (i.builds ?? []).length > 0 && i.closed_by === undefined && !i.standing && (i.scope !== undefined || (i.views ?? []).length === 0))
    .filter((i) => committed.some((l) => l.startsWith(`- \`${i.id}\`: `) && l.endsWith("(done)")))
    .map((i) => i.id);
  assert.deepEqual(wrong, []);
});
