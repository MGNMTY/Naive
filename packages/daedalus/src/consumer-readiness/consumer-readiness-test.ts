// Unit and integration tests for Daedalus consumer readiness (consumer-readiness/README.md, EE-437 to EE-444).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { findRule } from "../rules/registry.ts";
import {
  capabilityNodeId,
  CONSUMER_READINESS_RULE,
  consumerStage,
  counts,
  evaluateConsumerReadiness,
  invertUsesEdges,
  isWellFormedAcceptance,
  lowerUnusedList,
  memberHash,
  missingFacts,
  parseCapabilityNodeId,
  realUseFromKitRun,
  rung,
  unused,
  type CapabilityFacts,
  type RealUse,
} from "./index.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(here, "../../../..");

const baseFacts = (overrides: Partial<CapabilityFacts> = {}): CapabilityFacts => ({
  id: capabilityNodeId("rule", "placement"),
  sort: "rule",
  name: "placement",
  consumers: ["naive-framework"],
  specified: true,
  tests: true,
  canary: true,
  released: "daedalus-v0.3.0",
  releasesSince: 0,
  realUses: [],
  accepted: null,
  ...overrides,
});

const validUse = (overrides: Partial<RealUse> = {}): RealUse => ({
  capability: capabilityNodeId("rule", "placement"),
  consumer: "naive-framework",
  from: "daedalus-v0.3.0",
  subject: { kind: "repository", id: "MGNMTY/naive-framework", commit: "abc1234" },
  run: { id: "run-1", required: true, merged: true },
  ...overrides,
});

test("packages/daedalus/src/consumer-readiness has zero imports from packages/naive (EE-511)", () => {
  const IMPORT_SPEC = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']([^"']+)["']/g;
  const files = readdirSync(here).filter((f) => f.endsWith(".ts"));
  assert.ok(files.length >= 5);
  for (const file of files) {
    const text = readFileSync(join(here, file), "utf8");
    for (const m of text.matchAll(IMPORT_SPEC)) {
      const spec = m[1]!;
      assert.ok(
        !spec.includes("packages/naive") && !spec.includes("/naive/"),
        `${file} must not import packages/naive: ${spec}`,
      );
    }
  }
});

test("capabilityNodeId and parseCapabilityNodeId round-trip all four sorts", () => {
  for (const sort of ["rule", "kind", "program", "standard"] as const) {
    const id = capabilityNodeId(sort, "placement");
    assert.equal(id, `daedalus:capability/${sort}/placement`);
    assert.deepEqual(parseCapabilityNodeId(id), { sort, name: "placement" });
  }
  assert.equal(parseCapabilityNodeId("invalid:id"), null);
});

