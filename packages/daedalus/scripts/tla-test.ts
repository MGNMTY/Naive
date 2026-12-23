// The pinned TLC runner (D11 gate 4): what an exit status means, and which module a config checks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { moduleFor, partFor, tlaJar, tlcArgs, verdict } from "./tla.ts";

test("exit 0 holds, 10 to 14 is a violation, anything else is TLC failing to run", () => {
  assert.equal(verdict(0), "holds");
  for (const s of [10, 11, 12, 13, 14]) assert.equal(verdict(s), "breaks");
  for (const s of [1, 9, 15, 75, 150, 255, null]) assert.equal(verdict(s), null);
});
test("a config checks the folder's one module, or the longest module its name starts with", () => {
  assert.equal(moduleFor(["Build.tla", "cached.cfg", "derived.cfg"], "cached.cfg"), "Build.tla");
  assert.equal(moduleFor(["Meeting.tla", "MeetingWalk.tla", "MeetingWalkBugAgentMoves.cfg"], "MeetingWalkBugAgentMoves.cfg"), "MeetingWalk.tla");
  assert.equal(moduleFor(["NoneFound.tla", "NoneFound_TTrace_1.tla"], "nonefound-design.cfg"), "NoneFound.tla");
  assert.equal(moduleFor(["RunVersion.tla", "Staleness.tla"], "rv-design.cfg"), undefined);
});
test("the jar is found with no service supplied, because a released kit may know the services by other keys", async () => {
  const before = process.env["TLA2TOOLS"];
  process.env["TLA2TOOLS"] = "/nowhere/tla2tools.jar";
  try {
    const failed = await Effect.runPromise(Effect.flip(tlaJar()));
    assert.match(failed.message, /cannot read \/nowhere\/tla2tools\.jar/);
  } finally {
    if (before === undefined) delete process.env["TLA2TOOLS"]; else process.env["TLA2TOOLS"] = before;
  }
});
test("each run unpacks TLC's standard modules in its own folder, so two runs at once never read a half-written one", () => {
  const args = (meta: string) => tlcArgs("/jars/tla2tools.jar", meta, "design.cfg", "Inherit.tla");
  assert.ok(args("/tmp/naive-tlc-a").includes("-Djava.io.tmpdir=/tmp/naive-tlc-a"));
  assert.ok(args("/tmp/naive-tlc-b").includes("-Djava.io.tmpdir=/tmp/naive-tlc-b"));
  assert.ok(args("/tmp/naive-tlc-a").indexOf("-Djava.io.tmpdir=/tmp/naive-tlc-a") < args("/tmp/naive-tlc-a").indexOf("tlc2.TLC"), "a java option goes before the class");
});
test("two runs that both download the jar write to two files beside it", () => {
  assert.notEqual(partFor("/cache/tla2tools.jar", 1), partFor("/cache/tla2tools.jar", 2));
  assert.match(partFor("/cache/tla2tools.jar", 1), /^\/cache\//);
});
