// A sources task that names its acts (acts.ts): it hashes the pages a record cites and writes only the field the
// citations are in. Without that field among the ones it owns, the write is refused before it reaches the door.
//   node packages/naive/src/engine/program/sources-act-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { useRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { Competitor } from "../../records/types/competitor.record.ts";
import { modify, placeOf, type ModifyAct } from "./acts.ts";
import { activity, every, has, process, task } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";
import { SourceReaderFake } from "./sources.ts";

const PLACE = placeOf(Competitor), PAGE = "https://example.com/a";
const rival = { id: "rival", name: "Rival", sources: [{ url: PAGE, read: "2026-12-20" }] };

const run = async (act: ModifyAct) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-sources-")), wrote: RouterArgs[] = [];
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme" });
  put(String(Competitor.paths[0]).replace("instance/**/", "").replace("*", rival.id), rival);
  useRouter((ask) => Effect.sync(() => { wrote.push(ask); return { ok: true }; }));
  const p = process({ id: "1.1.1", level: 3 }, { maxTries: 1, activities: {
    "1.1.1.1": activity({ title: "Check", entry: has(PLACE), exit: every(PLACE, "is there", () => null), tasks: { "1.1.1.1.N1": task.code.sources({ title: "Hash what it cites", acts: [act] }) } }),
  } });
  const rt = ManagedRuntime.make(programLayer(p, dir, {}, layerMemory, SourceReaderFake({ [PAGE]: "the page" })));
  try { return { trace: await rt.runPromise(runProgram(p, dir)), wrote }; } finally { await rt.dispose(); }
};

test("a sources task writes the field its citations are in", async () => {
  const { trace, wrote } = await run(modify(Competitor, ["sources"]));
  assert.equal(trace.outcome, "done", JSON.stringify(trace.lines));
  assert.equal(wrote.length, 1);
  const [cited] = (wrote[0]?.input as { sources: { url: string; sha256?: string }[] }).sources;
  assert.match(String(cited?.sha256), /^[0-9a-f]{64}$/);
});
test("one that does not own that field writes nothing", async () => {
  const { trace, wrote } = await run(modify(Competitor, ["name"]));
  assert.equal(wrote.length, 0);
  assert.ok(trace.lines.some((l) => /owns name of competitor and changed sources/.test(l.note)), JSON.stringify(trace.lines));
});
