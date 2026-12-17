// Breaks each rule of the standards coverage check (EE-403) on an in-memory tree.
//
//   node packages/daedalus/src/standard/coverage-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { MemoryFs } from "../../../naive/src/core/effect/fs.ts";
import { checkCoverage, findings, lowered, parentOf, type Baseline, type Index } from "./coverage.ts";

const STD = "packages/naive/src/terms/standards";
const DIR = "packages/daedalus/src/standard/coverage";
const LIST = "packages/daedalus/src/standard/coverage.json";
const UNPROVEN = "Coverage unproven: source text not held.";

const el = (id: string, extra: Record<string, unknown> = {}) => ({
  id, level: id.split("/")[1]!.split(".").length <= 2 ? "group" : "process", title: id, definition: "Our own sentence.",
  home: { kind: "view", ref: "A1" }, sources: ["a", "b"], agreement: "confirmed", text: "not-held", ...extra,
});
const index = (elements: unknown[], extra: Record<string, unknown> = {}) => JSON.stringify({ standard: "iso-x", edition: "2023", elements, ...extra });
const tree = (files: Record<string, string>, baseline: Baseline = { unhomed: [] }) => ({
  [`${STD}/iso-x.json`]: JSON.stringify({ id: "iso-x", note: UNPROVEN }),
  "docs/master/A1/README.md": "# A1",
  [LIST]: JSON.stringify(baseline),
  ...files,
});
const run = (files: Record<string, string>, complete = false) =>
  Effect.runSync(checkCoverage("/r", { complete }).pipe(Effect.provide(MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [`/r/${k}`, v]))))));
const good = [el("iso-x:2023/6"), el("iso-x:2023/6.1"), el("iso-x:2023/6.1.1")];

test("a parent is the id less its last number; a top clause has none", () => {
  assert.equal(parentOf("iso15288:2023/6.2.1"), "iso15288:2023/6.2");
  assert.equal(parentOf("iso15288:2023/6.2.1.N1"), "iso15288:2023/6.2.1");
  assert.equal(parentOf("iso15288:2023/6"), null);
});

test("a whole, homed index passes", () => {
  assert.deepEqual(run(tree({ [`${DIR}/iso-x.json`]: index(good) })), []);
});

test("K1: a doubled id, or an element whose parent is missing, fails", () => {
  const twice = run(tree({ [`${DIR}/iso-x.json`]: index([...good, el("iso-x:2023/6.1.1")]) }));
  assert.ok(twice.some((x) => x.startsWith("K1 iso-x:2023/6.1.1")), twice.join("\n"));
  const orphan = run(tree({ [`${DIR}/iso-x.json`]: index([el("iso-x:2023/6"), el("iso-x:2023/6.2.1")]) }));
  assert.ok(orphan.some((x) => x.startsWith("K1 iso-x:2023/6.2.1")), orphan.join("\n"));
});

test("K2: an element with no home fails unless listed; a listed one now homed is stale; --complete ignores the list", () => {
  const files = { [`${DIR}/iso-x.json`]: index([...good.slice(0, 2), el("iso-x:2023/6.1.1", { home: null })]) };
  assert.ok(run(tree(files)).some((x) => x.startsWith("K2 iso-x:2023/6.1.1")));
  assert.deepEqual(run(tree(files, { unhomed: ["iso-x:2023/6.1.1"] })), []);
  assert.ok(run(tree(files, { unhomed: ["iso-x:2023/6.1.1"] }), true).some((x) => x.startsWith("K2 iso-x:2023/6.1.1")));
  const stale = run(tree({ [`${DIR}/iso-x.json`]: index(good) }, { unhomed: ["iso-x:2023/6.1.1"] }));
  assert.ok(stale.some((x) => x.startsWith("K2 stale")), stale.join("\n"));
});

test("K2: a not-applicable home needs a reason from the fixed classes", () => {
  const ok = el("iso-x:2023/6.1.1", { home: { kind: "not-applicable", reason: "out-of-scope" } });
  assert.deepEqual(run(tree({ [`${DIR}/iso-x.json`]: index([...good.slice(0, 2), ok]) })), []);
  const bad = el("iso-x:2023/6.1.1", { home: { kind: "not-applicable", reason: "too hard" } });
  assert.ok(run(tree({ [`${DIR}/iso-x.json`]: index([...good.slice(0, 2), bad]) })).some((x) => x.startsWith("K2 iso-x:2023/6.1.1")));
});

test("K3: a home that names no view folder fails", () => {
  const f = run(tree({ [`${DIR}/iso-x.json`]: index([...good.slice(0, 2), el("iso-x:2023/6.1.1", { home: { kind: "view", ref: "Z9" } })]) }));
  assert.ok(f.some((x) => x.startsWith("K3 iso-x:2023/6.1.1")), f.join("\n"));
});

test("K3: an index whose standard has no catalog record fails", () => {
  const f = run(tree({ [`${DIR}/iso-y.json`]: index(good, { standard: "iso-y" }) }));
  assert.ok(f.some((x) => x.startsWith("K3 iso-y")), f.join("\n"));
});

test("K4: the record may drop coverage unproven only when every element is checked and a person signed off", () => {
  const proven = JSON.stringify({ id: "iso-x", note: "Read in full." });
  const unread = run(tree({ [`${STD}/iso-x.json`]: proven, [`${DIR}/iso-x.json`]: index(good) }));
  assert.ok(unread.some((x) => x.startsWith("K4 iso-x")), unread.join("\n"));
  const checked = good.map((e) => ({ ...e, text: "checked 2027-01-05" }));
  const unsigned = run(tree({ [`${STD}/iso-x.json`]: proven, [`${DIR}/iso-x.json`]: index(checked) }));
  assert.ok(unsigned.some((x) => x.startsWith("K4 iso-x")), unsigned.join("\n"));
  const signed = { signed_off: { by: "cmsg_x", at: "2027-01-05" } };
  assert.deepEqual(run(tree({ [`${STD}/iso-x.json`]: proven, [`${DIR}/iso-x.json`]: index(checked, signed) })), []);
});

test("--fix lowers the list to the elements still unhomed and never adds one", () => {
  const idx: Index = { standard: "iso-x", edition: "2023", elements: [el("iso-x:2023/6", { home: null }), el("iso-x:2023/6.1")] as Index["elements"] };
  assert.deepEqual(lowered({ unhomed: ["iso-x:2023/6", "iso-x:2023/6.1", "iso-x:2023/9"] }, [idx]), { unhomed: ["iso-x:2023/6"] });
});

test("findings is pure", () => {
  const input = { indexes: [] as Index[], records: new Map<string, string>(), views: new Set<string>(), baseline: { unhomed: [] }, complete: false };
  assert.deepEqual(findings(input), findings(input));
});
