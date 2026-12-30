/**
 * The watcher (EE-727): a build's state is worked out on every read and never stored; what is recorded is each CHANGE
 * of state, once, with the time it was seen. A state that goes back is a change like any other.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { changesOf, lastSeen, type Change } from "./watch.ts";

const AT = "2026-12-28T10:00:00Z";
const seen = (requirement: string, element: string, task: string) => ({ "Requirement Item": requirement, "Software System Element": element, Task: task });

test("the first time a build is seen, each of its things is recorded from no state", () => {
  assert.deepEqual(changesOf("b", null, seen("Described", "Identified", "Identified"), AT), [
    { build: "b", thing: "Requirement Item", from: "(no state)", to: "Described", at: AT },
    { build: "b", thing: "Software System Element", from: "(no state)", to: "Identified", at: AT },
    { build: "b", thing: "Task", from: "(no state)", to: "Identified", at: AT },
  ]);
});

test("a thing still in no state the first time is not recorded, and nothing is recorded when nothing changed", () => {
  assert.deepEqual(changesOf("b", null, seen("(no state)", "(no state)", "Identified"), AT).map((c) => c.thing), ["Task"]);
  assert.deepEqual(changesOf("b", seen("Described", "Identified", "Done"), seen("Described", "Identified", "Done"), AT), []);
});

test("only the thing that moved is recorded, and a move back is recorded like a move on", () => {
  assert.deepEqual(changesOf("b", seen("Implemented", "Developed", "In Progress"), seen("Described", "Developed", "Done"), AT), [
    { build: "b", thing: "Requirement Item", from: "Implemented", to: "Described", at: AT },
    { build: "b", thing: "Task", from: "In Progress", to: "Done", at: AT },
  ]);
});

test("where a build was last seen is read back from the recorded changes, the latest of each thing", () => {
  const log: Change[] = [
    { build: "b", thing: "Task", from: "(no state)", to: "Identified", at: "1" },
    { build: "c", thing: "Task", from: "(no state)", to: "Done", at: "2" },
    { build: "b", thing: "Task", from: "Identified", to: "In Progress", at: "3" },
    { build: "b", thing: "Requirement Item", from: "(no state)", to: "Described", at: "4" },
  ];
  assert.deepEqual(lastSeen(log, "b"), { "Requirement Item": "Described", Task: "In Progress" });
  assert.equal(lastSeen(log, "never"), null);
  assert.deepEqual(changesOf("b", lastSeen(log, "b"), seen("Described", "Identified", "In Progress"), AT).map((c) => [c.thing, c.from]), [["Software System Element", "(no state)"]]);
});
