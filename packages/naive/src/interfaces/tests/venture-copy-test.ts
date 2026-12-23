#!/usr/bin/env node
// A copy of a business folder beside the real one: a write lands in the folder the command ran in or the caller named,
// and a name that could mean either writes nothing. The copy sorts first and holds the same id, as a backup does.
//
//   node --test packages/naive/src/interfaces/tests/venture-copy-test.ts

import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { call } from "../../router/router.ts";

const ROOT = realpathSync(mkdtempSync(join(tmpdir(), "venture-copy-")));
const CLI = fileURLToPath(new URL("../cli/naive.ts", import.meta.url));
const record = { id: "first-aid", person: "rosa", title: "First aid", verb: "attended", completed_on: "2026-12-01" };
const at = (folder: string): string => join(ROOT, folder, "people/training-records/first-aid.json");
after(() => rmSync(ROOT, { recursive: true, force: true }));
beforeEach(() => {
  rmSync(ROOT, { recursive: true, force: true });
  mkdirSync(join(ROOT, "bakery"), { recursive: true });
  writeFileSync(join(ROOT, "bakery/venture.json"), JSON.stringify({ id: "bakery", name: "Bakery", phase: "discovery", parent: null, owner: "rosa", status: "active", layers: ["purpose"] }));
  cpSync(join(ROOT, "bakery"), join(ROOT, "backup"), { recursive: true });
  writeFileSync(join(ROOT, "in.json"), JSON.stringify(record));
});
/** The write the command line makes when it runs inside a folder. */
const inside = (folder: string): string => {
  const p = spawnSync(process.execPath, [CLI, "people/training-records/first-aid", "write", "--as", "person", "--input", join(ROOT, "in.json")], { cwd: join(ROOT, folder), encoding: "utf8" });
  return `${p.stdout}${p.stderr}`;
};
const named = (venture: string) => call({ venture, workspace: ROOT, route: "people/training-records/first-aid", action: "write", actor: "person", input: record });

test("a write made inside the business lands there and not in the copy", () => {
  const said = inside("bakery");
  assert.ok(existsSync(at("bakery")), said); assert.ok(!existsSync(at("backup")), said);
});

test("a write made inside the copy lands in the copy", () => {
  const said = inside("backup");
  assert.ok(existsSync(at("backup")), said); assert.ok(!existsSync(at("bakery")), said);
});

test("a name that two folders answer to writes nothing and says which folders they are", async () => {
  renameSync(join(ROOT, "bakery"), join(ROOT, "shop"));
  const got = await named("bakery");
  assert.equal(got.ok, false); assert.match(String(got.error), /bakery names 2 business folders: .*backup and .*shop/);
  assert.ok(!existsSync(at("shop")) && !existsSync(at("backup")));
  assert.ok(inside("shop") && existsSync(at("shop")));
});

test("a folder named as another business's id is not guessed at", async () => {
  writeFileSync(join(ROOT, "backup/venture.json"), JSON.stringify({ id: "bakery", name: "A", phase: "discovery", parent: null, owner: "rosa", status: "active", layers: ["purpose"] }));
  writeFileSync(join(ROOT, "bakery/venture.json"), JSON.stringify({ id: "backup", name: "B", phase: "discovery", parent: null, owner: "rosa", status: "active", layers: ["purpose"] }));
  assert.equal((await named("bakery")).ok, false);
  assert.ok(!existsSync(at("bakery")) && !existsSync(at("backup")));
});
