throw new Error("not written yet: the rules build rule-tests-workers names for this file");
// The preflight (EE-339, D11): which changes are builds, and the state of a build from what main holds at the base.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { ProcessFake } from "../../effect-base/src/process.ts";
import { globRegExp } from "../../../packages/naive/src/records/index.ts";
import { kindOf, noSpecAdded, preflight, readiness, report, specHash, verified, viewFolder, wellFormedAgreement, type BuildRecord, type BuildSpec, type FiveStepEntry, type Main, type SpecEvidence } from "./preflight.ts";

const entry: FiveStepEntry = { id: "e1", date: "2026-12-15", lines: [{ paths: "packages/naive/src/engine/kinds/**", verdict: "keep", why: "kinds" }] };
const main: Main = { views: new Map([["D11", true]]), fiveStep: new Map([["e1", entry]]), decisions: new Map([["EE-339", "in-force"], ["EE-9", "proposed"]]), noSpec: new Set(["b5", "b6"]) };
const b5: BuildRecord = { id: "b5", realizes: ["D11"], five_step: "e1", decisions: ["EE-339"] };
const code = "packages/naive/src/engine/kinds/build.ts";

test("docs-only and dependency pins are exempt; an empty change and anything else is a build", () => {
  assert.equal(kindOf(["docs/master/D11-build-readiness/README.md", "docs/decisions/EE-339.json"]), "docs-only");
  assert.equal(kindOf(["package.json", "package-lock.json", "company/site/package.json", "tools/repos/effect/LLMS.md"]), "dependency-pin");
  assert.equal(kindOf(["package.json", "packages/daedalus/scripts/preflight.ts"]), "build");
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

// Gates 4 to 6 (D11 build specs). Written before the bodies: the acceptance tests of docs/master/daedalus/builds/d11-gates-4-6.json.
const theSpec: BuildSpec = {
  version: 1,
  kinds: [{ kind: "build", model: "docs/master/daedalus/models/build-spec", design_cfg: "BuildSpec.cfg", bug_cfgs: ["BuildSpecNoFreeze.cfg"] }],
  effect: ["tools/repos/effect/packages/effect/src/Schema.ts"],
  edge_cases: [{ source: "BuildSpecNoFreeze.cfg", case: "a frozen test changed", test: "packages/daedalus/scripts/preflight-test.ts" }],
  acceptance: ["packages/daedalus/scripts/preflight-test.ts"],
  skeleton: "abc123",
  frozen: ["packages/daedalus/scripts/preflight-test.ts"],
  agreed_by: "cmsg_01TRojivaFzywKqAKrsycdv8ECsHE439HGnFRzR7RaP3E5",
};
const b7: BuildRecord = { ...b5, id: "b7", spec: theSpec };
const good: SpecEvidence = {
  models: new Map([["docs/master/daedalus/models/build-spec/BuildSpec.cfg", { holds: true }], ["docs/master/daedalus/models/build-spec/BuildSpecNoFreeze.cfg", { holds: false }]]),
  skeletonAncestor: true,
  specHashAtSkeleton: null,
  tests: new Map([["packages/daedalus/scripts/preflight-test.ts", { failedAtSkeleton: true, passesAtHead: true }]]),
  frozenChanged: [],
};
const ev = (e: Partial<SpecEvidence>) => new Map([["b7", { ...good, specHashAtSkeleton: specHash(theSpec), ...e }]]);

test("spec 6: a build with no spec and not on no-spec-builds.json is decided", () => {
  const r = readiness([code], [{ ...b5, id: "b8" }], main);
  assert.equal(r.state, "decided");
  assert.deepEqual(r.failing, ["spec/b8"]);
});
test("spec 7: a build on no-spec-builds.json skips gates 4 to 6", () => {
  assert.equal(readiness([code], [b5], main).state, "ready");
});
test("spec 8: TLC must hold the design config and break each bug config", () => {
  assert.equal(readiness([code], [b7], main, ev({})).state, "ready");
  const bugHolds = readiness([code], [b7], main, ev({ models: new Map([...good.models, ["docs/master/daedalus/models/build-spec/BuildSpecNoFreeze.cfg", { holds: true }]]) }));
  assert.equal(bugHolds.state, "decided");
  assert.deepEqual(bugHolds.failing, ["model/docs/master/daedalus/models/build-spec/BuildSpecNoFreeze.cfg"]);
  const designBreaks = readiness([code], [b7], main, ev({ models: new Map([...good.models, ["docs/master/daedalus/models/build-spec/BuildSpec.cfg", { holds: false }]]) }));
  assert.equal(designBreaks.state, "decided");
  assert.equal(readiness([code], [b7], main).state, "decided", "no evidence for a spec never passes");
});
test("spec 9: a skeleton that is not an ancestor, a changed spec, or a malformed agreement is modeled", () => {
  assert.equal(readiness([code], [b7], main, ev({ skeletonAncestor: false })).state, "modeled");
  assert.deepEqual(readiness([code], [b7], main, ev({ specHashAtSkeleton: "other" })).failing, ["spec-hash/b7"]);
  assert.equal(readiness([code], [{ ...b7, spec: { ...theSpec, agreed_by: "trust me" } }], main, ev({})).state, "modeled");
  assert.equal(wellFormedAgreement("EE-342"), true);
  assert.equal(wellFormedAgreement("cmsg_01TRojivaFzywKqAKrsycdv8ECsHE439HGnFRzR7RaP3E5"), true);
  assert.equal(wellFormedAgreement("verified"), false);
});
test("spec 10: a test that passed at the skeleton, fails at the head, or a frozen path changed is encoded", () => {
  const t = (failedAtSkeleton: boolean, passesAtHead: boolean) => ev({ tests: new Map([["packages/daedalus/scripts/preflight-test.ts", { failedAtSkeleton, passesAtHead }]]) });
  assert.equal(readiness([code], [b7], main, t(false, true)).state, "encoded");
  assert.equal(readiness([code], [b7], main, t(true, false)).state, "encoded");
  const frozen = readiness([code], [b7], main, ev({ frozenChanged: ["packages/daedalus/scripts/preflight-test.ts"] }));
  assert.equal(frozen.state, "encoded");
  assert.deepEqual(frozen.failing, ["frozen/b7"]);
});
test("spec 11: no-spec-builds.json may only shrink, and the spec hash ignores the skeleton and the agreement", () => {
  assert.deepEqual(noSpecAdded(["a", "b"], ["a"]), []);
  assert.deepEqual(noSpecAdded(["a"], ["a", "c"]), ["c"]);
  assert.equal(specHash(theSpec), specHash({ ...theSpec, skeleton: "def456", agreed_by: "EE-1" }));
  assert.notEqual(specHash(theSpec), specHash({ ...theSpec, acceptance: [] }));
});

test("a five-step line holds one glob: a comma, space or brace list does not decode, since it would match no file (#741)", async () => {
  const { Schema } = await import("effect");
  const { FiveStepEntry } = await import("./preflight.ts");
  const line = (paths: string) => ({ id: "e", date: "2026-12-17", lines: [{ paths, verdict: "keep", why: "x" }] });
  assert.doesNotThrow(() => Schema.decodeUnknownSync(FiveStepEntry)(line("docs/reference/**")));
  for (const bad of ["docs/reference/**, doc-claims.lock.json", "a b", "docs/{a,b}/**"]) {
    assert.throws(() => Schema.decodeUnknownSync(FiveStepEntry)(line(bad)), /one glob per line/);
  }
});

test("every five-step entry on main decodes, one glob per line", async () => {
  const { Schema } = await import("effect");
  const { readdirSync, readFileSync } = await import("node:fs");
  const { FiveStepEntry, FIVE_STEP } = await import("./preflight.ts");
  const dir = new URL(`../../../${FIVE_STEP}/`, import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
    assert.doesNotThrow(() => Schema.decodeUnknownSync(FiveStepEntry)(JSON.parse(readFileSync(new URL(f, dir), "utf8"))), f);
  }
});
