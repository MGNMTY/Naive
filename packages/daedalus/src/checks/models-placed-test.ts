// Every model sits beside the view it checks (EE-361): the acceptance test of build record zones-split-models. It
// holds the move itself, not what a model says. One folder held every TLA+ and Lean model, so nothing but a reader's
// own path said which view a model belonged to. Each model now sits in its view's folder, or in the build method's
// partition when it models a part of the build method, and every reader finds a model by walking the tree instead of
// reading a root path.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../../..", import.meta.url).pathname;
const MASTER = "docs/master";
const WAS = `${MASTER}/models`;

/** Every model this move places: its folder name, and the folder under docs/master it now sits in. */
export const PLACED: readonly (readonly [string, string])[] = [
  ["beside", "B15-programs"],
  ["rerun", "B15-programs"],
  ["ask-first", "B15-programs"],
  ["action-effects", "B15-programs"],
  ["activity", "B15-programs"],
  ["ai-share", "B9-documents-and-snapshots"],
  ["arch-graph", "daedalus"],
  ["argument", "B6-decisions"],
  ["authority", "B12-authority-and-threat-model"],
  ["baseline", "A2-terms"],
  ["box-branches", "A1-the-box-and-its-zones"],
  ["box-erasure", "D13-hosted-platform"],
  ["box-history", "D13-hosted-platform"],
  ["box-import", "D13-hosted-platform"],
  ["box-lifecycle", "D13-hosted-platform"],
  ["box-messages", "B12-authority-and-threat-model"],
  ["box-upcasters", "B1-levels-0-to-6"],
  ["bug", "C2-2-products-apqc-2-0"],
  ["before-push", "daedalus"],
  ["build", "daedalus"],
  ["build-spec", "daedalus"],
  ["catch-up", "daedalus"],
  ["channel-kinds", "C5-channels-activities-conversations-identity-and-con"],
  ["channels", "C5-channels-activities-conversations-identity-and-con"],
  ["check-run", "daedalus"],
  ["claim", "daedalus"],
  ["commit-gate", "daedalus"],
  ["component", "B9-documents-and-snapshots"],
  ["consumer", "daedalus"],
  ["copy", "B9-documents-and-snapshots"],
  ["customer-interactions", "B17-nouns-definitions-and-metrics"],
  ["dated-master-record", "B7-ownership-and-master-records"],
  ["deadletter", "D1-the-levels-in-effect"],
  ["decision", "B6-decisions"],
  ["decision-merge", "B6-decisions"],
  ["derive", "B4-output-types-and-derivation"],
  ["disclosure", "C2-11-risk-and-compliance-apqc-11-0"],
  ["door-entity", "D4-durability-cluster-and-workers"],
  ["driven-port", "daedalus"],
  ["durable-run", "D4-durability-cluster-and-workers"],
  ["element-realization", "daedalus"],
  ["element-slot", "B1-levels-0-to-6"],
  ["engagement", "C3-relationships-stakeholder-profiles-and-the-engagem"],
  ["extension", "daedalus"],
  ["failure-modes-1-1-1", "B16-plans-verbs-and-requirements"],
  ["fan-out", "B15-programs"],
  ["gate-revisit", "C1-the-venture-and-the-13-functions"],
  ["goal", "C2-1-strategy-apqc-1-0"],
  ["graph-propagation", "A1-the-box-and-its-zones"],
  ["health-run", "daedalus"],
  ["hosted-worker", "D4-durability-cluster-and-workers"],
  ["idea-slot", "B5-needs-amendments-and-the-membership-test"],
  ["identity", "B12-authority-and-threat-model"],
  ["import-request", "B8-inputs-import-fail-request"],
  ["inherit", "daedalus"],
  ["keys", "B12-authority-and-threat-model"],
  ["last-look", "B15-programs"],
  ["last-release", "daedalus"],
  ["state-told", "daedalus"],
  ["two-askers", "B15-programs"],
  ["change-after", "B15-programs"],
  ["loop", "B15-programs"],
  ["master-record", "B7-ownership-and-master-records"],
  ["mechanism-binding", "B2-the-element-contract-icom"],
  ["meetings", "C4-meetings-and-scheduling"],
  ["method-run", "daedalus"],
  ["metering", "B11-outcomes-and-cost-metering"],
  ["metric", "B17-nouns-definitions-and-metrics"],
  ["need", "B5-needs-amendments-and-the-membership-test"],
  ["noun", "B17-nouns-definitions-and-metrics"],
  ["operators", "B14-operators"],
  ["one-task-call", "B15-programs"],
  ["out-of-tries", "B15-programs"],
  ["answer-again", "B15-programs"],
  ["held-chain", "B15-programs"],
  ["missing-records", "B15-programs"],
  ["product-status", "C2-2-products-apqc-2-0"],
  ["program-draft", "B12-authority-and-threat-model"],
  ["record-changed", "B2-the-element-contract-icom"],
  ["requirement-state", "daedalus"],
  ["split-intake", "B15-programs"],
  ["subject", "B9-documents-and-snapshots"],
  ["subject-question", "B15-programs"],
  ["subject-runs", "B15-programs"],
  ["owner-migration", "B7-ownership-and-master-records"],
  ["person-wait", "B15-programs"],
  ["process-authority", "daedalus"],
  ["phase", "C1-the-venture-and-the-13-functions"],
  ["plan", "B16-plans-verbs-and-requirements"],
  ["plugin-setup", "C5-channels-activities-conversations-identity-and-con"],
  ["port-contract", "daedalus"],
  ["prereq-lock", "B7-ownership-and-master-records"],
  ["publish", "B9-documents-and-snapshots"],
  ["quotes", "daedalus"],
  ["realizes", "daedalus"],
  ["readiness", "daedalus"],
  ["recipe", "B15-programs"],
  ["recommendation", "daedalus"],
  ["record-draft", "B7-ownership-and-master-records"],
  ["record-types", "D2-element-and-record-type-modules-in-effect"],
  ["relationship", "C3-relationships-stakeholder-profiles-and-the-engagem"],
  ["request-owner", "B15-programs"],
  ["retire", "B15-programs"],
  ["roadmap", "daedalus"],
  ["roadmap-exit", "daedalus"],
  ["roadmap-plan", "daedalus"],
  ["rule-life", "daedalus"],
  ["run-lifecycle", "B15-programs"],
  ["scope", "D1-the-levels-in-effect"],
  ["snapshot", "B9-documents-and-snapshots"],
  ["spec-life", "daedalus"],
  ["sandbox-sync", "D4-durability-cluster-and-workers"],
  ["worker-end", "D4-durability-cluster-and-workers"],
  ["staffing", "D4-durability-cluster-and-workers"],
  ["staleness", "B15-programs"],
  ["start", "C1-the-venture-and-the-13-functions"],
  ["storage-need", "B7-ownership-and-master-records"],
  ["support-case", "C2-6-customer-service-apqc-6-0"],
  ["system-of-record", "A3-the-outside-boundary-roles-system-of-record-capabi"],
  ["target-gap", "B11-outcomes-and-cost-metering"],
  ["team-seat", "D4-durability-cluster-and-workers"],
  ["tool-lock", "B14-operators"],
  ["trigger-cycle", "B15-programs"],
  ["heal", "daedalus"],
  ["qms", "daedalus"],
  ["unity", "daedalus"],
  ["vendor-fact", "daedalus"],
  ["admit", "kernel"],
  ["archive", "kernel"],
  ["chained-timer", "kernel"],
  ["node-test", "kernel"],
  ["closing-receiver", "kernel"],
  ["vocabulary-merge", "kernel"],
  ["causal-order", "kernel"],
  ["connector-key", "kernel"],
  ["edges", "kernel"],
  ["kind", "kernel"],
  ["asking-a-person", "A4-how-people-reach-the-box-channels-and-harnesses"],
  ["founder-email", "C5-channels-activities-conversations-identity-and-con"],
  ["outside-tool", "C5-channels-activities-conversations-identity-and-con"],
  ["statechart", "kernel"],
  ["timer", "kernel"],
  ["two-doors", "kernel"],
  ["version-pin", "B1-levels-0-to-6"],
  ["web-search", "B15-programs"],
  ["webapp", "D10-the-web-app"],
  ["wiring", "B10-wiring-hand-off-and-resource-lifetime"],
  ["work-instruction", "B15-programs"],
  ["workflow-run", "B15-programs"],
  ["workflows-as-effect", "D3-models-and-ai"],
];

