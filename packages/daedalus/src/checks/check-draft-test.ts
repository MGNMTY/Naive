// Breaks each rule of check-draft.ts on an in-memory draft, and holds the command to every view on main (EE-527).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { runMain } from "../../../kernel/src/ports/run.ts";
import { readViews } from "./check-design-docs-baseline.ts";
import { checkDraft, draftReport, inDraft, landingOf, parseArgs, printed, type Draft, type DraftReport, type Ground } from "./check-draft.ts";
import { readAllPartitionViews } from "./check-view-sections.ts";

const GROUND: Ground = { drivers: new Set(["FD1"]), modules: new Set(["Effect"]), folders: new Map([["B9", "B9-x"], ["daedalus/y", "daedalus/y"]]), viewsWithTable: new Set(["B9"]), present: new Set(), designs: new Map([["packages/x.design.ts", { lacks: [], untested: [] }]]), older: false };
const draft = (text: string, over: Partial<Draft> = {}): Draft => ({ file: "/tmp/draft.md", text, lands: null, page: false, ...over });
const of = (r: DraftReport, rule: string): string[] => r.findings.filter((f) => f.rule === rule).map((f) => f.message);
const table = (row = "| 1 | answered | [here](#x) |"): string => ["## Gap table", "", "| # | State | Answer |", "|---|---|---|", row, ...Array.from({ length: 11 }, (_, i) => `| ${i + 2} | answered | [here](#x) |`)].join("\n");
const B9 = { id: "B9", folder: "B9-x" };

