// Two acts on one idea profile at once (docs/master/B5-needs-amendments-and-the-membership-test/models/idea-slot/
// IdeaSlot.tla, PersonSayStands): one act has read the profile and is about to write, another act lands, and then the
// first goes on. What the person confirmed stands, and neither act costs the other its slot, because the ten slots of
// an idea live in one file.
//
//   node packages/naive/src/engine/idea-race-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Deferred, Effect, Exit } from "effect";
import type { NaiveError } from "../core/effect/errors.ts";
import { nodeFs, VentureFs, type VentureFsShape } from "../core/effect/fs.ts";
import { runPromise } from "../core/effect/run.ts";
import type { IdeaProfile } from "../records/types/records.d.ts";
import { actOnSlot, listen, readingId, type ActInput } from "./idea.ts";

for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);
type Op = (...args: unknown[]) => Effect.Effect<unknown, unknown>;
type Doing<A> = Effect.Effect<A, NaiveError, "kernel/Files">;
const MUTATES = new Set(["writeText", "append", "createExclusive", "rename", "remove", "link"]);

/** Stops `slow` when it is about to change its first file, runs `quick` from start to end, then lets `slow` go on. */
const during = <A, B>(slow: Doing<A>, quick: Doing<B>) => runPromise(Effect.gen(function* () {
  const aboutToWrite = yield* Deferred.make<void>();
  const quickDone = yield* Deferred.make<void>();
  const paused = Object.fromEntries(Object.entries(nodeFs).map(([op, f]) => [op, (...args: unknown[]) => MUTATES.has(op)
    ? Deferred.succeed(aboutToWrite, undefined).pipe(Effect.andThen(Deferred.await(quickDone).pipe(Effect.timeoutOption("3 seconds"))), Effect.andThen((f as Op)(...args)))
    : (f as Op)(...args)])) as unknown as VentureFsShape;
  return yield* Effect.all([
    Effect.exit(slow.pipe(Effect.provideService(VentureFs, paused))),
    Deferred.await(aboutToWrite).pipe(Effect.andThen(Effect.exit(quick)), Effect.tap(() => Deferred.succeed(quickDone, undefined))),
  ], { concurrency: "unbounded" });
}));

/** A workspace that holds one idea of p-1 and no profile yet. */
function workspace() {
  const ws = mkdtempSync(join(tmpdir(), "idea-race-"));
  const file = join(ws, "people/p-1/ideas/avocados.profile.json");
  mkdirSync(join(ws, "people/p-1/ideas"), { recursive: true });
  writeFileSync(join(ws, "naive-workspace.json"), JSON.stringify({ schema: "everything-ecosystem", name: "W", ventures: [] }));
  writeFileSync(join(ws, "people/p-1/ideas/avocados.json"), JSON.stringify({ id: "avocados", text: "Avocados near Austin", captured: "2026-12-01", status: "open" }));
  const act = (o: Omit<ActInput, "idea">) => actOnSlot(ws, { idea: "avocados", ...o });
  return {
    ws,
    slots: (): IdeaProfile["slots"] => (existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as IdeaProfile).slots : {}),
    lines: (): number => readFileSync(join(ws, "provenance.jsonl"), "utf8").trim().split("\n").length,
    read: (slot: string, value: unknown) => act({ slot, event: "read", value, words: "avocados", confidence: 0.9, agent: { id: "idea-slots" } }),
    set: (slot: string, value: unknown) => act({ slot, event: "set", value, by: "p-1" }),
    // A person confirms the reading they were shown: the one the slot holds when they are asked.
    confirm: (slot: keyof IdeaProfile["slots"]) => {
      const shown = (JSON.parse(readFileSync(file, "utf8")) as IdeaProfile).slots[slot];
      assert.ok(shown, `${slot} holds no reading to show`);
      return act({ slot, event: "confirm", by: "p-1", reading: readingId(shown) });
    },
    clear: (slot: string) => act({ slot, event: "clear", by: "p-1" }),
  };
}
const industry = (code: string) => ({ system: "naics", code });
/** Why an act failed, in the words it says, or an empty string when it went through. */
const said = (e: Exit.Exit<unknown, unknown>): string => (Exit.isSuccess(e) ? "" : String(e.cause));

test("PersonSayStands: a reading that was under way when the person set the slot never overwrites it", async () => {
  const { read, set, slots } = workspace();
  const [reading, person] = await during(read("industry", industry("52")), set("industry", industry("11")));
  assert.ok(Exit.isSuccess(person), "the person's act lands");
  assert.equal(slots().industry?.confirmed, true);
  assert.equal(slots().industry?.value?.code, "11");
  assert.match(said(reading), /never overwrites/, "the reading is told the person's say stands");
});

