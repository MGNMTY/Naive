// Tests the supply-chain function's code steps (each in the folder of the element it serves): each one on the coaching example
// venture, which is a real business folder, and on an in-memory business (MemoryFs) for the case the example does not
// hold. It also holds CODE_STEPS to the functions the file exports.
//
//   node packages/naive/src/functions/supply-chain/code-steps-test.ts

import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { MemoryFs, NodeFs } from "../../core/effect/fs.ts";
import type { StepContext } from "../../engine/program/code.ts";
import { CODE_STEPS } from "./code-steps.ts";
import * as f0 from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.6-manage-collaborative-replenishment-planning/manage-collaborative-replenishment-planning.ts";
import * as f1 from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.5-plan-for-preventive-maintenance/plan-for-preventive-maintenance.ts";
import * as f2 from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/4.3.1.6-request-unplanned-maintenance/request-unplanned-maintenance.ts";
import * as f3 from "./4.3-produce-assemble-test-product/4.3.1-schedule-production/build-equipment-failed.ts";
import * as f4 from "./4.3-produce-assemble-test-product/4.3.2-produce-assemble-product/4.3.2.3-report-maintenance-issues/report-maintenance-issues.ts";
import * as f5 from "./4.3-produce-assemble-test-product/holds-build-equipment.ts";
import * as f6 from "./4.3-produce-assemble-test-product/what-the-rules-read.ts";
import * as f7 from "./4.4-manage-logistics-and-warehousing/4.4.3-operate-warehousing/4.4.3.6-track-third-party-logistics-storage-and-shipping-performance/track-third-party-logistics-storage-and-shipping-performance.ts";
import * as f8 from "./uses-third-party-logistics.ts";
import * as f9 from "./what-the-rules-read.ts";

const own = { ...f0, ...f1, ...f2, ...f3, ...f4, ...f5, ...f6, ...f7, ...f8, ...f9 };
import { codeStep, keyOf } from "../../engine/program/code.ts";

const { buildEquipmentFailed, holdsBuildEquipment, usesThirdPartyLogistics } = own;

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };

/** The coaching example venture, a real business folder: eight suppliers, none a 3PL, and two production assets in use. */
const COACHING = fileURLToPath(new URL("../../records/examples/coaching/ventures/steadfast", import.meta.url));
const onDisk = <A>(e: Effect.Effect<A, unknown, "kernel/Files">): A => Effect.runSync(e.pipe(Effect.provide(NodeFs)));
const inMemory = <A>(files: Record<string, unknown>, e: Effect.Effect<A, unknown, "kernel/Files">): A =>
  Effect.runSync(e.pipe(Effect.provide(MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))))));
const ctx = (dir: string, workflow: string, step: string): StepContext => ({ dir, workflow, run: "r1", step });

// ---- A third party stores, ships or reorders the venture's goods.
const coachingThird = onDisk(usesThirdPartyLogistics(ctx(COACHING, "supply-chain/4-4-3-operate-warehousing", "track-third-party-logistics-storage-and-shipping-performance")));
expect("the coaching venture uses no third-party logistics provider, so the rule does not hold",
  !coachingThird.holds && /no supplier in the list is a warehouse or a logistics provider/.test(coachingThird.why), coachingThird);
const supplier = (id: string, kind: string, status = "approved") => ({ id, name: id, supplies: ["freight"], kind, status });
const withThird = inMemory({ "/v/supply-chain/suppliers/parts.json": supplier("parts", "manufacturer"), "/v/supply-chain/suppliers/store-it.json": supplier("store-it", "warehouse"), "/v/supply-chain/suppliers/old-3pl.json": supplier("old-3pl", "logistics", "retired") },
  usesThirdPartyLogistics(ctx("/v", "supply-chain/4-4-3-operate-warehousing", "track-third-party-logistics-storage-and-shipping-performance")));
expect("an approved warehouse supplier holds the rule, and a retired logistics supplier is left out",
  withThird.holds && /holds 1 third-party logistics provider: store-it \(warehouse\)/.test(withThird.why), withThird);

// ---- The venture holds equipment, tooling or test gear a build depends on.
const coachingKit = onDisk(holdsBuildEquipment(ctx(COACHING, "supply-chain/4-3-2-produce-assemble-product", "report-maintenance-issues")));
expect("the coaching venture's register holds production equipment in use, so the rule holds",
  coachingKit.holds && /2 items of production or lab equipment: camera-kit \(owned, in-use\), squat-rack \(owned, in-use\)/.test(coachingKit.why), coachingKit);
const asset = (id: string, category: string, status = "in-use") => ({ id, name: id, category, holds_data: false, custodian: null, acquired: "2026-01-01", cost: 1, currency: "USD", ownership: "owned", status });
const noKit = inMemory({ "/v/assets/register/laptop.json": asset("laptop", "computer"), "/v/assets/register/old-rig.json": asset("old-rig", "production-equipment", "disposed") },
  holdsBuildEquipment(ctx("/v", "supply-chain/4-3-2-produce-assemble-product", "report-maintenance-issues")));
expect("a register of computers and a disposed rig does not hold the rule",
  !noKit.holds && /holds no production or lab equipment in use/.test(noKit.why), noKit);

// ---- Equipment or tooling a build depends on has failed.
const coachingFailed = onDisk(buildEquipmentFailed(ctx(COACHING, "supply-chain/4-3-1-schedule-production", "request-unplanned-maintenance")));
expect("nothing in the coaching register is in repair, so no equipment has failed",
  !coachingFailed.holds && /no production or lab asset in the register is in repair/.test(coachingFailed.why), coachingFailed);
const broken = inMemory({ "/v/assets/register/press.json": asset("press", "production-equipment", "in-repair"), "/v/assets/register/bench.json": asset("bench", "lab-equipment") },
  buildEquipmentFailed(ctx("/v", "supply-chain/4-3-1-schedule-production", "request-unplanned-maintenance")));
expect("a production asset in repair holds the rule and names it", broken.holds && /marks 1 item in repair: press/.test(broken.why), broken);

// ---- Both steps on the failed-equipment `when`, the generate step and its citation check, are settled by the same rule.
const settledTogether = ["request-unplanned-maintenance", "request-unplanned-maintenance-check-citations"].map((step) => {
  const c = codeStep(CODE_STEPS, "supply-chain/4-3-1-schedule-production", step, "test");
  return c.kind === "test" ? onDisk(c.run(ctx(COACHING, "supply-chain/4-3-1-schedule-production", step))) : null;
});
expect("both steps on the failed-equipment `when` do not hold on the coaching venture, for the same reason",
  settledTogether.every((r) => r !== null && !r.holds && /no production or lab asset in the register is in repair/.test(r.why)), settledTogether);

// ---- CODE_STEPS runs functions this file exports, each from a supply-chain step, and names no step and kind twice.
const exported = new Set<unknown>(Object.values(own).filter((v) => typeof v === "function"));
const keys = CODE_STEPS.map(keyOf);
expect("CODE_STEPS runs only functions supply-chain.ts exports, each from a supply-chain step, with no step and kind named twice",
  CODE_STEPS.length > 0 && CODE_STEPS.every((c) => exported.has(c.run) && c.from.startsWith("supply-chain/")) && new Set(keys).size === keys.length, keys);

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("all passing");
