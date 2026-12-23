// Breaks check-record-references on businesses made here: a reference to a record that is there passes, one that names
// nothing fails with its place, and each way the data model keeps ids is read (a file per record, one file of many, a folder).
//
//   node packages/naive/src/checks/check-record-references-test.ts

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { hasIds, valuesAt } from "../records/record-references.ts";

const CHECK = new URL("./check-record-references.ts", import.meta.url).pathname;
let failed = 0;
const t = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };
const tmp = mkdtempSync(join(tmpdir(), "check-record-references-test-"));
let n = 0;
const business = (files: Record<string, unknown>) => {
  const dir = join(tmp, `b-${++n}`);
  for (const [rel, value] of Object.entries({ "venture.json": { id: "t", name: "T", phase: "validation" }, ...files })) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), typeof value === "string" ? value : JSON.stringify(value));
  }
  const r = spawnSync(process.execPath, [CHECK, dir], { encoding: "utf8" });
  return { status: r.status, out: r.stdout + r.stderr };
};
const metric = { "capabilities/metrics/lead-time.json": { id: "lead-time" } };
const reading = (of: string) => ({ "capabilities/metric-readings/r-1.json": { id: "r-1", metric: of } });
const unit = (person: string) => ({ "people/people.json": { people: [{ id: "ada", name: "Ada" }] }, "people/org-units/ops.json": { id: "ops", posts: [{ person: "ada" }, { person }] } });
const synthesis = (source: string) => ({ "raw/sources/call-1/source.json": { id: "call-1" }, "validation/research-syntheses/calls.json": { id: "calls", sources: [source] } });

try {
  t("a business with no records passes", business({}).status === 0);
  t("a reference to a record that is there passes", business({ ...metric, ...reading("lead-time") }).status === 0);
  const gone = business({ ...metric, ...reading("cycle-time") });
  t("a reference that names nothing fails, saying where", gone.status === 1 && /r-1\.json: metric names cycle-time, and the business holds no metric by that id/.test(gone.out), gone);
  t("a person is found inside the one file that holds everyone", business(unit("ada")).status === 0);
  const stranger = business(unit("bob"));
  t("a second item of a list is followed too", stranger.status === 1 && /posts\[1\]\.person names bob/.test(stranger.out), stranger);
  t("a record kept in a folder of its own is found", business(synthesis("call-1")).status === 0);
  t("a record kept in a folder of its own that is not there fails", business(synthesis("call-2")).status === 1);
  const post = (role: string) => business({ "people/org-units/ops.json": { id: "ops", posts: [{ role }] } });
  t("a role is found in the role library", post("accountant").status === 0);
  const noRole = post("no-such-role");
  t("a role that neither the library nor the business holds fails", noRole.status === 1 && /posts\[0\]\.role names no-such-role/.test(noRole.out), noRole);
  const unread = business({ "capabilities/metrics/lead-time.json": "{" });
  t("a record that cannot be read is never a pass", unread.status !== 0, unread);
  t("a missing field and a null hold no reference", valuesAt({ a: null }, "a").length === 0 && valuesAt({}, "a[].b").length === 0);
  t("a list met without [] is read item by item", valuesAt({ a: ["x", "y"] }, "a").map((v) => v.at).join() === "a[0],a[1]");
  t("a type whose one file holds items with no id cannot be followed", !hasIds({ id: "p", level: "venture", paths: ["instance/**/p.json"] }, { properties: { entries: { items: { properties: { url: {} } } } } }));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
if (failed) { console.error(`${failed} failed`); process.exit(1); }
