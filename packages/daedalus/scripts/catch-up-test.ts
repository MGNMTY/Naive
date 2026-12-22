// The overlap list of the catch-up gate (EE-485, docs/master/D11-build-readiness/gates-before-work.md part 1): a
// pull request's topic is the set of views its build records realize and whose folders it changes, two pieces of
// open work overlap when their topics share a view or one changes a kind contract a view of the other uses, and
// sharing only files is not an overlap. Every input is in memory; nothing here reads GitHub.
import { test } from "node:test";
import assert from "node:assert/strict";
import { linesOf, overlaps, topicOf, type OpenWork } from "./catch-up.ts";
import type { Edge } from "../src/checks/check-view-interfaces.ts";

const record = (id: string, realizes: readonly string[]) => ({ path: `docs/master/builds/${id}.json`, realizes });
const work = (pr: number, files: readonly string[], records: readonly { path: string; realizes: readonly string[] }[] = []): OpenWork =>
  ({ ref: { pr }, topic: topicOf(files, records), files });
const names = (r: ReturnType<typeof overlaps>) => r.overlaps.map((o) => ("pr" in o.other.ref ? `#${o.other.ref.pr}` : o.other.ref.branch));

test("topic: the views the build records it changes realize, and the views whose folders it changes", () => {
  const files = ["docs/master/builds/b15-run.json", "docs/master/B2-the-element-contract-icom/README.md", "packages/naive/src/x.ts"];
  assert.deepEqual([...topicOf(files, [record("b15-run", ["B15", "C2.1"])])].sort(), ["B15", "B2", "C2.1"]);
});

test("topic: a dotted view folder is its dotted id, and a Daedalus view folder is daedalus/<name>", () => {
  assert.deepEqual([...topicOf(["docs/master/C2-1-strategy-apqc-1-0/notes.md"], [])], ["C2.1"]);
  assert.deepEqual([...topicOf(["docs/master/daedalus/interfaces/README.md"], [])], ["daedalus/interfaces"]);
  assert.deepEqual([...topicOf(["docs/master/kernel/timeline/README.md"], [])], ["kernel/timeline"]);
});

test("topic: build record folders, model folders, five-step entries and code are no view", () => {
  const files = ["docs/master/builds/x.json", "docs/master/daedalus/builds/y.json", "docs/master/daedalus/models/claim/Claim.tla",
    "docs/master/five-step/a.json", "docs/master/README.md", "test.ts"];
  assert.deepEqual([...topicOf(files, [])], []);
});

test("topic: a build record the change does not touch adds nothing", () => {
  assert.deepEqual([...topicOf(["test.ts"], [record("other", ["B8"])])], []);
});

test("CU-1: two open pull requests that realize the same view each list the other, with the view shared", () => {
  const a = work(1, ["docs/master/builds/a.json"], [record("a", ["B15"])]);
  const b = work(2, ["docs/master/builds/b.json", "packages/naive/src/b.ts"], [record("b", ["B15", "B6"])]);
  const fromA = overlaps(a.topic, [b], []);
  const fromB = overlaps(b.topic, [a], []);
  assert.deepEqual(names(fromA), ["#2"]);
  assert.deepEqual(names(fromB), ["#1"]);
  assert.deepEqual(fromA.overlaps[0]!.views, ["B15"]);
  assert.deepEqual(fromB.overlaps[0]!.views, ["B15"]);
});

test("CU-1: one that realizes a view overlaps one that changes that view's folder", () => {
  const a = work(1, ["docs/master/builds/a.json"], [record("a", ["B2"])]);
  const b = work(2, ["docs/master/B2-the-element-contract-icom/README.md"]);
  assert.deepEqual(names(overlaps(a.topic, [b], [])), ["#2"]);
  assert.deepEqual(names(overlaps(b.topic, [a], [])), ["#1"]);
});

test("CU-1: an open branch with no pull request overlaps the same way, named by its branch", () => {
  const branch: OpenWork = { ref: { branch: "claude/x" }, topic: topicOf(["docs/master/B15-programs/README.md"], []), files: ["docs/master/B15-programs/README.md"] };
  assert.deepEqual(names(overlaps(new Set(["B15"]), [branch], [])), ["claude/x"]);
});

