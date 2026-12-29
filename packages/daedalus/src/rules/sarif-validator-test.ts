// Microsoft's validator, run on the SARIF log of Daedalus's rule runs as one extra check beside our own tests (EE-735, EE-734).
// The validator is not our proof of conformance: it is a second reader. This test refuses anything it reports at error or
// warning, and holds the notes we accept, each with its reason, on a list that may only shrink.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer } from "effect";
import type { Log } from "sarif";
import { Files, NodeFs, readJson } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive, runProcess } from "../../../effect-base/src/process.ts";
import type { RuleRunReport } from "./dispatch.ts";
import { RULES } from "./registry.ts";
import { sarifOf } from "./sarif.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const NOTES = resolve(here, "sarif-validator-notes.json");
const live = RULES.filter((r) => !r.retired);
const reports: RuleRunReport[] = live.map((r, i) => ({
  id: r.id, ok: i % 2 === 0, severity: r.severity, lands: r.lands, exitCode: i % 2, findingsCount: i % 2, baseline: r.list ?? null,
  summary: i % 2 === 0 ? `OK  ${r.id}` : `FAIL  ${r.id}: ${r.says}`, output: "",
}));

/** What the validator said of a log: its own SARIF output, read back. */
const validate = Effect.fn("daedalus.rules.sarif.validate")(function* (log: Log) {
  const fs = yield* Files;
  const dir = yield* fs.makeTempDirectory("sarif-validator-");
  yield* fs.writeText(join(dir, "log.sarif"), JSON.stringify(log));
  // The package's own entry gives the path of the program for this platform. Its launcher goes through a shell, which would cut the levels at ";".
  const program = createRequire(import.meta.url)("@microsoft/sarif-multitool") as string;
  const ran = yield* runProcess({ feature: "sarif-validator", command: program, cwd: dir, args: ["validate", "log.sarif", "--output", "out.sarif", "--level", "Error;Warning;Note", "--kind", "Fail;Open;Review;Informational"] });
  const out = (yield* readJson(join(dir, "out.sarif"))) as Log;
  return { status: ran.status, results: out.runs[0]!.results ?? [], notifications: (out.runs[0]!.invocations ?? []).flatMap((i) => i.toolExecutionNotifications ?? []) };
});
const run = <A, E>(e: Effect.Effect<A, E, "kernel/Files" | "kernel/Process">) => Effect.runPromise(e.pipe(Effect.provide(Layer.merge(NodeFs, NodeProcessLive))));

test("Microsoft's validator reads the log of the real registry and reports nothing at error or warning", async () => {
  const said = await run(validate(sarifOf(reports, RULES, { version: "0.0.0" })));
  assert.equal(said.status, 0);
  assert.deepEqual(said.notifications, []);
  const loud = said.results.filter((r) => (r.level ?? "warning") !== "note");
  assert.deepEqual(loud.map((r) => `${r.ruleId} ${r.level ?? "warning"}`), []);
});

test("every note the validator gives is one we accepted by name with a reason, and every accepted note is still given", async () => {
  const accepted = (await run(readJson(NOTES))) as { notes: Record<string, string> };
  const said = await run(validate(sarifOf(reports, RULES, { version: "0.0.0" })));
  const given = [...new Set(said.results.filter((r) => r.level === "note").map((r) => r.ruleId!))].sort();
  assert.deepEqual(given, Object.keys(accepted.notes).sort());
  for (const [id, why] of Object.entries(accepted.notes)) assert.ok(why.length > 20, `${id} has no reason`);
});

test("the validator is a real second reader: a log with a result that names no rule of the log is reported", async () => {
  const log = sarifOf(reports, RULES, { version: "0.0.0" });
  const broken = structuredClone(log);
  broken.runs[0]!.results![0]!.ruleIndex = 9999;
  const said = await run(validate(broken));
  assert.ok(said.results.some((r) => (r.level ?? "warning") === "error"), "the validator accepted an index that points at no rule");
});

test("the log names where to learn about the tool, which the validator asks for", () => {
  assert.match(sarifOf([], RULES, { version: "0.0.0" }).runs[0]!.tool.driver.informationUri ?? "", /^https:\/\//);
});
