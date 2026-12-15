// The preflight (EE-339, D11): which changes are builds, and the state of a build from what main holds at the base.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { ProcessFake } from "../packages/naive/src/core/effect/process.ts";
import { globRegExp } from "../packages/naive/src/records/index.ts";
import { kindOf, preflight, readiness, report, verified, viewFolder, type BuildRecord, type FiveStepEntry, type Main } from "./preflight.ts";

const entry: FiveStepEntry = { id: "e1", date: "2026-12-15", lines: [{ paths: "packages/naive/src/engine/kinds/**", verdict: "keep", why: "kinds" }] };
const main: Main = { views: new Map([["D11", true]]), fiveStep: new Map([["e1", entry]]), decisions: new Map([["EE-339", "in-force"], ["EE-9", "proposed"]]) };
const b5: BuildRecord = { id: "b5", realizes: ["D11"], five_step: "e1", decisions: ["EE-339"] };
const code = "packages/naive/src/engine/kinds/build.ts";

test("docs-only and dependency pins are exempt; an empty change and anything else is a build", () => {
  assert.equal(kindOf(["docs/master/D11-build-readiness/README.md", "docs/decisions/EE-339.json"]), "docs-only");
  assert.equal(kindOf(["package.json", "package-lock.json", "site/package.json", "repos/effect/LLMS.md"]), "dependency-pin");
  assert.equal(kindOf(["package.json", "scripts/preflight.ts"]), "build");
  assert.equal(kindOf([]), "build");
  assert.equal(readiness(["README.md"], [], main).state, "exempt");
});
test("ready when the view is verified, the path covered and the decision in force", () => {
  assert.equal(readiness([code, "docs/master/builds/b5.json"], [b5], main).state, "ready");
});
test("a code change with no build record is unplanned", () => {
  const r = readiness([code], [], main);
  assert.equal(r.state, "unplanned");
  assert.deepEqual(r.failing, ["build-record"]);
});
test("a view that is missing or not verified, or no view at all, is unplanned", () => {
  assert.equal(readiness([code], [{ ...b5, realizes: ["D12"] }], main).state, "unplanned");
  assert.equal(readiness([code], [b5], { ...main, views: new Map([["D11", false]]) }).state, "unplanned");
  assert.deepEqual(readiness([code], [{ ...b5, realizes: [] }], main).failing, ["view/(none named)"]);
});
test("a five-step entry missing on main is unplanned, and a path no line covers is designed", () => {
  assert.deepEqual(readiness([code], [{ ...b5, five_step: "nope" }], main).failing, ["five-step/nope"]);
  const r = readiness([code, "scripts/other.ts"], [b5], main);
  assert.equal(r.state, "designed");
  assert.deepEqual(r.failing, ["path/scripts/other.ts"]);
});
test("a trailing ** in a five-step line covers files at any depth below it", () => {
  const lean = globRegExp("packages/naive/lean/**");
  assert.ok(lean.test("packages/naive/lean/README.md"));
  assert.ok(lean.test("packages/naive/lean/Naive/Generated/GraphTables.lean"));
  assert.ok(!lean.test("packages/naive/leaner/x.lean"));
  assert.ok(globRegExp("a/**/b.json").test("a/b.json") && globRegExp("a/**/b.json").test("a/x/y/b.json"));
  assert.ok(!globRegExp("a/*.json").test("a/x/b.json"));
  // A caller may put its own control character in the pattern (engine/signals.ts marks a capture with \u0001).
  assert.ok(globRegExp("a/\u0001.json").test("a/\u0001.json") && !globRegExp("a/\u0001.json").test("a/xyz.json"));
  const nested = { ...main, fiveStep: new Map([["e1", { ...entry, lines: [{ paths: "packages/naive/src/engine/**", verdict: "keep" as const, why: "engine" }] }]]) };
  assert.equal(readiness(["packages/naive/src/engine/kinds/deep/build.ts"], [b5], nested).state, "ready");
});
test("a decision not in force, or not on main, is passed", () => {
  assert.equal(readiness([code], [{ ...b5, decisions: ["EE-9"] }], main).state, "passed");
  assert.deepEqual(readiness([code], [{ ...b5, decisions: ["EE-404"] }], main).failing, ["decision/EE-404"]);
});
test("a merge group's builds are read as one: a path is covered by any build's entry", () => {
  const other: BuildRecord = { id: "b6", realizes: ["D11"], five_step: "e2", decisions: [] };
  const e2: FiveStepEntry = { id: "e2", date: "2026-12-15", lines: [{ paths: "scripts/*.ts", verdict: "add", why: "x" }] };
  assert.equal(readiness([code, "scripts/other.ts"], [b5, other], { ...main, fiveStep: new Map([["e1", entry], ["e2", e2]]) }).state, "ready");
});
test("views are found by id and verified from the header", () => {
  assert.equal(viewFolder(["C2-1-strategy-apqc-1-0", "D11-build-readiness", "D1-the-levels-in-effect"], "C2.1"), "C2-1-strategy-apqc-1-0");
  assert.equal(viewFolder(["D11-build-readiness", "D1-the-levels-in-effect"], "D1"), "D1-the-levels-in-effect");
  assert.equal(verified("| Fold pass | new 2026-12-15, verified by Torian 13:14Z |"), true);
  assert.equal(verified("| Fold pass | new 2026-12-15 |\nverified by nobody"), false);
});
test("the report names the gate and what fails it", () => {
  const lines = report(readiness([code, "scripts/other.ts"], [b5], main));
  assert.match(lines[0]!, /^FAIL {2}build b5: designed, because not every changed code path is covered/);
  assert.equal(lines[1], "  path/scripts/other.ts");
});

// The program end to end, with git answered by a fake: gates read the base, the build record the head.
test("preflight reads the build record at the head and every gate at the base", async () => {
  const files: Record<string, string> = {
    "HEAD:docs/master/builds/b5.json": JSON.stringify(b5),
    "base:docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |",
    "base:docs/master/five-step/e1.json": JSON.stringify(entry),
    "base:docs/decisions/EE-339.json": JSON.stringify({ status: "in-force" }),
  };
  const ok = (stdout: string) => ({ status: 0, stdout, stderr: "" });
  const layer = ProcessFake(({ args = [] }) => {
    if (args[0] === "diff") return ok(`${code}\ndocs/master/builds/b5.json\n`);
    if (args[0] === "ls-tree") return ok("docs/master/D11-build-readiness\ndocs/master/README.md\n");
    const text = files[args[1] ?? ""];
    return text === undefined ? { status: 128, stdout: "", stderr: "not found" } : ok(text);
  });
  const r = await Effect.runPromise(preflight("/repo", "base", "HEAD").pipe(Effect.provide(layer)));
  assert.equal(r.state, "ready");
  assert.deepEqual(r.builds, ["b5"]);
});
