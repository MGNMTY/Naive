// A person confirms an idea slot in exactly the words they were shown (EE-279). `naive idea show` prints, under each
// reading that waits, the words it was read from and the command that confirms those words. When another reading lands
// between the showing and the confirming, that command is refused, writes nothing and shows the new words with their
// own command. Every printed command is run as it was printed, once
// through the naive command line and then through the module it runs.
//
//   node --test packages/naive/src/engine/idea-words-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Deferred, Effect, Exit } from "effect";
import { nodeFs, VentureFs, type VentureFsShape } from "../core/effect/fs.ts";
import { runPromise } from "../core/effect/run.ts";
import type { IdeaProfile } from "../records/types/records.d.ts";
import { actOnSlot } from "./idea.ts";

for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, v);
const IDEA = join(import.meta.dirname, "idea.ts");
const NAIVE = join(import.meta.dirname, "../interfaces/cli/naive.ts");

/** A workspace that holds one idea of p-1 and a reading of its problem slot. */
function workspace() {
  const ws = mkdtempSync(join(tmpdir(), "idea-words-"));
  const file = join(ws, "people/p-1/ideas/avocados.profile.json");
  mkdirSync(join(ws, "people/p-1/ideas"), { recursive: true });
  writeFileSync(join(ws, "naive-workspace.json"), JSON.stringify({ schema: "everything-ecosystem", name: "W", ventures: [] }));
  writeFileSync(join(ws, "people/p-1/ideas/avocados.json"), JSON.stringify({ id: "avocados", text: "Avocados near Austin", captured: "2026-12-01", status: "open" }));
  const node = (args: readonly string[]) => { const r = spawnSync(process.execPath, args, { cwd: ws, encoding: "utf8" }); return { status: r.status, out: r.stdout + r.stderr }; };
  const naive = (args: readonly string[]) => node([IDEA, ws, ...args]);
  const read = (value: string, words: string, confidence = "0.9"): void => {
    const r = naive(["read", "avocados", "problem", "--value", value, "--words", words, "--confidence", confidence]);
    assert.equal(r.status, 0, r.out);
  };
  read("avocados are scarce", "hard to find");
  return {
    ws, naive, read,
    cli: (args: readonly string[]) => node([NAIVE, "idea", ...args]),
    slot: () => (JSON.parse(readFileSync(file, "utf8")) as IdeaProfile).slots.problem,
    bytes: (): string => readFileSync(file, "utf8") + readFileSync(join(ws, "provenance.jsonl"), "utf8"),
  };
}

/** The confirm command a text prints for the problem slot, as arguments of `naive idea`. */
const printed = (text: string): string[] => {
  const line = /naive idea (confirm \S+ problem --reading \S+ --by p-1)/.exec(text);
  assert.ok(line?.[1], `no confirm command in: ${text}`);
  return line[1].split(" ");
};

test("show prints the words of a waiting reading and the command that confirms them, and the command confirms them", () => {
  const { naive, cli, slot } = workspace();
  const shown = cli(["show", "avocados"]).out;
  assert.match(shown, /avocados are scarce/);
  assert.match(shown, /hard to find/);
  const done = cli(printed(shown));
  assert.equal(done.status, 0, done.out);
  assert.match(done.out, /avocados are scarce/, "it says which words were confirmed");
  assert.deepEqual([slot()?.value, slot()?.confirmed_by], ["avocados are scarce", "p-1"]);
  assert.match(naive(printed(shown)).out, /already, nothing written/);
  assert.doesNotMatch(naive(["show", "avocados"]).out, /--reading/, "a confirmed slot asks for nothing");
});

test("next prints the same words and command, and --json carries them", () => {
  const { ws, naive, slot } = workspace();
  for (const s of ["industry", "place", "offering"]) {
    const value = s === "industry" ? '{"system":"naics","code":"11"}' : s === "place" ? '{"kind":"online"}' : '["avocados"]';
    assert.equal(naive(["set", "avocados", s, "--value", value, "--by", "p-1"]).status, 0, ws);
  }
  const next = naive(["next", "avocados"]).out;
  assert.match(next, /avocados are scarce/);
  assert.match(next, /hard to find/);
  const json = JSON.parse(naive(["next", "avocados", "--json"]).out) as { value: unknown; words: string; confirm: string };
  assert.deepEqual([json.value, json.words], ["avocados are scarce", "hard to find"]);
  assert.deepEqual(printed(json.confirm), printed(next));
  assert.equal(naive(printed(next)).status, 0);
  assert.equal(slot()?.confirmed, true);
});

