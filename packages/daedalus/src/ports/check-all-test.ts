// One capability runs every rule in force and gives the SARIF log of the run (EE-730): `check.all`, reached the
// same way through the command line, the MCP server and the HTTP port. A rule that cannot run does not stop the
// others; it is written into the log as a rule that could not run. The log is what the assurance case is read from
// (EE-757), so this test also reads one.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import type { Log } from "sarif";
import { MemoryFs, NodeFs, readJson } from "../../../effect-base/src/fs.ts";
import { fakeProcess, Process, type ProcessRun, type ProcessScript, type Scripted } from "../../../effect-base/src/process.ts";
import { assuranceCaseOf } from "../rules/assurance.ts";
import { findRule, RULES } from "../rules/registry.ts";
import { schemaProblems } from "../rules/sarif-schema.ts";
import { CAPABILITIES } from "./capabilities.ts";
import { runCli } from "./cli.ts";
import { renderCliCommands, renderHttpRoutes, renderMcpTools, validateTable } from "./contract.ts";
import { MemoryGitRepoPort } from "./driven.ts";
import { handleHttpRequest } from "./http.ts";
import { DaedalusKit, DaedalusKitLive } from "./kit.ts";
import { handleMcpLine } from "./mcp.ts";

const live = RULES.filter((r) => !r.retired);
/** The rules that compare two commits: their commands name the commits in braces, and this test gives none (EE-758). */
const comparing = live.filter((r) => r.run._tag === "command" && r.run.argv.some((a) => a === "{base}" || a === "{head}"));
/** The rules that are started when no commits are given. */
const commands = live.filter((r) => r.run._tag === "command" && r.run.argv.length > 0 && r.id !== "daedalus:config-manifest" && !comparing.includes(r));
/** The rules with nothing to start: one that needs a model, and those whose own check is not written yet (EE-431). */
const noCommand = live.filter((r) => r.run._tag !== "command" || r.run.argv.length === 0);
const FILES = {
  "/repo/daedalus.manifest.json": JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: "." }], allowedTopLevelFolders: [] }),
  "/repo/package.json": JSON.stringify({ name: "demo", version: "1.0.0", repository: { type: "git", url: "git+https://github.com/MGNMTY/Demo.git" } }, null, 2),
};
const argvOf = (spec: ProcessRun) => [spec.command, ...(spec.args ?? [])].join(" ");
const argvOfRule = (r: (typeof commands)[number]) => (r.run._tag === "command" ? r.run.argv.join(" ") : "");
/** Several rules share one command, so a stand-in tells the rules apart by their turn: the nth run of a pass over the registry is the nth rule. */
const byTurn = (answer: (id: string) => Scripted): ProcessScript => { let n = 0; return () => answer(commands[n++ % commands.length]!.id); };
const exit = (status: number): Scripted => ({ status, stdout: "", stderr: "" });

/** A kit over a repository in memory, whose rules answer from `script`. */
const world = (script?: ProcessScript) => {
  const proc = fakeProcess(script);
  const layer = Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(MemoryFs(FILES), Layer.succeed(Process, proc), MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: ["daedalus.manifest.json"] } })));
  return { proc, layer, checkAll: () => Effect.runPromise(Effect.gen(function* () { return yield* (yield* DaedalusKit).checkAll("/repo"); }).pipe(Effect.provide(layer))) };
};
const failing = (id: string, status: number): ProcessScript => byTurn((ran) => exit(ran === id ? status : 0));
const resultsOf = (log: Log, id: string) => (log.runs[0]!.results ?? []).filter((r) => r.ruleId === id);
const notRun = (log: Log) => (log.runs[0]!.invocations![0]!.toolExecutionNotifications ?? []).map((n) => n.associatedRule!.id!);
const first = commands[0]!;
const second = commands[1]!;

test("the capability is in the table once, for an agent, writing nothing, and each port names it from the table", () => {
  const caps = CAPABILITIES.filter((c) => c.id === "check.all");
  assert.equal(caps.length, 1);
  assert.equal(caps[0]!.actor, "agent");
  assert.equal(caps[0]!.writes, false);
  assert.equal(caps[0]!.longRunning, true);
  assert.deepEqual(validateTable(CAPABILITIES), []);
  assert.ok(renderCliCommands(CAPABILITIES).some((c) => c.command === "daedalus check all"));
  assert.ok(renderMcpTools(CAPABILITIES).some((t) => t.name === "daedalus_check_all"));
  assert.ok(renderHttpRoutes(CAPABILITIES).some((r) => r.path === "/v1/check/all" && r.method === "GET"));
  assert.equal(findRule("all", RULES), undefined, "a rule answers to the name all, so `check all` would be read two ways");
});

test("every rule in force is run once, in the registry's order", async () => {
  const { proc, checkAll } = world();
  await checkAll();
  assert.deepEqual(proc.calls.map(argvOf), commands.map(argvOfRule));
});

test("when every rule passes, the log holds one passing result for each rule that ran", async () => {
  const log = await world().checkAll();
  for (const r of live.filter((x) => !noCommand.includes(x) && !comparing.includes(x))) {
    const results = resultsOf(log, r.id);
    assert.equal(results.length, 1, r.id);
    assert.equal(results[0]!.kind, "pass");
  }
  // A rule that compares two commits was given none: it is not started, and it is never written as a pass.
  assert.ok(comparing.length >= 2);
  for (const r of comparing) {
    assert.deepEqual(resultsOf(log, r.id), [], r.id);
    assert.ok(notRun(log).includes(r.id), r.id);
  }
});

