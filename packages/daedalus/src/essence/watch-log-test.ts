/**
 * The watcher's log (EE-727): one file of recorded changes, in one place. Seeing the same state twice adds nothing, and
 * a line that cannot be read is counted and passed over, never taken for a state.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { Files, memoryFs } from "../../../effect-base/src/fs.ts";
import { Layer } from "effect";
import { readChanges, watch } from "./watch.ts";

const LOG = "/git/daedalus/states.jsonl";
const seen = (requirement: string, element: string, task: string) => ({ "Requirement Item": requirement, "Software System Element": element, Task: task });
const on = <A, E>(fs: ReturnType<typeof memoryFs>, e: Effect.Effect<A, E, "kernel/Files">) => Effect.runPromise(e.pipe(Effect.provide(Layer.succeed(Files, fs))));

test("a first sight is recorded, the same sight again adds nothing, and a move adds one line", async () => {
  const fs = memoryFs();
  assert.equal((await on(fs, watch(LOG, "b", seen("Described", "Identified", "Identified"), "1"))).length, 3);
  assert.deepEqual(await on(fs, watch(LOG, "b", seen("Described", "Identified", "Identified"), "2")), []);
  assert.deepEqual(await on(fs, watch(LOG, "b", seen("Described", "Identified", "In Progress"), "3")), [{ build: "b", thing: "Task", from: "Identified", to: "In Progress", at: "3" }]);
  assert.equal((await on(fs, readChanges(LOG))).changes.length, 4);
});

test("no log yet reads as no changes, and two builds do not see each other's states", async () => {
  const fs = memoryFs();
  assert.deepEqual(await on(fs, readChanges(LOG)), { changes: [], unreadable: 0 });
  await on(fs, watch(LOG, "b", seen("(no state)", "(no state)", "Done"), "1"));
  assert.equal((await on(fs, watch(LOG, "c", seen("(no state)", "(no state)", "Done"), "2"))).length, 1);
});

test("a line that cannot be read is counted and passed over", async () => {
  const fs = memoryFs({ [LOG]: `\n{"build":"b","thing":"Task","from":"(no state)","to":"Done","at":"1"}\n\n{"build":"b","thi` });
  assert.deepEqual(await on(fs, readChanges(LOG)), { changes: [{ build: "b", thing: "Task", from: "(no state)", to: "Done", at: "1" }], unreadable: 1 });
  assert.deepEqual(await on(fs, watch(LOG, "b", seen("(no state)", "(no state)", "Done"), "2")), []);
});