test("CU-2: two pull requests that share only files and no view are not in each other's list", () => {
  const shared = ["test.ts", "packages/naive/src/terms/bypass-guard-test.ts", "packages/naive/src/records/data-model.json"];
  const a = work(1, [...shared, "docs/master/builds/a.json"], [record("a", ["B15"])]);
  const b = work(2, [...shared, "docs/master/builds/b.json"], [record("b", ["B8"])]);
  assert.deepEqual(names(overlaps(a.topic, [b], [])), []);
  assert.deepEqual(names(overlaps(b.topic, [a], [])), []);
});

test("CU-2: work with an empty topic overlaps nothing, even on the same files", () => {
  const a = work(1, ["test.ts"]);
  const b = work(2, ["test.ts"]);
  assert.deepEqual(names(overlaps(a.topic, [b], [])), []);
});

test("uses edge: one that changes a kind contract a view of mine uses overlaps, with the member named", () => {
  const edges: Edge[] = [{ from: "B6", to: "B8", member: "B8:request.kind" }];
  const b = work(2, ["docs/master/B8-inputs-import-fail-request/kinds/request.json"]);
  const r = overlaps(new Set(["B6"]), [b], edges);
  assert.deepEqual(names(r), ["#2"]);
  assert.deepEqual(r.overlaps[0]!.views, []);
  assert.deepEqual(r.overlaps[0]!.members, ["B8:request.kind"]);
});

test("uses edge: a contract no view of mine uses, or a use by a view outside my topic, is no overlap", () => {
  const edges: Edge[] = [{ from: "B6", to: "B8", member: "B8:request.kind" }, { from: "B9", to: "B8", member: "B8:import" }];
  const b = work(2, ["docs/master/B8-inputs-import-fail-request/kinds/import.json"]);
  assert.deepEqual(names(overlaps(new Set(["B6"]), [b], edges)), []);
});

test("uses edge: a used request (<view>#<id>) is not a kind contract and adds no overlap here", () => {
  const edges: Edge[] = [{ from: "B6", to: "B9", member: "B9#R1" }];
  const b = work(2, ["docs/master/B9-documents-and-snapshots/kinds/R1.json"]);
  assert.deepEqual(names(overlaps(new Set(["B6"]), [b], edges)), []);
});

test("unread work is always listed, with its reason, whatever its topic", () => {
  const b: OpenWork = { ref: { pr: 7 }, topic: new Set(), files: [], unread: "its build record a.json is not JSON" };
  const r = overlaps(new Set(["B15"]), [b], []);
  assert.deepEqual(names(r), ["#7"]);
  assert.match(linesOf(r).join("\n"), /#7.*not JSON/);
});

test("CU-7: the list for a set of views equals the list for a pull request with that topic", () => {
  const others = [
    work(2, ["docs/master/builds/b.json"], [record("b", ["B15"])]),
    work(3, ["docs/master/B2-the-element-contract-icom/README.md"]),
    work(4, ["docs/master/B8-inputs-import-fail-request/kinds/request.json"]),
    work(5, ["test.ts"]),
  ];
  const edges: Edge[] = [{ from: "B15", to: "B8", member: "B8:request" }];
  const mine = work(1, ["docs/master/builds/a.json", "test.ts"], [record("a", ["B15", "B2"])]);
  const fromPr = overlaps(mine.topic, others, edges);
  const fromViews = overlaps(new Set(["B2", "B15"]), others, edges);
  assert.deepEqual(fromViews, fromPr);
  assert.deepEqual(names(fromViews), ["#2", "#3", "#4"]);
  assert.deepEqual(linesOf(fromViews), linesOf(fromPr));
});

test("lines: the topic, each overlap with author, date and what is shared, and the count of open work per view", () => {
  const others: OpenWork[] = [
    { ref: { pr: 2 }, topic: new Set(["B15", "B6"]), files: [], author: "someone", opened: "2026-12-20T10:00:00Z" },
    { ref: { branch: "claude/y" }, topic: new Set(["B15"]), files: [] },
  ];
  const text = linesOf(overlaps(new Set(["B15", "B2"]), others, [])).join("\n");
  assert.match(text, /B15, B2/);
  assert.match(text, /#2 by someone, opened 2026-12-20.*B15/);
  assert.doesNotMatch(text, /#2.*B6/);
  assert.match(text, /claude\/y.*B15/);
  assert.match(text, /B15\D+2/);
  assert.match(text, /B2\D+0/);
});

test("lines: an empty topic owes nothing, and a topic with no overlap says none", () => {
  assert.match(linesOf(overlaps(new Set(), [], [])).join("\n"), /nothing owed/);
  assert.match(linesOf(overlaps(new Set(["B15"]), [], [])).join("\n"), /no open work overlaps/i);
});
