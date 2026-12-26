// Runs check-references over a practice business: every reference it reads, right and wrong. The records are practice text.
//   node packages/naive/src/checks/check-references-test.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { idsAt, READ } from "./check-references.ts";

const made: string[] = [];
after(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });
/** What the check says of a business holding these files. */
const says = (files: Readonly<Record<string, unknown>>): { readonly status: number | null; readonly out: string } => {
  const dir = mkdtempSync(join(tmpdir(), "check-references-"));
  made.push(dir);
  for (const [f, v] of Object.entries({ "venture.json": { id: "practice", name: "Practice" }, ...files })) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), JSON.stringify(v)); }
  const r = spawnSync(process.execPath, [join(import.meta.dirname, "check-references.ts"), dir], { encoding: "utf8" });
  return { status: r.status, out: r.stdout + r.stderr };
};
const OFFER = { "service-delivery/offers/review.json": { id: "review" } };
const RUN = "service-delivery/service-runs/monday.json";

test("a reference to a record that is there passes, and is counted", () => {
  const r = says({ ...OFFER, [RUN]: { id: "monday", offer: "review" } });
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /^1 references read/);
});
test("a reference to a record that is not there fails, and names the file, the field and the id", () => {
  const r = says({ ...OFFER, [RUN]: { id: "monday", offer: "gone", shortfall: { service_level: "lost" } } });
  assert.equal(r.status, 1);
  assert.match(r.out, /monday\.json: offer names the service-offer gone/);
  assert.match(r.out, /monday\.json: shortfall\.service_level names the service-level lost/);
});
test("a person is found in the list of people, a role in the library, a decision by its id", () => {
  const solution = (person: string, role: string, decision: string) => ({ "people/people.json": { people: [{ id: "practice-person" }] }, "decisions/smaller.decision.json": { id: "smaller" },
    "business/service-solutions/one.json": { id: "one", steps: [{ person, role }], shortfalls: [{ decision }] } });
  const good = says(solution("practice-person", "auditor", "smaller"));
  assert.equal(good.status, 0, good.out);
  const bad = says(solution("nobody", "no-such-role", "larger"));
  assert.equal(bad.status, 1);
  for (const id of ["people nobody", "role no-such-role", "decision-record larger"]) assert.ok(bad.out.includes(id), bad.out);
});
test("ids are read through lists and objects, and a list of ids is read item by item", () => {
  assert.deepEqual(idsAt({ a: [{ b: "x" }, {}, { b: "y" }] }, "a[].b"), ["x", "y"]);
  assert.deepEqual(idsAt({ a: { b: ["x", "y"] } }, "a.b[]"), ["x", "y"]);
  assert.deepEqual(idsAt({ a: "x" }, "a.b"), []);
});
test("a field with no reader is not claimed as read", () => assert.ok([...READ.values()].flat().length > 0 && !READ.has("goal")));
test("a folder that is not there cannot be checked", () => assert.equal(spawnSync(process.execPath, [join(import.meta.dirname, "check-references.ts"), "/no/such/folder"]).status, 2));
