// The process the tests of a rerun use (./rerun-test.ts and ../../interfaces/tests/rerun-on-postgres-test.ts). It asks no
// model. Its first activity reads what its third one makes, which no process Naive ships does today, and its last one
// asks a person, so a run can be ended at a question. Every name in it is made up.

import { ReturnAuthorisation } from "../../records/types/return-authorisation.record.ts";
import { PurchaseOrder } from "../../records/types/purchase-order.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { SupportCase } from "../../records/types/support-case.record.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, every, has, process, task, type Rec } from "./program.ts";

export const CASES = placeOf(SupportCase), SUPPLIERS = placeOf(Supplier), ORDERS = placeOf(PurchaseOrder), RETURNS = placeOf(ReturnAuthorisation), REQUESTS = placeOf(Request);
export const RETURN = "4.2.4.1", SUPPLIER = "4.2.4.2", ORDER = "4.2.4.3", APPROVE = "4.2.4.4";
export const wants: Rec["value"] = { id: "case-1", opened: "2026-12-20T10:00:00Z", channel: "email", kind: "request", summary: "TEST ONLY boxes", status: "open" };
export const boxes: Rec["value"] = { id: "sup-1", name: "TEST Boxes", supplies: ["boxes"], status: "approved" };

/** A process that runs once for each case, so a rerun of it is for the case its run was for. */
export const SORT = "4.2.6.1", REPLY = "4.2.6.2";
export const caring = process({ id: "4.2.6", level: 3 }, {
  maxTries: 1, subject: SupportCase,
  activities: {
    [SORT]: activity({ title: "Sort the case", entry: has(CASES), exit: every(CASES, "has a severity", (r) => (r.value["severity"] ? null : "has none")), tasks: {
      [`${SORT}.N1`]: task.code.compute({ title: "Say how soon", act: modify(SupportCase, ["severity"]), reads: [SupportCase], compute: (f) => (f.records.get(CASES) ?? []).map((c) => ({ id: c.id, value: { ...c.value, severity: "P3" } })) }),
    } }),
    [REPLY]: activity({ title: "Close the case", entry: has(CASES), exit: every(CASES, "is closed", (r) => (r.value["status"] === "closed" ? null : "is open")), tasks: {
      [`${REPLY}.N1`]: task.person({ title: "Say it is closed", act: modify(SupportCase, ["status"]), reads: [SupportCase], asks: { id: "close", text: "Is this case closed?" }, confirm: { status: "closed" } }),
    } }),
  },
});

export const buying = process({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: {
    [RETURN]: activity({ title: "Agree how to send it back", entry: has(ORDERS), exit: every(RETURNS, "names an order", (r) => (r.value["order"] ? null : "names none")), tasks: {
      [`${RETURN}.N1`]: task.code.compute({ title: "Write the return", act: create(ReturnAuthorisation), reads: [PurchaseOrder], compute: (f) =>
        (f.records.get(ORDERS) ?? []).map((o) => ({ id: `back-${o.id}`, value: { id: `back-${o.id}`, customer: "TEST customer", order: o.id, reason: "TEST ONLY", lines: [{ item: "Box", quantity: 1 }] } })) }),
    } }),
    [SUPPLIER]: activity({ title: "Choose the supplier", entry: has(CASES), exit: every(SUPPLIERS, "is approved", (r) => (r.value["status"] === "approved" ? null : "is not approved")), tasks: {
      [`${SUPPLIER}.N1`]: task.code.compute({ title: "Name the supplier", act: create(Supplier), reads: [SupportCase], compute: () => [{ id: "sup-1", value: boxes }] }),
    } }),
    [ORDER]: activity({ title: "Write the order", entry: has(SUPPLIERS), exit: every(ORDERS, "says whom it is from", (r) => (r.value["note"] ? null : "does not")), tasks: {
      [`${ORDER}.N1`]: task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [Supplier], compute: () =>
        [{ id: "po-1", value: { id: "po-1", supplier: "sup-1", currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" } }] }),
      [`${ORDER}.N2`]: task.code.compute({ title: "Say whom it is from", act: modify(PurchaseOrder, ["note"]), reads: [PurchaseOrder, Supplier], compute: (f) =>
        (f.records.get(ORDERS) ?? []).map((o) => ({ id: o.id, value: { ...o.value, note: `from ${String(f.records.get(SUPPLIERS)?.[0]?.value["name"])}` } })) }),
    } }),
    [APPROVE]: activity({ title: "Agree to it", entry: has(ORDERS), exit: every(REQUESTS, "is agreed", (r) => (r.value["status"] === "approved" ? null : "is not agreed")), tasks: {
      [`${APPROVE}.N1`]: task.code.compute({ title: "Ask for the money", act: create(Request), reads: [PurchaseOrder], compute: () => [{ id: "pay-po-1", value: { id: "pay-po-1", wants: "money", about: "TEST ONLY", from: "4.2.4", status: "requested" } }] }),
      [`${APPROVE}.N2`]: task.person({ title: "Say yes", act: modify(Request, ["status"]), reads: [Request], asks: { id: "pay", text: "Pay for this order?" }, confirm: { status: "approved" } }),
    } }),
  },
});
