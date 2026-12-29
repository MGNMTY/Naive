// What a rule on Postgres gets when it lists a folder (./rule-files.ts). Two types can keep their files under one folder,
// one beside the record and one in a folder of the record's own: competitors/acme.json and competitors/acme/signals.json.
//   node packages/naive/src/engine/program/rule-files-folders-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect } from "effect";
import type { NaiveError } from "../../core/effect/errors.ts";
import { Files, NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { behindOnAPromise } from "../../functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.4-assure-service-delivery-system-service/behind-on-a-promise.ts";
import { deliverableDueSoon } from "../../functions/service-delivery/deliverable-due-soon.ts";
import { heardSinceLastRun } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/heard-since-last-run.ts";
import { checkSources } from "../../functions/strategy/check-sources.ts";
import type { StepContext } from "./code.ts";
import type { Rec } from "./program.ts";
import { onRecords } from "./rule-files.ts";

const acme = { id: "acme", value: { id: "acme", kind: "competitor", basis: "public-source", sources: [{ url: "https://example.org", read: "2020-01-01" }] } };
const beta = { id: "beta", value: { id: "beta", kind: "competitor" } };
const heard = { id: "acme", value: { competitor: "acme", last_seen: "2027-04-01" } };
/** A business in Kiribati, whose day is a day ahead of Hawaii's, with one promise due on the day the test is pinned to. */
const north = { id: "north", value: { id: "north", phase: "validation", timeZone: "Pacific/Kiritimati" } };
const job = { id: "job", value: { id: "job", status: "active", deliverables: [{ id: "report", status: "planned", due: "2027-04-01" }] } };
const holds: Readonly<Record<string, readonly Rec[]>> = { competitor: [acme, beta], "competitor-signals": [heard], venture: [north], "service-delivery/engagements": [job] };

const onTables = <A>(rule: (_dir: string) => Effect.Effect<A, NaiveError, "kernel/Files">): Promise<A> =>
  runPromise(onRecords((place) => Effect.succeed(holds[place] ?? []), "/no-folder", rule("/no-folder")));
/** The same rule over a folder that holds the same records as files. */
const inFolder = async <A>(rule: (_dir: string) => Effect.Effect<A, NaiveError, "kernel/Files">): Promise<A> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-rule-folders-"));
  try {
    for (const [path, r] of [["competitors/acme.json", acme], ["competitors/beta.json", beta], ["competitors/acme/signals.json", heard], ["venture.json", north], ["service-delivery/engagements/job.json", job]] as const) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), JSON.stringify(r.value));
    }
    return await runPromise(rule(dir).pipe(Effect.provide(NodeFs)));
  } finally { rmSync(dir, { recursive: true, force: true }); }
};
const same = async <A>(rule: (_dir: string) => Effect.Effect<A, NaiveError, "kernel/Files">): Promise<A> => {
  const got = await onTables(rule);
  assert.deepEqual(got, await inFolder(rule));
  return got;
};
const ctx = (dir: string): StepContext => ({ dir } as unknown as StepContext);

test("a folder lists what is in it, and a record's own folder as one folder", async () => {
  assert.deepEqual(await same((dir) => Effect.flatMap(Files, (fs) => fs.list(`${dir}/competitors`))), ["acme", "acme.json", "beta.json"]);
  assert.deepEqual(await same((dir) => Effect.flatMap(Files, (fs) => fs.listEntries(`${dir}/competitors`))),
    [{ name: "acme", isDirectory: true }, { name: "acme.json", isDirectory: false }, { name: "beta.json", isDirectory: false }]);
  assert.deepEqual(await same((dir) => Effect.flatMap(Files, (fs) => fs.listTree(`${dir}/competitors`))), ["acme", "acme.json", "acme/signals.json", "beta.json"]);
});

test("the rule over competitors' sources counts the competitors, and never their signals", async () => {
  const got = await same((dir) => checkSources(ctx(dir)));
  assert.match(got.why, /all 2 competitor records/);
});

test("the rule that listens for signals finds the one a competitor has", async () => {
  const got = await same((dir) => heardSinceLastRun(ctx(dir)));
  assert.deepEqual([got.holds, /acme \(last seen 2027-04-01\)/.test(got.why)], [true, true]);
});

test("a rule that asks what day it is gets the day where the business is, not where the machine stands", async () => {
  const before = { now: process.env["NAIVE_NOW"], tz: process.env["TZ"] };
  // Noon on April 1 in Greenwich is April 2 in Kiribati and still April 1 in Hawaii.
  process.env["NAIVE_NOW"] = "2027-04-01T12:00:00Z";
  process.env["TZ"] = "Pacific/Honolulu";
  try {
    const late = await same((dir) => behindOnAPromise(ctx(dir)));
    assert.deepEqual([late.holds, /job\/report was due 2027-04-01/.test(late.why)], [true, true]);
    assert.match((await same((dir) => deliverableDueSoon(ctx(dir)))).why, /due on or before 2027-04-16/);
  } finally {
    for (const [k, v] of [["NAIVE_NOW", before.now], ["TZ", before.tz]] as const) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
});
