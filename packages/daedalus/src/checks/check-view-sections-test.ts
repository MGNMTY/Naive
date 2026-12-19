// Breaks each rule of check-view-sections.ts on an in-memory view, and runs it on the repository (EE-406, EE-355).
import { test } from "node:test";
import assert from "node:assert/strict";
import { ASPECTS, checkViewSections, compareMisses, DAEDALUS_LIST, isDaedalusView, lowerList, readDaedalusViews, SECTIONS, SIDES, sectionMisses, type Listed, type Miss } from "./check-view-sections.ts";
import { runMain } from "../../../naive/src/core/effect/run.ts";
import type { View } from "./check-design-docs-baseline.ts";

const HEADER = ["| Field | Value |", "|---|---|", "| Viewpoint | Logical |", ""].join("\n");
const title = (a: string): string => `${a[0]!.toUpperCase()}${a.slice(1)}`;
const rows = (skip: readonly string[] = []): string => ["| Aspect | Answer |", "|---|---|", ...ASPECTS.filter((a) => !skip.includes(a)).map((a) => `| ${title(a)} | Answered. |`)].join("\n");
const body = (id: string, heading: string, skipAspects: readonly string[]): string =>
  `## ${heading}\n\n${(SIDES as readonly string[]).includes(id) ? rows(skipAspects) : "Answered."}\n`;
const whole = (skip: readonly string[] = [], extra = "", skipAspects: readonly string[] = []): string => [
  "# B9 X", "", HEADER,
  ...SECTIONS.filter((s) => s.heading !== null && !skip.includes(s.id)).map((s, i) => body(s.id, `${i + 1}. ${s.heading}`, skipAspects)),
  extra,
].join("\n");
const view = (text: string, id = "B9"): View => ({ id, folder: `${id}-x`, file: `docs/master/${id}-x/README.md`, text });
const ids = (misses: readonly Miss[]): string[] => misses.map((m) => m.section);

