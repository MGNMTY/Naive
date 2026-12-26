// Acceptance tests of the design a new build names (EE-564): a record main does not hold names a design that is there, or
// gives the reason it has none, and preflight refuses anything else.
//   node packages/daedalus/scripts/preflight-design-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Schema } from "effect";
import { ProcessFake } from "../../kernel/src/ports/process.ts";
import { BuildRecord, designNodes, preflight, report } from "./preflight.ts";

const spec = { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: ["t-test.ts"], skeleton: "abc", frozen: [], agreed_by: "EE-1" };
const base = { id: "b", realizes: ["D11"], five_step: "e", decisions: [], spec };
const HERE = "packages/a/invite.design.ts";
const record = (over: object = {}): BuildRecord => Schema.decodeUnknownSync(BuildRecord)({ ...base, ...over });
const failing = (r: BuildRecord, isNew = true) => designNodes([r], new Set(isNew ? [r.id] : []), new Set([HERE])).filter((n) => n.stage !== "done").map((n) => n.id);

test("a new build that names a design that is there passes, and so does one that says why it has none", () => {
  assert.deepEqual(failing(record({ design: HERE })), []);
  assert.deepEqual(failing(record({ no_design: "It repairs a script and touches no layer." })), []);
});

test("a new build that says nothing, or says both, is refused by name", () => {
  assert.deepEqual(failing(record()), ["spec/b/design"]);
  assert.deepEqual(failing(record({ design: HERE, no_design: "Both." })), ["spec/b/design"]);
});

test("a design that is not there, or a file that is not a design, is refused", () => {
  assert.deepEqual(failing(record({ design: "packages/a/gone.design.ts" })), ["spec/b/design"]);
  assert.deepEqual(designNodes([record({ design: "packages/a/x.ts" })], new Set(["b"]), new Set(["packages/a/x.ts"])).filter((n) => n.stage !== "done").map((n) => n.id), ["spec/b/design"]);
});

test("a reason of no words does not decode", () => {
  for (const no_design of ["", "   "]) assert.throws(() => record({ no_design }));
});

test("a plan, and a build main already holds, are not asked", () => {
  assert.deepEqual(failing(record({ plan: true, spec: { ...spec, acceptance: [] } })), []);
  assert.deepEqual(failing(record(), false), []);
});

/** The program, with git answered from `files` by `<ref>:<path>`. */
const run = (files: Record<string, string>) => {
  const ok = (stdout: string) => ({ status: 0, stdout, stderr: "" });
  return Effect.runPromise(preflight("/repo", "base", "HEAD").pipe(Effect.provide(ProcessFake(({ args = [] }) => {
    if (args[0] === "diff") return ok("packages/a/code.ts\ndocs/master/daedalus/builds/b.json\n");
    if (args[0] === "ls-tree") return ok("docs/master/D11-build-readiness\n");
    const text = files[args[1] ?? ""];
    return text === undefined ? { status: 128, stdout: "", stderr: "not found" } : ok(text);
  }))));
};
const { spec: _, ...noSpec } = base;
const MAIN = {
  "base:docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |",
  "base:docs/master/five-step/e.json": JSON.stringify({ id: "e", date: "2026-12-25", lines: [{ paths: "packages/a/**", verdict: "add", why: "x" }] }),
  "base:docs/master/no-spec-builds.json": JSON.stringify({ about: "x", builds: ["old"] }),
  "HEAD:docs/master/no-spec-builds.json": JSON.stringify({ about: "x", builds: ["old"] }),
};
const RECORD = "docs/master/daedalus/builds/b.json";

test("preflight asks a record main does not hold, and says how to answer", async () => {
  const r = await run({ ...MAIN, [`HEAD:${RECORD}`]: JSON.stringify(noSpec) });
  assert.ok(r.failing.includes("spec/b/design"));
  assert.match(report(r).join("\n"), /"design".*"no_design"/);
});

test("preflight finds the named design in the change, and does not ask a record main holds", async () => {
  const there = await run({ ...MAIN, [`HEAD:${RECORD}`]: JSON.stringify({ ...noSpec, design: HERE }), [`HEAD:${HERE}`]: "export const design = {};" });
  assert.ok(!there.failing.includes("spec/b/design"));
  const held = await run({ ...MAIN, [`base:${RECORD}`]: JSON.stringify(noSpec), [`HEAD:${RECORD}`]: JSON.stringify({ ...noSpec, decisions: [] , five_step: "e", realizes: ["D11", "D11"] }) });
  assert.ok(!held.failing.includes("spec/b/design"));
});
