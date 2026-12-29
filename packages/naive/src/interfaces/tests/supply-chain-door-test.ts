#!/usr/bin/env node
// A supplier and a purchase order through the router's own door, on a business made with init-venture: who may move
// each, what an agent's write becomes, what no table row allows, two people at once, and a process that dies halfway.
// The rows themselves are held by engine/kinds/supply-chain-kinds-test.ts.
//
//   node packages/naive/src/interfaces/tests/supply-chain-door-test.ts

import { BEFORE_ITS_LINE, business, claims, moved, type Rec } from "./moving-records.ts";

const { expect, end } = claims();
const AGENT = "supply-chain-agent";
const supplier = (status: string, over: object = {}): Rec => ({ id: "box-maker", name: "Box Maker", supplies: ["cartons"], status, ...over });
const order = (status: string, over: object = {}): Rec => ({ id: "po-1", supplier: "box-maker", currency: "USD", lines: [{ item: "Carton", quantity: 10, unit_price: 2 }], status, ...over });

const suppliers = business("supply-chain/suppliers");
const orders = business("supply-chain/purchase-orders");
try {
  // The supplier: an agent may propose one, and a person decides every change of standing.
  const proposed = await suppliers.write(supplier("candidate"), AGENT);
  expect("an agent's new supplier waits as a draft", proposed.ok && proposed.result?.draft === true && suppliers.stored("box-maker") === null, proposed);
  await suppliers.write(supplier("candidate"));
  const agentApproves = await suppliers.write(supplier("approved"), AGENT);
  expect("an agent approving a supplier is held", agentApproves.ok && agentApproves.result?.draft === true && suppliers.stored("box-maker")?.status === "candidate", agentApproves);
  const approved = await suppliers.write(supplier("approved", { approved_by: "Torian", approved_on: "2026-12-26" }));
  expect("a person approves it", approved.ok && suppliers.stored("box-maker")?.status === "approved", approved);
  const reworded = await suppliers.write(supplier("approved", { approved_by: "Torian", approved_on: "2026-12-26", supplies: ["cartons", "batteries"] }), AGENT);
  expect("an agent cannot add to what an approved supplier may supply", reworded.ok && reworded.result?.draft === true && (suppliers.stored("box-maker")?.supplies as string[]).length === 1, reworded);

  // Two at once: one person suspends it while another retires it.
  const suspends = await suppliers.stopped(supplier("suspended"));
  await suppliers.write(supplier("retired"));
  const late = await suspends.go();
  expect("a supplier somebody retired is not brought back by a write that came late", suppliers.stored("box-maker")?.status === "retired" && moved(late), { late, stored: suppliers.stored("box-maker") });
  const back = await suppliers.write(supplier("approved"));
  expect("a retired supplier stays retired for a person too", !back.ok && /does not go from retired to approved/.test(back.error ?? ""), back);

  // The purchase order: it commits money.
  const drafted = await orders.write(order("draft"), AGENT);
  expect("an agent's order waits as a draft", drafted.ok && drafted.result?.draft === true && orders.stored("po-1") === null, drafted);
  await orders.write(order("draft"));
  const agentSends = await orders.write(order("sent"), AGENT);
  expect("an agent cannot send an order nobody approved", !agentSends.ok && /does not go from draft to sent/.test(agentSends.error ?? "") && orders.stored("po-1")?.status === "draft", agentSends);
  const skips = await orders.write(order("sent"));
  expect("a person cannot send it before approving it either", !skips.ok && /Write it as approved, then as sent/.test(skips.error ?? ""), skips);
  await orders.write(order("approved"));
  const doubled = await orders.write(order("approved", { lines: [{ item: "Carton", quantity: 1000, unit_price: 2 }] }), AGENT);
  expect("an agent cannot change the lines of an approved order", doubled.ok && doubled.result?.draft === true && (orders.stored("po-1")?.lines as { quantity: number }[])[0]?.quantity === 10, doubled);

  // Two at once: one person sends it while another cancels it.
  const sends = await orders.stopped(order("sent"));
  await orders.write(order("cancelled"));
  const sentLate = await sends.go();
  expect("an order somebody cancelled is not sent by a write that came late", orders.stored("po-1")?.status === "cancelled" && moved(sentLate), { sentLate, stored: orders.stored("po-1") });

  // Dying halfway: the order was sent and the process died before the line that says so.
  for (const s of ["draft", "approved"]) await orders.write(order(s, { id: "po-2" }));
  const before = orders.lines("po-2");
  await (await orders.stopped(order("sent", { id: "po-2" }), BEFORE_ITS_LINE)).kill();
  expect("killed halfway, the order says sent and no line claims more than it holds", orders.stored("po-2")?.status === "sent" && orders.lines("po-2") === before, { stored: orders.stored("po-2"), lines: orders.lines("po-2"), before });
  const arrives = await orders.write(order("received", { id: "po-2" }));
  expect("goods may arrive without a confirmation, and the order goes on from where it stands", arrives.ok && orders.stored("po-2")?.status === "received", arrives);
  const undone = await orders.write(order("cancelled", { id: "po-2" }));
  expect("an order whose goods arrived is not cancelled", !undone.ok && orders.stored("po-2")?.status === "received", undone);
} finally {
  suppliers.end();
  orders.end();
}
end();
