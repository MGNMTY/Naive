// Unit and integration tests for the unified Daedalus Rule Registry (rule-registry/README.md, EE-392, EE-429 to EE-436).
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Schema } from "effect";
import { ProcessFake } from "../../../effect-base/src/process.ts";
import { dispatchRule } from "./dispatch.ts";
import { findRule, formatRulesHuman, formatRulesJson, listRules, RULES, shrinkOnlyBaselines } from "./registry.ts";
import { moveForSubject, Rule, ruleState, validateRegistry } from "./schema.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(here, "../../../..");

test("packages/daedalus/src/rules has zero imports from packages/naive (EE-511)", () => {
  const IMPORT_SPEC = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']([^"']+)["']/g;
  const files = readdirSync(here).filter((f) => f.endsWith(".ts"));
  assert.ok(files.length >= 4);
  for (const file of files) {
    const text = readFileSync(join(here, file), "utf8");
    for (const m of text.matchAll(IMPORT_SPEC)) {
      const spec = m[1]!;
      assert.ok(!spec.includes("packages/naive") && !spec.includes("/naive/"), `${file} must not import packages/naive: ${spec}`);
    }
  }
});

test("canonical RULES passes validateRegistry, Effect Schema decoding, and file/baseline existence", () => {
  assert.deepEqual(validateRegistry(RULES), []);
  assert.ok(RULES.length >= 30);

  const decodeRule = Schema.decodeUnknownSync(Rule);
  for (const r of RULES) {
    const decoded = decodeRule(r);
    assert.equal(decoded.id, r.id);
    assert.ok(existsSync(join(repoRoot, r.file)), `missing rule file for ${r.id}: ${r.file}`);
    if (r.list) {
      assert.ok(existsSync(join(repoRoot, r.list)), `missing baseline file for ${r.id}: ${r.list}`);
    }
  }
});

test("every check in packages/daedalus/corpus/checks.json is registered with identical id and file", () => {
  const corpusChecks = JSON.parse(
    readFileSync(join(repoRoot, "packages/daedalus/corpus/checks.json"), "utf8"),
  ) as { id: string; file: string }[];
  assert.ok(corpusChecks.length > 0);
  for (const c of corpusChecks) {
    const rule = findRule(c.id);
    assert.ok(rule, `corpus check ${c.id} must be registered in RULES`);
    assert.equal(rule.file, c.file, `file mismatch for ${c.id}`);
  }
});

test("ruleState derives all six states with retired and advisory precedence over failing", () => {
  assert.equal(ruleState({ registered: false, wired: true, advisory: false, required: true, lastRun: "pass", retired: false }), "written");
  assert.equal(ruleState({ registered: true, wired: false, advisory: false, required: true, lastRun: "pass", retired: false }), "written");
  assert.equal(ruleState({ registered: true, wired: true, advisory: false, required: false, lastRun: null, retired: false }), "registered");
  assert.equal(ruleState({ registered: true, wired: true, advisory: true, required: false, lastRun: "fail", retired: false }), "advisory");
  assert.equal(ruleState({ registered: true, wired: true, advisory: false, required: true, lastRun: "pass", retired: false }), "required");
  assert.equal(ruleState({ registered: true, wired: true, advisory: false, required: true, lastRun: "fail", retired: false }), "failing");
  assert.equal(ruleState({ registered: true, wired: true, advisory: false, required: true, lastRun: "fail", retired: true }), "retired");
  assert.equal(moveForSubject("kit"), "in-kit");
  assert.equal(moveForSubject("product"), "stays");
});

test("validateRegistry catches duplicate IDs, invalid IDs, unsorted IDs, blocked promotion, and severity mismatch", () => {
  const base = RULES[0]!;
  const dup = validateRegistry([base, base]);
  assert.ok(dup.some((f) => f.rule === "DuplicateRuleId" && f.ruleId === base.id));

  const badId = validateRegistry([{ ...base, id: "BAD_ID" }]);
  assert.ok(badId.some((f) => f.rule === "InvalidRuleId"));

  const unsorted = validateRegistry([RULES[1]!, RULES[0]!]);
  assert.ok(unsorted.some((f) => f.rule === "UnsortedRegistry"));

  const blocked = validateRegistry([{ ...base, lands: "required", severity: "error", before_required: ["threshold unset"] }]);
  assert.ok(blocked.some((f) => f.rule === "PromotionGateBlocked"));

  const mismatch = validateRegistry([{ ...base, lands: "advisory", severity: "error" }]);
  assert.ok(mismatch.some((f) => f.rule === "SeverityMismatch"));
});

