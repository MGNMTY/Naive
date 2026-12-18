// Build records live in two folders (D11, EE-361): the acceptance test of build record zones-split-builds. It holds
// the rule itself, not a list of what moved: an id names one build wherever its file sits, a record whose `realizes`
// names only the build method's views belongs in docs/master/daedalus/builds/, and every other record stays in
// docs/master/builds/. The last two tests read this repository, so a record filed in the wrong folder fails here.
//
//   node packages/daedalus/src/builds-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { BUILDS, BUILD_DIRS, DAEDALUS_BUILDS, addedBuilds, buildErrors, buildIdOf, folderFor, type Placed } from "./builds.ts";

const root = new URL("../../..", import.meta.url).pathname;

/** Every build record of this repository, with the folder it sits in and the views it realizes. */
const placed = (): Placed[] => BUILD_DIRS.flatMap((dir) => readdirSync(join(root, dir))
  .filter((n) => n.endsWith(".json")).sort()
  .map((n) => ({
    id: n.slice(0, -".json".length),
    dir,
    realizes: (JSON.parse(readFileSync(join(root, dir, n), "utf8")) as { realizes?: string[] }).realizes ?? [],
  })));

test("both folders hold build records, the product's first", () => {
  assert.deepEqual([...BUILD_DIRS], ["docs/master/builds", "docs/master/daedalus/builds"]);
});

test("a build id comes from the record's name in either folder", () => {
  assert.equal(buildIdOf(`${BUILDS}/root-allowlist.json`), "root-allowlist");
  assert.equal(buildIdOf(`${DAEDALUS_BUILDS}/d11-gates-4-6.json`), "d11-gates-4-6");
  assert.equal(buildIdOf("docs/master/five-step/2026-12-17-zones.json"), undefined);
  assert.equal(buildIdOf(`${BUILDS}/README.md`), undefined);
  assert.equal(buildIdOf(`${DAEDALUS_BUILDS}/nested/x.json`), undefined);
});

test("a record that realizes only the build method's views belongs beside the Daedalus design", () => {
  assert.equal(folderFor(["D11"]), DAEDALUS_BUILDS);
  assert.equal(folderFor(["D12"]), DAEDALUS_BUILDS);
  assert.equal(folderFor(["D14", "D11", "D12"]), DAEDALUS_BUILDS);
  assert.equal(folderFor(["D14", "C2.8"]), BUILDS, "the IT view is the product's, so the record is the product's");
  assert.equal(folderFor(["B15"]), BUILDS);
  assert.equal(folderFor([]), BUILDS, "a record that names no view is the product's");
});

test("an id in both folders is refused, because an id names one build", () => {
  const both: Placed[] = [
    { id: "two-homes", dir: BUILDS, realizes: ["B15"] },
    { id: "two-homes", dir: DAEDALUS_BUILDS, realizes: ["D11"] },
  ];
  const found = buildErrors(both);
  assert.equal(found.filter((e) => e.includes("two-homes") && e.includes("one folder")).length, 1, found.join("\n"));
});

test("a record in the other folder than its realizes names is refused", () => {
  assert.deepEqual(buildErrors([{ id: "stray", dir: BUILDS, realizes: ["D11"] }]), [
    `${BUILDS}/stray.json: realizes D11, so it belongs in ${DAEDALUS_BUILDS}/`,
  ]);
  assert.deepEqual(buildErrors([{ id: "stray", dir: DAEDALUS_BUILDS, realizes: ["B15"] }]), [
    `${DAEDALUS_BUILDS}/stray.json: realizes B15, so it belongs in ${BUILDS}/`,
  ]);
  assert.deepEqual(buildErrors([{ id: "fine", dir: BUILDS, realizes: ["D14", "C2.8"] }]), []);
});

test("a record moved from one build folder to the other is not a build the change adds", () => {
  assert.deepEqual(addedBuilds(["moved"], [`${DAEDALUS_BUILDS}/moved.json`]), []);
  assert.deepEqual(addedBuilds(["moved"], [`${DAEDALUS_BUILDS}/moved.json`, `${DAEDALUS_BUILDS}/fresh.json`]), ["fresh"]);
  assert.deepEqual(addedBuilds([], [`${BUILDS}/fresh.json`, "docs/master/roadmap/items/bm-8-migration.json"]), ["fresh"]);
});

test("every build record of this repository is in the folder its realizes names, and no id is in both", () => {
  assert.deepEqual(buildErrors(placed()), []);
});

test("the build method's folder holds the build method's records, and the product keeps its own", () => {
  const mine = placed();
  const inDaedalus = mine.filter((p) => p.dir === DAEDALUS_BUILDS).map((p) => p.id);
  assert.ok(inDaedalus.includes("d11-gates-4-6"), "the build spec gates are the build method's");
  assert.ok(inDaedalus.includes("roadmap-state"), "the roadmap's derived state is the build method's");
  assert.ok(inDaedalus.length >= 60, `only ${inDaedalus.length} records moved`);
  const product = mine.filter((p) => p.dir === BUILDS).map((p) => p.id);
  assert.ok(product.includes("box"), "a product build stays in the product's folder");
  assert.ok(product.includes("root-allowlist"), "a record that realizes a product view too stays");
});