for (const [what, value, words] of [
  ["another value", "avocados cost too much", "hard to find"],
  ["the same value read from other words", "avocados are scarce", "never any in the shop"],
] as const) {
  test(`a confirm of a reading replaced by ${what} is refused, writes nothing, and shows the new words to confirm`, () => {
    const { naive, read, slot, bytes } = workspace();
    const command = printed(naive(["show", "avocados"]).out);
    read(value, words);
    const before = bytes();
    const late = naive(command);
    assert.equal(late.status, 1, late.out);
    assert.match(late.out, /nothing was written/);
    assert.ok(late.out.includes(value) && late.out.includes(words), late.out);
    assert.equal(bytes(), before);
    assert.equal(slot()?.confirmed, undefined);
    assert.equal(naive(printed(late.out)).status, 0, "the command it shows confirms the new words");
    assert.deepEqual([slot()?.value, slot()?.words, slot()?.confirmed_by], [value, words, "p-1"]);
  });
}

test("the same words read again, only surer, are still the words shown", () => {
  const { naive, read, slot } = workspace();
  const command = printed(naive(["show", "avocados"]).out);
  read("avocados are scarce", "hard to find", "0.95");
  assert.equal(naive(command).status, 0);
  assert.equal(slot()?.confirmed, true);
});

test("a confirm of old words over a slot the person has since set or cleared is refused", () => {
  const { naive, slot, bytes } = workspace();
  const command = printed(naive(["show", "avocados"]).out);
  assert.equal(naive(["set", "avocados", "problem", "--value", "avocados bruise", "--by", "p-1"]).status, 0);
  const before = bytes();
  const late = naive(command);
  assert.equal(late.status, 1, late.out);
  assert.match(late.out, /avocados bruise/);
  assert.equal(bytes(), before);
  assert.equal(naive(["clear", "avocados", "problem", "--by", "p-1"]).status, 0);
  assert.equal(naive(command).status, 1);
  assert.equal(slot(), undefined);
});

test("a --reading with nothing after it is refused, not taken as no reading named", () => {
  const { naive, slot } = workspace();
  for (const args of [["--by", "p-1", "--reading"], ["--reading", "", "--by", "p-1"], ["--reading", "--by", "p-1"]]) {
    const r = naive(["confirm", "avocados", "problem", ...args]);
    assert.equal(r.status, 1, r.out);
    assert.equal(slot()?.confirmed, undefined);
  }
});

test("at a terminal, a confirm that names no reading is refused with the words and the command", { skip: process.platform !== "linux" && "script(1) takes other arguments here" }, () => {
  const { ws, naive, slot } = workspace();
  const r = spawnSync("script", ["-qec", `'${process.execPath}' '${NAIVE}' idea confirm avocados problem --by p-1`, "/dev/null"], { cwd: ws, encoding: "utf8" });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /avocados are scarce/);
  assert.equal(slot()?.confirmed, undefined);
  assert.equal(naive(printed(r.stdout)).status, 0);
  assert.equal(slot()?.confirmed, true);
});

const MUTATES = new Set(["writeText", "append", "createExclusive", "rename", "remove", "link"]);
test("a reading that lands after the confirm began and before it holds the profile is not confirmed", async () => {
  const { ws, naive, slot } = workspace();
  const reading = printed(naive(["show", "avocados"]).out)[4];
  type Op = (...args: unknown[]) => Effect.Effect<unknown, unknown>;
  const [confirming, other] = await runPromise(Effect.gen(function* () {
    const began = yield* Deferred.make<void>();
    const landed = yield* Deferred.make<void>();
    const paused = Object.fromEntries(Object.entries(nodeFs).map(([op, f]) => [op, (...args: unknown[]) => MUTATES.has(op)
      ? Deferred.succeed(began, undefined).pipe(Effect.andThen(Deferred.await(landed)), Effect.andThen((f as Op)(...args)))
      : (f as Op)(...args)])) as unknown as VentureFsShape;
    return yield* Effect.all([
      Effect.exit(actOnSlot(ws, { idea: "avocados", slot: "problem", event: "confirm", by: "p-1", reading }).pipe(Effect.provideService(VentureFs, paused))),
      Deferred.await(began).pipe(
        Effect.andThen(Effect.exit(actOnSlot(ws, { idea: "avocados", slot: "problem", event: "read", value: "avocados bruise", words: "always bruised", confidence: 0.9, agent: { id: "idea-slots" } }))),
        Effect.tap(() => Deferred.succeed(landed, undefined))),
    ], { concurrency: "unbounded" });
  }));
  assert.ok(Exit.isSuccess(other), "the reading lands");
  assert.ok(Exit.isFailure(confirming), "the confirm of the old words is refused");
  assert.match(String(confirming.cause), /avocados bruise/);
  assert.deepEqual([slot()?.value, slot()?.confirmed], ["avocados bruise", undefined]);
});