test("a draft outside docs/master is held to the thirteen sections: an empty one misses every section", () => {
  const r = draftReport(draft("# A design\n\nWords.\n"), GROUND);
  assert.equal(of(r, "sections").length, 13);
  assert.match(of(r, "sections")[0]!, /^no header table/);
});
test("a draft with no running code is refused, and so is one whose design skipped its groundwork", () => {
  const bare = draftReport(draft("# A design\n"), { ...GROUND, designs: new Map() });
  assert.match(of(bare, "running code")[0]!, /links no \*\.design\.ts module/);
  const skipped = draftReport(draft("# A design\n"), { ...GROUND, designs: new Map([["packages/x.design.ts", { lacks: ["earlier decision: EE-412 is not answered"], untested: ["effects: Kill it halfway."] }]]) });
  assert.deepEqual(of(skipped, "running code"), ["packages/x.design.ts: earlier decision: EE-412 is not answered"]);
  assert.match(printed(draft("# A design\n"), skipped).join("\n"), /1 of the eight aspect tests is not there yet:\n {4}effects: Kill it halfway\./);
});
test("a file main already holds is excused only while it links no design, and the report says so", () => {
  const d = draft("# A design\n"), r = draftReport(d, { ...GROUND, designs: new Map(), older: true });
  assert.deepEqual(of(r, "running code"), []);
  assert.match(printed(d, r).join("\n"), /excused only because main already holds this file/);
});
test("the header rows are read once the draft has a header table", () => {
  const r = draftReport(draft("# A\n\n| Field | Value |\n|---|---|\n| Viewpoint | Logical |\n"), GROUND);
  assert.ok(of(r, "header").some((m) => m.includes('"Serves" is missing')));
});
test("a wrong gap table fails, and an open row that says what is not built is counted and not failed", () => {
  assert.equal(of(draftReport(draft("## Gap table\n\n| # | Question | Answer |\n|---|---|---|\n| 1 | a | b |\n"), GROUND), "gap table").length, 1);
  const open = draftReport(draft(table("| 1 | open | The check is not built |")), GROUND);
  assert.deepEqual([of(open, "gap table"), open.openRows], [[], 1]);
  const silent = draftReport(draft(table("| 1 | open | Later |")), GROUND);
  assert.equal(of(silent, "gap table").length, 1);
});
test("a kind with a gap table and no run walked from start to end fails the runtime view rule", () => {
  assert.equal(of(draftReport(draft(table().replace("## Gap table", "## Gap table: `order`")), GROUND), "runtime view").length, 1);
});
test("a bare platform fails; binding terms are read only for a view that names concepts", () => {
  const text = "The platform stores it with `Effect.gen`.\n";
  const landed = draftReport(draft(text, { lands: B9 }), GROUND);
  assert.deepEqual([of(landed, "platform word").length, of(landed, "binding terms").length], [1, 1]);
  assert.ok(!draftReport(draft(text), GROUND).checked.includes("binding terms"));
});
test("a page owes a gap table or a covering line, and none of the thirteen sections", () => {
  const bare = draftReport(draft("# Page\n", { lands: B9, page: true }), GROUND);
  assert.deepEqual([bare.checked.includes("sections"), of(bare, "gap table").length], [false, 1]);
  const covered = "# Page\n\nGap table: covered by [the view's table](README.md#gap-table).\n";
  assert.deepEqual(draftReport(draft(covered, { lands: B9, page: true }), GROUND).findings, []);
  const behaves = `${covered}\n\`\`\`mermaid\nstateDiagram-v2\n\`\`\`\n`;
  assert.equal(of(draftReport(draft(behaves, { lands: B9, page: true }), GROUND), "gap table").length, 1);
});
test("a landing is an id, a folder on main or a new view's folder name, and anything else is none", () => {
  assert.deepEqual(landingOf("B9", GROUND.folders), B9);
  assert.deepEqual(landingOf("docs/master/B9-x/README.md", GROUND.folders), B9);
  assert.deepEqual(landingOf("B12-new-thing", GROUND.folders), { id: "B12", folder: "B12-new-thing" });
  assert.deepEqual(landingOf("daedalus/new", GROUND.folders), { id: "daedalus/new", folder: "daedalus/new" });
  assert.equal(landingOf("storage", GROUND.folders), null);
});
test("the report says what it did not check and never says a design is complete", () => {
  const d = draft("# A\n");
  const lines = printed(d, draftReport(d, GROUND)).join("\n");
  assert.match(lines, /links and binding terms were not checked/);
  assert.match(lines, /not proved: that any answer is right or whole/);
  assert.doesNotMatch(lines, /complete/);
});
test("a message drops the draft's own path and keeps its line", () => {
  assert.equal(inDraft("a.md: no table", ["a.md"]), "no table");
  assert.equal(inDraft("a.md:12: a word", ["a.md"]), "line 12: a word");
});
test("the command line takes one file; an unknown flag, a second file or --as with no view is refused", () => {
  assert.deepEqual(parseArgs(["a.md", "--as", "B9", "--page"]), { file: "a.md", as: "B9", page: true, json: false });
  for (const bad of [[], ["a", "b"], ["a", "--as"], ["a", "--as", "--page"], ["a", "--fix"]]) assert.equal(parseArgs(bad), null);
});
test("every view on main, read as a draft of itself, misses no section, and a Naive view breaks no gap table rule", async () => {
  await runMain(Effect.gen(function* () {
    const naive = yield* readViews();
    const views = [...naive, ...(yield* readAllPartitionViews())];
    assert.ok(views.length > 70);
    for (const v of views) {
      const { report } = yield* checkDraft(new URL(`../../../../${v.file}`, import.meta.url).pathname, { as: v.id });
      assert.deepEqual(of(report, "sections"), [], v.id);
      if (naive.includes(v)) assert.deepEqual(of(report, "gap table"), [], v.id);
    }
  }));
  assert.ok(!process.exitCode);
});
test("a page under a Daedalus view may be covered by that view's gap table", async () => {
  await runMain(Effect.gen(function* () {
    const { report } = yield* checkDraft(new URL("../../../../docs/master/daedalus/build-method-program/skills.md", import.meta.url).pathname, { as: "daedalus/build-method-program", page: true });
    assert.deepEqual(report.findings.filter((f) => f.rule !== "running code"), []);
  }));
});
