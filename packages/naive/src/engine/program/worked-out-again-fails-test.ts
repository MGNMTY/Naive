// A rule that cannot work a record out again while a person is asked about it (./run.ts, `rework`), on the real runner, the
// real door and a folder. Risk and Compliance asked for the case. The person is played by the test.
//   node packages/naive/src/engine/program/worked-out-again-fails-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../core/effect/errors.ts";
import { runPromise } from "../../core/effect/run.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, placeOf } from "./acts.ts";
import { leaving } from "./ask-first.ts";
import { activity, every, has, process as program, task } from "./program.ts";
import type { RunTrace } from "./run.ts";
import { startRun } from "./start.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier), WHY = "TEST ONLY: the supplier has no name to plan with";
const p = program({ id: "13.2.3", level: 3 }, { maxTries: 1, activities: { "13.2.3.1": activity({ title: "Set up a project", entry: has(SUPPLIERS), exit: every(PROJECTS, "has a sponsor", (r) => (r.value["sponsor"] ? null : "has none")), tasks: {
  "13.2.3.1.N1": leaving(task.code.compute({ title: "Work it out", act: create(Project), reads: [Supplier], compute: (f) => {
    const name = String(f.records.get(SUPPLIERS)?.[0]?.value["name"]);
    return name === "?" ? Effect.fail(new CannotRun({ message: WHY })) : Effect.succeed([{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: `TEST ONLY: ${name}` } }]);
  } }), ["sponsor"]),
  "13.2.3.1.N2": task.person({ title: "Say who answers for it", act: create(Project), reads: [Supplier], asks: { id: "sponsor", text: "Who answers for this project?" }, fill: ["sponsor"], confirm: {} }),
} }) } });

const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-rework-fails-"));
  const put = (rel: string, v: unknown) => { const at = ventureFile(dir, rel); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  const supplier = (name: string) => put(`${SUPPLIERS}/sup-1.json`, { id: "sup-1", name, status: "approved" });
  supplier("Boxes Ltd");
  const run = async (how: Parameters<typeof startRun>[2] = {}): Promise<RunTrace> => { const s = await runPromise(startRun(p, dir, { saved: {}, ...how })); assert.ok(s.kind === "ran", JSON.stringify(s)); return s.trace; };
  return { supplier, run, there: () => existsSync(ventureFile(dir, `${PROJECTS}/boxes.json`)) };
};
const asks = (t: RunTrace) => t.lines.findLast((l) => l.wait === t.waitsOn)?.question;

for (const answers of [false, true]) test(`the rule fails while the question stands${answers ? ", and the person answers the old one" : ""}: the old words are not asked about, and the run says why`, async () => {
  const b = business(), first = await b.run();
  assert.equal(asks(first)?.kind, "confirm");
  b.supplier("?");
  const next = await b.run(answers ? { answer: { run: first.run!, wait: first.waitsOn!, by: "ana", answer: "confirm", fill: { sponsor: "ana" } } } : {});
  assert.equal(b.there(), false, "a project was written from a supplier that is no longer so");
  const q = asks(next);
  assert.ok(q?.kind === "retry", JSON.stringify(q));
  assert.match(q.why ?? "", new RegExp(WHY));
  b.supplier("Crates Ltd");
  const again = asks(await b.run());
  assert.ok(again?.kind === "confirm", JSON.stringify(again));
  assert.equal(again.records[0]?.value["purpose"], "TEST ONLY: Crates Ltd");
});
