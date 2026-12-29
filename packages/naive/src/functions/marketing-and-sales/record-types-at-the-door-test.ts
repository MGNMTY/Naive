// The record types a person agreed on 2026-12-26, at the router's door, on a temporary business made with init-venture: the
// test record of each specification is taken in and read back as written, one that lacks a field it must have is refused
// and nothing is stored.
//
//   node packages/naive/src/functions/marketing-and-sales/record-types-at-the-door-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";
import { TYPES_TO_COME } from "./record-types-to-come/index.ts";

type Answer = { ok: boolean; error?: string };
const workspace = mkdtempSync(join(tmpdir(), "types-at-the-door-"));
after(() => { rmSync(workspace, { recursive: true, force: true }); });
const made = spawnSync(process.execPath, ["packages/naive/src/engine/init-venture.ts", join(workspace, "test-business"), "test-business"], { encoding: "utf8" });
assert.equal(made.status, 0, made.stderr);

const write = (route: string, input: unknown) => call({ venture: "test-business", workspace, route, action: "write", actor: "person", input }) as Promise<Answer>;
const stored = (route: string): string => join(workspace, "test-business", `${route}.json`);

for (const t of TYPES_TO_COME) {
  const { id, folder, lifecycle } = t.entry, must = t.entry.required?.[0], [example] = t.examples;
  assert.ok(example && must, `${id} has no test record, or no field it must have`);
  const record = lifecycle ? { ...example, status: "proposed" } : example;
  void test(`${id}: a real one is written and read back`, async () => {
    const route = `${folder}/${String(example["id"])}`, r = await write(route, record);
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.deepEqual(JSON.parse(readFileSync(stored(route), "utf8")), record);
  });
  void test(`${id}: one without ${must} is refused, and nothing is stored`, async () => {
    const route = `${folder}/test-broken`, r = await write(route, { ...record, id: "test-broken", [must]: undefined });
    assert.equal(r.ok, false, JSON.stringify(r));
    assert.match(r.error ?? "", new RegExp(`'${must}' is a required property`));
    assert.ok(!existsSync(stored(route)));
  });
}
