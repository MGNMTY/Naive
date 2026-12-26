#!/usr/bin/env node
// A sales opportunity through the router's own door, on a business made with init-venture: who may move it, what an
// agent's write becomes, what no table row allows, two people at once, and a process that dies halfway. The rows
// themselves are held by engine/kinds/opportunity-kinds-test.ts.
//
//   node packages/naive/src/interfaces/tests/opportunity-door-test.ts

import { BEFORE_ITS_LINE, business, claims, moved, type Rec } from "./moving-records.ts";

const { expect, end } = claims();
const AGENT = "marketing-and-sales-agent";
const sale = (id: string, pipeline_stage: string, over: object = {}): Rec => ({ id, title: "Coaching for Acme", source: "inbound", created: "2026-12-20T10:00:00Z", first_response: null, pipeline_stage, ...over });
const WHY = { outcome: { reason: "They chose another", from: "buyer" } };

const sales = business("sales/opportunities");
const stage = (id: string) => sales.stored(id)?.pipeline_stage;
try {
  const heard = await sales.write(sale("acme", "lead"), AGENT);
  expect("an agent's new lead waits as a draft", heard.ok && heard.result?.draft === true && sales.stored("acme") === null, heard);
  await sales.write(sale("acme", "lead"));
  const skips = await sales.write(sale("acme", "won", WHY));
  expect("a lead is not won before anybody proposed anything", !skips.ok && /does not go from lead to won/.test(skips.error ?? "") && stage("acme") === "lead", skips);
  for (const s of ["qualified", "proposal", "negotiation"]) await sales.write(sale("acme", s));
  const agentWins = await sales.write(sale("acme", "won", WHY), AGENT);
  expect("an agent saying a sale was won is held", agentWins.ok && agentWins.result?.draft === true && stage("acme") === "negotiation", agentWins);

  // Two at once: one person says it was won while another says the buyer walked away.
  const wins = await sales.stopped(sale("acme", "won", WHY));
  await sales.write(sale("acme", "lost", WHY));
  const late = await wins.go();
  expect("a sale somebody recorded as lost is not won by a write that came late", stage("acme") === "lost" && moved(late), { late, stored: sales.stored("acme") });
  const back = await sales.write(sale("acme", "negotiation"));
  expect("a lost sale stays lost for a person too", !back.ok && /does not go from lost to negotiation/.test(back.error ?? ""), back);

  // Dying halfway: it was won and the process died before the line that says so.
  for (const s of ["lead", "qualified", "proposal"]) await sales.write(sale("beta", s));
  const before = sales.lines("beta");
  await (await sales.stopped(sale("beta", "won", WHY), BEFORE_ITS_LINE)).kill();
  expect("killed halfway, it says won and no line claims more than it holds", stage("beta") === "won" && sales.lines("beta") === before, { stored: sales.stored("beta"), lines: sales.lines("beta"), before });
  const undone = await sales.write(sale("beta", "lost", WHY));
  expect("and a won sale is not lost afterwards", !undone.ok && stage("beta") === "won", undone);
  const noted = await sales.write(sale("beta", "won", { ...WHY, customer: "beta" }));
  expect("a person may still add the customer it became", noted.ok && sales.stored("beta")?.customer === "beta", noted);
} finally {
  sales.end();
}
end();
