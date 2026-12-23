// The framework's own readers answer the same about a business whatever layout keeps its records on disk. For every
// layout the code supports, a real init makes the business, the same records are put at their logical paths, and each
// reader below must find them. A reader that joins a logical path to the folder finds them on the flat layout alone.
// ../interfaces/tests/program-layout-test.ts holds the program runner and the import to the same rule through the door.
//
// `LAYOUTS` is typed by the `Layout` of core/venture-paths.ts, so a new layout with no line here fails the type check.
//
//   node packages/naive/src/engine/layout-readers-test.ts

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { useRouter, type RouterArgs } from "../core/effect/router-port.ts";
import { runPromise } from "../core/effect/run.ts";
import { layoutOf, ventureFile, type Layout } from "../core/venture-paths.ts";
import { overlap } from "./anatomy/overlap.ts";
import { readFacts } from "./anatomy/business.ts";
import { publicFiles } from "./assets.ts";
import { glossaries } from "./brand.ts";
import { evidenceOf } from "./element-effects.ts";
import { readWorkers } from "./element-graph.ts";
import { freshness } from "./freshness.ts";
import { draft as industryDraft } from "./generators/industry-anatomy.ts";
import { draft as marketDraft } from "./generators/market-anatomy.ts";
import { draft as planDraft } from "./generators/validation-plan.ts";
import { proposeFromMeeting } from "./meeting-memory.ts";
import { computeReading } from "./metric-reading.ts";
import { needNow } from "./need-now.ts";
import { check as publishLint } from "./publish-lint.ts";
import { timeToReady } from "./time-to-ready.ts";
import { loadWorkspace, WORKSPACE_FILE } from "./workspace.ts";

const script = (name: string): string => fileURLToPath(new URL(name, import.meta.url));
const LAYOUTS = { flat: true, structured: true, src: true, hidden: true } as const satisfies Readonly<Record<Layout, true>>;
const NOW = "2026-12-22T00:00:00.000Z";
const COPIED = "Studio owners lose nine hours every week moving bookings between three separate calendars";

const base = mkdtempSync(join(tmpdir(), "naive-layout-readers-"));
after(() => rmSync(base, { recursive: true, force: true }));

/** The business folder is named otherwise than its id, so a reader that falls back to the folder's name is caught. */
const dirOf = (layout: string): string => join(base, layout, "folder");
const put = (dir: string, path: string, value: unknown): void => {
  const file = ventureFile(dir, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value));
};

const RECORDS: Readonly<Record<string, unknown>> = {
  "operations/workers/w1.json": { id: "w1", role: "strategy-agent", status: "active" },
  "it/connections/bank.json": { id: "bank", status: "connected" },
  "operations/activity-assignments.json": { activities: { "1.1.1.1": { performer: "agent" } } },
  "capabilities/metrics/ad-spend.json": { id: "ad-spend", defined_on: "2026-12-01", sources: ["finance/budget"] },
  "finance/budget/ads.json": { id: "ads", amount: 5 },
  "capabilities/element-retirements/r1.json": { venture: "shop", id: "r1", element: "1.1.1.1", reason: "A partner does it", effective: "2026-06-09", status: "approved", decided_by: "torian" },
  "glossary/lessons.json": { package: "lessons", terms: [] },
  "strategy/goals/g1.json": { id: "g1", statement: "Run one studio that pays for itself", kind: "venture", status: "active" },
  "products/lessons.json": { venture: "shop", id: "lessons", name: "Lessons", status: "live", updated: "2026-12-01" },
  "public/logo.txt": "a logo",
  "operations/meetings/m1.json": { id: "m1", title: "Review", goal: "Agree the price", status: "closed", recording: { transcript: "operations/meetings/m1.txt" } },
  "operations/meetings/m1.txt": "Ana: we decided to raise the price in March",
  "strategy/problem.json": { venture: "shop", statement: COPIED },
  "marketing/content/home.mdx": `---\nvariant_of: strategy/problem.json\naudience: customers\npublish: false\n---\n${COPIED}\n`,
};

