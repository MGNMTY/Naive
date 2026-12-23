// Work that touches the world outlives the host: a process killed in the middle of a payment, and another started.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const fixture = new URL("./fixtures/kernel-restart.ts", import.meta.url).pathname;
const host = (...args: string[]) => spawnSync(process.execPath, [fixture, ...args], { encoding: "utf8", timeout: 60_000 });
const killed = (at: string) => {
  const dir = mkdtempSync(join(tmpdir(), "kernel-restart-")), out = host(dir, "pay", at);
  assert.equal(out.signal, "SIGKILL", out.stderr);
  return dir;
};
const restarted = (dir: string) => {
  const out = host(dir, "start");
  assert.equal(out.status, 0, out.stderr);
  return JSON.parse(out.stdout.trim().split("\n").at(-1)!) as { timeline: string[]; bank: string[] };
};
const reports = (...events: string[]) => ["ada: invoice pay", ...events.map((e) => `runner: run ${e}`)];

test("a host killed in the middle of a charge asks the bank when it starts again, and goes on without charging twice (models/outside-work, noticket)", () => {
  assert.deepEqual(restarted(killed("charge")), { timeline: reports("owe", "start", "lose", "ask", "resume", "finish"), bank: ["charge", "ask charge", "receipt"] });
});

test("killed at the second step, the first is not run or asked about again", () => {
  assert.deepEqual(restarted(killed("receipt")).bank, ["charge", "receipt", "ask receipt"]);
});

test("with the engine's own database gone, the timeline still says the run began, and the bank is asked about every step", () => {
  const dir = killed("receipt");
  rmSync(join(dir, ".naive"), { recursive: true });
  const { timeline, bank } = restarted(dir);
  assert.deepEqual(bank, ["charge", "receipt", "ask charge", "ask receipt"]);
  assert.equal(timeline.at(-1), "runner: run finish");
});
