// Breaks each rule of check-view-header.ts on an in-memory view, and runs it on the repository (EE-346).
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkViewHeader, driversIn, GATE, headerOf, linkTargets, oldReferences, resolveFrom, ROWS, viewFindings } from "./check-view-header.ts";
import { runMain } from "../../../naive/src/core/effect/run.ts";
import type { View } from "./check-design-docs-baseline.ts";

const FOLDER = "B9-x";
const FILE = `docs/master/${FOLDER}/README.md`;
const drivers = driversIn("| ID | Driver |\n|---|---|\n| FD1 | one graph |\n| FD3 | one door |\n");
const value = (row: string): string => ({ Evidence: "[`models/x/`](../models/x/X.tla#top); tests `a/b-test.ts`", Serves: "FD3 (one door)" } as Record<string, string>)[row] ?? "something";
const header = (patch: Record<string, string | null> = {}): string => [
  "# B9 X", "", "Up: [the master design](../README.md)", "", "| Field | Value |", "|---|---|",
  ...ROWS.flatMap((r) => (patch[r] === null ? [] : [`| ${r === "Viewpoint" ? "Viewpoint (ISO/IEC/IEEE 42010)" : r} | ${patch[r] ?? value(r)} |`])), "", "## 1. Body", "",
].join("\n");
const view = (text: string): View => ({ id: "B9", folder: FOLDER, file: FILE, text });
const exists = new Set(["docs/master/daedalus/models/x/X.tla"]);
const messages = (text: string, have: ReadonlySet<string> = exists): string => viewFindings(view(text), drivers, have).map((f) => f.message).join("\n");

test("a whole header passes, and every finding is the view's, under the gate", () => {
  assert.equal(messages(header()), "");
  const f = viewFindings(view(header({ Sources: null })), drivers, exists);
  assert.deepEqual(f.map((x) => [x.gate, x.subject]), [[GATE, "B9"]]);
});
test("driver ids are read from A0's FD rows, not hard-coded", () => {
  assert.deepEqual([...drivers], ["FD1", "FD3"]);
  assert.deepEqual([...driversIn("FD9 in prose\n| FD2 | x |")], ["FD2"]);
});
test("no header table is one finding, and a first table that is not | Field | Value | is none", () => {
  assert.match(messages("# B9 X\n\nno table here\n"), /no header table/);
  assert.equal(messages("# B9 X\n\nno table\n").split("\n").length, 1);
  assert.match(messages("# B9 X\n\n| Step | Op |\n|---|---|\n| 1 | a |\n"), /no header table/);
  assert.equal(headerOf("```\n| Field | Value |\n|---|---|\n```\n"), null);
});
test("each missing header row is its own finding, named", () => {
  for (const r of ROWS) assert.match(messages(header({ [r]: null })), new RegExp(`header row "${r}" is missing`));
  assert.equal(messages(header({ Layer: null, Stage: null })).split("\n").length, 2);
});
test("a Serves line under the table, or a Drivers row, stays a missing row and the message says so", () => {
  const under = header({ Serves: null }) + "**Serves:** A0 drivers FD3 and interaction capability.\n";
  assert.match(messages(under), /header row "Serves" is missing; Serves is written as a line under the table \(line \d+\)/);
  const named = header({ Serves: null }).replace("| Sources |", "| Driver served | FD3 |\n| Sources |");
  assert.match(messages(named), /header row "Serves" is missing; the header has a "Driver served" row/);
});
test("a Serves row that cites no A0 driver id fails, and an id A0 does not define does not count", () => {
  assert.match(messages(header({ Serves: "reliability and cost" })), /the Serves row \(line \d+\) cites no A0 driver id; cite one of FD1, FD3/);
  assert.match(messages(header({ Serves: "FD9" })), /cites no A0 driver id \(FD9 is not in A0\)/);
  assert.equal(messages(header({ Serves: "FD9 and FD1" })), "");
});
test("an Evidence link that does not resolve fails; backticked paths, outside links and anchors are not read", () => {
  assert.match(messages(header(), new Set()), /the Evidence link \.\.\/models\/x\/X\.tla \(line \d+\) does not resolve from docs\/master\/B9-x\//);
  assert.deepEqual(linkTargets("[`m/`](../m/M.tla#a); `not/a/link.ts`; [web](https://x.org/a); [here](#s1); [d](d%20e.json)"), ["../m/M.tla", "d%20e.json"]);
  assert.equal(resolveFrom(FOLDER, "../../../packages/a.json"), "packages/a.json");
  assert.equal(resolveFrom(FOLDER, "d%20e.json"), "docs/master/B9-x/d e.json");
  assert.equal(messages(header({ Evidence: "`models/x/` and ../models/y/Y.tla" }), new Set()), "");
});
test("old section numbers fail once per occurrence, with the line, outside code and fences", () => {
  const text = header({ Sources: "22 s6, s8.2; MASTER_DESIGN_9_X.md" }) + "As master design section 22 said.\n";
  const found = oldReferences(text).map((r) => r.token);
  assert.deepEqual(found, ["s6", "s8.2", "MASTER_DESIGN_9", "master design section 22"]);
  assert.match(messages(text), /line \d+ cites "s8\.2", a section number of the master design before the restructure/);
  assert.equal(messages(text).split("\n").length, 4);
});
test("current references, code spans, fences and the view's own step ids are not old section numbers", () => {
  const fine = "B15 section 10, part 2, D4 s-curve, `s6` in code, S7 of another spec.\n```mermaid\n  s0: waiting\n```\n| s1 | read inputs |\n|---|---|\n| s2 | retry s1 |\n";
  assert.deepEqual(oldReferences(fine), []);
});
test("the repository: the gate runs over every view, and each finding is a view-header finding on a view id", async () => {
  const r = await runMain(checkViewHeader());
  assert.ok(r);
  assert.ok(r.views > 40);
  assert.ok(r.drivers.includes("FD1"));
  for (const f of r.findings) {
    assert.equal(f.gate, GATE);
    assert.match(f.subject, /^[A-D]\d+(\.\d+)?$/);
  }
});
