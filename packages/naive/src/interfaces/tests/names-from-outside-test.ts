// A name someone outside sends reaches nothing it was not meant to (EE-732, EE-795): a business is only looked for inside
// the workspace, and a word every object carries is no verb of the API. The scan of our own code marked both places.
//   node packages/naive/src/interfaces/tests/names-from-outside-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const top = mkdtempSync(join(tmpdir(), "names-from-outside-test-"));
test.after(() => { rmSync(top, { recursive: true, force: true }); });
const workspace = join(top, "workspace");
const business = (dir: string, id: string): void => {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id, name: `TEST ${id}`, phase: "discovery" }));
};
business(top, "test-above"); business(join(workspace, "test-inside"), "test-inside");
process.env["MENTURA_WORKSPACE"] = workspace;
const { ventureDir, venturesNamed } = await import("../../records/routes/routes.ts");
const { route } = await import("../api/server.ts");

test("a business is looked for inside the workspace only, though the folder above holds one too", () => {
  assert.equal(ventureDir("test-inside", workspace), join(workspace, "test-inside"));
  for (const id of ["..", "../", "x/../..", "test-inside/../.."]) assert.equal(ventureDir(id, workspace), null, id);
  assert.deepEqual(venturesNamed("..", workspace), []);
});

test("the workspace itself may still be the business", () => {
  assert.deepEqual(venturesNamed(".", join(workspace, "test-inside")), [join(workspace, "test-inside")]);
});

test("a word every object carries is no verb: the API answers as for any word it does not know", async () => {
  const [unknown] = await route("GET", "/ventures/test-inside/system/overview/nosuchword");
  assert.notEqual(unknown, 405);
  for (const word of ["constructor", "toString", "hasOwnProperty"]) {
    const [code] = await route("GET", `/ventures/test-inside/system/overview/${word}`);
    assert.equal(code, unknown, word);
  }
});
