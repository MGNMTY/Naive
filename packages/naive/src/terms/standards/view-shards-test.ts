// Acceptance test for standards-view-shards: which views cite a standard is kept one file per view, not in a
// used_by.views array inside each standard record. Before this, 43 of the 47 open view-spec pull requests added their
// view to used_by.views in iso-iec-ieee-15288.json (38 in iso-iec-ieee-42010.json, 34 in tla-plus.json), so landing them
// was serial, the same collision #1135 removed from the six docs baselines.
//
//   node packages/naive/src/terms/standards/view-shards-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { readSchema } from "../../records/index.ts";

const root = new URL("../../../../../", import.meta.url).pathname;
const STANDARDS = "packages/naive/src/terms/standards";
const VIEWS = `${STANDARDS}/views`;
const shardName = (view: string) => view.replace(/[^A-Za-z0-9._-]/g, (c) => "~" + c.charCodeAt(0).toString(16).padStart(2, "0")) + ".json";

const records = () => readdirSync(join(root, STANDARDS)).filter((f) => f.endsWith(".json"));

test("no standard record holds a used_by.views array", () => {
  const held = records().filter((f) => {
    const r = JSON.parse(readFileSync(join(root, STANDARDS, f), "utf8")) as { used_by?: { views?: unknown } };
    return r.used_by !== undefined && "views" in r.used_by;
  });
  assert.deepEqual(held, [], `these records still hold used_by.views: ${held.join(", ")}`);
});

test("the views that cite standards are one shard per view", () => {
  assert.ok(existsSync(join(root, VIEWS)) && statSync(join(root, VIEWS)).isDirectory(), `${VIEWS}/ is not a directory`);
  const shards = readdirSync(join(root, VIEWS)).filter((f) => f.endsWith(".json"));
  assert.ok(shards.length > 0, `${VIEWS}/ holds no shard`);
  for (const f of shards) {
    const body = JSON.parse(readFileSync(join(root, VIEWS, f), "utf8")) as { view?: unknown; standards?: unknown };
    assert.equal(typeof body.view, "string", `${f} names no view`);
    assert.equal(f, shardName(body.view as string), `${f} is not the shard of view ${String(body.view)}`);
    assert.ok(Array.isArray(body.standards) && body.standards.length > 0, `${f} lists no standard`);
  }
});

test("the shards hold every view link the records held: B1 cites iso-iec-ieee-15288 in its own shard", () => {
  const b1 = join(root, VIEWS, "B1-levels-0-to-6.json");
  assert.ok(existsSync(b1), "views/B1-levels-0-to-6.json is missing");
  const body = JSON.parse(readFileSync(b1, "utf8")) as { standards: string[] };
  assert.ok(body.standards.includes("iso-iec-ieee-15288"), "B1's shard does not list iso-iec-ieee-15288");
});

test("the standard schema refuses used_by.views, so the monolithic array cannot come back", () => {
  const schema = readSchema("standard") as {
    properties: { used_by: { properties: Record<string, unknown> } };
  };
  assert.ok(!("views" in schema.properties.used_by.properties), "standard.schema.json still allows used_by.views");
});