/** The files that read the models, each of which must find them by walking the tree. */
const READERS: readonly string[] = [
  "packages/naive/src/checks/rule-map.ts",
  "packages/daedalus/src/checks/check-design-docs-models.ts",
  "packages/daedalus/src/testing/aspects-corpus-test.ts",
  "packages/daedalus/scripts/tla.ts",
];

/** Every folder directly under a `models` folder of docs/master: how a reader finds a model. */
export function modelFolders(): string[] {
  const out: string[] = [];
  for (const view of readdirSync(join(root, MASTER), { withFileTypes: true }).filter((e) => e.isDirectory())) {
    const models = join(root, MASTER, view.name, "models");
    if (!existsSync(models)) continue;
    for (const e of readdirSync(models, { withFileTypes: true })) if (e.isDirectory()) out.push(`${MASTER}/${view.name}/models/${e.name}`);
  }
  return out.sort();
}

test("no model is left in the one models folder", () => {
  assert.equal(existsSync(join(root, WAS)), false, `${WAS}/ still holds models; each one belongs beside the view it checks`);
});

test("every model sits in its view's folder, or in the build method's partition", () => {
  const missing = PLACED.filter(([model, view]) => !existsSync(join(root, MASTER, view, "models", model))).map(([model, view]) => `${MASTER}/${view}/models/${model}`);
  assert.deepEqual(missing, [], "not where this build places it");
});

test("the models a reader walking the tree finds are exactly the models this build places", () => {
  const placed = PLACED.map(([model, view]) => `${MASTER}/${view}/models/${model}`).sort();
  assert.deepEqual(modelFolders(), placed);
});

test("no reader holds a path under the one models folder", () => {
  const stale = READERS.filter((file) => readFileSync(join(root, file), "utf8").includes(`${WAS}/`));
  assert.deepEqual(stale, [], `each reader walks ${MASTER} for a models folder instead of reading one root path`);
});

test("every model case of the kit's corpus runs the folder its model now sits in", () => {
  const dir = join(root, "packages/daedalus/corpus/cases");
  const wrong: string[] = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const cases = JSON.parse(readFileSync(join(dir, file), "utf8")) as { id: string; source: { _tag: string; model?: string }; args?: string[] }[];
    for (const c of cases) {
      if (c.source._tag !== "model" || c.args === undefined) continue;
      const placed = PLACED.find(([model]) => model === c.source.model);
      const want = placed === undefined ? null : `${MASTER}/${placed[1]}/models/${placed[0]}`;
      if (c.args[0] !== want) wrong.push(`${file}: ${c.id} runs ${c.args[0]}, not ${want}`);
    }
  }
  assert.deepEqual(wrong, []);
});