test("the table holds EE-406's 13 sections, in order, the first being the header table, and the eight aspects", () => {
  assert.equal(SECTIONS.length, 13);
  assert.equal(SECTIONS[0]!.heading, null);
  assert.deepEqual(SECTIONS.map((s) => s.id), [
    "header", "stakeholders", "context", "black-box", "white-box", "relationships", "runtime",
    "models", "quality", "standards", "decisions", "gap", "open-work",
  ]);
  assert.deepEqual([...ASPECTS].sort(), ["authority", "behavior", "derivation", "effects", "function", "observation", "purpose", "structure"]);
  assert.deepEqual([...SIDES], ["black-box", "white-box"]);
});
test("the old section names no longer count: Design is not the white box, Interfaces is not the black box", () => {
  const old = whole(["black-box", "white-box"], `## Interfaces\n\n${rows()}\n\n## Design\n\n${rows()}\n\n## Partition\n\nParts.\n`);
  assert.deepEqual(ids(sectionMisses(view(old))), ["black-box", "white-box"]);
});
test("each side answers the eight aspects: an unanswered aspect is its own miss, named side:aspect", () => {
  for (const a of ASPECTS) assert.deepEqual(ids(sectionMisses(view(whole([], "", [a])))), [`black-box:${a}`, `white-box:${a}`]);
  assert.deepEqual(ids(sectionMisses(view(whole([], "", ["purpose", "effects"])))), ["black-box:purpose", "black-box:effects", "white-box:purpose", "white-box:effects"]);
});
test("an aspect row needs text beside the name; bold or code names count; not applicable with a reason answers it", () => {
  const sides = (table: string): string => whole(["black-box", "white-box"], `## Black box\n\n${table}\n\n## White box\n\n${rows()}\n`);
  const blank = rows(["authority"]) + "\n| Authority |  |";
  assert.deepEqual(ids(sectionMisses(view(sides(blank)))), ["black-box:authority"]);
  const styled = rows(["authority", "effects"]) + "\n| **Authority** | Signed acts. |\n| `effects` | Not applicable, because nothing runs. |";
  assert.deepEqual(sectionMisses(view(sides(styled))), []);
});
test("an aspect answered by a deeper heading with text counts; an empty one does not; a row outside the side does not", () => {
  const headed = whole(["white-box"], `## White box\n\n${rows(["structure", "behavior"])}\n\n### Structure\n\nRecords.\n\n### Behavior\n\n`);
  assert.deepEqual(ids(sectionMisses(view(headed))), ["white-box:behavior"]);
  const outside = whole(["white-box"], `## White box\n\n${rows(["purpose"])}\n\n## Notes\n\n| Purpose | Elsewhere. |\n`);
  assert.deepEqual(ids(sectionMisses(view(outside))), ["white-box:purpose"]);
});
test("a missing side is one miss, not one per aspect", () => {
  assert.deepEqual(ids(sectionMisses(view(whole(["black-box"])))), ["black-box"]);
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
  assert.deepEqual(ids(sectionMisses(view(whole(["context", "quality"])))), ["context", "quality"]);
});
test("no header table is a miss of the header section", () => {
  assert.deepEqual(ids(sectionMisses(view(whole().replace(HEADER, "")))), ["header"]);
  assert.deepEqual(ids(sectionMisses(view(whole().replace("| Field | Value |", "| Step | Op |")))), ["header"]);
});
test("a heading is recognised with or without its number, in either case, at level 2 or 3, and only as a whole word", () => {
  const text = whole(["runtime", "gap", "models"], "### 7.1 Runtime view: a founder signs\n\nSteps.\n\n## GAP TABLE\n\nRows.\n\n## Modelsx\n\nNo.\n");
  assert.deepEqual(ids(sectionMisses(view(text))), ["models"]);
  const deep = whole(["context"], "#### Context\n\nToo deep.\n");
  assert.deepEqual(ids(sectionMisses(view(deep))), ["context"]);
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
  const out = compareMisses([miss("B9", "context")], { missing: {} });
  assert.equal(out.length, 1);
  assert.match(out[0]!, /B9/);
  assert.match(out[0]!, /context/);
  assert.deepEqual(compareMisses([miss("B9", "context")], { missing: { B9: ["context"] } }), []);
});
test("a listed section that is now present fails as stale until --fix lowers the list", () => {
  const listed: Listed = { says: "x", missing: { B9: ["context", "quality"], A0: ["models"] } };
  const out = compareMisses([miss("B9", "quality")], listed);
  assert.equal(out.length, 2);
  assert.ok(out.some((l) => /B9/.test(l) && /context/.test(l) && /stale|lower/.test(l)));
  assert.ok(out.some((l) => /A0/.test(l) && /models/.test(l)));
  assert.deepEqual(lowerList([miss("B9", "quality")], listed), { says: "x", missing: { B9: ["quality"] } });
});
test("--fix never adds a miss to the list", () => {
  assert.deepEqual(lowerList([miss("B9", "context"), miss("C1", "models")], { missing: { B9: ["quality"] } }), { missing: {} });
});
test("an empty section stays a miss, so filling in a heading with nothing under it does not shrink the list", () => {
  assert.deepEqual(compareMisses([miss("B9", "context", true)], { missing: { B9: ["context"] } }), []);
});
test("the repository: every view is read, every miss is on a view id and a section of the table, and the list holds", async () => {
  const r = await runMain(checkViewSections());
  assert.ok(r);
  assert.ok(r.views > 40);
  const known = new Set<string>([...SECTIONS.map((s) => s.id), ...SIDES.flatMap((side) => ASPECTS.map((a) => `${side}:${a}`))]);
  for (const m of r.misses) {
    assert.match(m.view, /^([A-D]\d+(\.\d+)?|daedalus\/[a-z0-9-]+)$/);
    assert.ok(known.has(m.section));
  }
  assert.deepEqual(r.errors, []);
});

test("a Daedalus partition view is read under its own id and its own list", () => {
  assert.equal(isDaedalusView("daedalus/rule-registry"), true);
  assert.equal(isDaedalusView("B9"), false);
  const misses: Miss[] = [{ view: "daedalus/x", section: "models", empty: false, message: "m" }];
  assert.deepEqual(compareMisses(misses, { missing: { "daedalus/x": ["models"] } }, DAEDALUS_LIST), []);
  assert.match(compareMisses(misses, { missing: {} }, DAEDALUS_LIST)[0]!, /view-sections-daedalus\.json/);
});
test("on the repository, the Daedalus partition's views are read, and builds and models are not views", async () => {
  const views = await runMain(readDaedalusViews());
  assert.ok(views);
  const ids = views.map((v) => v.id);
  assert.ok(ids.includes("daedalus/rule-registry"));
  assert.ok(!ids.includes("daedalus/builds") && !ids.includes("daedalus/models"));
});