test("a rule that fails is a failing result at the rule's level, and the rules after it still run", async () => {
  const { proc, checkAll } = world(failing(first.id, 1));
  const log = await checkAll();
  assert.deepEqual(resultsOf(log, first.id).map((r) => [r.kind, r.level]), [["fail", first.severity === "error" ? "error" : "warning"]]);
  assert.equal(resultsOf(log, second.id)[0]!.kind, "pass");
  assert.equal(proc.calls.length, commands.length);
});

test("a rule whose program does not start has no result and is written as a rule that could not run, and the others still run", async () => {
  const { proc, checkAll } = world(byTurn((ran) => (ran === first.id ? { cannotRun: "no such program" } : exit(0))));
  const log = await checkAll();
  assert.deepEqual(resultsOf(log, first.id), []);
  assert.ok(notRun(log).includes(first.id));
  assert.equal(log.runs[0]!.invocations![0]!.executionSuccessful, false);
  assert.equal(resultsOf(log, second.id)[0]!.kind, "pass");
  assert.equal(proc.calls.length, commands.length);
});

test("a rule that exits with a status that is neither pass nor fail could not run: it is never read as a pass", async () => {
  const log = await world(failing(first.id, 2)).checkAll();
  assert.deepEqual(resultsOf(log, first.id), []);
  assert.ok(notRun(log).includes(first.id));
});

test("a rule that has no command to run is written as a rule that could not run", async () => {
  assert.ok(noCommand.length > 0);
  assert.ok(noCommand.some((r) => r.run._tag === "command"));
  const log = await world().checkAll();
  for (const r of noCommand) {
    assert.deepEqual(resultsOf(log, r.id), []);
    assert.ok(notRun(log).includes(r.id), r.id);
  }
});

test("the log says which Daedalus wrote it: the tool's version is the kit's own", async () => {
  const pkg = (await Effect.runPromise(readJson(new URL("../../package.json", import.meta.url).pathname).pipe(Effect.provide(NodeFs)))) as { version: string };
  const log = await world().checkAll();
  assert.equal(log.runs[0]!.tool.driver.version, pkg.version);
});

test("the log has the shape of OASIS's schema, whatever the rules did", async () => {
  assert.deepEqual(schemaProblems(await world().checkAll()), []);
  assert.deepEqual(schemaProblems(await world(failing(first.id, 1)).checkAll()), []);
  assert.deepEqual(schemaProblems(await world(failing(first.id, 2)).checkAll()), []);
});

test("the assurance case is read from this log: a failed rule's claim is defeated and a rule that could not run needs support", async () => {
  const log = await world(byTurn((ran) => exit(ran === first.id ? 1 : ran === second.id ? 2 : 0))).checkAll();
  const made = assuranceCaseOf(log, RULES, { gid: "claim:build:demo", name: "demo is fit to merge", description: "The change breaks none of the rules a change must pass." }, { at: "2026-12-28", logLocation: "run.sarif" });
  const state = (id: string) => { const c = made.argumentPackage.argumentationElement.find((e) => e.gid === `claim:${id}`); return c?.type === "Claim" ? c.assertionDeclaration : undefined; };
  assert.equal(state(first.id), "defeated");
  assert.equal(state(second.id), "needsSupport");
  assert.equal(state(commands[2]!.id), "asserted");
});

test("the MCP tool gives the same log", async () => {
  const { layer, checkAll } = world(failing(first.id, 1));
  const raw = await Effect.runPromise(Effect.provide(handleMcpLine(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "daedalus_check_all", arguments: { root: "/repo" } } }), { defaultRoot: "/repo" }), layer));
  const answer = JSON.parse(raw!) as { error?: unknown; result: { structuredContent: Log } };
  assert.equal(answer.error, undefined);
  assert.deepEqual(answer.result.structuredContent, JSON.parse(JSON.stringify(await checkAll())));
});

test("the HTTP port gives the same log at the path the table renders", async () => {
  const { layer, checkAll } = world(failing(first.id, 1));
  const answer = await Effect.runPromise(Effect.provide(handleHttpRequest("GET", "/v1/check/all?root=/repo", { defaultRoot: "/repo" }), layer));
  assert.equal(answer.status, 200);
  assert.deepEqual(JSON.parse(JSON.stringify(answer.body)), JSON.parse(JSON.stringify(await checkAll())));
});

test("the command line prints the log and nothing else, and its exit says whether a rule a change must pass failed or could not run", async () => {
  const run = async (script?: ProcessScript) => {
    const printed: string[] = [];
    const kept = console.log;
    console.log = (...parts: unknown[]) => { printed.push(parts.join(" ")); };
    try {
      const code = await Effect.runPromise(Effect.provide(runCli(["check", "all", "--root", "/repo"]), world(script).layer));
      return { code, log: JSON.parse(printed.join("\n")) as Log };
    } finally { console.log = kept; }
  };
  const failed = await run(failing(first.id, 1));
  assert.equal(failed.code, 1);
  assert.equal(resultsOf(failed.log, first.id)[0]!.kind, "fail");
  const advisory = commands.find((r) => r.lands === "advisory")!;
  // A rule with no command is in the real registry, so a run of all of them never ends clean today; a failing advisory rule adds nothing to that.
  const base = await run();
  assert.equal(base.code, noCommand.some((r) => r.lands === "required") ? 1 : 0);
  assert.equal((await run(failing(advisory.id, 1))).code, base.code);
});
