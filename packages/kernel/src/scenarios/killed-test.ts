// The process is really killed (SIGKILL, so nothing is closed or flushed) while it launches the made-up product's
// launch: before and after every step and every undo, once each line is kept, at moments spread over the whole work,
// and again while it recovers. However often it dies, the next one finishes: no step is done while it stands, nothing
// is left half done, and no run stays open. This file is also the process it kills.

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer, References } from "effect";
import { filesEngine } from "../durable/engine-files.ts";
import { NodeFs } from "../ports/fs.ts";
import { lines, look, outside, process as host, say, settle, type Ask, type Business } from "./host.ts";
import { studio } from "./studio.ts";

/** When it dies: `before` or `after` a step or its undo, once line `seq` is kept, or some milliseconds after it began to work. */
interface Death { readonly when: "before" | "after" | "line" | "ms"; readonly at: string | number }
interface Life { readonly death?: Death; readonly declines?: string; readonly retry?: boolean }
interface Told { readonly run: string; readonly launch: string; readonly why: unknown; readonly events: readonly string[] }

/** The process: a lasting engine, and an outside world that remembers in a file of its own, as the real one would. */
const launched = async (dir: string, { death, declines, retry }: Life) => {
  const die = () => process.kill(process.pid, "SIGKILL");
  const world = join(dir, "world"), w = outside();
  for (const l of existsSync(world) ? readFileSync(world, "utf8").split("\n").filter(Boolean) : []) {
    const [name, key] = l.split("\t") as [string, string];
    if (name === "undo post") w.did.delete(`post ${key}`); else w.did.add(`${name} ${key}`);
  }
  w.posts = [...w.did].filter((d) => d.startsWith("post ")).length;
  if (declines) w.behave[declines] = "no";
  const seen = new Set(w.did);
  w.plug = (when, name) => {
    if (when === "after") {
      const changed = name === "undo post" ? [...seen].filter((d) => !w.did.has(d)) : [...w.did].filter((d) => !seen.has(d));
      for (const d of changed) { appendFileSync(world, `${name}\t${d.slice(d.indexOf(" ") + 1)}\n`); if (name === "undo post") seen.delete(d); else seen.add(d); }
    }
    if (death?.when === when && death.at === name) die();
  };
  const b: Business = {
    dir: join(dir, "lines"), keys: join(dir, "keys"), source: "acme", registry: await Effect.runPromise(studio), world: w,
    engine: Layer.provide(filesEngine(join(dir, "work", "engine.sqlite")), NodeFs) as NonNullable<Business["engine"]>,
    kept: (seq) => { if (death?.when === "line" && death.at === seq) die(); },
  };
  if (death?.when === "ms") setTimeout(die, death.at as number);

  const run = Effect.map(look(), (l) => l.runs[0]);
  await Effect.runPromise(host(b, Effect.gen(function* () {
    // Every act has its own id, so one the timeline already has is not sent again.
    const once = Effect.fnUntraced(function* (ask: Ask) {
      if ((yield* lines).some((l) => l.envelope.id === ask.id)) return;
      const answer = yield* say(ask);
      if (answer.is !== "moved") throw new Error(`${ask.event} was answered ${answer.is} ${answer.why}`);
    });
    yield* once({ id: "goal", by: "ada", on: "goal/g", event: "set", set: { limit: 100 } });
    yield* once({ id: "write", by: "ada", on: "plan/p", event: "write" });
    yield* once({ id: "agree", by: "ada", on: "plan/p", event: "agree" });
    yield* once({ id: "draft", by: "ada", on: "launch/l", event: "draft", set: { plan: "plan/p", goal: "goal/g", cost: 40 } });
    yield* once({ id: "approve", by: "ada", on: "launch/l", event: "approve" });
    if (retry) yield* once({ id: "retry", by: "ada", on: (yield* run)!.id, event: "retry" });
    yield* settle();
    let last = yield* run;
    for (let i = 0; i < 400 && !["done", ...(retry ? [] : ["failed"])].includes(last?.own.s ?? ""); i++) { yield* Effect.sleep(50); last = yield* run; }
    const events = (yield* lines).filter((l) => l.outcome._tag === "moved").map((l) => l.envelope.events[0]!.event);
    writeSync(1, JSON.stringify({ run: last?.own.s ?? "none", launch: (yield* look()).s("launch/l"), why: (last?.own.data as { why?: unknown })?.why ?? null, events } satisfies Told));
  })).pipe(Effect.provideService(References.MinimumLogLevel, "None")));
};

// ---------------------------------------------------------------- what kills it

