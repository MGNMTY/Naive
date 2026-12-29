// A compute task whose rule is an Effect (EE-542): the runner runs it inside the run, writes what it worked out, and when
// it fails writes nothing and gives its reason.
//   node packages/naive/src/engine/program/compute-effect-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import { PurchaseOrder } from "../../records/types/purchase-order.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, placeOf } from "./acts.ts";
import { activity, every, has, process, task, type Rec } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const ORDERS = placeOf(PurchaseOrder);
const order = { id: "po-1", supplier: "sup-1", currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" };

/** This business holds every order for a person, by a rule of its own. A program would otherwise keep its own draft of one live (EE-531). */
const HOLDS = { gate: { rules: [{ id: "all-orders", routes: [`${ORDERS}/**`], actors: ["agent"], then: "draft", why: "Ana reads every order" }] } };

/** Runs one task with this rule on a business of its own, and gives back what the run said and the order the door holds. */
const ranWith = async (compute: Effect.Effect<readonly Rec[], NaiveError>) => {
  const program = process({ id: "4.2.4", level: 3 }, { maxTries: 1, activities: { "4.2.4.1": activity({
    title: "Order", entry: has(placeOf(Supplier)), exit: every(ORDERS, "exists", () => null),
    tasks: { "4.2.4.1.N1": task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [], compute: () => compute }) },
  }) } });
  const dir = mkdtempSync(join(tmpdir(), "naive-compute-effect-"));
  mkdirSync(join(dir, placeOf(Supplier)), { recursive: true });
  writeFileSync(join(dir, placeOf(Supplier), "sup-1.json"), JSON.stringify({ id: "sup-1", name: "Boxes Ltd", status: "approved" }));
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "test", name: "Test", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } }));
  writeFileSync(join(dir, "naive.config.json"), JSON.stringify(HOLDS));
  const rt = ManagedRuntime.make(programLayer(program, dir, {}, layerMemory));
  try {
    const said = JSON.stringify(await rt.runPromise(Effect.result(runProgram(program, dir, {}))));
    const held = join(dir, "_drafts", `${ORDERS.replaceAll("/", "__")}__po-1.json.draft`);
    return { said, held: existsSync(held) ? readFileSync(held, "utf8") : null };
  } finally { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); }
};

test("a rule that is an Effect runs inside the run, and what it works out reaches the router", async () => {
  let runs = 0;
  const { said, held } = await ranWith(Effect.sync(() => { runs++; return [{ id: order.id, value: order }]; }));
  assert.ok(runs > 0, "the rule ran");
  assert.match(said, /worked out 1 /);
  assert.ok(held?.includes("sup-1"), "the order is with the door, held for a person as any order is");
});

test("a rule that fails writes nothing, and the run gives its reason", async () => {
  const { said, held } = await ranWith(Effect.fail(new CannotRun({ message: "the price list is empty" })));
  assert.equal(held, null);
  assert.match(said, /4\.2\.4\.1\.N1: the price list is empty/);
  assert.doesNotMatch(said, /worked out/);
});
