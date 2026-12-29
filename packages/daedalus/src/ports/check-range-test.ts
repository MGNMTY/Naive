// A rule that compares two commits is given them (EE-758). The registry writes such a rule's command with the names
// `{base}` and `{head}` where the commits go. Before this, nothing filled them in, so the rule was started with the
// names themselves. Now the dispatch fills them in, and does not start such a rule at all when it is given none.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import type { Log } from "sarif";
import { MemoryFs } from "../../../effect-base/src/fs.ts";
import { fakeProcess, Process, type ProcessRun } from "../../../effect-base/src/process.ts";
import { dispatchRule } from "../rules/dispatch.ts";
import { RULES } from "../rules/registry.ts";
import { runCli } from "./cli.ts";
import { MemoryGitRepoPort } from "./driven.ts";
import { handleHttpRequest } from "./http.ts";
import { DaedalusKit, DaedalusKitLive } from "./kit.ts";
import { handleMcpLine } from "./mcp.ts";

const live = RULES.filter((r) => !r.retired);
const argvOfRule = (r: (typeof live)[number]) => (r.run._tag === "command" ? r.run.argv : []);
const comparing = live.filter((r) => argvOfRule(r).some((a) => a === "{base}" || a === "{head}"));
const plain = live.find((r) => r.run._tag === "command" && !comparing.includes(r) && r.id !== "daedalus:config-manifest")!;
const RANGE = { base: "origin/main", head: "0123abc" };
const FILES = {
  "/repo/daedalus.manifest.json": JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: "." }], allowedTopLevelFolders: [] }),
  "/repo/package.json": JSON.stringify({ name: "demo", version: "1.0.0", repository: { type: "git", url: "git+https://github.com/MGNMTY/Demo.git" } }, null, 2),
};
const argvOf = (spec: ProcessRun) => [spec.command, ...(spec.args ?? [])];
const filled = (r: (typeof live)[number]) => argvOfRule(r).map((a) => (a === "{base}" ? RANGE.base : a === "{head}" ? RANGE.head : a));

const dispatched = (id: string, range?: { readonly base: string; readonly head: string }) => {
  const proc = fakeProcess();
  const ran = Effect.runPromise(dispatchRule(id, { root: "/repo", ...(range === undefined ? {} : { range }) }).pipe(Effect.provide(Layer.succeed(Process, proc)), Effect.match({ onSuccess: (report) => ({ report, error: undefined }), onFailure: (error) => ({ report: undefined, error }) })));
  return ran.then((r) => ({ ...r, calls: proc.calls }));
};
const world = () => {
  const proc = fakeProcess();
  const layer = Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(MemoryFs(FILES), Layer.succeed(Process, proc), MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: ["daedalus.manifest.json"] } })));
  return { proc, layer };
};
const resultsOf = (log: Log, id: string) => (log.runs[0]!.results ?? []).filter((r) => r.ruleId === id);
const notRun = (log: Log) => (log.runs[0]!.invocations![0]!.toolExecutionNotifications ?? []).map((n) => n.associatedRule!.id!);

test("the registry holds rules that compare two commits, and each names both", () => {
  assert.ok(comparing.length >= 2);
  for (const r of comparing) assert.ok(argvOfRule(r).includes("{base}") && argvOfRule(r).includes("{head}"), r.id);
});

test("a rule that compares two commits is started with the commits in place of their names", async () => {
  for (const r of comparing) {
    const { report, calls } = await dispatched(r.id, RANGE);
    assert.equal(report?.ok, true);
    assert.deepEqual(calls.map(argvOf), [filled(r)]);
  }
});

test("given no commits, such a rule is not started at all, and the reason says what it needs", async () => {
  for (const r of comparing) {
    const { report, error, calls } = await dispatched(r.id);
    assert.equal(report, undefined);
    assert.equal(error?._tag, "CannotRun");
    assert.match(error!.message, /base/);
    assert.match(error!.message, /head/);
    assert.deepEqual(calls, []);
  }
});

test("a commit written as an option, or as nothing, is refused before anything is started", async () => {
  for (const bad of [{ base: "--upload-pack=x", head: "abc" }, { base: "main", head: "-x" }, { base: "", head: "abc" }, { base: "main", head: " " }]) {
    const { error, calls } = await dispatched(comparing[0]!.id, bad);
    assert.equal(error?._tag, "Refused", JSON.stringify(bad));
    assert.deepEqual(calls, []);
  }
});