/** One life of the process. Null when it was killed. */
const live = (dir: string, how: Life) => new Promise<Told | null>((done, broke) => {
  const child = spawn(process.execPath, [import.meta.filename, dir, JSON.stringify(how)], { env: { PATH: process.env["PATH"] }, stdio: ["ignore", "pipe", "pipe"] });
  let out = "", err = "";
  child.stdout.on("data", (d) => { out += d; }); child.stderr.on("data", (d) => { err += d; });
  child.on("close", (code, signal) => (signal === "SIGKILL" ? done(null) : code === 0 ? done(JSON.parse(out) as Told) : broke(new Error(err))));
});
/** What the outside world did, in order. Fails when a step was done while it stood. */
const did = (dir: string) => {
  const all = existsSync(join(dir, "world")) ? readFileSync(join(dir, "world"), "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")[0]!) : [];
  const stands = new Set<string>();
  for (const name of all) {
    if (name.startsWith("undo ")) { assert.ok(stands.delete(name.slice(5)), `it undid what did not stand: ${all}`); continue; }
    assert.ok(!stands.has(name), `it did ${name} again while it stood: ${all}`);
    stands.add(name);
  }
  return [...stands].sort();
};
const launch = async (deaths: readonly Death[], declines?: string, mustDie = true) => {
  const dir = mkdtempSync(join(tmpdir(), "kernel-killed-")), refuse = declines ? { declines } : {};
  for (const d of ["lines", "keys"]) mkdirSync(join(dir, d));
  let killed = 0;
  for (const death of deaths) if ((await live(dir, { death, ...refuse })) === null) killed++;
  if (mustDie) assert.equal(killed, deaths.length, "it was not killed where the scenario says");
  let told = (await live(dir, refuse))!;
  // A step the world never did, or declined, ends the try with nothing standing, and a person's retry does the rest.
  const vanished = deaths.some((d) => d.when === "before" || d.when === "ms");
  assert.ok(told.run === "done" || (told.run === "failed" && (declines !== undefined || vanished)), `it ended ${told.run}: ${String(told.why)}, after ${told.events}`);
  if (declines) assert.equal(told.run, "failed");
  if (told.run === "failed") {
    assert.deepEqual(did(dir), [], `the try that failed left something standing: ${told.events}`);
    told = (await live(dir, { retry: true }))!;
  }
  assert.deepEqual([told.run, told.launch, told.why], ["done", "approved", null]);
  assert.deepEqual(did(dir), ["email", "post"]);
  rmSync(dir, { recursive: true });
  return killed;
};
const at = (when: Death["when"], ...places: readonly (string | number)[]) => places.map((place): Death => ({ when, at: place }));
const name = (d: Death) => (d.when === "line" ? `once line ${d.at} is kept` : `${d.when} ${d.at}`);

const [, , dir, life] = process.argv;
if (dir && life) { await launched(dir, JSON.parse(life) as Life); process.exit(0); } else {
  test("killed at a moment it names, the next process finishes the work once", { concurrency: 4 }, async (t) => {
    await Promise.all([...at("before", "post", "email"), ...at("after", "post", "email"), ...at("line", 1, 2, 3, 4, 5, 6, 7, 8)].map((d) => t.test(name(d), () => launch([d]).then(() => {}))));
  });
  test("killed while it undoes, the next process finishes the undoing", { concurrency: 4 }, async (t) => {
    await Promise.all([...at("before", "undo post"), ...at("after", "undo post"), ...at("line", 8)].map((d) => t.test(name(d), () => launch([d], "email").then(() => {}))));
  });
  test("killed again while it recovers", { concurrency: 4 }, async (t) => {
    // After its first death a run says `lose`, `ask` and `resume`, which are lines 8, 9 and 10 here.
    await Promise.all(at("line", 8, 9, 10, 11).map((d) => t.test(`after post, then ${name(d)}`, () => launch([{ when: "after", at: "post" }, d]).then(() => {}))));
    await t.test("after post, then after email", () => launch([{ when: "after", at: "post" }, { when: "after", at: "email" }]).then(() => {}));
    await t.test("before undo post, then after undo post", () => launch([{ when: "before", at: "undo post" }, { when: "after", at: "undo post" }], "email").then(() => {}));
  });
  test("killed at any moment of the work, and twice more", { concurrency: 4 }, async (t) => {
    let killed = 0;
    await Promise.all(Array.from({ length: 24 }, (_, i) => t.test(`${60 + i * 9} ms in`, async () => { const times = await launch(at("ms", 60 + i * 9, 300 - i * 9, 80 + i * 7), i % 3 === 0 ? "email" : undefined, false); killed += times; })));
    assert.ok(killed >= 48, `only ${killed} of 72 kills came while there was work to kill`);
  });
}
