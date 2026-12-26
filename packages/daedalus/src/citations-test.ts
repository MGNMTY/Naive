// Breaks each rule of the citation check (EE-394) on an in-memory tree.
//
//   node packages/daedalus/src/citations-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { MemoryFs } from "../../kernel/src/ports/fs.ts";
import { checkCitations, detect, findings, lowered, viewOf, type Baseline } from "./citations.ts";

const STD = "packages/naive/src/terms/standards";
const REFS = "packages/naive/src/records/layers/knowledge/references/references.json";

const standard = (id: string) => JSON.stringify({ id, name: id, used_by: { nouns: [], record_types: [] } });
/** The view shards naming a standard, one file per view under packages/naive/src/terms/standards/views/. */
const viewShards = (id: string, views: string[]) =>
  Object.fromEntries(views.map((v) => [`${STD}/views/${shardName(v)}`, JSON.stringify({ view: v, standards: [id] })]));
const references = (refs: { id: string; views: string[] }[]) =>
  JSON.stringify({ layer: "knowledge", references: refs.map((r) => ({ id: r.id, informs: r.views.map((v) => `view:${v}`) })) });
const empty: Baseline = { unlinked: {} };

const tree = (files: Record<string, string>, baseline: Baseline = empty) =>
  ({ [`${STD}/arc42.json`]: standard("arc42"), [REFS]: references([]), ...shardBaseline(baseline), ...files });
const shardName = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, (c) => "~" + c.charCodeAt(0).toString(16).padStart(2, "0")) + ".json";
/** The baseline as shards, one per citing file under packages/daedalus/src/citations/. */
const shardBaseline = (baseline: Baseline) => Object.fromEntries(Object.entries(baseline.unlinked).map(([file, unlinked]) => [`packages/daedalus/src/citations/${shardName(file)}`, JSON.stringify({ file, unlinked })]));
const run = (files: Record<string, string>) => Effect.runSync(checkCitations("/r").pipe(Effect.provide(MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [`/r/${k}`, v]))))));

test("a file's view is the nearest folder under docs/master that holds a README.md", () => {
  const readmes = new Set(["docs/master/B6-decisions/README.md", "docs/master/daedalus/README.md", "docs/master/daedalus/interfaces/README.md"]);
  assert.equal(viewOf("docs/master/B6-decisions/README.md", readmes), "B6-decisions");
  assert.equal(viewOf("docs/master/daedalus/interfaces/notes.md", readmes), "daedalus/interfaces");
  assert.equal(viewOf("docs/master/daedalus/other/x.md", readmes), "daedalus");
  assert.equal(viewOf("docs/master/README.md", readmes), null);
});

test("the detector finds author-year citations and standard numbers, and skips text inside a ref link and dates", () => {
  assert.deepEqual(detect("Merges follow Fellegi and Sunter (1969) and ISO 10303 STEP."), ["Fellegi and Sunter (1969)", "ISO 10303"]);
  assert.deepEqual(detect("See [Gallai 1967](ref:gallai-1967-x) for modules."), []);
  assert.deepEqual(detect("Agreed by Torian on 2026-12-17 at 08:28Z."), []);
  assert.deepEqual(detect("Rissanen, 1978, and Kunz and Rittel, 1970."), ["Rissanen, 1978", "Kunz and Rittel, 1970"]);
});

test("C1: a ref link to no record fails", () => {
  const f = run(tree({ "docs/master/A1/README.md": "See [x](ref:no-such-record)." }));
  assert.ok(f.some((x) => x.startsWith("C1 docs/master/A1/README.md")), f.join("\n"));
});

test("C2: a ref link to a record that does not name the view fails; naming it passes", () => {
  const bad = run(tree({ "docs/master/A1/README.md": "[arc42](ref:arc42)" }));
  assert.ok(bad.some((x) => x.startsWith("C2 docs/master/A1/README.md")), bad.join("\n"));
  const good = run(tree({ "docs/master/A1/README.md": "[arc42](ref:arc42)", [`${STD}/arc42.json`]: standard("arc42"), ...viewShards("arc42", ["A1"]) }));
  assert.deepEqual(good, []);
});

test("C3: a record that names a view the view does not link fails, for references too", () => {
  const f = run(tree({ "docs/master/A1/README.md": "Nothing cited here.", [REFS]: references([{ id: "gall-1975", views: ["A1"] }]) }));
  assert.ok(f.some((x) => x.startsWith("C3 gall-1975")), f.join("\n"));
  const ok = run(tree({ "docs/master/A1/README.md": "[Gall](ref:gall-1975)", [REFS]: references([{ id: "gall-1975", views: ["A1"] }]) }));
  assert.deepEqual(ok, []);
});

test("C3: a record that names a view folder with no README.md fails", () => {
  const f = run(tree({ [`${STD}/arc42.json`]: standard("arc42"), ...viewShards("arc42", ["Z9-missing"]) }));
  assert.ok(f.some((x) => x.startsWith("C3 arc42")), f.join("\n"));
});

test("C4: an unlinked citation fails unless the baseline lists it, and a listed one no longer found is stale", () => {
  const files = { "docs/master/A1/README.md": "As Simon (1962) showed." };
  assert.ok(run(tree(files)).some((x) => x.startsWith("C4 docs/master/A1/README.md")));
  assert.deepEqual(run(tree(files, { unlinked: { "docs/master/A1/README.md": ["Simon (1962)"] } })), []);
  const stale = run(tree({ "docs/master/A1/README.md": "Nothing." }, { unlinked: { "docs/master/A1/README.md": ["Simon (1962)"] } }));
  assert.ok(stale.some((x) => x.startsWith("C4 stale")), stale.join("\n"));
});

test("--fix lowers the baseline to what is still found and never adds a citation", () => {
  const listed: Baseline = { unlinked: { "a.md": ["Simon (1962)", "Gall (1975)"], "b.md": ["Toulmin (1958)"] } };
  const found = new Map([["a.md", ["Simon (1962)", "Pearl (1988)"]]]);
  assert.deepEqual(lowered(listed, found), { unlinked: { "a.md": ["Simon (1962)"] } });
});

test("findings is pure: the same inputs give the same findings", () => {
  const input = { docs: [{ path: "docs/master/A1/README.md", text: "Simon (1962)" }], readmes: new Set(["docs/master/A1/README.md"]), records: new Map<string, readonly string[]>(), baseline: empty };
  assert.deepEqual(findings(input), findings(input));
});
