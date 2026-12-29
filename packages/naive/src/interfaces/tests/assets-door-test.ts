#!/usr/bin/env node
// A lease and an item on the asset register through the router's own door, on a business made with init-venture: who may
// move each, what an agent's write becomes, what no table row allows, two people at once, and a process that dies
// halfway. The rows themselves are held by engine/kinds/assets-kinds-test.ts.
//
//   node packages/naive/src/interfaces/tests/assets-door-test.ts

import { BEFORE_ITS_LINE, business, claims, moved, type Rec } from "./moving-records.ts";

const { expect, end } = claims();
const AGENT = "assets-agent";
const lease = (id: string, status: string, over: object = {}): Rec => ({ id, kind: "coworking", counterparty: "The Yard", start: "2026-12-01", end: null, rent: { amount: 300, currency: "USD", cadence: "monthly" }, auto_renews: true, notice_days: 30, personal_guarantee: false, status, ...over });
const item = (status: string, over: object = {}): Rec => ({ id: "laptop-1", name: "Laptop", category: "computer", holds_data: true, custodian: "founder", acquired: "2026-12-01", cost: 1500, currency: "USD", ownership: "owned", status, ...over });
const SOLD = { custodian: null, disposal: { date: "2026-12-26", method: "sold", wiped: true } };

const leases = business("assets/leases");
const register = business("assets/register");
try {
  // The lease: an agent may propose one, and only a person binds the business.
  const proposed = await leases.write(lease("yard", "proposed"), AGENT);
  expect("an agent's new lease waits as a draft", proposed.ok && proposed.result?.draft === true && leases.stored("yard") === null, proposed);
  await leases.write(lease("yard", "proposed"));
  const agentSigns = await leases.write(lease("yard", "active"), AGENT);
  expect("an agent signing a lease is held", agentSigns.ok && agentSigns.result?.draft === true && leases.stored("yard")?.status === "proposed", agentSigns);
  const skips = await leases.write(lease("yard", "notice-given"));
  expect("nobody gives notice on a lease nobody signed", !skips.ok && /does not go from proposed to notice-given/.test(skips.error ?? ""), skips);
  await leases.write(lease("yard", "active"));
  const dearer = await leases.write(lease("yard", "active", { rent: { amount: 900, currency: "USD", cadence: "monthly" } }), AGENT);
  expect("an agent cannot change the rent of a signed lease", dearer.ok && dearer.result?.draft === true && (leases.stored("yard")?.rent as { amount: number }).amount === 300, dearer);

  // Two at once: one person gives notice while another records that the lease ended.
  const notice = await leases.stopped(lease("yard", "notice-given"));
  await leases.write(lease("yard", "ended"));
  const late = await notice.go();
  expect("a lease somebody ended is not brought back by a write that came late", leases.stored("yard")?.status === "ended" && moved(late), { late, stored: leases.stored("yard") });
  const back = await leases.write(lease("yard", "active"));
  expect("an ended lease stays ended for a person too", !back.ok && /does not go from ended to active/.test(back.error ?? ""), back);

  // Dying halfway: notice was given and the process died before the line that says so.
  for (const s of ["proposed", "active"]) await leases.write(lease("van", s));
  const before = leases.lines("van");
  await (await leases.stopped(lease("van", "notice-given"), BEFORE_ITS_LINE)).kill();
  expect("killed halfway, the lease says notice was given and no line claims more than it holds", leases.stored("van")?.status === "notice-given" && leases.lines("van") === before, { stored: leases.stored("van"), lines: leases.lines("van"), before });
  const withdrawn = await leases.write(lease("van", "active"));
  expect("both sides may still agree it goes on, from where it stands", withdrawn.ok && leases.stored("van")?.status === "active", withdrawn);

  // The register entry: what it says about a device that held data has to be true.
  const listed = await register.write(item("in-use"), AGENT);
  expect("an agent's new item waits as a draft", listed.ok && listed.result?.draft === true && register.stored("laptop-1") === null, listed);
  await register.write(item("in-use"));
  const unsaid = await register.write(item("disposed", { custodian: null }));
  expect("nobody disposes of an item without saying how it left", !unsaid.ok && register.stored("laptop-1")?.status === "in-use", unsaid);
  const agentSells = await register.write(item("disposed", SOLD), AGENT);
  expect("an agent disposing of an item is held", agentSells.ok && agentSells.result?.draft === true && register.stored("laptop-1")?.status === "in-use", agentSells);

  // Two at once: one person takes it out of repair while another records that it was sold.
  await register.write(item("in-repair"));
  const mended = await register.stopped(item("in-use"));
  await register.write(item("disposed", SOLD));
  const mendedLate = await mended.go();
  expect("an item somebody sold is not put back to use by a write that came late", register.stored("laptop-1")?.status === "disposed" && moved(mendedLate), { mendedLate, stored: register.stored("laptop-1") });
  const again = await register.write(item("in-storage"));
  expect("a disposed item stays disposed for a person too", !again.ok && /does not go from disposed to in-storage/.test(again.error ?? ""), again);
} finally {
  leases.end();
  register.end();
}
end();
