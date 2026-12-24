// Tests the assets function's code step (each in the folder of the element it serves): on the coaching example venture, which is a real
// business folder, and on an in-memory business (MemoryFs) for the case the example does not hold. It also holds
// CODE_STEPS to the functions the file exports.
//
//   node packages/naive/src/functions/assets/code-steps-test.ts

import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { MemoryFs, NodeFs } from "../../core/effect/fs.ts";
import type { StepContext } from "../../engine/program/code.ts";
import { CODE_STEPS } from "./code-steps.ts";
import * as f0 from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/10.3.1.3-specify-maintenance-policies/needs-servicing.ts";

const own = { ...f0 };
import { keyOf } from "../../engine/program/code.ts";

const { needsServicing } = own;

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };

/** The coaching example venture, a real business folder: two production assets in use, one still under warranty. */
const COACHING = fileURLToPath(new URL("../../records/examples/coaching/ventures/steadfast", import.meta.url));
const onDisk = <A>(e: Effect.Effect<A, unknown, "kernel/Files">): A => Effect.runSync(e.pipe(Effect.provide(NodeFs)));
const inMemory = <A>(files: Record<string, unknown>, e: Effect.Effect<A, unknown, "kernel/Files">): A =>
  Effect.runSync(e.pipe(Effect.provide(MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))))));
const ctx = (dir: string, step = "specify-maintenance-policies"): StepContext => ({ dir, workflow: "assets/10-3-1-plan-asset-maintenance", run: "r1", step });

// ---- Something the venture holds needs servicing.
const coaching = onDisk(needsServicing(ctx(COACHING)));
expect("the coaching venture holds a squat rack and a camera kit, so the rule holds and names them",
  coaching.holds && /2 assets beyond computers and phones \(camera-kit: production-equipment, squat-rack: production-equipment\)/.test(coaching.why), coaching);

const asset = (id: string, category: string, extra: Record<string, unknown> = {}) =>
  ({ id, name: id, category, holds_data: false, custodian: null, acquired: "2026-01-01", cost: 1, currency: "USD", ownership: "owned", status: "in-use", ...extra });
const lease = (id: string, extra: Record<string, unknown> = {}) =>
  ({ id, kind: "premises", counterparty: "a landlord", start: "2026-01-01", end: null, rent: { amount: 1, currency: "USD", cadence: "monthly" }, auto_renews: true, notice_days: 30, personal_guarantee: false, status: "active", ...extra });

const desksOnly = { "/v/assets/register/laptop.json": asset("laptop", "computer"), "/v/assets/register/handset.json": asset("handset", "phone"), "/v/assets/register/old-rack.json": asset("old-rack", "production-equipment", { status: "disposed" }), "/v/assets/leases/desk.json": lease("desk", { kind: "coworking" }) };
const nothing = inMemory(desksOnly, needsServicing(ctx("/v")));
expect("computers, phones, a disposed rack and a lease that names no cover do not hold the rule",
  !nothing.holds && /none beyond a computer or a phone and none under warranty/.test(nothing.why), nothing);
const warranty = inMemory({ ...desksOnly, "/v/assets/register/laptop.json": asset("laptop", "computer", { warranty_end: "2999-01-01" }) }, needsServicing(ctx("/v")));
expect("a computer still under warranty holds the rule on its own", warranty.holds && /1 asset still under warranty \(laptop to 2999-01-01\)/.test(warranty.why), warranty);
const expired = inMemory({ ...desksOnly, "/v/assets/register/laptop.json": asset("laptop", "computer", { warranty_end: "2000-01-01" }) }, needsServicing(ctx("/v")));
expect("a warranty that has run out does not hold the rule", !expired.holds, expired);
const insured = inMemory({ ...desksOnly, "/v/assets/leases/desk.json": lease("desk", { insurance_required: "public liability to 2m" }) }, needsServicing(ctx("/v")));
expect("a live lease that names cover holds the rule on its own", insured.holds && /1 live lease requiring cover \(desk\)/.test(insured.why), insured);
const ended = inMemory({ ...desksOnly, "/v/assets/leases/desk.json": lease("desk", { insurance_required: "public liability to 2m", status: "ended" }) }, needsServicing(ctx("/v")));
expect("an ended lease is not a live one, so its cover does not hold the rule", !ended.holds, ended);

// ---- CODE_STEPS runs functions this file exports, each from an assets step, and names no step and kind twice.
const exported = new Set<unknown>(Object.values(own).filter((v) => typeof v === "function"));
const keys = CODE_STEPS.map(keyOf);
expect("CODE_STEPS runs only functions assets.ts exports, each from an assets step, with no step and kind named twice",
  CODE_STEPS.length > 0 && CODE_STEPS.every((c) => exported.has(c.run) && c.from.startsWith("assets/")) && new Set(keys).size === keys.length, keys);

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("all passing");