test("memberHash is deterministic across object key ordering and CRLF normalization", () => {
  const h1 = memberHash({ b: 2, a: { y: "hello\r\nworld", x: 1 } });
  const h2 = memberHash({ a: { x: 1, y: "hello\nworld" }, b: 2 });
  const h3 = memberHash({ a: { x: 1, y: "hello\nworld!" }, b: 2 });
  assert.match(h1, /^[0-9a-f]{12}$/);
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test("rung derives all seven ordered rungs and enforces LadderOrdered", () => {
  assert.equal(rung(baseFacts({ consumers: [] })), "unasked");
  assert.equal(rung(baseFacts({ specified: false })), "asked");
  assert.equal(rung(baseFacts({ tests: false })), "specified");
  assert.equal(rung(baseFacts({ canary: false })), "built");
  assert.equal(rung(baseFacts({ released: null })), "canaried");
  assert.equal(rung(baseFacts({ realUses: [], accepted: "cmsg_123" })), "released");
  assert.equal(
    rung(baseFacts({ realUses: [validUse()], accepted: "cmsg_01TRojivaFzywKqAKrsycdv8HDrGhipGSPHtyV53RF2CTp" })),
    "proven",
  );

  // LadderOrdered: missing any earlier gate holds the rung below it even if realUses and accepted are present.
  assert.equal(
    rung(baseFacts({ canary: false, realUses: [validUse()], accepted: "cmsg_123" })),
    "built",
  );
  assert.equal(
    rung(baseFacts({ tests: false, realUses: [validUse()], accepted: "cmsg_123" })),
    "specified",
  );
});

test("Readiness.tla bug paths: corpus subject (testsprove), branch run (branchrun), missing person acceptance (noaccept), non-required/unmerged, and self-consumer", () => {
  const accepted = "cmsg_01TRojivaFzywKqAKrsycdv8HDrGhipGSPHtyV53RF2CTp";
  const facts = baseFacts({ accepted });

  // testsprove.cfg: corpus-case or seeded subject never counts.
  const corpusUse = validUse({ subject: { kind: "corpus-case", id: "corpus-case/model-readiness" } });
  assert.equal(counts(corpusUse, facts), false);
  assert.equal(rung({ ...facts, realUses: [corpusUse] }), "released");

  const seededUse = validUse({ subject: { kind: "seeded", id: "seeded/1" } });
  assert.equal(counts(seededUse, facts), false);

  // branchrun.cfg: kitRun from branch yields from: null and never counts.
  const branchFrom = realUseFromKitRun({ from: "branch" }, "daedalus-v0.3.0");
  assert.equal(branchFrom, null);
  const branchUse = validUse({ from: branchFrom });
  assert.equal(counts(branchUse, facts), false);
  assert.equal(rung({ ...facts, realUses: [branchUse] }), "released");

  // release provenance from kitRun matches released tag.
  const releaseFrom = realUseFromKitRun({ from: "release" }, "daedalus-v0.3.0");
  assert.equal(releaseFrom, "daedalus-v0.3.0");
  assert.equal(counts(validUse({ from: releaseFrom }), facts), true);

  // noaccept.cfg: counted real use without a valid person cmsg_ acceptance stays at released.
  assert.equal(isWellFormedAcceptance(null), false);
  assert.equal(isWellFormedAcceptance("agent-ok"), false);
  assert.equal(rung(baseFacts({ realUses: [validUse()], accepted: null })), "released");
  assert.equal(rung(baseFacts({ realUses: [validUse()], accepted: "not-a-person-id" })), "released");

  // Consequence: must be both required and merged.
  assert.equal(counts(validUse({ run: { id: "r2", required: false, merged: true } }), facts), false);
  assert.equal(counts(validUse({ run: { id: "r3", required: true, merged: false } }), facts), false);

  // Consumer: Daedalus itself can never be its own consumer, and undeclared consumers do not count.
  assert.equal(
    counts(validUse({ consumer: "daedalus" }), baseFacts({ consumers: ["daedalus", "naive-framework"] })),
    false,
  );
  assert.equal(counts(validUse({ consumer: "other-repo" }), facts), false);
});

test("Consumer.tla rules: unused flags unconsumed capabilities after N releases and NeverFlagsUsed holds", () => {
  const usedCap = baseFacts({ id: capabilityNodeId("rule", "placement"), consumers: ["naive-framework"], releasesSince: 5 });
  const freshUnused = baseFacts({ id: capabilityNodeId("rule", "fresh"), consumers: [], releasesSince: 1 });
  const staleUnused = baseFacts({ id: capabilityNodeId("rule", "stale"), consumers: [], releasesSince: 2 });
  const unreleasedUnused = baseFacts({ id: capabilityNodeId("rule", "wip"), consumers: [], released: null, releasesSince: 5 });

  const flagged = unused([usedCap, freshUnused, staleUnused, unreleasedUnused], 2);
  assert.deepEqual(flagged.map((c) => c.id), [staleUnused.id]);

  // Consumer stages follow none -> asked -> built -> released -> gone.
  assert.equal(consumerStage(baseFacts({ consumers: [], tests: false, released: null })), "none");
  assert.equal(consumerStage(baseFacts({ consumers: ["B6"], tests: false, released: null })), "asked");
  assert.equal(consumerStage(baseFacts({ consumers: ["B6"], tests: true, released: null })), "built");
  assert.equal(consumerStage(baseFacts({ released: "daedalus-v0.3.0" })), "released");
  assert.equal(consumerStage(baseFacts(), true), "gone");
});

test("invertUsesEdges takes check-view-interfaces Edge records, excludes daedalus self-uses, and sorts consumers", () => {
  const edges = [
    { from: "B6", to: "daedalus", member: "daedalus:capability/rule/placement" },
    { from: "A1", to: "daedalus", member: "daedalus:capability/rule/placement" },
    { from: "daedalus", to: "daedalus", member: "daedalus:capability/rule/placement" },
    { from: "B6", to: "daedalus", member: "daedalus:capability/rule/placement" },
  ];
  const inverted = invertUsesEdges(edges);
  assert.deepEqual(inverted.get("daedalus:capability/rule/placement"), ["A1", "B6"]);
});

test("evaluateConsumerReadiness reports missing facts, enforces shrink-only list, and lowerUnusedList never adds entries", () => {
  const capUnused = baseFacts({ id: capabilityNodeId("rule", "orphan"), consumers: [], releasesSince: 3 });
  const capUsed = baseFacts({ id: capabilityNodeId("rule", "used"), consumers: ["B6"], releasesSince: 3 });

  assert.ok(missingFacts(capUsed).includes("counted-real-use"));
  assert.ok(missingFacts(capUsed).includes("person-acceptance-id"));

  // Unlisted unused capability produces a finding; stale listed entry also produces a finding.
  const report = evaluateConsumerReadiness([capUnused, capUsed], {
    maxReleasesWithoutConsumer: 2,
    listed: { unused: [capUsed.id] },
  });
  assert.equal(report.readyForRelease, false);
  assert.equal(report.findings.length, 2);
  assert.ok(report.findings.some((f) => f.includes(capUnused.id) && f.includes("not listed")));
  assert.ok(report.findings.some((f) => f.includes(capUsed.id) && f.includes("--fix")));

  // --fix lowerUnusedList removes stale entries and never adds unlisted unused entries.
  const lowered = lowerUnusedList(report.unused, { says: "shrink only", unused: [capUsed.id] });
  assert.deepEqual(lowered, { says: "shrink only", unused: [] });

  // requireProven fails when capabilities are below proven.
  const strictReport = evaluateConsumerReadiness([capUsed], {
    maxReleasesWithoutConsumer: 2,
    listed: { unused: [] },
    requireProven: true,
  });
  assert.equal(strictReport.readyForRelease, false);
  assert.ok(strictReport.findings.some((f) => f.startsWith("readiness daedalus:capability/rule/used released:")));
});

test("daedalus:consumer-readiness rule is registered in the unified Rule Registry", () => {
  const rule = findRule(CONSUMER_READINESS_RULE.id);
  assert.ok(rule, "daedalus:consumer-readiness must be registered in RULES");
  assert.equal(rule.file, CONSUMER_READINESS_RULE.file);
  assert.equal(rule.list, CONSUMER_READINESS_RULE.list);
});

test("CLI runs cleanly with --json on repo root and fails non-zero on deliberate unused capability break, then --fix lowers stale list", () => {
  const checkScript = join(repoRoot, "packages/daedalus/src/consumer-readiness/check.ts");

  // 1. Clean run on repo root.
  const out = execFileSync("node", [checkScript, "--json"], { cwd: repoRoot, encoding: "utf8" });
  const parsed = JSON.parse(out) as { capabilities: unknown[]; findings: string[]; readyForRelease: boolean };
  assert.ok(parsed.capabilities.length >= 30);
  assert.deepEqual(parsed.findings, []);
  assert.equal(parsed.readyForRelease, true);

  // 2. Seeded temporary consumer repo: deliberate break with --max-releases 0 fails non-zero.
  const tmp = mkdtempSync(join(tmpdir(), "daedalus-cr-"));
  try {
    mkdirSync(join(tmp, "company"), { recursive: true });
    mkdirSync(join(tmp, "packages/daedalus/src/consumer-readiness"), { recursive: true });
    writeFileSync(join(tmp, "company/daedalus.json"), JSON.stringify({ release: "daedalus-v0.3.0" }, null, 2));
    writeFileSync(
      join(tmp, "packages/daedalus/src/consumer-readiness/unused.json"),
      JSON.stringify({ says: "test", unused: ["daedalus:capability/rule/stale-entry"] }, null, 2),
    );

    let failed = false;
    try {
      execFileSync("node", [checkScript, "--root", tmp, "--max-releases", "0"], { cwd: repoRoot, stdio: "pipe" });
    } catch (e) {
      failed = true;
      const err = e as { status?: number };
      assert.equal(err.status, 1);
    }
    assert.equal(failed, true, "deliberate unused capability must fail with exit code 1");

    // --fix removes stale entry from unused.json without adding new ones.
    execFileSync("node", [checkScript, "--root", tmp, "--max-releases", "2", "--fix"], { cwd: repoRoot, stdio: "pipe" });
    const afterFix = JSON.parse(
      readFileSync(join(tmp, "packages/daedalus/src/consumer-readiness/unused.json"), "utf8"),
    ) as { unused: string[] };
    assert.deepEqual(afterFix.unused, []);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