const READERS: Readonly<Record<string, (dir: string) => Promise<void>>> = {
  "the element graph's workers": async (dir) => assert.deepEqual((await runPromise(readWorkers(dir))).map((w) => w.id), ["w1"]),
  "an element's retirement": async (dir) => assert.deepEqual((await runPromise(evidenceOf(dir, NOW))).retirements?.map((r) => `${r.element} ${r.path}`), ["1.1.1.1 capabilities/element-retirements/r1.json"]),
  "a metric and its sources": async (dir) => {
    const wrote: RouterArgs[] = [];
    useRouter((args) => Effect.sync(() => { wrote.push(args); return { ok: true }; }));
    await runPromise(computeReading(dir, "ad-spend", (sources) => ({ value: sources.length, count: sources.length })));
    assert.deepEqual((wrote[0]?.input as { inputs: { route: string }[] }).inputs.map((i) => i.route), ["finance/budget/ads"]);
  },
  "the anatomy's connections, assignments and provenance": async (dir) => {
    const facts = await runPromise(readFacts(dir));
    const lines = readFileSync(ventureFile(dir, "provenance.jsonl"), "utf8").split("\n").filter(Boolean).length;
    assert.deepEqual({ connections: facts.connections.map((c) => c.id), assignments: facts.assignments.map((a) => a.element) }, { connections: ["bank"], assignments: ["1.1.1.1"] });
    assert.ok(lines > 0 && facts.provenance.length === lines, `${facts.provenance.length} of ${lines} provenance lines read`);
  },
  "the overlap report's source map": async (dir) => {
    put(dir, "knowledge/sources.json", "not JSON");
    try { await assert.rejects(runPromise(overlap(dir, false)), /sources\.json/, "a source map that does not parse is an error once it is read"); }
    finally { rmSync(ventureFile(dir, "knowledge/sources.json")); }
  },
  "the glossaries": async (dir) => assert.deepEqual([...glossaries(dir).keys()], ["lessons"]),
  "a closed meeting and its transcript": async (dir) => {
    const read = await proposeFromMeeting(dir, "m1");
    assert.doesNotMatch(read.kind === "none" ? read.why : "", /there is no meeting|no transcript to read/);
  },
  "what the business needs now": async (dir) => assert.equal(needNow(dir).rows.find((r) => r.type === "goal")?.status, "held"),
  "time to ready": async (dir) => {
    const ready = timeToReady(dir);
    assert.match(ready.started ?? "", /^\d{4}-\d\d-\d\d$/);
    assert.ok(ready.running.conditions.product_offered, "the live product counts");
  },
  "a phase changed by hand": async (dir) => {
    put(dir, "knowledge/freshness.jsonl", `${JSON.stringify({ at: "2026-01-01T00:00:00.000Z", event: "phase", from: "discovery", to: "scale" })}\n`);
    assert.equal((await freshness(dir, { now: NOW, light: true })).phase_changed?.basis, "venture.json file time");
  },
  "the phase gate command": async (dir) => {
    const ran = spawnSync(process.execPath, [script("./phase-gate.ts"), dir], { encoding: "utf8" });
    assert.doesNotMatch(ran.stderr, /^usage:/);
  },
  "the workspace's businesses": async (dir) => {
    const root = dirname(dir);
    writeFileSync(join(root, WORKSPACE_FILE), JSON.stringify({ schema: "everything-ecosystem", ventures: ["."] }));
    assert.deepEqual(Object.keys(loadWorkspace(root).ventures), ["shop"]);
  },
  "the drafts of an industry, a market and a validation plan": async (dir) => {
    const plan = planDraft({ assumptions: [{ statement: "Owners pay monthly", item: "x", test: "Ask ten", pass: "Six say yes", by: "2027-01-31" }] }, { venture: dir });
    const drafts = [industryDraft({}, { venture: dir }), marketDraft({}, { venture: dir }), plan];
    assert.deepEqual(drafts.map((d) => (d as { draft?: { venture?: string } }).draft?.venture), ["shop", "shop", "shop"]);
  },
  "the public files": async (dir) => assert.deepEqual(publicFiles(dir), ["public/logo.txt"]),
  "the publish lint's copy distance": async (dir) => {
    const { findings } = await publishLint([ventureFile(dir, "marketing/content/home.mdx")], { venture: dir });
    assert.equal(findings.filter((f) => f.rule === "copy-distance").length, 1);
  },
};

for (const layout of Object.keys(LAYOUTS)) {
  const dir = dirOf(layout);
  before(() => {
    const made = spawnSync(process.execPath, [script("./init-venture.ts"), dir, "shop", "--layout", layout], { encoding: "utf8" });
    assert.equal(made.status, 0, made.stdout + made.stderr);
    assert.equal(layoutOf(dir), layout);
    const venture = JSON.parse(readFileSync(ventureFile(dir, "venture.json"), "utf8")) as object;
    put(dir, "venture.json", { ...venture, departments: ["strategy", "products"] });
    for (const [path, value] of Object.entries(RECORDS)) put(dir, path, value);
  });
  for (const [reader, reads] of Object.entries(READERS)) test(`${layout}: ${reader}`, () => reads(dir));
}
