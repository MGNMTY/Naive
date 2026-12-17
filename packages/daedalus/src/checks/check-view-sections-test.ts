// Breaks each rule of check-view-sections.ts on an in-memory view, and runs it on the repository (EE-355).
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkViewSections, compareMisses, lowerList, SECTIONS, sectionMisses, type Listed, type Miss } from "./check-view-sections.ts";
import { runMain } from "../../../naive/src/core/effect/run.ts";
import type { View } from "./check-design-docs-baseline.ts";

const HEADER = ["| Field | Value |", "|---|---|", "| Viewpoint | Logical |", ""].join("\n");
const body = (heading: string): string => `## ${heading}\n\nAnswered.\n`;
const whole = (skip: readonly string[] = [], extra = ""): string => [
  "# B9 X", "", HEADER,
  ...SECTIONS.filter((s) => s.heading !== null && !skip.includes(s.id)).map((s, i) => body(`${i + 1}. ${s.heading}`)),
  extra,
].join("\n");
const view = (text: string, id = "B9"): View => ({ id, folder: `${id}-x`, file: `docs/master/${id}-x/README.md`, text });
const ids = (misses: readonly Miss[]): string[] => misses.map((m) => m.section);

test("the table holds the 13 sections of C2.8 10.2, in order, the first being the header table", () => {
  assert.equal(SECTIONS.length, 13);
  assert.equal(SECTIONS[0]!.heading, null);
  assert.deepEqual(SECTIONS.map((s) => s.id), [
    "header", "stakeholders", "design", "partition", "interfaces", "records", "runtime",
    "models", "quality", "standards", "decisions", "gap", "open-work",
  ]);
});
test("a view with every section answered has no misses", () => {
  assert.deepEqual(sectionMisses(view(whole())), []);
});
test("each missing section is its own miss, named by id, on the view", () => {
  for (const s of SECTIONS.slice(1)) {
    const m = sectionMisses(view(whole([s.id])));
    assert.deepEqual(ids(m), [s.id]);
    assert.equal(m[0]!.view, "B9");
    assert.equal(m[0]!.empty, false);
  }
  assert.deepEqual(ids(sectionMisses(view(whole(["partition", "quality"])))), ["partition", "quality"]);
});
test("no header table is a miss of the header section", () => {
  assert.deepEqual(ids(sectionMisses(view(whole().replace(HEADER, "")))), ["header"]);
  assert.deepEqual(ids(sectionMisses(view(whole().replace("| Field | Value |", "| Step | Op |")))), ["header"]);
});
test("a heading is recognised with or without its number, in either case, at level 2 or 3, and only as a whole word", () => {
  const text = whole(["runtime", "gap", "models"], "### 7.1 Runtime view: a founder signs\n\nSteps.\n\n## GAP TABLE\n\nRows.\n\n## Modelsx\n\nNo.\n");
  assert.deepEqual(ids(sectionMisses(view(text))), ["models"]);
  const deep = whole(["design"], "#### Design\n\nToo deep.\n");
  assert.deepEqual(ids(sectionMisses(view(deep))), ["design"]);
});
test("a heading inside a fenced block is not a section", () => {
  assert.deepEqual(ids(sectionMisses(view(whole(["quality"], "```\n## Quality\n\ntext\n```\n")))), ["quality"]);
});
test("a section with no text under it is a miss marked empty; subsections with text count as text", () => {
  const empty = whole(["standards"], "## Standards\n\n");
  const m = sectionMisses(view(empty));
  assert.deepEqual(ids(m), ["standards"]);
  assert.equal(m[0]!.empty, true);
  const nested = whole(["standards"], "## Standards\n\n### Catalog\n\nISO/IEC 25010.\n");
  assert.deepEqual(sectionMisses(view(nested)), []);
});

const miss = (view: string, section: Miss["section"], empty = false): Miss => ({ view, section, empty, message: `${view} ${section}` });

test("a miss the list does not name fails, and names the view and the section", () => {
  const out = compareMisses([miss("B9", "partition")], { missing: {} });
  assert.equal(out.length, 1);
  assert.match(out[0]!, /B9/);
  assert.match(out[0]!, /partition/);
  assert.deepEqual(compareMisses([miss("B9", "partition")], { missing: { B9: ["partition"] } }), []);
});
test("a listed section that is now present fails as stale until --fix lowers the list", () => {
  const listed: Listed = { says: "x", missing: { B9: ["partition", "quality"], A0: ["models"] } };
  const out = compareMisses([miss("B9", "quality")], listed);
  assert.equal(out.length, 2);
  assert.ok(out.some((l) => /B9/.test(l) && /partition/.test(l) && /stale|lower/.test(l)));
  assert.ok(out.some((l) => /A0/.test(l) && /models/.test(l)));
  assert.deepEqual(lowerList([miss("B9", "quality")], listed), { says: "x", missing: { B9: ["quality"] } });
});
test("--fix never adds a miss to the list", () => {
  assert.deepEqual(lowerList([miss("B9", "partition"), miss("C1", "models")], { missing: { B9: ["quality"] } }), { missing: {} });
});
test("an empty section stays a miss, so filling in a heading with nothing under it does not shrink the list", () => {
  assert.deepEqual(compareMisses([miss("B9", "partition", true)], { missing: { B9: ["partition"] } }), []);
});
test("the repository: every view is read, every miss is on a view id and a section of the table, and the list holds", async () => {
  const r = await runMain(checkViewSections());
  assert.ok(r);
  assert.ok(r.views > 40);
  const known = new Set<string>(SECTIONS.map((s) => s.id));
  for (const m of r.misses) {
    assert.match(m.view, /^[A-D]\d+(\.\d+)?$/);
    assert.ok(known.has(m.section));
  }
  assert.deepEqual(r.errors, []);
});
