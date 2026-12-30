// 9.11.3: a test lamp goes to two places. Its customs code is settled for Testland, so that is asked onto the product, and Testonia is still open.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const SHARE = "Each material's share of the goods", NONE = "Which goods still have no code for a place the business ships to";
const drafted = { drafted_by: { kind: "agent" as const } };
const settled = (answer: string) => ({ status: "decided" as const, answer, decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { ...drafted, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" as const } });
const materials = (brass: number, glass: number, unit?: string) => ({ lines: [{ item: "test-brass", quantity: brass, ...(unit ? { unit } : {}) }, { item: "test-glass", quantity: glass, ...(unit ? { unit } : {}) }] });
const shipment = (id: string, to_place: string): Rec => rec(Shipment, { id, status: "planned", direction: "outbound", lines: [{ item: "test-lamp-item", quantity: 4 }], customer: "test-buyer", to_place });
const asks = (place: string, day = "2026-03-02") => ({ id: `customs-test-lamp-item-${place.toLowerCase()}-${day}`, decides: { record: "product" }, class: "domain-fact", provenance: drafted });
const business = [
  rec(InventoryItem, { id: "test-lamp-item", status: "active", name: "Test lamp", sku: "TL-1", product: "test-lamp", kind: "finished-good", unit: "each" }),
  rec(Product, { id: "test-lamp", name: "Test lamp", description: "A table lamp with a brass foot and a glass shade", offering: "product", status: "live" }),
  rec(BillOfMaterials, { id: "test-lamp-bill", status: "approved", product: "test-lamp", revision: "A", ...materials(3, 1, "kg") }),
  rec(AuthorityNotice, { id: "test-ruling", status: "closed", authority: "Test Customs Office", received_on: "2026-01-20", reference: "TR-17", kind: "ruling", subject: "A table lamp of brass goes under 940521" }),
  shipment("test-to-testland", "Testland"), shipment("test-to-testonia", "Testonia"),
  rec(DecisionRecord, { ...asks("Testland", "2026-02-01"), question: "Which customs code does Test lamp go under in Testland?", options: ["940521", "940529"], ...settled("940521"), decided_at: "2026-02-01T10:00:00Z" }),
];
const bill = "supply-chain/bills-of-materials/test-lamp-bill.json", ruling = "legal/authority-notices/test-ruling.json";
const brass = { claim: "The lamp is a table lamp and three quarters of it is brass", kind: "for" as const, citations: [{ ref: bill }] };
const glass = { claim: "The glass shade could put it under lamps of other materials", kind: "against" as const, citations: [{ ref: bill }] };
const ruled = { claim: "Test customs has ruled that a table lamp of brass goes under 940521", kind: "for" as const, citations: [{ ref: ruling }] };
const question = (o: { readonly name?: string; readonly place?: string; readonly options?: readonly string[]; readonly reasons?: readonly (typeof brass | typeof glass | { claim: string; kind: "context"; citations: { ref: string }[] })[] } = {}): Rec => rec(DecisionRecord, {
  ...asks(o.place ?? "Testonia"), question: `Which customs code does ${o.name ?? "Test lamp"} go under in ${o.place ?? "Testonia"}?`, status: "open", options: [...o.options ?? ["940521", "940529"]], reasons: [...o.reasons ?? [brass, glass, ruled]],
});
const request = (code: string, o: { readonly place?: string; readonly name?: string; readonly again?: string } = {}): Rec => {
  const place = o.place ?? "Testland", day = o.again ?? "2026-03-02";
  return rec(Request, { id: requestIdFor(Product, { type: Product, id: `test-lamp-${place.toLowerCase()}-customs-code${o.again ? `-${code}` : ""}` }), wants: "product", from: "9.11.3", raised: day, status: "requested", about: `Put customs code ${code} for ${place} on ${o.name ?? "Test lamp"}.`, basis: ["product/test-lamp", `decision-record/${asks(place, place === "Testland" ? "2026-02-01" : undefined).id}`] });
};
const says = (none: readonly string[] = ["Testonia"], share: unknown = { "test-lamp": { "test-brass": 0.75, "test-glass": 0.25 } }) => ({ [SHARE]: share, [NONE]: none.length ? { "test-lamp-item": none } : {} });
const code = request("940521"), both = ["Testland", "Testonia"];
const context = (claim: string) => ({ claim, kind: "context" as const, citations: [{ ref: bill }] });
const enamel = { description: "A table lamp with a steel foot under brass paint" };
const steel = question({ options: ["940521", "940529", "940599"], reasons: [{ claim: "Brass paint on steel does not make it a lamp of brass", kind: "against", citations: [{ ref: "product/test-lamp.json" }] }, glass, ruled] });

export const example: Example = {
  business,
  then: { leaves: [question(), code], says: says() },
  missing: [
    { input: InventoryItem, set: null }, { input: Product, set: null }, { input: BillOfMaterials, set: null }, { input: Shipment, set: null },
    { input: AuthorityNotice, set: null, then: { leaves: [question({ reasons: [brass, glass, context("Nobody checked whether customs has ruled on this lamp")] }), code], says: says() } },
    { input: DecisionRecord, set: null, then: { leaves: [question({ place: "Testland" }), question()], says: says(both) } },
  ],
  notGoodEnough: [
    { input: InventoryItem, set: { product: undefined }, when: "the finished item does not say which product it is, so nobody can tell what it does or is made of" },
    { input: Product, set: { description: "" }, when: "the product does not say what it does" },
    { input: BillOfMaterials, set: materials(3, 1), when: "the materials are counted in no unit, so no share can be worked out" },
    { input: AuthorityNotice, set: { reference: undefined }, when: "the ruling has no number, so only a summary is held" },
    { input: Shipment, set: { to_place: undefined }, when: "the shipment does not say where it goes" },
    { input: DecisionRecord, set: { answer: undefined }, when: "the decision was closed without naming a code", then: { leaves: [question()], says: says(both) } },
  ],
  changed: [
    { input: InventoryItem, set: { name: "Test desk lamp" }, then: { leaves: [question({ name: "Test desk lamp" })], says: says() } },
    { input: Product, set: enamel, then: { leaves: [steel], says: says() } },
    { input: BillOfMaterials, set: materials(1, 3, "kg"), then: { leaves: [question({ reasons: [{ claim: "The foot is brass, which is one quarter of the lamp", kind: "for", citations: [{ ref: bill }] }, { claim: "Three quarters of the lamp is glass", kind: "against", citations: [{ ref: bill }] }, ruled] })], says: says(["Testonia"], { "test-lamp": { "test-brass": 0.25, "test-glass": 0.75 } }) } },
    { input: AuthorityNotice, set: { subject: "A table lamp with a glass shade goes under 940529" }, then: { leaves: [question({ reasons: [brass, { claim: "Test customs now rules that a table lamp with a glass shade goes under 940529", kind: "against", citations: [{ ref: ruling }] }] })], says: says() } },
    { input: Shipment, set: { to_place: "Testavia" }, then: { leaves: [question({ place: "Testavia" })], says: says(["Testavia"]) } },
    { input: DecisionRecord, set: settled("940529"), then: { leaves: [request("940529")], says: says() } },
  ],
  takenBack: [
    { input: InventoryItem, set: { status: "retired" } },
    { input: Product, set: { status: "retired" }, then: { leaves: [question(), code], says: says() } },
    { input: BillOfMaterials, set: { status: "superseded" }, then: { leaves: [question({ reasons: [{ claim: "The lamp is described as a table lamp with a brass foot", kind: "for", citations: [{ ref: "product/test-lamp.json" }] }, context("No list of its materials is in force")] }), code], says: says(["Testonia"], {}) } },
    { input: AuthorityNotice, set: { status: "withdrawn" }, then: { leaves: [question({ reasons: [brass, glass, context("The ruling customs gave was withdrawn")] }), code], says: says() } },
    { input: Shipment, set: { status: "cancelled" } },
    { input: DecisionRecord, set: { status: "withdrawn", answer: undefined }, then: { leaves: [question()], says: says(both) } },
  ],
  answered: [
    // The code for Testonia is settled, so a new description leaves the answer alone and the code is asked onto the product.
    { record: DecisionRecord, set: settled("940521"), input: Product, change: enamel, leaves: [request("940521", { place: "Testonia" })] },
    // The product already carries the old code. A wrong one means the wrong duty at the border, so the new code is asked for beside it.
    { record: Request, set: { status: "approved" }, input: DecisionRecord, change: settled("940529"), now: "2026-03-09T09:00:00Z", leaves: [request("940529", { again: "2026-03-09" })] },
  ],
};
