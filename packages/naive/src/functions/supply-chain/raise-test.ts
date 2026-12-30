// What an activity that raises things says when it is done: that all it wants is there, or that it raised nothing and why.
//   node packages/naive/src/functions/supply-chain/raise-test.ts
import { create, placeOf } from "../../engine/program/acts.ts";
import type { Facts } from "../../engine/program/program.ts";
import { BillOfMaterials } from "../../records/types/bill-of-materials.record.ts";
import { ProcurementPlan } from "../../records/types/procurement-plan.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { SalesOrder } from "../../records/types/sales-order.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { defineStandardOperatingProceduresRule } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.1-develop-production-and-materials-strategies/4.1.1.8-define-standard-operating-procedures/define-standard-operating-procedures.ts";
import { determineProductStorageFacilityRequirementsRule } from "./4.1-plan-for-and-align-supply-chain-resources/4.1.5-plan-distribution-requirements/4.1.5.3-determine-product-storage-facility-requirements/determine-product-storage-facility-requirements.ts";
import { programs } from "./programs.ts";
import { raises, request, type Rule } from "./raise.ts";
import { SILENT } from "./silent-activities.ts";

let pass = 0, fail = 0;
const same = (saw: unknown, want: unknown, says: string): void => {
  if (JSON.stringify(saw) === JSON.stringify(want)) { pass += 1; console.log(`pass  ${says}`); } else { fail += 1; console.log(`FAIL  ${says}\n      saw ${JSON.stringify(saw)}, want ${JSON.stringify(want)}`); }
};

const facts = (records: Facts["records"]): Facts => ({ records, met: new Set(), verdicts: new Map(), today: "2026-01-15" });
const order = { id: "test-order", value: {} }, supplier = { id: "test-supplier", value: {} };
const wanted = request({ from: "4.1.2.1", wants: SalesOrder, subject: { type: SalesOrder, id: "test" }, about: "test", basis: [] });
const check = (rule: Rule, records: Facts["records"]) =>
  raises("4.1.2.1", "Test", create(Request, "id", { ids: ["wants-"] }), [SalesOrder, Supplier], rule).exit.check(facts(records));

same(check(() => [], new Map()), { ok: true, why: "it raised nothing, because the business has no sales order and no supplier yet that it can use" }, "it names every record it found none of");
same(check(() => [], new Map([[placeOf(SalesOrder), [order]]])), { ok: true, why: "it raised nothing, because the business has no supplier yet that it can use" }, "it does not name one it found");
same(check(() => [], new Map([[placeOf(SalesOrder), [order]], [placeOf(Supplier), [supplier]]])), { ok: true, why: "it raised nothing, because nothing in the records asks for it" }, "with records of every type it says they ask for nothing");
same(check(() => [wanted], new Map()), { ok: false, why: `nobody was asked for ${wanted.id}` }, "a want nobody was asked for still fails the check");
same(check(() => [wanted], new Map([[placeOf(Request), [wanted]]])), { ok: true, why: "all it wants has been raised" }, "a want that is there passes");

same(check(() => [], new Map([[placeOf(Request), [wanted]]])), { ok: true, why: "all it wants has been raised" }, "when what it raised before is there and it wants no more, it does not say it raised nothing");

const plan = { id: "test-plan", value: { kind: "distribution", status: "approved", demand: [{ place: "東京", item: "test-item", quantity: 1 }, { place: "大阪", item: "test-item", quantity: 1 }, { place: "Test Town", item: "test-item", quantity: 1 }, { place: "test town", item: "test-item", quantity: 1 }] } };
same(determineProductStorageFacilityRequirementsRule(facts(new Map([[placeOf(ProcurementPlan), [plan]]]))).map((r) => r.id), ["67714eac", "5927962a", "test-town"].map((at) => `wants-lease--procurement-plan--test-plan-${at}`), "two places in another script are two requests, and two spellings of one place are one");
const bill = (id: string) => ({ id, value: { product: "test-product", status: "approved" } });
same(defineStandardOperatingProceduresRule(facts(new Map([[placeOf(BillOfMaterials), [bill("b2"), bill("b1")]]]))).map((r) => r.value.basis), [["bill-of-materials/b2"]], "a product with two approved bills of materials gets one request, after the bill whose id sorts later");

for (const id of new Set(SILENT.map((s) => s.activity))) {
  const exit = programs.flatMap((p) => Object.entries(p.activities)).find(([a]) => a === id)?.[1].exit, v = exit?.check(facts(new Map()));
  same(v?.ok === true && v.why.startsWith("it raised nothing, because the business has no "), true, `${id} says what the business lacks when it has nothing`);
}

console.log(`${pass} pass, ${fail} fail`);
process.exitCode = fail ? 1 : 0;