test("findRule, listRules, shrinkOnlyBaselines, and formatters work cleanly", () => {
  assert.equal(findRule("daedalus:config-manifest")?.id, "daedalus:config-manifest");
  assert.equal(findRule("config-manifest")?.id, "daedalus:config-manifest");
  assert.equal(findRule("daedalus:unknown-rule"), undefined);

  const advisory = listRules({ lands: "advisory" });
  assert.equal(advisory.length, 7);
  assert.ok(advisory.some((r) => r.id === "daedalus:scan-packages"), "a weakness made public today stops no pull request (EE-794)");
  assert.ok(advisory.every((r) => r.severity === "advisory"));

  const baselines = shrinkOnlyBaselines();
  assert.ok(baselines.includes("packages/daedalus/src/checks/effect-foundation.json"));
  assert.ok(formatRulesHuman(advisory).includes("daedalus:first-consumer"));
  assert.equal((JSON.parse(formatRulesJson(advisory)) as unknown[]).length, 7);
});

test("dispatchRule refuses unknown and retired rule IDs and enforces advisory vs error exit semantics", async () => {
  const unknownErr = await Effect.runPromise(
    dispatchRule("daedalus:does-not-exist", { root: "/repo" }).pipe(
      Effect.flip,
      Effect.provide(ProcessFake()),
    ),
  );
  assert.equal(unknownErr._tag, "Refused");
  assert.match(unknownErr.message, /unknown rule id/);

  const retiredRule: Rule = {
    ...RULES[0]!,
    id: "daedalus:retired-example",
    retired: { on: "2026-12-20", why: "superseded", by: "Torian" },
  };
  const retiredErr = await Effect.runPromise(
    dispatchRule("daedalus:retired-example", { root: "/repo", rules: [retiredRule] }).pipe(
      Effect.flip,
      Effect.provide(ProcessFake()),
    ),
  );
  assert.equal(retiredErr._tag, "Refused");
  assert.match(retiredErr.message, /retired/);

  const tlcErr = await Effect.runPromise(
    dispatchRule("daedalus:tlc", { root: "/repo" }).pipe(
      Effect.flip,
      Effect.provide(ProcessFake()),
    ),
  );
  assert.equal(tlcErr._tag, "CannotRun");

  const passReport = await Effect.runPromise(
    dispatchRule("daedalus:view-header", { root: "/repo" }).pipe(
      Effect.provide(ProcessFake(() => ({ status: 0, stdout: "all good", stderr: "" }))),
    ),
  );
  assert.equal(passReport.ok, true);
  assert.equal(passReport.exitCode, 0);

  const failReport = await Effect.runPromise(
    dispatchRule("daedalus:view-header", { root: "/repo" }).pipe(
      Effect.provide(ProcessFake(() => ({ status: 1, stdout: "bad header", stderr: "" }))),
    ),
  );
  assert.equal(failReport.ok, false);
  assert.equal(failReport.exitCode, 1);

  const advisoryReport = await Effect.runPromise(
    dispatchRule("daedalus:draft", { root: "/repo" }).pipe(
      Effect.provide(ProcessFake(() => ({ status: 1, stdout: "advisory finding", stderr: "" }))),
    ),
  );
  assert.equal(advisoryReport.ok, true);
  assert.equal(advisoryReport.severity, "advisory");
  assert.equal(advisoryReport.exitCode, 1);

  const cannotRunErr = await Effect.runPromise(
    dispatchRule("daedalus:view-header", { root: "/repo" }).pipe(
      Effect.flip,
      Effect.provide(ProcessFake(() => ({ status: 2, stdout: "", stderr: "boom" }))),
    ),
  );
  assert.equal(cannotRunErr._tag, "CannotRun");
});

