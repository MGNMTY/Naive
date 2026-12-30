// The rules of 9.11 on businesses that are not the worked example: two items of one product, a bought part with no
// product, materials counted in different units, cities of one country, a shipment that stays at home, and codes a model
// may not offer.
//   node packages/naive/src/functions/finance/9.11-perform-global-trade-services/9.11-programs-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { AuthorityNotice } from "../../../records/types/authority-notice.record.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { notAsked } from "../asks-for-records.ts";
import { factsOf, waitsFor } from "../records-for-tests.ts";
import { rec } from "../silent-activities/what-an-activity-writes.ts";
import { codeQuestions, codesWanted, productCodes, sentAbroad, sharesOfMaterials, withoutACode, withoutShares } from "./9.11.3-classify-products/customs-codes.ts";
import { program } from "./9.11.3-classify-products/program.ts";

const TODAY = "2026-03-02";
const item = (id: string, name: string, more: Partial<InventoryItem> = {}) => rec(InventoryItem, { id, name, status: "active", kind: "finished-good", unit: "each", product: "chair", ...more });
const chair = rec(Product, { id: "chair", name: "Folding chair", description: "A folding chair for gardens", offering: "product", status: "live" });
const made = (id: string, lines: BillOfMaterials["lines"], more: Partial<BillOfMaterials> = {}) => rec(BillOfMaterials, { id, status: "approved", product: "chair", revision: "9", lines, ...more });
const sent = (id: string, to_place: string, items: string[], more: Partial<Shipment> = {}) => rec(Shipment, { id, status: "planned", direction: "outbound", from_place: "Lyon, France", to_place, lines: items.map((i) => ({ item: i, quantity: 1 })), ...more });
const settled = (goods: string, place: string, answer: string, day = "2026-02-01", more: Partial<DecisionRecord> = {}) => rec(DecisionRecord, { id: `customs-${goods}-${place.toLowerCase()}-${day}`, question: `Which customs code does it go under in ${place}?`, status: "decided", answer, options: ["940171", "940179"], decided_at: `${day}T10:00:00Z`, ...more });
const wood = made("chair-bill", [{ item: "steel", quantity: 2, unit: "kg" }, { item: "cloth", quantity: 1, unit: "kg" }]);

test("one question for each country, however many cities, and none for what stays at home", () => {
  const f = factsOf(TODAY, item("chair-red", "Red chair"), chair, wood, sent("a", "Berlin, Germany", ["chair-red"]), sent("b", "Hamburg, germany", ["chair-red"]), sent("c", "Paris, France", ["chair-red"]), sent("d", "Oslo, Norway", ["chair-red"], { status: "cancelled" }), sent("e", "Rome, Italy", ["chair-red"], { direction: "inbound" }));
  assert.deepEqual(codeQuestions(f).map((q) => [q.id, q.settled.question]), [["customs-chair-red-germany-2026-03-02", "Which customs code does Red chair go under in Germany?"]]);
  assert.deepEqual(withoutACode(f), { "chair-red": ["Germany"] });
  assert.deepEqual(sharesOfMaterials(f), { chair: { steel: 0.6667, cloth: 0.3333 } });
});

test("a bought part is judged by its name, and a finished item with no product waits by itself", () => {
  const f = factsOf(TODAY, item("bolt", "Steel bolt", { kind: "part", product: undefined }), item("odd", "Odd chair", { product: undefined }), sent("a", "Berlin, Germany", ["bolt", "odd"]), settled("bolt", "Norway", "731815"));
  const { ready, waits } = sentAbroad(f);
  assert.deepEqual(ready.map((s) => s.item.id), ["bolt"]);
  assert.deepEqual(waits, ["the inventory item odd does not say which product it is"]);
  assert.deepEqual(codesWanted(f), [], "the decision alone holds the code of a bought part");
});