test("a rule that compares nothing is started the same with or without commits", async () => {
  const without = await dispatched(plain.id);
  const withRange = await dispatched(plain.id, RANGE);
  assert.deepEqual(without.calls.map(argvOf), [argvOfRule(plain)]);
  assert.deepEqual(withRange.calls.map(argvOf), [argvOfRule(plain)]);
});

test("no rule is ever started with a name still in braces", async () => {
  for (const range of [undefined, RANGE]) {
    const { proc, layer } = world();
    await Effect.runPromise(Effect.gen(function* () { return yield* (yield* DaedalusKit).checkAll("/repo", range); }).pipe(Effect.provide(layer)));
    for (const call of proc.calls) for (const a of argvOf(call)) assert.ok(!/^\{.*\}$/.test(a), `${argvOf(call).join(" ")} was started with ${a}`);
  }
});

test("a run of every rule with the commits gives those rules a result, and without them writes each as a rule that could not run", async () => {
  const run = async (range?: typeof RANGE) => { const { layer } = world(); return Effect.runPromise(Effect.gen(function* () { return yield* (yield* DaedalusKit).checkAll("/repo", range); }).pipe(Effect.provide(layer))); };
  const withRange = await run(RANGE);
  const without = await run();
  for (const r of comparing) {
    assert.equal(resultsOf(withRange, r.id)[0]?.kind, "pass", r.id);
    assert.ok(!notRun(withRange).includes(r.id));
    assert.deepEqual(resultsOf(without, r.id), []);
    assert.ok(notRun(without).includes(r.id), r.id);
  }
});

test("the command line hands the commits on, for one rule and for all, and refuses one commit without the other", async () => {
  const run = async (argv: string[]) => {
    const { proc, layer } = world();
    const kept = console.log;
    console.log = () => {};
    try {
      const code = await Effect.runPromise(Effect.provide(runCli(argv), layer).pipe(Effect.match({ onSuccess: (c) => c, onFailure: (e) => e._tag })));
      return { code, calls: proc.calls.map(argvOf) };
    } finally { console.log = kept; }
  };
  const one = await run(["check", comparing[0]!.id, "--root", "/repo", "--base", RANGE.base, "--head", RANGE.head]);
  assert.equal(one.code, 0);
  assert.deepEqual(one.calls, [filled(comparing[0]!)]);
  const all = await run(["check", "all", "--root", "/repo", "--base", RANGE.base, "--head", RANGE.head]);
  for (const r of comparing) assert.ok(all.calls.some((c) => c.join(" ") === filled(r).join(" ")), r.id);
  const half = await run(["check", "all", "--root", "/repo", "--base", RANGE.base]);
  assert.equal(half.code, "CannotRun");
  assert.deepEqual(half.calls, []);
});

test("the MCP tool and the HTTP port hand the commits on too", async () => {
  const mcp = world();
  const raw = await Effect.runPromise(Effect.provide(handleMcpLine(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "daedalus_check_all", arguments: { root: "/repo", base: RANGE.base, head: RANGE.head } } }), { defaultRoot: "/repo" }), mcp.layer));
  assert.equal((JSON.parse(raw!) as { error?: unknown }).error, undefined);
  for (const r of comparing) assert.ok(mcp.proc.calls.some((c) => argvOf(c).join(" ") === filled(r).join(" ")), `MCP ${r.id}`);
  const http = world();
  const answer = await Effect.runPromise(Effect.provide(handleHttpRequest("GET", `/v1/check/all?root=/repo&base=${encodeURIComponent(RANGE.base)}&head=${RANGE.head}`, { defaultRoot: "/repo" }), http.layer));
  assert.equal(answer.status, 200);
  for (const r of comparing) assert.ok(http.proc.calls.some((c) => argvOf(c).join(" ") === filled(r).join(" ")), `HTTP ${r.id}`);
  const halfHttp = await Effect.runPromise(Effect.provide(handleHttpRequest("GET", `/v1/check/all?root=/repo&head=${RANGE.head}`, { defaultRoot: "/repo" }), world().layer));
  assert.equal(halfHttp.status, 400);
});