test("PersonSayStands: a reading that was under way when the person confirmed the slot never overwrites it", async () => {
  const { read, confirm, slots } = workspace();
  await runPromise(read("industry", industry("11")));
  const [reading, person] = await during(read("industry", industry("52")), confirm("industry"));
  assert.ok(Exit.isSuccess(person), "the person's act lands");
  assert.equal(slots().industry?.confirmed, true);
  assert.equal(slots().industry?.value?.code, "11");
  assert.match(said(reading), /never overwrites/);
});

test("a reading of one slot does not cost the person their set on another, with a profile there and without one", async () => {
  for (const before of ["no profile yet", "a profile"]) {
    const { read, set, slots } = workspace();
    if (before === "a profile") await runPromise(set("problem", "avocados are scarce"));
    const [reading, person] = await during(read("industry", industry("11")), set("ambition", "lifestyle"));
    assert.ok(Exit.isSuccess(reading) && Exit.isSuccess(person), before);
    assert.equal(slots().ambition?.confirmed, true, before);
    assert.equal(slots().ambition?.value, "lifestyle", before);
    assert.equal(slots().industry?.value?.code, "11", before);
  }
});

test("the person's set that lost the race to a reading of another slot lands too, with a profile there and without one", async () => {
  for (const before of ["no profile yet", "a profile"]) {
    const { read, set, slots, lines } = workspace();
    if (before === "a profile") await runPromise(set("problem", "avocados are scarce"));
    const [person, reading] = await during(set("ambition", "lifestyle"), read("industry", industry("11")));
    assert.ok(Exit.isSuccess(reading) && Exit.isSuccess(person), before);
    assert.equal(slots().ambition?.confirmed, true, before);
    assert.equal(slots().industry?.value?.code, "11", before);
    assert.equal(lines(), before === "a profile" ? 3 : 2, "one provenance line for each act that landed");
  }
});

test("the person's set, confirm and clear that lost the race still do what the person asked", async () => {
  const { read, set, confirm, clear, slots } = workspace();
  await during(set("industry", industry("11")), read("industry", industry("52")));
  assert.equal(slots().industry?.value?.code, "11", "a set stands over a reading that landed first");
  await runPromise(read("customer", { type: "consumer" }));
  const [confirmed] = await during(confirm("customer"), read("ambition", "lifestyle"));
  assert.ok(Exit.isSuccess(confirmed), "a confirm is not lost to a reading of another slot");
  assert.equal(slots().customer?.confirmed_by, "p-1");
  assert.equal(slots().ambition?.value, "lifestyle");
  await during(clear("industry"), read("place", { kind: "online" }));
  assert.equal(slots().industry, undefined);
  assert.deepEqual(slots().place?.value, { kind: "online" });
});

const sure = `let s = ""; for await (const c of process.stdin) s += c;
console.log(JSON.stringify({ model: "stand-in", answers: { industry: { type: "choice", choice: "52", confidence: 0.85 }, customer: { type: "choice", choice: "consumer", confidence: 0.9 }, ambition: { type: "choice", choice: "none", confidence: 0.9 }, online: { type: "noul", noul: 0.95 } } }));`;
const hear = (ws: string) => {
  writeFileSync(join(ws, "judge.mjs"), sure);
  return listen(ws, { idea: "avocados", words: "Avocados near Austin", send: true, cmd: [process.execPath, join(ws, "judge.mjs")] });
};

test("listen: a slot the person set meanwhile is left as they said, and the other slots are read", async () => {
  const { ws, set, slots } = workspace();
  const [heard, person] = await during(hear(ws), set("industry", industry("11")));
  assert.ok(Exit.isSuccess(heard) && Exit.isSuccess(person), said(heard));
  assert.deepEqual(heard.value.heard.filter((h) => h.wrote).map((h) => h.slot), ["customer", "place"]);
  assert.match(heard.value.heard.find((h) => h.slot === "industry")?.why ?? "", /never overwrites/);
  assert.deepEqual([slots().industry?.value?.code, slots().industry?.confirmed_by], ["11", "p-1"]);
  assert.deepEqual([slots().customer?.value, slots().place?.value], [{ type: "consumer" }, { kind: "online" }]);
});

test("six commands at once, each on its own slot: every one lands, with its provenance line", async () => {
  const { ws, slots, lines } = workspace();
  const values: Readonly<Record<string, string>> = { industry: '{"system":"naics","code":"11"}', offering: '["avocados"]', customer: '{"type":"consumer"}', problem: "scarce", place: '{"kind":"online"}', ambition: "lifestyle" };
  const codes = await Promise.all(Object.entries(values).map(([slot, value]) => new Promise<number | null>((done) => {
    spawn(process.execPath, [join(import.meta.dirname, "idea.ts"), ws, "set", "avocados", slot, "--value", value, "--by", "p-1"], { stdio: "ignore" }).on("close", done);
  })));
  assert.deepEqual(codes, [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(Object.keys(slots()).sort(), Object.keys(values).sort());
  assert.equal(lines(), 6);
});