test("the newest list in force gives the shares, and units that do not add up give none", () => {
  const next = made("next", [{ item: "cloth", quantity: 1, unit: "kg" }], { effective_from: "2026-06-01" }), mixed = made("mixed", [{ item: "steel", quantity: 2, unit: "kg" }, { item: "feet", quantity: 4, unit: "each" }], { revision: "10", supersedes: "chair-bill" });
  assert.deepEqual(sharesOfMaterials(factsOf(TODAY, item("chair-red", "Red chair"), chair, wood, next)), { chair: { steel: 0.6667, cloth: 0.3333 } });
  const f = factsOf(TODAY, item("chair-red", "Red chair"), chair, wood, mixed, sent("a", "Berlin, Germany", ["chair-red"]));
  assert.deepEqual(sharesOfMaterials(f), {});
  assert.match(withoutShares(f).join(), /mixed counts its materials in more than one unit/);
  assert.equal(codeQuestions(f).length, 1, "the code is still asked about");
});

test("items of one product share its code, and are asked for apart where the codes differ", () => {
  const both = [item("chair-red", "Red chair"), item("chair-kit", "Chair kit"), chair, wood, sent("a", "Berlin, Germany", ["chair-red", "chair-kit"]), settled("chair-red", "Germany", "940171")];
  const same = codesWanted(factsOf(TODAY, ...both, settled("chair-kit", "Germany", "940171")));
  assert.deepEqual(same.map((w) => [w.subject?.id, w.about, w.basis.length]), [["chair-germany-customs-code", "Put customs code 940171 for Germany on Folding chair.", 3]]);
  const apart = codesWanted(factsOf(TODAY, ...both, settled("chair-kit", "Germany", "940179")));
  assert.deepEqual(apart.map((w) => w.about), ["Put customs code 940171 for Germany on Folding chair, for its item Red chair.", "Put customs code 940179 for Germany on Folding chair, for its item Chair kit."]);
});

test("the newest answer is the one asked onto the product, and a request answered with it stands", () => {
  const f = (code: string) => factsOf(TODAY, item("chair-red", "Red chair"), chair, wood, sent("a", "Berlin, Germany", ["chair-red"]), settled("chair-red", "Germany", "940171", "2025-05-05"), settled("chair-red", "Germany", "940179"),
    rec(Request, { id: "wants-product--product--chair-germany-customs-code", wants: "product", from: "9.11.3", raised: "2026-02-02", status: "approved", about: `Put customs code ${code} for Germany on Folding chair.`, basis: ["product/chair"] }));
  const left = (code: string): readonly string[] => notAsked(f(code), productCodes);
  assert.equal(codesWanted(f("940179"))[0]?.subject?.id, "chair-germany-customs-code");
  assert.deepEqual(left("940179"), []);
  assert.equal(left("940171").length, 1, "the product carries the old code, so the new one is asked for");
});

test("only customs codes are offered, two or more, and no reason names another", () => {
  const f = factsOf(TODAY, item("chair-red", "Red chair"), chair, wood, sent("a", "Berlin, Germany", ["chair-red"]), rec(AuthorityNotice, { id: "ruling", status: "closed", authority: "Customs", received_on: "2026-01-01", reference: "R-1", kind: "ruling", subject: "A chair of wood goes under 940169" }));
  const [q] = codeQuestions(f), fault = (options: string[], claim = "It folds"): string | null | undefined => q?.refuse?.({ id: q.id, status: "open", question: "", options, reasons: [{ claim, kind: "for" }] });
  assert.equal(fault(["940171", "9401.79.00"]), null);
  assert.equal(fault(["940171", "940179"], "Customs put a chair of wood under 940169"), null, "a ruling may be named");
  assert.match(fault(["940171"]) ?? "", /two or more different/);
  assert.match(fault(["940171", "9401.71"]) ?? "", /two or more different/);
  assert.match(fault(["940171", "garden furniture"]) ?? "", /is no customs code/);
  assert.match(fault(["940171", "940179"], "It could go under 940161") ?? "", /940161, which is not one of the options/);
});

test("with no records at all it says what it waits for", () => {
  assert.match(waitsFor(program, "9.11.3.N1", factsOf(TODAY)), /there is no inventory item; there is no shipment/);
});
