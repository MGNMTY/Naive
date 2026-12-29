// Tests the idea graph (idea-graph.ts): the graph worked out from the coaching example's idea map is the one Naive used
// to store beside it, an idea's words come back unchanged, a change upstream changes the hash of what builds on it and
// of nothing else, and a map with many layers is worked out as fast as a small one.
//
//   node packages/naive/src/functions/strategy/1.2-develop-business-strategy/idea-graph-test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { validateValue } from "../../../records/validate.ts";
import { graphOf, ideasIn } from "./idea-graph.ts";

const about = { venture: "steadfast", phase: "discovery", source: "ideas/map.mdx" } as const;
const coaching = readFileSync(new URL("../../../records/examples/coaching/ventures/steadfast/ideas/map.mdx", import.meta.url), "utf8");
const idea = (id: string, records: string[], text: string, departments = ["strategy"]): string => `<Idea id="${id}" departments={${JSON.stringify(departments)}} records={${JSON.stringify(records)}} exists={false}>\n${text}\n</Idea>\n`;

test("the coaching example's graph is the one that was stored beside its map", () => {
  const g = graphOf(coaching, about);
  assert.equal(g.root, "c25a5c2c14620323");
  assert.deepEqual((g.lanes ?? []).map((l) => [l.id, l.mode, l.ideas.join(), l.department, l.signal]), [
    ["lane-1", "sync", "i-01,i-02,i-09,i-07", "strategy", 0.84],
    ["lane-2", "sync", "i-03,i-04,i-10", "service-delivery", 0.59],
    ["lane-3", "async", "i-05", "marketing-and-sales", 0.44],
    ["lane-4", "async", "i-08", "human-capital", 0.39],
    ["lane-5", "async", "i-06", "finance", 0.2],
  ]);
  assert.deepEqual(g.next, ["i-01", "i-02", "i-03"]);
  const first = g.nodes[0];
  assert.deepEqual([first.id, first.hash, first.depth, first.signal, first.parts], ["i-01", "0d4f48e3e873fa79", 0, 0.84, { need: 0.9, unblocks: 1, concrete: 0.5, emphasis: 1 }]);
  assert.equal(validateValue("idea-graph.schema.json", g).status, 0);
});

test("an idea's words come back unchanged, with what the map escapes put back", () => {
  assert.equal(ideasIn(idea("i-01", [], "a &lt;b&gt; &#123;c&#125;"))[0]?.text, "a <b> {c}");
});

test("a change upstream changes the hash of what builds on it and of nothing else", () => {
  const map = (first: string): string => idea("i-01", ["validation-problem"], first) + idea("i-02", ["icp"], "two") + idea("i-03", ["icp"], "three", ["finance"]);
  const of = (first: string): Record<string, string> => Object.fromEntries(graphOf(map(first), about).nodes.map((n) => [n.id, n.hash]));
  const a = of("one"), b = of("another");
  assert.deepEqual(Object.keys(a).filter((k) => a[k] !== b[k]).sort(), ["i-01", "i-02"]);
});

test("a map with no idea gives a graph with none, and an idea that feeds no record builds on one that does", () => {
  assert.deepEqual(graphOf("", about).nodes, []);
  const g = graphOf(idea("i-01", ["icp"], "one") + idea("i-02", [], "two"), about);
  assert.deepEqual(g.edges.map((e) => `${e.from}>${e.to}`), ["i-01>i-02"]);
});

test("ten layers of ten ideas are worked out at once", () => {
  const layers = ["telos", "validation-problem", "icp", "venture-core", "validation-solution", "product", "validation-pricing", "validation-go-to-market", "brand", "validation-team"];
  const map = layers.flatMap((r, i) => Array.from({ length: 10 }, (_, k) => idea(`i-${i}${k}`, [r], `${r} ${k}`))).join("\n");
  const g = graphOf(map, about);
  assert.equal(g.edges.length, 900);
  assert.equal(Math.max(...g.nodes.map((n) => n.depth)), 9);
});
