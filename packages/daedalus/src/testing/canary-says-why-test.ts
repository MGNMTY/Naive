// A case that cannot run says what ended it (EE-359): the signal or the exit code, and the memory of the machine. It
// still fails and it is run once. The first two tests start real processes; the rest answer from a stand-in.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer, Schema } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive, Process, runProcess, type ProcessResult } from "../../../effect-base/src/process.ts";
import { Case, lineOf, memoryNow, readExit, readTlc, type CheckEntry } from "./case.ts";
import { runCorpus } from "./runner.ts";

const entry = (script: string): CheckEntry => ({ id: "daedalus:x", file: "x.ts", about: "x", run: { _tag: "command", argv: [process.execPath, "-e", script] } });
const known = Schema.decodeUnknownSync(Case)({ id: "x-holds", check: "daedalus:x", source: { _tag: "seed" }, about: "a", expect: "pass" });
const root = new URL("../../../../", import.meta.url).pathname;
const corpus = (script: string) => ({ entries: [entry(script)], cases: [known], baseline: { about: "", checks: [], models: [] } });
const real = (script: string) => Effect.runPromise(runCorpus(root, corpus(script)).pipe(Effect.provide(Layer.mergeAll(NodeFs, NodeProcessLive))));

test("a process a signal ended names the signal, and one that ended by itself names none", async () => {
  const run = (script: string) => Effect.runPromise(runProcess({ feature: "a test", command: process.execPath, args: ["-e", script] }).pipe(Effect.provide(NodeProcessLive)));
  assert.deepEqual(await run("process.kill(process.pid, 'SIGKILL'); setInterval(() => {}, 1000)"), { status: null, stopped: "SIGKILL", stdout: "", stderr: "" });
  assert.deepEqual(await run("process.exit(3)"), { status: 3, stdout: "", stderr: "" });
});

test("a case whose check is killed in silence fails, and its line names the signal and the machine's memory", async () => {
  const [r] = await real("process.kill(process.pid, 'SIGKILL'); setInterval(() => {}, 1000)");
  assert.ok(r);
  assert.equal(r.outcome, "cannot-run");
  assert.match(lineOf(r), /^FAIL {2}x-holds \(daedalus:x, expects pass\): cannot-run, SIGKILL ended it/);
  if (process.platform === "linux") assert.match(lineOf(r), /\d+ of \d+ MB of memory free after it, \d+ ended by the kernel for want of memory since the machine started/);
});

test("a case whose check exits with another code names the code before what it printed, however long that is", async () => {
  const [r] = await real("console.log('x'.repeat(5000)); process.exit(7)");
  assert.ok(r);
  assert.match(lineOf(r), /: cannot-run, it ended with exit code 7/);
  assert.match(lineOf(r), /It printed: x{400}$/);
});

test("a case that cannot run is run once, never again in silence", async () => {
  let ran = 0;
  const killed = Layer.succeed(Process, {
    run: (spec) => Effect.sync((): ProcessResult => {
      if (spec.command === "git") return { status: 0, stdout: "", stderr: "" };
      ran++;
      return { status: null, stopped: "SIGTERM", stdout: "", stderr: "" };
    }),
  });
  const [r] = await Effect.runPromise(runCorpus(root, corpus("0")).pipe(Effect.provide(Layer.mergeAll(NodeFs, killed))));
  assert.equal(r?.outcome, "cannot-run");
  assert.equal(ran, 1);
});

test("the readers say why, for a check and for a TLC run, and a pass or a fail says nothing more", () => {
  assert.deepEqual(readExit(null, "x", "SIGKILL"), { verdict: "cannot-run", text: "x", why: "SIGKILL ended it" });
  assert.deepEqual(readExit(null, ""), { verdict: "cannot-run", text: "", why: "it ended with no exit code and no signal" });
  assert.deepEqual(readExit(1, "x"), { verdict: "fail", text: "x" });
  assert.deepEqual(readExit(0, ""), { verdict: "pass", text: "" });
  assert.equal(readTlc(null, "Parsing", "SIGKILL").why, "SIGKILL ended it");
  assert.equal(readTlc(255, "Error: parse error").why, "it ended with exit code 255");
});

test("the memory line is read from Linux's own files, and is left out where they are not", () => {
  const info = "MemTotal:       16384000 kB\nMemFree:          100 kB\nMemAvailable:    2048000 kB\n";
  assert.equal(memoryNow(info, "nr_free_pages 1\noom_kill 2\n"), "2000 of 16000 MB of memory free after it, 2 ended by the kernel for want of memory since the machine started");
  assert.equal(memoryNow(info, ""), "2000 of 16000 MB of memory free after it");
  assert.equal(memoryNow("", ""), undefined);
});
